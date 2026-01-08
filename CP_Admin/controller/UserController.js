const { getBlockBlobClient, streamToBuffer } = require('../utils/blob-client')
const XlsxPopulate = require('xlsx-populate')
const csvtojson = require('csvtojson')
const constant = require('../config/constant')
const { dataValidationSchemaUser } = require('../utils/joi-validation')
const { CustomError, InternalError2, HttpStatusCodes } = require('@cp/common')
const { transformKeys, isJSONValid } = require('../utils/utils')
const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')
const { map, values } = require('lodash')
const { redis } = require('../redis')
const { userinfoTemplateRedisKey } = require('../utils/redis-key')

const moment = require('moment');

const dateFormat = 'DD-MMM-YYYY'
const headerTitleRange = 'A1'


async function validateData(csvData) {
  const validationSchema = dataValidationSchemaUser()

  const validationFailedRecords = []
  const validationPassedRecords = []

  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    })
    if (validationResult.error) {
      data['Error Description'] = validationResult.error?.details
        ? validationResult.error?.details
          .map((error) => error.message)
          .join(', ')
        : 'One or More mandatory field is empty or invalid'
      validationFailedRecords.push(data)
    } else {
      validationPassedRecords.push(data)
    }
  })

  return {
    validationPassedRecords,
    validationFailedRecords,
  }
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const bulkUpload = async (csvData, UserInfoUID, clientId, fileName = '') => {
  try {
    // Creating the json from csv data
    const jsonArray = JSON.stringify(csvData)

    const finalJson = JSON.parse(jsonArray)

    const modifiedArray = finalJson.map(transformKeys)

    const updatedJSON = JSON.stringify(modifiedArray)

    if (!isJSONValid(updatedJSON)) {
      throw new CustomError(`Payload not in JSON format`, 422, {
        success: false,
        error: constant.errorMsg.INVALID,
      })
    } else {
      // if it is valid json we are calling Stored procedure

      await executeStoredProcedure(
        csvData,
        updatedJSON,
        clientId,
        UserInfoUID,
        fileName
      )
    } // END else
  } catch (error) {
    console.error(`User Bulk insert error: ${error}`)
    throw error
  }
}

async function executeStoredProcedure(
  csvData,
  updatedJSON,
  clientId,
  UserInfoUID,
  fileName
) {
  const validRecords = csvData.length
  let results
  let retryAttempt = 1
  const maxRetries = 3
  while (retryAttempt <= maxRetries) {
    try {
      results = await sequelize.query(
        'EXEC [usp_activeordeactivateuser_v1] @JsonCsvData=:updatedJSON, @ClientUId=:clientId, @UserInfoUId=:UserInfoUID, @FileName=:fileName, @ValidRecords=:validRecords',
        {
          replacements: {
            updatedJSON,
            clientId,
            UserInfoUID,
            fileName,
            validRecords,
          },
          type: Sequelize.QueryTypes.RAW,
        }
      )
      const extractResult = results[0][0].error
        ? JSON.parse(results[0][0].error)
        : JSON.parse(results[0][0].Output_JSON)
      if (extractResult.length > 0) {
        // No error, break out of the loop
        if (extractResult[0].OutputCode == 1) {
          return results
        } else if (results[0][0].error) {
          throw new CustomError(
            extractResult[0].message,
            extractResult[0].status,
            {
              success: false,
              message: extractResult[0].message,
            }
          )
        } else {
          throw new CustomError(extractResult[0].OutputMessage, 500, {
            success: false,
            error: constant.errorMsg.MSG500,
          })
        }
      } else {
        // Introduce a delay before the next attempt
        await delay(500)
      }
    } catch (error) {
      console.error(`Error during attempt ${retryAttempt}: ${error.message}`)

      // Introduce a delay before the next attempt
      await delay(500)
    }

    retryAttempt++
  } // END while

  // Error handling in stored procedure
  const error = JSON.parse(results[0][0].error)
  if (error.status === 500) {
    throw new InternalError(error.message)
  } else {
    throw new CustomError(
      error[0].message,
      error[0].status,
      {
        success: false,
        error: error[0].message,
      },
      error[0].status
    )
  }
}

