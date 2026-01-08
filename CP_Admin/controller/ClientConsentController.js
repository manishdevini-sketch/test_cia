const { getBlockBlobClient, streamToBuffer } = require('../utils/blob-client')
const XlsxPopulate = require('xlsx-populate')
const csvtojson = require('csvtojson')
const constant = require('../config/constant')
const { dataValidationSchemaClientConsent } = require('../utils/joi-validation')
const { CustomError,HttpStatusCodes } = require('@cp/common')
const { transformKeys, isJSONValid } = require('../utils/utils')
const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')

async function validateData(csvData) {
  const validationSchema = dataValidationSchemaClientConsent()
 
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
      const filterData = csvData.filter(
        (value) =>
          value[constant.ClientConsentFields.industry] ==
            data[constant.ClientConsentFields.industry] &&
          value[constant.ClientConsentFields.clientName] ==
            data[constant.ClientConsentFields.clientName] &&
          value[constant.ClientConsentFields.dataSource] ==
            data[constant.ClientConsentFields.dataSource]
      )
      if (filterData.length >= 2) {
        data['Error Description'] = `Duplicate records are found`
        validationFailedRecords.push(data)
      } else {
        validationPassedRecords.push(data)
      }
    }
  })
 
  return {
    validationPassedRecords,
    validationFailedRecords,
  }
}
 
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
 
const bulkUpload = async (csvData, UserInfoUID, fileName = '') => {
  try {
    // Creating the json from csv data
    const jsonArray = JSON.stringify(csvData)
    const finalJson = JSON.parse(jsonArray)
 
    const modifiedArray = finalJson.map(transformKeys) // JOSN validation
 
    const newArray = modifiedArray.map((obj) => {
      const newObj = {
        ...obj,
      }
      newObj.Comments =
        newObj.Comments == null || newObj.Comments == ''
          ? null
          : newObj.Comments
      newObj.ClientId =
        newObj.ClientId == '' || newObj.Comments == null
          ? null
          : newObj.ClientId
      return newObj
    })
 
    const updatedJSON = JSON.stringify(newArray)
 
    if (!isJSONValid(updatedJSON)) {
      throw new CustomError(`Payload not in JSON format`, 422, {
        success: false,
        error: constant.errorMsg.INVALID,
      })
    } else {
      // if it is valid json we are calling Stored procedure
      await executeStoredProcedure(updatedJSON, UserInfoUID)
    }
  } catch (error) {
    console.error(`Data Consent Bulk insert error: ${error}`)
    throw error
  }
}
 
async function executeStoredProcedure(updatedJSON, UserInfoUID) {
  let results
  let retryAttempt = 1
  const maxRetries = 3
 
  while (retryAttempt <= maxRetries) {
    try {
      results = await sequelize.query(
        'EXEC [usp_dataconsentsbulkupload] @JsonCsvData=:updatedJSON, @userInfoId=:UserInfoUID',
        {
          replacements: {
            updatedJSON,
            UserInfoUID,
          },
          type: sequelize.QueryTypes.RAW,
        }
      )
      if (!results[0][0].error) {
        // No error, break out of the loop
        return results
      } else {
        // Introduce a delay before the next attempt
        await delay(500)
      }
    } catch (error) {
      console.error(
        `Error during attempt ${retryAttempt}: ${error.message}`,
 
        // Introduce a delay before the next attempt
        await delay(500)
      )
    }
    retryAttempt++
  }
  // Error handling in stored procedure
  const error = JSON.parse(results[0][0].error)
  if (error[0].status === 422) {
    throw new CustomError(error[0].message, error[0].status, {
      success: false,
      error: error[0].message,
    })
  } else {
    throw new CustomError(error[0].message, error[0].status, {
      success: false,
      error: constant.errorMsg.MSG500,
    })
  }
}
 
