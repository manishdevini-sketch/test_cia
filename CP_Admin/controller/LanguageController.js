const {
  getBlobService,
  getBlockBlobClient,
  streamToBuffer,
} = require('../utils/blob-client')
const XlsxPopulate = require('xlsx-populate')
const csvtojson = require('csvtojson')
const constant = require('../config/constant')
const {
  CustomError,
  BadRequestError,
  DataNotFound,
  InternalError,
  customJoi,
  HttpStatusCodes
} = require('@cp/common')
const {
  transformKeys,
  isJSONValid,
  containsDisallowedChars,
} = require('../utils/utils')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { languageTemplateRedisKey } = require('../utils/redis-key')
const { joiErrMsg, ActiveStatusUId,invalidInputJoiValidation,missingValueJoiValidation,exceedCharacters } = require('../config/constant')
const { isEmpty } = require('lodash')
const moment = require('moment');
const { Sequelize } = require('sequelize')

const dateFormat = 'DD-MMM-YYYY'
const headerTitleRange = 'A1'

const validationSchema = customJoi.object({
  ID: customJoi
    .string()
    .guid({ version: 'uuidv4' })
    .empty('')
    .optional()
    .messages({
      'string.guid': 'ID' + joiErrMsg.invalidUId,
    }),
  Language: customJoi
    .string()
    .restrictedCharacter()
    .required()
    .max(100)
    .messages({
      'any.required': 'Language is required',
      'string.max': 'Language' + joiErrMsg.exceed100Char,
    }),
  'Error Description': customJoi
    .string()
    .restrictedCharacter()
    .allow(null, '')
    .optional()
    .max(2000),
})

const validationSchema3 = customJoi.object({
  ID: customJoi
    .string()
    .guid({ version: 'uuidv4' })
    .empty('')
    .optional()
    .messages({
      'string.guid': 'ID' + invalidInputJoiValidation.notValidValue,
    }),
  Language: customJoi
    .string()
    .restrictedCharacter()
    .required()
    .max(100)
    .pattern(constant.Pipecharactervalue)
    .messages({
      'any.required': 'Language' + missingValueJoiValidation.requireField,
      'string.empty': 'Language' + missingValueJoiValidation.requireField,
      'string.max': 'Language' + exceedCharacters.limit100Char,
      'string.pattern.base': 'Language:' + invalidInputJoiValidation.restrictedCharacter
    }),
  Status: customJoi.string().required().valid('Active').messages({
    'any.only': invalidInputJoiValidation.invalidCharacterInDropdown,
    'any.required':
      'Status' +
      missingValueJoiValidation.requireField,
  }),
  'Error Description': customJoi
    .string()
    .restrictedCharacter()
    .allow(null, '')
    .optional()
    .max(2000),
})

async function validateData(csvData, clientId) {
  const tableData = await sequelize.query(
    `select LanguageName, RowStatusUId from ClientLanguageMap where ClientUId=:clientId`,
    {
      replacements: { clientId },
      type: sequelize.QueryTypes.RAW,
    }
  )

  const validationFailedRecords = []
  const validationPassedRecords = []

  const tableDataMap = tableData[0].reduce((map, item) => {
    map[item.LanguageName?.toLowerCase()] = item.RowStatusUId
    return map
  }, {})

  for (const data of csvData) {
    let errorDescription = ''

    if (containsDisallowedChars(data.Language, constant.DISALLOWED_CHARS)) {
      errorDescription =
        'Text & numeric values are allowed along with special characters except  < > = *  ` % & # Alt+Enter [ ] \\'
    }

    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    })

    if (validationResult.error) {
      data[constant.dataError] = getValidationErrorDescription(validationResult)
      validationFailedRecords.push(data)
      continue
    }
    const langConst = 'Language'
    const languageKey = data.Language?.toLowerCase()
    const rowStatusUId = tableDataMap[languageKey]
    const matchingLanguageObj = tableData[0].some(
      (e) => e.LanguageName?.toLowerCase() === data.Language?.toLowerCase()
    )

    const isNotUniqueLanguage = data[langConst]
      ? matchingLanguageObj
      : !data[langConst] &&
        tableData[0].some(
          (e) => e.LanguageName?.toLowerCase() === data.Language?.toLowerCase()
        ) &&
        rowStatusUId === ActiveStatusUId

    const isRowStatusUIdValid = rowStatusUId !== ActiveStatusUId

    if (isNotUniqueLanguage) {
      errorDescription = `${data.Language} is not unique`
      validationFailedRecords.push(data)
    } else if (isRowStatusUIdValid) {
      validationPassedRecords.push(data)
    }

    data[constant.dataError] = errorDescription
  }

  return {
    validationPassedRecords,
    validationFailedRecords,
  }
}