const bulkUploadData = async (fileName, clientId, userInfoUId, fileProcessingDetailId) => {
  try {
    const blobServiceClient = getBlockBlobClient()
    const containercsvDownloadClient = blobServiceClient.getContainerClient(
      constant.CONTAINER_NAMES.New
    )
    const blockBlobCSVDownloadClient =
      containercsvDownloadClient.getBlockBlobClient(fileName)
    const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
    const csvString = Buffer.from(blobData).toString('utf8')
    let csvData = (await csvtojson().fromString(csvString)) ?? [];
    csvData = csvData.filter(obj =>
      !Object.values(obj).every(value => value === '' || value === null)
    );
    

    await uploadValidation(
      blobData,
      fileName,
      csvData,
    );
    await sequelize.query(
      `update [dbo].[AdminFileProcessingDetail] set ProgressIndicator='Validating' where AdminFileProcessingDetailUId=:fileProcessingDetailId`,
      {
        replacements: { fileProcessingDetailId },
        type: Sequelize.QueryTypes.RAW,
      },
    );

    

    const validatedData = await validateData(csvData)
    // Filtering valid records
    const validRecords = validatedData.validationPassedRecords
    const invalidRecords = validatedData.validationFailedRecords
    const combinedErrorResult = [...invalidRecords, ...validRecords]
    const countresult = validationcountresult(invalidRecords)

    let errorRecordsBlobName = ''
    // Calling Stored procedure for Bulk insert incase 0 invalid records
    if (invalidRecords.length === 0 && Object.keys(countresult).length === 0) {
      await sequelize.query(
        `update [dbo].[AdminFileProcessingDetail] set ProgressIndicator='Processing' where AdminFileProcessingDetailUId=:fileProcessingDetailId`,
        {
          replacements: { fileProcessingDetailId },
          type: sequelize.QueryTypes.RAW,
        },
      );
      await bulkUpload(validRecords, userInfoUId, clientId, fileName)

      const containerCompletedCSVDownloadClient =
        blobServiceClient.getContainerClient(constant.CONTAINER_NAMES.Completed)
      const blockBlobCompletedCSVDownloadClient =
        containerCompletedCSVDownloadClient.getBlockBlobClient(fileName)
      const copyResponse =
        await blockBlobCompletedCSVDownloadClient.beginCopyFromURL(
          blockBlobCSVDownloadClient.url
        )
      // Check the copy status
      await copyResponse.pollUntilDone()

      // Delete the source blob if the copy was successful
      if (copyResponse.operation.state.isCompleted) {
        await blockBlobCSVDownloadClient.delete()
        console.log(`File moved to Completed.`)
      } else {
        console.error(`File moved to failed.`)
      }
      // Reset cache for download template endpoint.
      redis.del(userinfoTemplateRedisKey(clientId))
      return {
        success: true,
        totalRecord: validRecords.length,
      }
    } else if (invalidRecords.length > 0) {
      errorRecordsBlobName = fileName.split('.')[0] + '.xlsm'
      const ciTemplateContainerClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )
      const blockBlobCITemplateClient =
        ciTemplateContainerClient.getBlockBlobClient(constant.UserTemplateName)
      const errorContainerClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Error
      )
      const blockBlobErrorClient =
        errorContainerClient.getBlockBlobClient(errorRecordsBlobName)
      const response = await blockBlobCITemplateClient.download()
      const buffer = await streamToBuffer(response.readableStreamBody)

      const clientName = await sequelize.query(
        constant.CLIENT_NAME_QUERY,
        {
          replacements: { clientId, rowStatusId: constant.RowStatusId },
          type: sequelize.QueryTypes.RAW,
        }
      )

      const headerName = `${clientName[0][0].name} | ${constant.UserTemplateName.split('.')?.[0]} | File Downloaded ${moment().format(dateFormat)}`
      // Load the template using xlsx-populate
      const workbook = await XlsxPopulate.fromDataAsync(buffer)

      // Access the desired sheet of the Excel template
      const sheet = workbook.sheet('Template')
      sheet.cell(headerTitleRange).value(headerName)
      combinedErrorResult.forEach((data, rowIndex) => {
        Object.keys(data).forEach((columnName, colIndex) => {
          sheet.cell(rowIndex + 6, colIndex + 3).value(data[columnName])
        })
      })

      // Save the updated workbook
      const updatedBuffer = await workbook.outputAsync()

      // Upload the updated Excel copy to the destination container
      await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)
      if (invalidRecords.length === 0) {
        // Reset cache for download template endpoint.
        redis.del(userinfoTemplateRedisKey(clientId))
      }

    const validationMessages = constant.validationErrorComment

    const formattedArray = Object.entries(countresult)
      .filter(([key]) => validationMessages[key])
      .map(([key, count]) => {
        const stringerror = `row(s) ${validationMessages[key]}`
        return `${count} ${stringerror}`;
      });
    return {
      success: false,
      totalRecord: csvData.length,
      error: formattedArray,
      errorFileName: errorRecordsBlobName,
    }
    }
    
  } catch (error) {
    throw error
  }
}