const clientConsentBulkUploadData = async (fileName, userInfoUId, fileProcessingDetailId) => {
  try {
    const blobServiceClient = getBlockBlobClient()
    const containercsvDownloadClient = blobServiceClient.getContainerClient(
      constant.CONTAINER_NAMES.New
    )
    const blockBlobCSVDownloadClient =
      containercsvDownloadClient.getBlockBlobClient(fileName)
    const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
 
    const csvString = Buffer.from(blobData).toString('utf-8')
    let csvData = (await csvtojson().fromString(csvString)) ?? [];
    csvData = csvData.filter(obj =>
      !Object.values(obj).every(value => value === '' || value === null)
    );
 
   
 
    await uploadValidation(
      blobData,
      fileName,
      csvData
    );
// update status to validating in db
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
 
    const combinedErrorResult = [...validatedData.validationPassedRecords, ...validatedData.validationFailedRecords]
    const countresult = validationcountresult(invalidRecords)
   
    let errorRecordsBlobName = ''
    let formattedArray
    // Calling Stored procedure for Bulk insert incase 0 invalid records
    if (Object.keys(countresult).length === 0) {
 
    if (validRecords.length > 0 && invalidRecords.length === 0) {
 
      // update status to processing in db
      await sequelize.query(
        `update [dbo].[AdminFileProcessingDetail] set ProgressIndicator='Processing' where AdminFileProcessingDetailUId=:fileProcessingDetailId`,
        {
          replacements: { fileProcessingDetailId },
          type: Sequelize.QueryTypes.RAW,
        },
      );
 
      await bulkUpload(validRecords, userInfoUId, fileName)
 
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
        console.error(`File move failed.`)
      }
    }
    return {
      success: true,
      totalRecord: csvData.length,
    }
  }
  else{
    if (invalidRecords.length > 0) {
     
      errorRecordsBlobName =
        fileName.split('.')[0] + '_BulkUpload_error' + '.xlsm'
      const ciTemplateContainerClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )
      const blockBlobCITemplateClient =
        ciTemplateContainerClient.getBlockBlobClient(
          constant.ClientConsentTemplate
        )
      const errorContainerClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Error
      )
      const blockBlobErrorClient =
        errorContainerClient.getBlockBlobClient(errorRecordsBlobName)
      const response = await blockBlobCITemplateClient.download()
      const buffer = await streamToBuffer(response.readableStreamBody)
      // Load the template using xlsx-populate
      const workbook = await XlsxPopulate.fromDataAsync(buffer)
 
      // Access the desired sheet of the Excel template
      const sheet = workbook.sheet('Template')
 
      combinedErrorResult.forEach((data, rowIndex) => {
        Object.keys(data).forEach((columnName, colIndex) => {
          sheet.cell(rowIndex + 3, colIndex + 2).value(data[columnName])
        })
      })
 
      // Save the updated workbook
      const updatedBuffer = await workbook.outputAsync()
 
      // Upload the updated Excel copy to the destination container
      await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)
 
      const validationMessages = constant.validationErrorComment
     
        formattedArray = Object.entries(countresult)
        .filter(([key]) => validationMessages[key])
        .map(([key, count]) => {
          const stringerror = `row(s) ${validationMessages[key]}`
          return `${count} ${stringerror}`;
        });
 
    }
    return {
      success: false,
      totalRecord: csvData.length,
      errorFileName: invalidRecords.length > 0 ? errorRecordsBlobName : null,
      error: invalidRecords.length > 0 ? formattedArray : null,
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
  const columnsToCheck = ['Date consent given', 'Time consent given'];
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
 
const clientConsentGetAllData = async () => {
  try {
    // Get data from DB
    const consentData = await getConsentData()
    // Instance of blob storage
    const blobServiceClient = getBlockBlobClient()
    // Get template file on blob storage
    const containerCsvDownloadClient = blobServiceClient.getContainerClient(
      constant.CONTAINER_NAMES.Template
    )
    const blockBlobCSVDownloadClient =
      containerCsvDownloadClient.getBlockBlobClient(
        constant.DataConsentTemplateName
      )
 
    const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
 
    // Data writing on template file
 
    const workbookTemplate = await XlsxPopulate.fromDataAsync(blobData)
 
    // Access the desired sheet
    const templateSheet = workbookTemplate.sheet('Template')
 
    // Indexes to write on sheet
 
    consentData.forEach((data, rowIndex) => {
      Object.keys(data).forEach((columnName, colIndex) => {
        templateSheet.cell(rowIndex + 3, colIndex + 2).value(data[columnName])
      })
    })
 
    // Save the updated workbook
    const fileBuffer = await workbookTemplate.outputAsync()
 
    return { fileBuffer }
  } catch (error) {
    console.error(error)
    throw error
  }
}
 
const getConsentData = async () => {
  try {
    const results = await sequelize.query(
      `SELECT
        c.clientUId,
        c.name,
        c.industry,
        dc.consent,
        FORMAT(dc.consentGivenDate, 'MM/dd/yyyy') AS ConsentGivenDate,
        LTRIM(RTRIM(CAST(dc.consentGivenTime AS CHAR))) AS ConsentGivenTime,
        FORMAT(dc.consentValidDate, 'MM/dd/yyyy') AS ConsentValidDate,
        LTRIM(RTRIM(CAST(dc.consentValidTime AS CHAR))) AS ConsentValidTime,
        dc.consentProvider,
        dc.dataSource,
        dc.inputBy,
        dc.comments
      FROM DataConsent AS dc
      INNER JOIN Client AS c
        ON dc.ClientUId = c.ClientUId
      WHERE
        c.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        AND dc.RowStatusUId = '00100000-0000-0000-0000-000000000000'`,
      {
        type: sequelize.QueryTypes.RAW,
      }
    );
 
    return results[0];
  } catch (error) {
    console.error(error);
    throw error;
  }
};
 
 
const insertDataConsentBulkDownloadHistory = async (
  type,
  transactionType,
  userInfoUId
) => {
  // add download entry in bulk history table
  const activeRowStatusUId = constant.ActiveStatusUId
  await sequelize.query(
    `    
    INSERT INTO BulkHistory
    (Type,TransactionType,RecordsCount,Status,CreatedBy)
    SELECT
      Type = '${type}',
      TransactionType = '${transactionType}',
      count(*) as RecordsCount,
      Status='SUCCESS',
      CreatedBy='${userInfoUId}'
    FROM DataConsent AS dc
    INNER JOIN Client AS c ON dc.ClientUId = c.ClientUId
    WHERE c.RowStatusUId = '${activeRowStatusUId}'
    AND dc.RowStatusUId = '${activeRowStatusUId}'
  `,
    {
      type: sequelize.QueryTypes.RAW,
    }
  )
}
 
module.exports = {
  clientConsentBulkUploadData,
  clientConsentGetAllData,
  insertDataConsentBulkDownloadHistory,
}