function getValidationErrorDescription(validationResult) {
  return validationResult.error?.details
    ? validationResult.error?.details.map((error) => error.message).join(', ')
    : 'One or More mandatory field is empty or invalid'
}

async function validateDataV2(csvData, clientId) {
  const tableData = await sequelize.query(
    `
    SELECT 
      ClientLanguageMapUId, 
      LanguageName
    FROM ClientLanguageMap 
    WHERE ClientUId=:clientId 
    AND RowStatusUId=:rowStatusUId
  `,
    {
      replacements: {
        clientId,
        rowStatusUId: constant.ActiveStatusUId,
      },
      type: sequelize.QueryTypes.RAW,
    }
  )

  const validationFailedRecords = []
  const validationPassedRecords = []

  for (const data of csvData) {
    validateDataRecord(
      data,
      tableData,
      validationFailedRecords,
      validationPassedRecords
    )
  }

  return {
    validationPassedRecords,
    validationFailedRecords,
  }
}

function validateDataRecord(
  data,
  tableData,
  validationFailedRecords,
  validationPassedRecords
) {
  let errorDescription = null

  if (containsDisallowedChars(data.Language, constant.DISALLOWED_CHARS)) {
    errorDescription =
      'Text & numeric values are allowed along with special characters except < > = * ` % & # Alt+Enter [ ] \\'
  }

  const { error } = validationSchema.validate(data, { abortEarly: false })

  if (error) {
    errorDescription = error.details
      ? error.details.map((e) => e.message).join(', ')
      : 'One or More mandatory fields is empty or invalid'
    validationFailedRecords.push(data)
  }

  const isNotUniqueLanguage = tableData[0].some(
    (e) =>
      // Inserting a new language and the language already exists in ClientLanguageMap
      (isEmpty(data.ID) &&
        e.LanguageName?.toLowerCase() === data.Language?.toLowerCase()) ||
      // Updating an record to a different language but the language already exists in ClientLanguageMap
      (!isEmpty(data.ID) &&
        e.ClientLanguageMapUId?.toLowerCase() !== data.ID?.toLowerCase() &&
        e.LanguageName?.toLowerCase() === data.Language?.toLowerCase())
  )

  if (isNotUniqueLanguage) {
    if (!errorDescription) errorDescription = `${data.Language} is not unique`
    validationFailedRecords.push(data)
  } else {
    validationPassedRecords.push(data)
  }

  data[constant.dataError] = errorDescription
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
      throw new BadRequestError(`Payload not in JSON format`)
    } else {
      // if it is valid json we are calling Stored procedure
      await executeStoredProcedure(
        csvData,
        updatedJSON,
        clientId,
        UserInfoUID,
        fileName
      )
    }
  } catch (error) {
    console.error(`Language Bulk insert error: ${error}`)
    throw error
  }
}