const uploadValidation = async (blobData, fileName, csvData) => {

  const parts = fileName.split('.');
  const fileExtension = parts[parts.length - 1].toLowerCase();
  // file type
  if (fileExtension !== 'csv' || csvData.length === 0) {   // file name in body '.csv'
    throw new CustomError(
      constant.errorMsg.InvalidFileType,
      HttpStatusCodes.UNPROCESSABLE_ENTITY,
      {
        success: false,
        error: [constant.errorMsg.InvalidFileType],
      }
    )
  }

  // file size
  const blobSizeInBytes = blobData.length;
  // 10 MB file size check
  const maxSizeInBytes = constant.fileMaxSizeInBytes
  if (blobSizeInBytes > maxSizeInBytes) {
    throw new CustomError(
      constant.errorMsg.SIZE,
      HttpStatusCodes.UNPROCESSABLE_ENTITY,
      {
        success: false,
        error: [constant.errorMsg.SIZE],
      }
    )
  }

  // invalid topic
  const columnsToCheck = ['First Name','Last Name'];
  const columnsExist = csvData.some(row =>
    columnsToCheck.every(column => row.hasOwnProperty(column))
  );

  if (!columnsExist) {
    throw new CustomError(
      constant.errorMsg.InvalidTopic,
      HttpStatusCodes.UNPROCESSABLE_ENTITY,
      {
        success: false,
        error: [constant.errorMsg.InvalidTopic],
      }
    )
  }
}

const validationcountresult = (combinedErrorResult) => {
  const errortypejoi = constant.validationErrorTypebox
  const validationCounts = {};
  if (combinedErrorResult) {
    combinedErrorResult.forEach((recordmessage) => {
      const errorMessages = recordmessage['Error Description'].split(',');
      const matchedValidationNames = new Set();
      let matchFound = false; // Flag to check if a match was found

      errorMessages.forEach((message) => {
        errortypejoi.forEach((validationObjectName) => {
          const validationObject = constant[validationObjectName];
          Object.entries(validationObject).forEach(([key, value]) => {
            // Check if the message includes the value and the validation has not been counted already
            if (message.includes(value) && !matchedValidationNames.has(validationObjectName)) {
              const validationName = validationObjectName;
              // Mark this validation object as counted for this record
              matchedValidationNames.add(validationObjectName);
              // Increment the count for the validation object
              if (!validationCounts[validationName]) {
                validationCounts[validationName] = 1;
              } else {
                validationCounts[validationName] += 1;
              }
              matchFound = true; // A match has been found for this message
            }
          });
        });
      });

      // If no matches were found for this record, increment the counter for invalidInputJoiValidation
      if (!matchFound) {
        if (!validationCounts.invalidInputJoiValidation) {
          validationCounts.invalidInputJoiValidation = 1;
        } else {
          validationCounts.invalidInputJoiValidation += 1;
        }
      }
    });
    return validationCounts
  }
  return {}


}


const getUserInfoData = async (clientId, userInfoUId) => {
  try {
    const results = await sequelize.query(
      'EXEC [usp_getuserinfotemplatedata_v1] @clientUId=:clientId, @UserInfoUId=:userInfoUId',
      {
        replacements: { clientId, userInfoUId },
        type: Sequelize.QueryTypes.RAW,
      }
    )
    let result = null
    if (results?.[0]?.[0]?.Output_JSON) {
      result = JSON.parse(results[0][0].Output_JSON)
    }
    return result
  } catch (error) {
    console.error(error)
    throw error
  }
}