const bulkUploadV2 = async (csvData, UserInfoUID, clientId, fileName = '') => {
  try {
    let results;
    // Creating the json from csv data
    const jsonArray = JSON.stringify(csvData)

    const finalJson = JSON.parse(jsonArray)

    const modifiedArray = finalJson.map(transformKeys)

    const updatedJSON = JSON.stringify(modifiedArray)

    if (!isJSONValid(updatedJSON)) {
      throw new BadRequestError(`Payload not in JSON format`)
    } else {
      // if it is valid json we are calling Stored procedure
      results = await executeStoredProcedureV2(
        csvData,
        updatedJSON,
        clientId,
        UserInfoUID,
        fileName
      ) 
      if (results[0][0].Output_JSON) {
        // No error, break out of the loop
        return results
      } 
      else if (results[0][1]?.error)
      {
        const errorString = results[0][1]?.error;
        const errorArray = JSON.parse(errorString);
        if (errorArray.length > 0) {
          return {error:errorArray[0].message}
        }
      }else {
        // Introduce a delay before the next attempt
        await delay(500)
      }
    }
   } catch (error) {
      console.error(`Error : ${error.message}`)
      // Introduce a delay before the next attempt
      await delay(500);
      throw new CustomError(error.message, 500, {
        success: false,
        error:error.message,
      })  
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
        'EXEC [usp_lanugagebulkupload] @JsonCsvData=:updatedJSON, @ClientUId=:clientId, @UserInfoUId=:UserInfoUID, @FileName=:fileName, @ValidRecords=:validRecords',
        {
          replacements: {
            updatedJSON,
            clientId,
            UserInfoUID,
            fileName,
            validRecords,
          },
          type: sequelize.QueryTypes.RAW,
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
  }
  const [error] = JSON.parse(results[0][0].error)
  if (error.status === 500) {
    throw new InternalError(error.message)
  } else {
    throw new CustomError(
      error.message,
      error.status,
      {
        success: false,
        error: error.message,
      },
      error.status
    )
  }
}

async function executeStoredProcedureV2(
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
  let message

  while (retryAttempt <= maxRetries) {
    try {
      results = await sequelize.query(
        'EXEC [usp_lanugagebulkupload_v2] @JsonCsvData=:updatedJSON, @ClientUId=:clientId, @UserInfoUId=:UserInfoUID, @FileName=:fileName, @ValidRecords=:validRecords',
        {
          replacements: {
            updatedJSON,
            clientId,
            UserInfoUID,
            fileName,
            validRecords,
          },
          type: sequelize.QueryTypes.RAW,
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
      message = error.message
      // Introduce a delay before the next attempt
      await delay(500)
    }

    retryAttempt++
  }
  throw new CustomError(
    message,
    500,
    {
      success: false,
      error: message,
    }
  )
}

const bulkUploadData = async (fileName, clientId, userInfoUId) => {
  try {
    const blobServiceClient = getBlockBlobClient()
    const containercsvDownloadClient = blobServiceClient.getContainerClient(
      constant.CONTAINER_NAMES.New
    )
    const blockBlobCSVDownloadClient =
      containercsvDownloadClient.getBlockBlobClient(fileName)
    const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()

    const blobSizeInBytes = blobData.length
    // 10 MB file size check
    const maxSizeInBytes = 10 * 1024 * 1024
    if (blobSizeInBytes > maxSizeInBytes) {
      // TODO: 400- change BAdrequest
      throw new CustomError(constant.errorMsg.SIZE, 422, {
        success: false,
        error: constant.errorMsg.SIZE,
      })
    }
    const csvString = Buffer.from(blobData).toString()
    const csvData = (await csvtojson().fromString(csvString)) ?? []

    const validatedData = await validateData(csvData, clientId)
    // Filtering valid records
    const validRecords = validatedData.validationPassedRecords
    const invalidRecords = validatedData.validationFailedRecords
    let errorRecordsBlobName = ''
    // Calling Stored procedure for Bulk insert incase 0 invalid records
    if (invalidRecords.length === 0) {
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
        console.error(`File move failed.`)
      }
    } else if (invalidRecords.length > 0) {
      errorRecordsBlobName = fileName.split('.')[0] + '.xlsm'
      const ciTemplateContainerClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )
      const blockBlobCITemplateClient =
        ciTemplateContainerClient.getBlockBlobClient(
          constant.LanguageTemplateName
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

      invalidRecords.forEach((data, rowIndex) => {
        Object.keys(data).forEach((columnName, colIndex) => {
          sheet.cell(rowIndex + 3, colIndex + 2).value(data[columnName])
        })
      })

      // Save the updated workbook
      const updatedBuffer = await workbook.outputAsync()

      // Upload the updated Excel copy to the destination container
      await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)
    }

    if (invalidRecords.length === 0) {
      // Reset cache for download template endpoint.
      redis.del(languageTemplateRedisKey(clientId))
    }

    return {
      message: invalidRecords.length === 0 ? `Success` : `Failed`,
      errorFileName: invalidRecords.length > 0 ? errorRecordsBlobName : null,
    }
  } catch (error) {
    throw error
  }
}

const bulkUploadDataV2 = async (fileName, clientId, userInfoUId) => {
  try {
    const blobService = getBlobService()
    const blobData = blobService.getBlobFromContainer(
      constant.CONTAINER_NAMES.New,
      fileName
    )

    const { contentLength } = await blobData.getProperties()
    const maxSizeInBytes = 10 * 1024 * 1024
    // 10 MB file size check
    if (contentLength > maxSizeInBytes) {
      throw new CustomError(constant.errorMsg.SIZE, 422, {
        success: false,
        error: constant.errorMsg.SIZE,
      })
    }

    const csvString = (await blobData.downloadToBuffer()).toString('utf8')
    const csvData = (await csvtojson().fromString(csvString)) ?? []

    const {
      validationPassedRecords: validRecords,
      validationFailedRecords: invalidRecords,
    } = await validateDataV2(csvData, clientId)

    if (validRecords.length > 0) {
      await bulkUploadV2(validRecords, userInfoUId, clientId, fileName)
      await blobService.moveBlobToCompletedContainer(fileName, blobData)
      redis.del(languageTemplateRedisKey(clientId))
    }

    const errorFileName =
      invalidRecords.length > 0
        ? await blobService.generateErrorFileInErrorContainer(
            fileName,
            constant.LanguageTemplateName,
            invalidRecords
          )
        : null

    return {
      success: validRecords.length > 0,
      totalRecordToBeInserted: validRecords.length + invalidRecords.length,
      totalRecordInserted: validRecords.length,
      totalFailedInserted: invalidRecords.length,
      errorFileName,
    }
  } catch (error) {
    console.log('error',error)
    throw error
  }
}

const bulkUploadDataV3 = async (fileName, clientId, context, fileProcessingDetailId) => {
  try {
    const blobService = getBlobService()
    const blobData = blobService.getBlobFromContainer(
      constant.CONTAINER_NAMES.New,
      fileName
    )

    const clientLanguageMapUIdData = await sequelize.query(
      'select ClientLanguageMapUId from ClientLanguageMap where ClientUId=:clientId and rowstatusuid=:rowStatus',
      {
        replacements: {
          clientId,
          rowStatus: constant.RowStatusId,
        },
        type: sequelize.QueryTypes.SELECT,
      },
    );

    const csvString = (await blobData.downloadToBuffer()).toString('utf8')
    let csvData = (await csvtojson().fromString(csvString)) ?? [];
    csvData = csvData.filter(obj =>
      !Object.values(obj).every(value => value === '' || value === null)
    )
    

    await uploadValidation(
      blobData,
      fileName,
      csvData,
      clientLanguageMapUIdData
    );
    // update status to validating in db
    await sequelize.query(
      `update [dbo].[AdminFileProcessingDetail] set ProgressIndicator='Validating' where AdminFileProcessingDetailUId=:fileProcessingDetailId`,
      {
        replacements: { fileProcessingDetailId },
        type: Sequelize.QueryTypes.RAW,
      },
    );

    const failedToDeactivateRecordsFromSp = [];
    let {
      validationPassedRecords: validRecords,
      validationFailedRecords: invalidRecords,
      deactiveInvalidRecords,
      totalRecordsToBeDeactivated,
    } = await validateDataV3(csvData, clientId)
    const combinedErrorResult = [...invalidRecords, ...deactiveInvalidRecords]
    const combinedErrorFileValues = [...invalidRecords, ...deactiveInvalidRecords, ...validRecords, ...totalRecordsToBeDeactivated]

    
    const countresult = validationcountresult(combinedErrorResult)
    
    if (Object.keys(countresult).length === 0) {
    if (totalRecordsToBeDeactivated.length > 0) {
      await sequelize.query(
        `update [dbo].[AdminFileProcessingDetail] set ProgressIndicator='Processing' where AdminFileProcessingDetailUId=:fileProcessingDetailId`,
        {
          replacements: { fileProcessingDetailId },
          type: sequelize.QueryTypes.RAW,
        },
      );
      const jsonArray = JSON.stringify(totalRecordsToBeDeactivated);
      const finalJson = JSON.parse(jsonArray);

      const modifiedArray = finalJson.map(transformKeys);
      const newArray = fillEmptyIds(modifiedArray);
      const updatedJSON = JSON.stringify(newArray);

      if (!isJSONValid(updatedJSON)) {
        throw new CustomError(`Payload not in JSON format`, 422, {
          success: false,
          error: constant.errorMsg.INVALID,
        });
      }

      const resultsForSoftDelete = await executeSoftDeleteStoredProcedure(
        updatedJSON,
        context.userInfoUId,
        clientId,
        fileName
      );
     resultsForSoftDelete[0].forEach((data)=> {
      if(data?.ValidationError){
        failedToDeactivateRecordsFromSp.push(data)
      }
     })
     if(failedToDeactivateRecordsFromSp.length>0){
      failedToDeactivateRecordsFromSp.forEach((data) => {
        data.Status = 'Deactive';
        data[constant.ERR_DESC] = data.ValidationError;
        delete data.ValidationError;
        invalidRecords.push(data);
      });
    }
    }

    if (deactiveInvalidRecords.length > 0) {
      deactiveInvalidRecords.forEach((data) => {
        data.Status = 'Deactive';
      });
      invalidRecords = [...deactiveInvalidRecords, ...invalidRecords];
    }

    if (validRecords.length > 0) {
      const bulkuploadresponse = await bulkUploadV2(validRecords, context.userInfoUId, clientId, fileName)
      if (bulkuploadresponse?.error)
        {
          throw new CustomError(bulkuploadresponse?.error, 422, {
            success: false,
            error: bulkuploadresponse?.error,
          })
        }
    }
    await blobService.moveBlobToCompletedContainer(fileName, blobData)
    
    await redis.flushAll();
    console.log("All values are flushed");  

    return {
      success: true,
      totalRecord: csvData.length,
    }
  }
  else {
    const errorFileName =
      invalidRecords.length > 0
        ? await processLanguageErrorFilev3(
            clientId,
            fileName,
            combinedErrorFileValues,
            context.email
          )
        : null
      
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
        errorFileName,
      };
    }
  } catch (error) {
    console.log('error',error)
    throw error
  }
}