const masterDataWriting = async (blobData, clientId) => {
  try {
    const results = await sequelize.query(
      'EXEC [usp_getuserinfotemplatemasterdata] @clientUId=:clientId',
      {
        replacements: { clientId },
        type: Sequelize.QueryTypes.RAW,
      }
    )
    let result = null
    const workbookTemplate = await XlsxPopulate.fromDataAsync(blobData)
    // Writing the master data
    const masterDataSheet = workbookTemplate.sheet('masterData')
    let masterDataIndex = 2

    // clientName and clientId
    masterDataSheet
      .cell(`G${masterDataIndex}`)
      .value(results?.[0]?.[0]?.clientName)
    masterDataSheet
      .cell(`H${masterDataIndex}`)
      .value(results?.[0]?.[0]?.clientId)

    if (results?.[0]?.[0]?.Output_JSON) {
      result = JSON.parse(results[0][0]?.Output_JSON)
      if (result?.length > 0) {
        // Program and Project
        result?.forEach((item) => {
          masterDataSheet.cell(`C${masterDataIndex}`).value(item?.Program)
          masterDataSheet.cell(`D${masterDataIndex}`).value(item?.Project)
          masterDataIndex++
        })
      }
    }
    return await workbookTemplate.outputAsync()

  } catch (error) {
    console.error(error)
    throw error
  }
}

const userTemplateExport = async ({ clientId, userInfoUId }) => {
  try {
    let fileBuffer = await redis.get(userinfoTemplateRedisKey(clientId), {
      returnBuffers: true,
    })

    if (!fileBuffer) {
      // Get User data from DB
      const data = await getUserInfoData(clientId, userInfoUId)

      const clientName = await sequelize.query(
        constant.CLIENT_NAME_QUERY,
        {
          replacements: { clientId, rowStatusId: constant.RowStatusId },
          type: sequelize.QueryTypes.RAW,
        }
      )

    const headerName = `${clientName[0][0].name} | ${constant.UserTemplateName.split('.')?.[0]} | File Downloaded ${moment().format(dateFormat)}`
      
      // Instance of blob storage
      const blobServiceClient = getBlockBlobClient()

      // Get template file on blob storage
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )

      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(constant.UserTemplateName)

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
      // Master data writing on template file
      const blobWithMasterData = await masterDataWriting(blobData, clientId)
      const workbookTemplate =
        await XlsxPopulate.fromDataAsync(blobWithMasterData)

      // Access the desired sheet
      const templateSheet = workbookTemplate.sheet('Template')

      const dataIndex = 6

      templateSheet.cell(headerTitleRange).value(headerName)

      if (data && data.length > 0) {
        const rangeData = templateSheet.range(
          `C${dataIndex}:J${data.length + dataIndex}`
        )
        rangeData.value(map(data, values))
      }

      // Save the updated workbook
      fileBuffer = await workbookTemplate.outputAsync()
      redis.set(userinfoTemplateRedisKey(clientId), fileBuffer)
    }

    return { fileBuffer }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const insertUserinfoTemplateBulkDownloadHistory = async (
  clientUId,
  type,
  transactionType,
  userInfoUId
) => {
  // add download entry in bulk history table
  const activeRowStatusUId = constant.ActiveStatusUId
  await sequelize.query(
    `    
    INSERT INTO BulkHistory
    (ClientUId, FileName, Type, TransactionType, RecordsCount, Status, CreatedBy)
    SELECT
      c.ClientUId,
      NULL as FileName,
      :type as Type,
      :transactionType as TransactionType,
      count(*) as RecordsCount,
      'SUCCESS' as Status,
      :userInfoUId as CreatedBy
    FROM Client c 
    LEFT JOIN UserRoleMap UM ON UM.ClientUId = c.ClientUId AND UM.RowStatusUId = :activeRowStatusUId
    WHERE c.ClientUId = :clientUId AND c.RowStatusUId = :activeRowStatusUId
    GROUP BY c.ClientUId`,
    {
      replacements: {
        type,
        transactionType,
        userInfoUId,
        activeRowStatusUId,
        clientUId,
      },
    }
  )
}

module.exports = {
  bulkUploadData,
  userTemplateExport,
  insertUserinfoTemplateBulkDownloadHistory,
  getUserInfoData,
  masterDataWriting,
}