const uploadValidation = async (blobData, fileName, csvData, clientLanguageMapUIdData) => {

  const parts = fileName.split('.');
  const fileExtension = parts[parts.length - 1]?.toLowerCase();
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
  const { contentLength } = await blobData.getProperties()
  // 10 MB file size check
  const blobSizeInBytes = contentLength;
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
  const columnsToCheck = ['Language'];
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

  if (csvData?.length > 0) {
    const isAllIdsMatched = csvData.every((csvRow) => {
      // Skip rows without an 'ID'
      if (!csvRow.ID) return true;

      // Check if the 'ID' matches any Level04uid in commsData
      return clientLanguageMapUIdData?.some((data) => data.ClientLanguageMapUId === csvRow.ID);
    });

    // If any ID is unmatched, throw an error
    if (!isAllIdsMatched) {
      throw new CustomError(
        constant.errorMsg.InvalidCompany,
        HttpStatusCodes.UNPROCESSABLE_ENTITY,
        {
          success: false,
          error: [constant.errorMsg.InvalidCompany],
        }
      )
    }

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



async function executeSoftDeleteStoredProcedure(
  totalRecordsToBeDeactivated,
  UserInfoUID,
  clientId,
  fileName
) {
  let results;
  let retryAttempt = 1;
  const maxRetries = 3;
  let message;

  while (retryAttempt <= maxRetries) {
    try {
      results = await sequelize.query(
        'EXEC [usp_deactivatelanguagebulkupload] @JsonData=:totalRecordsToBeDeactivated, @UserInfoUId=:UserInfoUID, @ClientUId=:clientId, @FileName=:fileName',
        {
          replacements: {
            totalRecordsToBeDeactivated,
            UserInfoUID,
            clientId,
            fileName,
          },
          type: sequelize.QueryTypes.RAW,
        }
      );

      if (results.length > 0) {
        return results;
      }
    } catch (error) {
      console.error(`Error during attempt ${retryAttempt}: ${error.message}`);
      message = error.message;
      await delay(500);
    }
    retryAttempt++;
  }

  if (!results) {
      throw new CustomError(message, 500, {
        success: false,
        error: message,
      })
    }
}

const getLanguageDownloadData = async (clientUId) => {
  try {
    const result = await sequelize.query(
      `
         SELECT ClientLanguageMapUId, LanguageName FROM ClientLanguageMap
         WHERE ClientUId = :clientUId AND RowStatusUId=:rowStatusUId
         ORDER BY LanguageName
       `,
      {
        replacements: {
          clientUId,
          rowStatusUId: constant.ActiveStatusUId,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )

    if (!result.length) {
      throw new DataNotFound()
    }

    return result[0]
  } catch (error) {
    if (error.status == 404) {
      throw new DataNotFound()
    }
    throw new InternalError(error.message)
  }
}

const fillEmptyIds = (data) => {
  const defaultId = '00000000-0000-0000-0000-000000000000';

  return data.map(item => {
    return { 
      ...item, 
      ID: item.ID || defaultId
    };
  });
}

const templateExport = async (clientUId) => {
  try {
    let file = await redis.get(languageTemplateRedisKey(clientUId), {
      returnBuffers: true,
    })

    const clientName = await sequelize.query(
      `select name from client where clientuid=:clientUId and rowstatusuid=:activeStatusUId`,
      {
        replacements: {
          clientUId,
          activeStatusUId: constant.ActiveStatusUId,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )

    if (!file) {
      const masterDataIndex = 2
      const data = await getLanguageDownloadData(clientUId)

      const blobService = getBlobService()
      const blockBlobCSVDownloadClient = blobService.getBlobFromContainer(
        constant.CONTAINER_NAMES.Template,
        constant.LanguageTemplateName
      )

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
      const workbookTemplate = await XlsxPopulate.fromDataAsync(blobData)

      const sheet = workbookTemplate.sheet('Template')

      // Access Master sheet
      const masterSheet = workbookTemplate.sheet('masterData')

      masterSheet.cell(`A${masterDataIndex}`).value(clientName[0][0].name)

      let row = 3

      data.forEach((d) => {
        sheet.row(row).cell('B').value(d.ClientLanguageMapUId)
        sheet.row(row).cell('C').value(d.LanguageName)
        row++
      })

      file = await workbookTemplate.outputAsync()

      redis.set(languageTemplateRedisKey(clientUId), file)
    }

    return file
  } catch (error) {
    throw error
  }
}

const templateExport2 = async (clientUId) => {
  try {
    let file = await redis.get(languageTemplateRedisKey(clientUId), {
      returnBuffers: true,
    })

    const clientName = await sequelize.query(
      `select name from client where clientuid=:clientUId and rowstatusuid=:activeStatusUId`,
      {
        replacements: {
          clientUId,
          activeStatusUId: constant.ActiveStatusUId,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )
    
    const headerName = `${clientName[0][0].name} | ${constant.LanguageTemplateName.split('.')?.[0]} | File Downloaded ${moment().format(dateFormat)}`
    

    if (!file) {
      const masterDataIndex = 2
      const data = await getLanguageDownloadData(clientUId)

      const blobService = getBlobService()
      const blockBlobCSVDownloadClient = blobService.getBlobFromContainer(
        constant.CONTAINER_NAMES.Template,
        constant.LanguageTemplateName
      )

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
      const workbookTemplate = await XlsxPopulate.fromDataAsync(blobData)

      const sheet = workbookTemplate.sheet('Template')

      // Access Master sheet
      const masterSheet = workbookTemplate.sheet('masterData')

      masterSheet.cell(`A${masterDataIndex}`).value(clientName[0][0].name)

      let row = 6

      sheet.cell(headerTitleRange).value(headerName)
      data.forEach((d) => {
        sheet.row(row).cell('C').value(d.ClientLanguageMapUId)
        sheet.row(row).cell('D').value(d.LanguageName)
        sheet.row(row).cell('E').value('Active')
        row++
      })

      file = await workbookTemplate.outputAsync()

      redis.set(languageTemplateRedisKey(clientUId), file)
    }

    return file
  } catch (error) {
    throw error
  }
}

const processLanguageErrorFilev3 = async(clientId, fileName, combinedErrorFileValues, email) => {
  let errorFileName = null
    // Get client name
    const clientName = await sequelize.query(
      'select name from client where clientuid=:clientId and rowstatusuid=:rowStatusId',
      {
        replacements: { clientId, rowStatusId: constant.RowStatusId },
        type: sequelize.QueryTypes.RAW,
      }
    )
    
    const headerName = `${clientName[0][0].name} | ${constant.LanguageTemplateName.split('.')?.[0]} | File Downloaded ${moment().format(dateFormat)}`
    
    const blobServiceClient = getBlockBlobClient()
    const now = new Date();
 
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0'); // months are zero-based
    const year = now.getFullYear();
   
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
   
   
    const username = email.split('@')[0];
    const dateTimeUserName = `${username}_${day}-${month}-${year}_${hours}-${minutes}-${seconds}`
    // Combine both date and time
    errorFileName = `${fileName.split('-')[0]}_${clientName[0][0].name}_BulkUpload_Error_${dateTimeUserName}.xlsm`

    const bphTemplateContainerClient = blobServiceClient.getContainerClient(constant.CONTAINER_NAMES.Template)
    const blockBlobLanguageTemplateClient = bphTemplateContainerClient.getBlockBlobClient(constant.LanguageTemplateName)
    const errorContainerClient = blobServiceClient.getContainerClient(
      constant.CONTAINER_NAMES.Error
    )
    const blockBlobErrorClient = errorContainerClient.getBlockBlobClient(errorFileName)
    
    const response = await blockBlobLanguageTemplateClient.download()
    const buffer = await streamToBuffer(response.readableStreamBody)

    const workbook = await XlsxPopulate.fromDataAsync(buffer)
    const sheet = workbook.sheet('Template')

  
    sheet.cell(headerTitleRange).value(headerName)
    combinedErrorFileValues.forEach((data, rowIndex) => {
      Object.keys(data).forEach((columnName, colIndex) => {
        sheet.cell(rowIndex + 6, colIndex + 3).value(data[columnName])
      })
    })

    const updatedBuffer = await workbook.outputAsync()
    // Upload the updated Excel copy to the destination container
    await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)   
    return errorFileName;
}

/**
 * ---------------------------------------------
 *        Version 2 Functions
 * ---------------------------------------------
 */

const getLanguageDownloadDataV2 = async (clientUId) => {
  try {
    const result = await sequelize.query(
      `
         SELECT LanguageName as languageName FROM ClientLanguageMap
         WHERE ClientUId = :clientUId
         ORDER BY LanguageName
       `,
      {
        replacements: { clientUId },
        type: sequelize.QueryTypes.RAW,
      }
    )

    if (!result.length) {
      throw new DataNotFound()
    }

    return result[0]
  } catch (error) {
    if (error.status == 404) {
      throw new DataNotFound()
    }
    throw new InternalError(error.message)
  }
}

const insertLanguageBulkDownloadHistory = async (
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
    (ClientUId,FileName,Type,TransactionType,RecordsCount,Status,CreatedBy)  
	  SELECT 
		  c.ClientUId,
      FileName=null,
      Type = '${type}',
      TransactionType = '${transactionType}',
      count(ClientLanguageMapUId) as RecordsCount,
      Status='SUCCESS',
      CreatedBy='${userInfoUId}'
	  FROM Client c 
		LEFT JOIN ClientLanguageMap l ON l.ClientUId = c.ClientUId AND l.RowStatusUId = '${activeRowStatusUId}'
    WHERE c.ClientUId = '${clientUId}' AND c.RowStatusUId = '${activeRowStatusUId}' 
    GROUP BY c.ClientUId
  `,
    {
      type: sequelize.QueryTypes.RAW,
    }
  )
}

async function validateDataV3(csvData, clientId) {
  const tableData = await sequelize.query(
    `
    SELECT 
      ClientLanguageMapUId, 
      LanguageName
    FROM ClientLanguageMap 
    WHERE ClientUId=:clientId 
    AND RowStatusUId=:rowStatusUId
  `,
    {
      replacements: {
        clientId,
        rowStatusUId: constant.ActiveStatusUId,
      },
      type: sequelize.QueryTypes.RAW,
    }
  )

  const validationFailedRecords = [];
  const validationPassedRecords = [];
  const totalRecordsToBeDeactivated = [];
  const deactiveInvalidRecords = [];

  for (const data of csvData) {
    validateDataRecord3(
      data,
      tableData,
      validationFailedRecords,
      validationPassedRecords,
      totalRecordsToBeDeactivated,
      deactiveInvalidRecords
    )
  }

  return {
    validationPassedRecords,
    validationFailedRecords,
    totalRecordsToBeDeactivated,
    deactiveInvalidRecords
  }
}

function validateDataRecord3(
  data,
  tableData,
  validationFailedRecords,
  validationPassedRecords,
  totalRecordsToBeDeactivated,
  deactiveInvalidRecords
) {
  let errorDescription = null

  if (containsDisallowedChars(data.Language, constant.DISALLOWED_CHARS)) {
    errorDescription =
      'Text & numeric values are allowed along with special characters except < > = * ` % & # Alt+Enter [ ] \\'
  }

  const { error } = validationSchema3.validate(data, { abortEarly: false })

  if (error) {
    errorDescription = error.details
      ? error.details.map((e) => e.message).join(', ')
      : 'One or More mandatory fields is empty or invalid'
      if (data.Status !== 'Deactive') {
        validationFailedRecords.push(data)
      }
      else{
        deactiveInvalidRecords.push(data)
      }
  }
  
  else {
  const isNotUniqueLanguage = tableData[0].some(
    (e) =>
      // Inserting a new language and the language already exists in ClientLanguageMap
      (isEmpty(data.ID) &&
        e.LanguageName?.toLowerCase() === data.Language?.toLowerCase()) ||
      // Updating an record to a different language but the language already exists in ClientLanguageMap
      (!isEmpty(data.ID) &&
        e.ClientLanguageMapUId?.toLowerCase() !== data.ID?.toLowerCase() &&
        e.LanguageName?.toLowerCase() === data.Language?.toLowerCase())
  )

  if (isNotUniqueLanguage) {
    if (!errorDescription) errorDescription = `${data.Language} is not unique`
    if (data.Status !== 'Deactive') {
      validationFailedRecords.push(data)
    }
    else{
      deactiveInvalidRecords.push(data)
    }
   
  } else {
    if (data.Status === 'Deactive') {
      totalRecordsToBeDeactivated.push(data)
    }
    else
    validationPassedRecords.push(data)
  }
  }
  data[constant.dataError] = errorDescription
}

module.exports = {
  bulkUploadData,
  bulkUploadDataV2,
  bulkUploadDataV3,
  getLanguageDownloadData,
  templateExport,
  getLanguageDownloadDataV2,
  insertLanguageBulkDownloadHistory,
  templateExport2,
  processLanguageErrorFilev3,
  executeSoftDeleteStoredProcedure,
  validateDataRecord3,
  validationcountresult
}
