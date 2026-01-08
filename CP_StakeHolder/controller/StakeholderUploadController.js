const {
  getBlockBlobClient,
  getBlobService,
  streamToBuffer,
} = require('../utils/blob-client')
const XlsxPopulate = require('xlsx-populate')
const csvtojson = require('csvtojson')
const constant = require('../config/constant')
const { dataValidationSchema } = require('../utils/joi-validation')
const {
  CustomError,
  InternalError,
  HttpStatusCodes,
  replaceSpaces,
  webjobAppInsightLogger,
} = require('@cp/common')
const { transformKeys, isJSONValid } = require('../utils/utlis')
const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')
const { default: axios } = require('axios')
const config = require('../config')
const { redis } = require('../redis')
const {
  stakeholderTemplateRedisKey,
  communicationTemplateRedisKey,
  changeImpactTemplateRedisKey,
} = require('../utils/redis-key')
const { getClientLabels } = require('../controller/StakeholderController')
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache')
const { logFablePlusAnalytics } = require('../utils/analytics')
const {
  getReferenceData,
} = require('../controller/StakeholderMasterDataController')
const {
  masterDataWriting,
} = require('../controller/StakeholderDownloadController')
const _ = require('lodash')
const moment = require('moment')
const {invalidateFilterMetadataCache} = require('../utils/invalidate-filter-meta-data-cache')
const mssqlDB = require('../config/mssqldatabase');
const sql = require("mssql");

async function validateData(csvData, projectId, clientId) {
  const labelsObj = await getClientLabels(clientId)
  const validationSchema = dataValidationSchema(labelsObj)
  const shgData = await sequelize.query(
    `SELECT Level04.Level04uid, Level04.Name FROM ProjectLevel04Map
        JOIN Level04 ON ProjectLevel04Map.Level04uid = Level04.Level04uid AND Level04.RowStatusUId =:rowStatusUId
        WHERE ProjectLevel04Map.ProjectUId = :projectId and ProjectLevel04Map.RowStatusUId=:rowStatusUId;`,
    {
      replacements: { projectId, rowStatusUId: constant.ActiveStatusUId },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  const deletedShgData = await sequelize.query(
    `SELECT Level04.Level04uid
        FROM ProjectLevel04Map
        JOIN Level04 ON ProjectLevel04Map.Level04uid = Level04.Level04uid AND Level04.RowStatusUId =:rowStatusUId
        WHERE ProjectLevel04Map.ProjectUId = :projectId;`,
    {
      replacements: { projectId, rowStatusUId: constant.InactiveStatusUId },
      type: Sequelize.QueryTypes.RAW,
    }
  )
  const shgNameLabel = labelsObj.Level04
  const iDLabel = 'ID';

  const validationFailedRecords = []
  const validationPassedRecords = []

  const getClientLowestLevelLocationQuery = `SELECT dbo.fn_getClientLowestLocation('${clientId}') AS LowestLocation`;
  const level = await mssqlDB.executeQuery(getClientLowestLevelLocationQuery);
  const context = { level: level[0]?.LowestLocation };

  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {context,
      abortEarly: false,
    })

    if (validationResult.error) {
      // data[constant.fields.errorDescription] = validationResult.error?.details
      //   ? validationResult.error?.details
      //       .map((error) => error.message)
      //       .join(', ')
      //   : 'One or More mandatory field is empty or invalid'
      // validationFailedRecords.push(data)

      const errorDetail = validationResult.error?.details;

      if (errorDetail?.length) {
        const messages = errorDetail.map((e) => e.message);

        if (messages.length > 1) {
          // Remove trailing dot from all 
          for (let i = 0; i < messages.length; i++) {
            if (messages[i].endsWith('.')) {
              messages[i] = messages[i].slice(0, -1);
            }
          }
        }
        const errorMessage = messages.join(', ');
        data[constant.fields.errorDescription] = errorMessage.endsWith('.') ? errorMessage: errorMessage + '.';
      } else {
        data[constant.fields.errorDescription] = 'One or More mandatory field is empty or invalid';
      }

      validationFailedRecords.push(data);
    } else {
      const shgConst = 'ID'
      const matchingTitleObj = shgData[0]?.some(
        (e) => e.Name.toLowerCase() === data[shgNameLabel].toLowerCase()
      )
      const matchingStakeholderUIDObj = shgData[0]?.some(
        (e) => e.Level04uid === data[shgConst]
      )

      const matchingDeletedShgUId = deletedShgData[0]?.some(
        (e) => e.Level04uid === data[shgConst]
      )

      const isNotUniqueTitle = data[shgConst]
        ? matchingTitleObj && !matchingStakeholderUIDObj
        : !data[shgConst] &&
          shgData[0].some(
            (e) => e.Name.toLowerCase() === data[shgNameLabel].toLowerCase()
          )

      if (!matchingStakeholderUIDObj && data[shgConst]) {
        data[constant.fields.errorDescription] =
          `${iDLabel}${constant.joiErrMsg.validGuid}`
        validationFailedRecords.push(data)
      }

      if (matchingDeletedShgUId) {
        data[constant.fields.errorDescription] =
          `${iDLabel}${constant.invalidInputJoiValidation.notValidValue}`
        validationFailedRecords.push(data)
      } else if (isNotUniqueTitle) {
        data[constant.fields.errorDescription] = data[labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD]] + constant.invalidInputJoiValidation.uniqueName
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

const processLabels = async (finalJson, clientId) => {
  const labelsObj = await getClientLabels(clientId)
  for (const [key, val] of Object.entries(labelsObj)) {
    for (const object1 of finalJson) {
      if (key != val && object1.hasOwnProperty(val)) {
         // sonarignore:start
        /* istanbul ignore next */ 
        object1[key] = object1[val]
        /* istanbul ignore next */ 
        delete object1[val]
        // sonarignore:end
      }
    }
  }
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const bulkUpload = async (
  csvData,
  projectId,
  UserInfoUID,
  clientId,
  fileName = ''
) => {
  try {
    const finalJson = await processCsvData(csvData, clientId)
    const modifiedArray = finalJson.map(transformKeys)
    const newArray = modifyJson(modifiedArray)

    const updatedData = await handleMultilineAndTab(newArray)
    const updatedJSON = JSON.stringify(updatedData)
    validateJson(updatedJSON)

    const results = await executeBulkUploadProcedure(
      updatedJSON,
      projectId,
      UserInfoUID,
      fileName,
      csvData.length
    )
    if (!results[0][0]?.error) {
      return results
    } else {
 // sonarignore:start
        /* istanbul ignore next */ 

        handleBulkUploadError(results)
        // sonarignore:end
    }
  } catch (error) {
    console.error(`Stakeholder Bulk insert error: ${error}`)
    throw error
  }
}

const bulkUploadV1 = async (
  csvData,
  projectId,
  UserInfoUID,
  clientId,
  fileName = '',
  fileProcessingDetailId
) => {
  try {
    const finalJson = await processCsvData(csvData, clientId)
    const modifiedArray = finalJson.map(transformKeys)
    const newArray = modifyJson(modifiedArray)

    const updatedData = await handleMultilineAndTab(newArray)
    const updatedJSON = JSON.stringify(updatedData)
    validateJson(updatedJSON)
    console.time('SPLevelValidation')
    console.log('updatedJSON', updatedJSON)
    const results = await executeBulkUploadVerification(
      updatedJSON,
      projectId,
      fileProcessingDetailId
    )
    console.log('results', results)
    console.timeEnd('SPLevelValidation')
    let finalResult = {}

    if (!results[0][0].error) {
      if (results[0][1]?.ValidRecords !== null && !results[0][0].Error_JSON) {
        console.time('SHGBulkUpload')
       await executeBulkUploadNewProcedure(
          results[0][1]?.ValidRecords,
          projectId,
          UserInfoUID,
          fileName,
          fileProcessingDetailId
        )
        console.timeEnd('SHGBulkUpload')
        finalResult = { validRecordsResult: JSON.parse(results[0][1]?.ValidRecords), }
      }

      if (results[0][0]?.Error_JSON !== null) {
        finalResult = { validRecordsResult: JSON.parse(results[0][1]?.ValidRecords) }
        finalResult = {
          ...finalResult,
          errorResult: JSON.parse(results[0][0]?.Error_JSON),
        }
      }
      return finalResult
    } else {
   // sonarignore:start
/* istanbul ignore next */
handleBulkUploadError(results)
// sonarignore:end
}
  } catch (error) {
    console.error(`Stakeholder Bulk insert error: ${error}`)
    throw error
  }
}

// sonarignore:start
/* istanbul ignore next */
const bulkUploadV2 = async (
  csvData,
  projectId,
  UserInfoUID,
  clientId,
  fileName = '',
  fileProcessingDetailId
) => {
  try {
    const finalJson = await processCsvData(csvData, clientId)
    const modifiedArray = finalJson.map(transformKeys)
    const newArray = modifyJson(modifiedArray)

    const updatedData = await handleMultilineAndTab(newArray)
    const updatedJSON = JSON.stringify(updatedData)
    validateJson(updatedJSON)
    console.time('SPLevelValidation')
    const results = await executeBulkUploadVerification(
      updatedJSON,
      projectId,
      fileProcessingDetailId
    )
    console.timeEnd('SPLevelValidation')
    let finalResult = {}

    if (!results[0][0].error) {
      if (results[0][1]?.ValidRecords !== null && !results[0][0].Error_JSON) {
        console.time('SHGBulkUpload')
        await sequelize.query(
          `update [dbo].[FileProcessingDetail] set ProgressIndicator='Processing' where FileProcessingDetailUId=:fileProcessingDetailId`,
          {
            replacements: { fileProcessingDetailId },
            type: Sequelize.QueryTypes.RAW,
          },
        );
       await executeBulkUploadNewProcedure(
          results[0][1]?.ValidRecords,
          projectId,
          UserInfoUID,
          fileName,
          fileProcessingDetailId
        )
        console.timeEnd('SHGBulkUpload')
        finalResult = { validRecordsResult: JSON.parse(results[0][1]?.ValidRecords), }
      }

      if (results[0][0]?.Error_JSON !== null) {
        finalResult = { validRecordsResult: JSON.parse(results[0][1]?.ValidRecords) }
        finalResult = {
          ...finalResult,
          errorResult: JSON.parse(results[0][0]?.Error_JSON),
        }
      }
      return finalResult
    } else {
      handleBulkUploadError(results)
    }
  } catch (error) {
    console.error(`Stakeholder Bulk insert error: ${error}`)
    throw error
  }
}

//bulkupload v5 with optimized sps
/* istanbul ignore next */
const bulkUploadV3 = async (
  csvData,
  projectId,
  UserInfoUID,
  clientId,
  fileName = '',
  fileProcessingDetailId
) => {
  try {
    const finalJson = await processCsvData(csvData, clientId)
    const modifiedArray = finalJson.map(transformKeys)
    const newArray = modifyJson(modifiedArray)

    const updatedData = await handleMultilineAndTab(newArray)
    const updatedJSON = JSON.stringify(updatedData)
    validateJson(updatedJSON)
    console.time('SPLevelValidation')
    const results = await executeBulkUploadVerification_v2(
      updatedJSON,
      projectId,
      fileProcessingDetailId
    )
    console.timeEnd('SPLevelValidation')
    let finalResult = {}
    const validRecordsCount=results[0]
    const invalidRecorsCount= results[1]?.length
    if (!results[0][0]?.error ) {
      if(validRecordsCount && invalidRecorsCount == 0){
          console.time('SHGBulkUpload')
          await sequelize.query(
            `update [dbo].[FileProcessingDetail] set ProgressIndicator='Processing' where FileProcessingDetailUId=:fileProcessingDetailId`,
            {
              replacements: { fileProcessingDetailId },
              type: Sequelize.QueryTypes.RAW,
            },
          );
        const res = await executeBulkUploadNewProcedure_v2(
            validRecordsCount,
            projectId,
            UserInfoUID,
            fileName,
            fileProcessingDetailId
          )
          const errorString = res?.recordset?.[0]?.Error;
          if (errorString) {
            const errorObject = JSON.parse(errorString);

            if (Array.isArray(errorObject) && errorObject[0]?.status === 422) {
              throw new CustomError(
                errorObject[0]?.message,
                422,
                {
                  success: false,
                  error: errorObject[0]?.message
                },
                422
              );
            }
          }  
 
          console.timeEnd('SHGBulkUpload')
          finalResult = { validRecordsResult: validRecordsCount.length }
      }
      if(results?.[1] !== null){
       finalResult ={
          ...finalResult,validRecordsResult : validRecordsCount,
          errorResult : results?.[1]
         }      
      }
      return finalResult
    } else {
      handleBulkUploadError(results)
    }
  } catch (error) {
    console.error(`Stakeholder Bulk insert error: ${error}`)
    throw error
  }
}
// sonarignore:end

const handleMultilineAndTab = async (parsedArray) => {
  return parsedArray.map((obj) => ({
    ...obj,
    GroupDesc: replaceSpaces(obj.GroupDesc),
    MotivationsDesc: replaceSpaces(obj.MotivationsDesc),
    ConcernsDesc: replaceSpaces(obj.ConcernsDesc),
  }))
}

const processCsvData = async (csvData, clientId) => {
  const jsonArray = JSON.stringify(csvData)
  const finalJson = JSON.parse(jsonArray)
  await processLabels(finalJson, clientId)
  return finalJson
}

const modifyJson = (modifiedArray) => {
  return modifiedArray.map((obj) => {
    const newObj = { ...obj }
    newObj.Name = newObj.Level04
    newObj.EstimateNoOfEmployees = newObj['Est#ofEmployees']
    newObj.InfluenceLevel = newObj.Influence
    newObj.GroupDesc = newObj.Description
    newObj.MotivationsDesc = newObj.MotivationsorValueDrivers
    newObj.ConcernsDesc = newObj.ConcernsorBarriers
    newObj.Level04UId = newObj.ID ? newObj.ID : null
    newObj.Personas = newObj.Persona
    newObj.ID = newObj.ID ? newObj.ID : null
    delete newObj.SG
    delete newObj['Est#ofEmployees']
    delete newObj.Influence
    delete newObj.Description
    delete newObj.MotivationsorValueDrivers
    delete newObj.ConcernsorBarriers
    delete newObj.Level04
    delete newObj.Persona
    //delete newObj.StakeholderID
    return newObj
  })
}

const validateJson = (updatedJSON) => {
  if (!isJSONValid(updatedJSON)) {
    throw new CustomError('Payload not in JSON format', 400, {
      success: false,
      error: constant.errorMsg.INVALID,
    })
  }
}

const executeBulkUploadProcedure = async (
  updatedJSON,
  projectId,
  UserInfoUID,
  fileName,
  validRecords
) => {
  let retryAttempt = 1
  const maxRetries = 3

  while (retryAttempt <= maxRetries) {
    try {
      return await sequelize.query(
        'EXEC [usp_level04bulkupload] @JsonCsvData=:updatedJSON, @projectUId=:projectId, @UserInfoUId=:UserInfoUID, @FileName=:fileName, @ValidRecords=:validRecords',
        {
          replacements: {
            updatedJSON,
            projectId,
            UserInfoUID,
            fileName,
            validRecords,
          },
          type: Sequelize.QueryTypes.RAW,
        }
      )
    } catch (error) {
      // sonarignore:start
        /* istanbul ignore next */ 
        console.error(`Error during attempt ${retryAttempt}: ${error.message}`)
        /* istanbul ignore next */ 
      await delay(500)
    }
    /* istanbul ignore next */ 
    retryAttempt++
     // sonarignore:end
  }
}

const executeBulkUploadNewProcedure = async (
  updatedJSON,
  projectId,
  UserInfoUID,
  fileName,
  fileProcessingDetailId
) => {
  let retryAttempt = 1
  const maxRetries = 3

  while (retryAttempt <= maxRetries) {
    try {
      return await sequelize.query(
        'EXEC [usp_bulkupload_shg_insupd] @JsonCsvData=:updatedJSON, @projectUId=:projectId, @UserInfoUId=:UserInfoUID, @FileName=:fileName, @FileProcessingDetailId=:fileProcessingDetailId',
        {
          replacements: {
            updatedJSON,
            projectId,
            UserInfoUID,
            fileName,
            fileProcessingDetailId,
          },
          type: Sequelize.QueryTypes.RAW,
        }
      )
    } catch (error) {
       // sonarignore:start
/* istanbul ignore next */
console.error(`Error during attempt ${retryAttempt}: ${error.message}`)
/* istanbul ignore next */

await delay(500)

}
/* istanbul ignore next */

retryAttempt++
          // sonarignore:end
  }
}
// bulkupload v5 with optimized sps
 // sonarignore:start
/* istanbul ignore next */
const executeBulkUploadNewProcedure_v2 = async (
  updatedJSON,
  projectId,
  UserInfoUID,
  fileName,
  fileProcessingDetailId
) => {
  let retryAttempt = 1
  const maxRetries = 3
  while (retryAttempt <= maxRetries) {
    try {
      const queryString = `EXEC [usp_bulkupload_shg_insupd]  @JsonCsvData='${JSON.stringify(updatedJSON)}',  @projectUId='${projectId}',  @UserInfoUID='${UserInfoUID}',  @FileProcessingDetailId='${fileProcessingDetailId}',    @FileName='${fileName}'`;
      console.log("Executing Query:", queryString);
      const request = await mssqlDB.getRequest(); // Get the request object

      request.input('JsonCsvData', sql.NVarChar(sql.MAX), JSON.stringify(updatedJSON));
      request.input('projectUId', sql.UniqueIdentifier, projectId);
      request.input('UserInfoUID', sql.UniqueIdentifier, UserInfoUID);
      request.input('FileProcessingDetailId', sql.UniqueIdentifier, fileProcessingDetailId);
      request.input('FileName', sql.NVarChar, fileName);
      const res = await request.execute('[usp_bulkupload_shg_insupd]'); // Execute the stored procedure

      console.timeEnd('ShgBulkUpload')
      return res
    } catch (error) {
      console.error(`Error during attempt ${retryAttempt}: ${error.message}`)
      await delay(500)
    }

    retryAttempt++
  }
}
// sonarignore:end
const executeBulkUploadVerification = async (
  updatedJSON,
  projectId,
  fileProcessingDetailId
) => {
  try {
    return await sequelize.query(
      'EXEC [usp_bulkupload_shg_validation] @JsonCsvData=:updatedJSON, @projectUId=:projectId, @FileProcessingDetailId=:fileProcessingDetailId',
      {
        replacements: {
          updatedJSON,
          projectId,
          fileProcessingDetailId,
        },
        type: Sequelize.QueryTypes.RAW,
      }
    )
  } catch (error) {
      // sonarignore:start
        /* istanbul ignore next */ 
        console.error(`Error during attempt verfication: ${error.message}`)
        /* istanbul ignore next */ 

await delay(500)
    // sonarignore:end
  }
}

// bulkupload v5 with optimized sps
// sonarignore:start
/* istanbul ignore next */
const executeBulkUploadVerification_v2 = async (
  updatedJSON,
  projectId,
  fileProcessingDetailId
) => {
  try {
    console.log(updatedJSON,'updatedJson+++++++++++++++++')
    const queryString = `EXEC [usp_bulkupload_shg_validation] 
    @JsonCsvData='${updatedJSON}', 
    @projectUId='${projectId}', 
    @FileProcessingDetailId='${fileProcessingDetailId}'`;
  
    console.log("Executing Query:", queryString);
          
    const request = await mssqlDB.getRequest(); // Get the request object
    request.input('JsonCsvData', sql.NVarChar, updatedJSON);
    request.input('projectUId', sql.UniqueIdentifier, projectId);
    request.input('FileProcessingDetailId', sql.UniqueIdentifier, fileProcessingDetailId);
    
    const result = await request.execute('[usp_bulkupload_shg_validation]'); // Execute the stored procedure
    return result.recordsets; // Return the data
  } catch (error) {
    console.error(`Error during attempt verfication: ${error.message}`)
    await delay(500)
  }
}
// sonarignore:end
const handleBulkUploadError = (results) => {
  const [error] = JSON.parse(results[0][0].error)
  if (error.status === 500) {
    throw new InternalError(error.message)
  } else {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    })
  }
}

const bulkUploadFileValidation = async (fileName, clientId, projectId) => {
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
    throw new CustomError('File size exceeds 10 MB', 400, {
      success: false,
      error: constant.errorMsg.SIZE,
    })
  }
  const csvString = Buffer.from(blobData).toString('utf8')
  const csvData = (await csvtojson().fromString(csvString)) ?? []

  const validatedData = await validateData(csvData, projectId, clientId)
  // Filtering valid records
  const validRecords = validatedData.validationPassedRecords
  const invalidRecords = validatedData.validationFailedRecords
  return {
    validRecords,
    invalidRecords,
    blobServiceClient,
    blockBlobCSVDownloadClient,
  }
}
// sonarignore:start
/* istanbul ignore next */
const bulkUploadData = async (fileName, clientId, projectId, ctx) => {
  try {
    const {
      validRecords,
      invalidRecords,
      blobServiceClient,
      blockBlobCSVDownloadClient,
    } = await bulkUploadFileValidation(fileName, clientId, projectId)

    let errorRecordsBlobName = ''
    // Calling Stored procedure for Bulk insert incase 0 invalid records
    if (invalidRecords.length === 0) {
      const result = await bulkUpload(
        validRecords,
        projectId,
        ctx.userInfoUId,
        clientId,
        fileName
      )

      const instance = axios.create({
        baseURL: config.ISS_API,
        headers: { Authorization: `Bearer ${config.ISS_TOKEN}` },
      })

      if (
        result[0][1]?.Create_JSON != null &&
        JSON.parse(result[0][1]?.Create_JSON).length > 0
      ) {
        const createJson = JSON.stringify({
          clientUuid: clientId,
          stakeholderGroups: JSON.parse(result[0][1].Create_JSON),
        })
        const createData = JSON.parse(createJson)
        instance.post(constant.ISS_END_POINT, createData).catch((error) => {
          webjobAppInsightLogger.trackException({
            exception: error,
          })
          ctx.log.error('axios error', JSON.stringify(error))
        })
      } else if (
        result[0][2]?.Update_JSON != null &&
        JSON.parse(result[0][2]?.Update_JSON).length > 0
      ) {
        const updateJson = JSON.stringify({
          clientUuid: clientId,
          stakeholderGroups: JSON.parse(result[0][2].Update_JSON),
        })
        const updateData = JSON.parse(updateJson)

        await instance
          .patch(constant.ISS_END_POINT, updateData)
          .catch((error) => {
            webjobAppInsightLogger.trackException({
              exception: error,
            })
            ctx.log.error('axios error', JSON.stringify(error))
          })
      }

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
        console.log('File moved to Completed.')
      } else {
        console.error('File move failed.')
      }
    } else if (invalidRecords.length > 0) {
      errorRecordsBlobName = await processErrorFile(
        clientId,
        projectId,
        fileName,
        invalidRecords,
        ctx
      )
    }

    if (invalidRecords.length === 0) {
      // Reset cache for download template and table endpoints.
      await invalidateSHTableCache(clientId, projectId)
      await redis.del(stakeholderTemplateRedisKey(clientId, projectId))
      await redis.del(communicationTemplateRedisKey(clientId, projectId))
      await redis.del(changeImpactTemplateRedisKey(clientId, projectId))
      await invalidateFilterMetadataCache(projectId);
    }

    return {
      message: invalidRecords.length === 0 ? 'Success' : 'Failed',
      errorFileName: invalidRecords.length > 0 ? errorRecordsBlobName : null,
    }
  } catch (error) {
    throw error
  }
}
// sonarignore:end
const processErrorFile = async (
  clientId,
  projectId,
  fileName,
  invalidRecords,
  ctx
) => {
  const blobService = getBlockBlobClient()
  const rowStatus = '00100000-0000-0000-0000-000000000000'
  const [projectName, programName, userName, clientName] = await Promise.all([
    sequelize.query(
      `select name from Project where projectuid=:projectId and RowStatusUId='00100000-0000-0000-0000-000000000000'`,
      {
        replacements: { projectId },
        type: Sequelize.QueryTypes.RAW,
      }
    ),
    sequelize.query(
      `select prg.name from Program prg INNER JOIN Project prj ON prj.ProgramUID = prg.ProgramUId AND prj.RowStatusUId='00100000-0000-0000-0000-000000000000' where prj.projectuid=:projectId and prg.RowStatusUId='00100000-0000-0000-0000-000000000000'`,
      {
        replacements: { projectId },
        type: Sequelize.QueryTypes.RAW,
      }
    ),
    sequelize.query(
      'select name from UserInfo where userInfoUId=:userInfoUId and RowStatusUId=:rowStatus',
      {
        replacements: {
          userInfoUId: ctx.userInfoUId,
          rowStatus,
        },
        type: sequelize.QueryTypes.SELECT,
      }
    ),
    sequelize.query(
      'select name from client where clientUId=:clientId and RowStatusUId=:rowStatus',
      {
        replacements: {
          clientId,
          rowStatus,
        },
        type: sequelize.QueryTypes.SELECT,
      }
    ),
  ])
  const date = new Date()
  // This formats it to something like '2024-12-17_15-30-00'
  const dateString = date.toISOString().replace(/T/, '_').replace(/\..+/, '')
  const errorFileName =
    clientName[0].name +
    '_' +
    projectName[0][0].name +
    '_' +
    userName[0].name +
    '_' +
    'Stakeholder_BulkUpload_Error' +
    '_' +
    dateString +
    '.xlsm'
  const stakeholderTemplateContainerClient = blobService.getContainerClient(
    constant.CONTAINER_NAMES.Template
  )
  const blockBlobStakeholderTemplateClient =
    stakeholderTemplateContainerClient.getBlockBlobClient(constant.TemplateName)
  const errorContainerClient = blobService.getContainerClient(
    constant.CONTAINER_NAMES.Error
  )
  const blockBlobErrorClient =
    errorContainerClient.getBlockBlobClient(errorFileName)
  const response = await blockBlobStakeholderTemplateClient.download()

  // to get the master datacls
  const masterData = await getReferenceData(
    projectId,
    clientId,
    constant.Ids_Level_Project,
    ctx
  )

  const getClientLowestLevelLocationQuery = `SELECT dbo.fn_getClientLowestLocation('${clientId}') AS LowestLocation`;
  const lowestLocRes = await mssqlDB.executeQuery(getClientLowestLevelLocationQuery);

  // Get customize labels from DB
  const labels = await getClientLabels(clientId)
  const buffer = await streamToBuffer(response.readableStreamBody)

  // Master data writing on template file
  const blobWithMasterData = await masterDataWriting(
    buffer,
    masterData,
    projectName[0][0].name
  )
  const workbook = await XlsxPopulate.fromDataAsync(blobWithMasterData)

  // Access the desired sheet
  const templateSheet = workbook.sheet('Template_Stakeholders')
  const definitionsSheet = workbook.sheet('Definitions')
  const exampleSheet = workbook.sheet('Template Examples_Stakeholders')

  // Indexes to write on sheet
  const dataIndex = 5
  const headerIndex = 4
  const instructionLetter = 'B'
  const programProjectRange = '1'
  const dateFormat = 'DD-MMM-YYYY'

  // Write customize label headers
  const headerTemplateMapping = {
    Level03: {
      letter: 'G',
      property: labels[constant.CLIENT_LABEL.Level03],
    },
    Level04: {
      letter: 'F',
      property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
    },
  }

  if(lowestLocRes[0]?.LowestLocation === 1) {
    headerTemplateMapping.LocationLevel01 = {
      letter: 'M',
      property: labels[constant.LOCATION_LEVEL.Location1],
    }
  }

  if(lowestLocRes[0]?.LowestLocation === 2) {
    headerTemplateMapping.LocationLevel02 = {
      letter: 'M',
      property: labels[constant.LOCATION_LEVEL.Location2],
    }
  }

  if(lowestLocRes[0]?.LowestLocation === 3) {
    headerTemplateMapping.LocationLevel03 = {
      letter: 'M',
      property: labels[constant.LOCATION_LEVEL.Location3],
    }
  }

  const headerExampleMapping = {
    Level03: {
      letter: 'F',
      property: labels[constant.CLIENT_LABEL.Level03],
    },
    Level04: {
      letter: 'E',
      property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
    },
  }

  if(lowestLocRes[0]?.LowestLocation === 1) {
    headerExampleMapping.LocationLevel01 = {
      letter: 'L',
      property: labels[constant.LOCATION_LEVEL.Location1],
    }
  }
  if(lowestLocRes[0]?.LowestLocation === 2) {
    headerExampleMapping.LocationLevel02 = {
      letter: 'L',
      property: labels[constant.LOCATION_LEVEL.Location2],
    }
  }
  if(lowestLocRes[0]?.LowestLocation === 3) {
    headerExampleMapping.LocationLevel03 = {
      letter: 'L',
      property: labels[constant.LOCATION_LEVEL.Location3],
    }
  }

  const definitionsMapping = {
    Level03: {
      letter: `${instructionLetter}9`,
      property: labels[constant.CLIENT_LABEL.Level03],
    },
    Level04: {
      letter: `${instructionLetter}8`,
      property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
    },
    ActionType: {
        letter:  `${instructionLetter}7`,
        property:constant.StakeholderGroup.Action_Type,
    }
  }

  if(lowestLocRes[0]?.LowestLocation === 1) {
    definitionsMapping.LocationLevel01 = {
      letter: `${instructionLetter}15`,
      property: labels[constant.LOCATION_LEVEL.Location1],
    }
  }
  if(lowestLocRes[0]?.LowestLocation === 2) {
    definitionsMapping.LocationLevel02 = {
      letter: `${instructionLetter}15`,
      property: labels[constant.LOCATION_LEVEL.Location2],
    }
  }
  if(lowestLocRes[0]?.LowestLocation === 3) {
    definitionsMapping.LocationLevel03 = {
      letter: `${instructionLetter}15`,
      property: labels[constant.LOCATION_LEVEL.Location3],
    }
  }
  
  templateSheet
    .cell(`B${programProjectRange}`)
    .value(`${programName?.[0]?.[0]?.name} | ${projectName?.[0]?.[0]?.name} | File Downloaded ${moment().format(dateFormat)}`)
  exampleSheet
    .cell(`A${programProjectRange}`)
    .value(`${programName?.[0]?.[0]?.name} | ${projectName?.[0]?.[0]?.name} | File Downloaded ${moment().format(dateFormat)}`)

  Object.keys(definitionsMapping).forEach((v) => {
    definitionsSheet
      .cell(`${definitionsMapping[v].letter}`)
      .value(definitionsMapping[v].property)
  })

  Object.keys(headerTemplateMapping).forEach((v) => {
    templateSheet
      .cell(`${headerTemplateMapping[v].letter}${headerIndex}`)
      .value(headerTemplateMapping[v].property)
  })

  Object.keys(headerExampleMapping).forEach((v) => {
    exampleSheet
      .cell(`${headerExampleMapping[v].letter}${headerIndex}`)
      .value(headerExampleMapping[v].property)
  })

  if (invalidRecords && invalidRecords.length > 0) {
    if (lowestLocRes[0]?.LowestLocation === 1) {
      invalidRecords.forEach((item, index) => {
           delete item['Location2']
           delete item['Location3']
        })
          templateSheet.cell(`M2`).value('What is the main location of this group?')
          exampleSheet.cell(`L2`).value('What is the main location of this group?')
          definitionsSheet.cell(`C15`).value('Identifies primary geographical region of the group')
          definitionsSheet.cell(`D15`).value('Coordinates regional strategies or tailors communication for broader audiences')
          definitionsSheet.cell(`G15`).value(`What is the main location of this group?\nList of locations (${labels[constant.LOCATION_LEVEL.Location1]})`)
          definitionsSheet.cell(`G15`).style("wrapText", true);
          const rangeData = exampleSheet.range(`L5:L9`)
          rangeData.value('Asia')
    }else if(lowestLocRes[0]?.LowestLocation === 2){
      invalidRecords.forEach((item, index) => {
        delete item['Location1']
        delete item['Location3']
     })
        templateSheet.cell(`M2`).value('What is the secondary location of this group?')
        exampleSheet.cell(`L2`).value('What is the secondary location of this group?')
        definitionsSheet.cell(`C15`).value('Refines location data to a secondary level')
        definitionsSheet.cell(`D15`).value('Provides insights for more localized engagement strategies')
        definitionsSheet.cell(`G15`).value(`What is the secondary location of this group?\nList of locations (${labels[constant.LOCATION_LEVEL.Location2]})`)
        definitionsSheet.cell(`G15`).style("wrapText", true);
        const rangeData = exampleSheet.range(`L5:L9`)
        rangeData.value('Asia/India')
    }else {
      invalidRecords.forEach((item, index) => {
        delete item['Location1']
        delete item['Location2']
     })
        templateSheet.cell(`M2`).value('What is the detailed location of this group?')
        exampleSheet.cell(`L2`).value('What is the detailed location of this group?')
        definitionsSheet.cell(`C15`).value('Specifies the most detailed geographical breakdown')
        definitionsSheet.cell(`D15`).value('Useful for localized action plans and resource distribution')
        definitionsSheet.cell(`G15`).value(`What is the detailed location of this group?\nList of locations (${labels[constant.LOCATION_LEVEL.Location3]})`)
        definitionsSheet.cell(`G15`).style("wrapText", true);
        const rangeData = exampleSheet.range(`L5:L9`)
        rangeData.value('Asia/India/Mumbai')
    }

    const rangeData = templateSheet.range(
      `C${dataIndex}:Q${invalidRecords.length + dataIndex}`
    )
    rangeData.value(_.map(invalidRecords, _.values))
  }

  // Save the updated workbook
  const updatedBuffer = await workbook.outputAsync()

  // Upload the updated Excel copy to the destination container
  await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)

  return errorFileName
}

const bulkUploadDataV2 = async (fileName, clientId, projectId, ctx) => {
  const blobService = getBlobService()
  const blobData = blobService.getBlobFromContainer(
    constant.CONTAINER_NAMES.New,
    fileName
  )

  const { contentLength } = await blobData.getProperties()
  // 10 MB file size check
  const maxSizeInBytes = 10 * 1024 * 1024
  if (contentLength > maxSizeInBytes) {
    throw new CustomError(
      constant.errorMsg.SIZE,
      HttpStatusCodes.UNPROCESSABLE_ENTITY,
      {
        success: false,
        error: constant.errorMsg.SIZE,
      }
    )
  }

  const csvString = (await blobData.downloadToBuffer()).toString()
  const csvData = (await csvtojson().fromString(csvString)) ?? []

  const {
    validationPassedRecords: validRecords,
    validationFailedRecords: invalidRecords,
  } = await validateData(csvData, projectId, clientId)

  if (validRecords.length > 0) {
    const result = await bulkUpload(
      validRecords,
      projectId,
      ctx.userInfoUId,
      clientId,
      fileName
    )
       // sonarignore:start
        /* istanbul ignore next */

    logFablePlusAnalytics(result, clientId)
        /* istanbul ignore next */
    await blobService.moveBlobToCompletedContainer(fileName, blobData)
        /* istanbul ignore next */
    await invalidateSHTableCache(clientId, projectId)
            /* istanbul ignore next */
    await redis.del(stakeholderTemplateRedisKey(clientId, projectId))
            /* istanbul ignore next */
    await redis.del(communicationTemplateRedisKey(clientId, projectId))
            /* istanbul ignore next */
    await redis.del(changeImpactTemplateRedisKey(clientId, projectId))
            /* istanbul ignore next */
    await invalidateFilterMetadataCache(projectId);
    /* istanbul ignore next */
    // sonarignore:end
  }
  let errorFileName = null

  if (invalidRecords.length > 0) {
    errorFileName = await processErrorFile(
      clientId,
      projectId,
      fileName,
      invalidRecords,
      ctx
    )
  }

  return {
    success: validRecords.length > 0,
    totalRecordToBeInserted: validRecords.length + invalidRecords.length,
    totalRecordInserted: validRecords.length,
    totalFailedInserted: invalidRecords.length,
    errorFileName,
  }
}
// sonarignore:start
/* istanbul ignore next */
const bulkUploadDataV3 = async (
  fileName,
  clientId,
  projectId,
  fileProcessingDetailId,
  ctx
) => {
  const blobService = getBlobService()
  const blobData = blobService.getBlobFromContainer(
    constant.CONTAINER_NAMES.New,
    fileName
  )

  const { contentLength } = await blobData.getProperties()
  // 10 MB file size check
  const maxSizeInBytes = 10 * 1024 * 1024
  if (contentLength > maxSizeInBytes) {
    throw new CustomError(
      constant.errorMsg.SIZE,
      HttpStatusCodes.UNPROCESSABLE_ENTITY,
      {
        success: false,
        error: constant.errorMsg.SIZE,
      }
    )
  }
  console.time('InitialValidation')
  const csvString = (await blobData.downloadToBuffer()).toString()
  const csvData = (await csvtojson().fromString(csvString)) ?? []
  let errorFileName = null

  const {
    validationPassedRecords: validRecords,
    validationFailedRecords: invalidRecords,
  } = await validateData(csvData, projectId, clientId)

  console.timeEnd('InitialValidation')
  const combinedRecords = [...validRecords, ...invalidRecords]

  const result = await bulkUploadV1(
    combinedRecords,
    projectId,
    ctx.userInfoUId,
    clientId,
    fileName,
    fileProcessingDetailId
  )

  if (result?.validRecordsResult?.length > 0) {
    logFablePlusAnalytics(result?.validRecordsResult, clientId)

    await blobService.moveBlobToCompletedContainer(fileName, blobData)

    await invalidateSHTableCache(clientId, projectId)
    await redis.del(stakeholderTemplateRedisKey(clientId, projectId))
    await redis.del(communicationTemplateRedisKey(clientId, projectId))
    await redis.del(changeImpactTemplateRedisKey(clientId, projectId))
    await invalidateFilterMetadataCache(projectId);
  }
  if (result?.errorResult?.length > 0) {
    errorFileName = await processErrorFile(
      clientId,
      projectId,
      fileName,
      result?.errorResult,
      ctx
    )
  }

  return {
    success: result?.validRecordsResult?.length > 0 ?? 0,
    totalRecordToBeInserted: combinedRecords?.length ?? 0,
    totalRecordInserted: result?.validRecordsResult?.length ?? 0,
    totalFailedInserted: result?.errorResult?.length ?? 0,
    errorFileName,
  }
}
/* istanbul ignore next */
const bulkUploadDataV4 = async (
  fileName,
  clientId,
  projectId,
  fileProcessingDetailId,
  ctx
) => {
  const blobService = getBlobService()
    const blobData = blobService.getBlobFromContainer(
      constant.CONTAINER_NAMES.New,
      fileName
    )
    console.time('InitialValidation');
    const csvString = (await blobData.downloadToBuffer()).toString()
    const csvData = (await csvtojson().fromString(csvString)) ?? []
    const shgData = await sequelize.query(
      `SELECT Level04.Level04uid, Level04.Name FROM ProjectLevel04Map
  
          JOIN Level04 ON ProjectLevel04Map.Level04uid = Level04.Level04uid AND Level04.RowStatusUId =:rowStatusUId
  
          WHERE ProjectLevel04Map.ProjectUId = :projectId;`,
      {
  
        replacements: { projectId, rowStatusUId: constant.ActiveStatusUId },
  
        type: Sequelize.QueryTypes.RAW,
  
      }
  
    )
    await uploadValidation(blobData, fileName, csvData,shgData)
    await sequelize.query(
      `update [dbo].[FileProcessingDetail] set ProgressIndicator='Validating' where FileProcessingDetailUId=:fileProcessingDetailId`,
      {
        replacements: { fileProcessingDetailId },
        type: Sequelize.QueryTypes.RAW,
      },
    );
  
   
  let errorFileName = null

  const {
    validationPassedRecords: validRecords,
    validationFailedRecords: invalidRecords,
  } = await validateData(csvData, projectId, clientId)

  console.timeEnd('InitialValidation')
  const combinedRecords = [...validRecords, ...invalidRecords]

  const result = await bulkUploadV2(
    combinedRecords,
    projectId,
    ctx.userInfoUId,
    clientId,
    fileName,
    fileProcessingDetailId
  )

  const countresult = validationcountresult(result)

  if (Object.keys(countresult).length === 0) {
    logFablePlusAnalytics(result?.validRecordsResult, clientId)

    await blobService.moveBlobToCompletedContainer(fileName, blobData)

    await invalidateSHTableCache(clientId, projectId)
    await redis.del(stakeholderTemplateRedisKey(clientId, projectId))
    await redis.del(communicationTemplateRedisKey(clientId, projectId))
    await redis.del(changeImpactTemplateRedisKey(clientId, projectId))
    await invalidateFilterMetadataCache(projectId);
  }
  if (result?.errorResult?.length > 0) {
    // const allRecordtobePushedinErrorfile = [...result?.errorResult, ...result?.validRecordsResult]
    const allRecordtobePushedinErrorfile = [
      ...result?.errorResult || [],
      ...(result?.validRecordsResult || [])
    ];
    errorFileName = await processErrorFile(
      clientId,
      projectId,
      fileName,
      allRecordtobePushedinErrorfile,
      ctx
    )
  }

if (Object.keys(countresult).length > 0) {
  const validationMessages = constant.validationErrorComment

  const formattedArray = Object.entries(countresult)
  .filter(([key]) => validationMessages[key])
  .map(([key, count]) => {
    const stringerror = `row(s) ${validationMessages[key]}`
    return `${count} ${stringerror}`;
  });
 
  return {
    success: false,
    totalRecord: combinedRecords?.length ?? 0,
    errorFileName,
    error : formattedArray
  }
}

  return {
    success: true,
    totalRecord: combinedRecords?.length ?? 0,
    // totalRecordInserted: result?.validRecordsResult?.length ?? 0,
    // totalFailedInserted: result?.errorResult?.length ?? 0,
    errorFileName,
  }
}
// sonarignore:end

// bulkupload v5 with optmized sp
const bulkUploadDataV5 = async (
  fileName,
  clientId,
  projectId,
  fileProcessingDetailId,
  ctx
) => {
  const blobService = getBlobService()
    const blobData = blobService.getBlobFromContainer(
      constant.CONTAINER_NAMES.New,
      fileName
    )
    console.time('InitialValidation');
    const csvString = (await blobData.downloadToBuffer()).toString()
    const data = (await csvtojson().fromString(csvString)) ?? []

    const csvData = data.filter(obj =>
      !Object.values(obj).every(value => value === '' || value === null)
    ).filter((value) => value[constant.STAKEHOLDER_TEMPLATE_FIELD.ACTION_TYPE] === constant.OptionsEnum.ActionType.Edit || value[constant.STAKEHOLDER_TEMPLATE_FIELD.ACTION_TYPE] === constant.OptionsEnum.ActionType.Add);

    const csvDataUploadValidation = data.filter(obj =>
      !Object.values(obj).every(value => value === '' || value === null)
    )
  
      const shgData = await sequelize.query(
      `SELECT Level04.Level04uid, Level04.Name FROM ProjectLevel04Map
  
          JOIN Level04 ON ProjectLevel04Map.Level04uid = Level04.Level04uid AND Level04.RowStatusUId =:rowStatusUId
  
          WHERE ProjectLevel04Map.ProjectUId = :projectId;`,
      {
  
        replacements: { projectId, rowStatusUId: constant.ActiveStatusUId },
  
        type: Sequelize.QueryTypes.RAW,
  
      }
  
    )
    await uploadValidation(blobData, fileName, csvDataUploadValidation,shgData)
    const noChangeData = data.filter(obj =>
      !Object.values(obj).every(value => value === '' || value === null)
    ).filter((value) => value[constant.STAKEHOLDER_TEMPLATE_FIELD.ACTION_TYPE] === constant.OptionsEnum.ActionType['No change']); 
    
    if (noChangeData?.length === data?.length) {
      throw new CustomError(
        constant.errorMsg.NoChangesDetected,
        HttpStatusCodes.UNPROCESSABLE_ENTITY,
        {
          success: false,
          error: [constant.errorMsg.NoChangesDetected],
        },
      )
    }
    await sequelize.query(
      `update [dbo].[FileProcessingDetail] set ProgressIndicator='Validating' where FileProcessingDetailUId=:fileProcessingDetailId`,
      {
        replacements: { fileProcessingDetailId },
        type: Sequelize.QueryTypes.RAW,
      },
    );
  
   
  let errorFileName = null

  const {
    validationPassedRecords: validRecords,
    validationFailedRecords: invalidRecords,
  } = await validateData(csvData, projectId, clientId)

  console.timeEnd('InitialValidation')
  const combinedRecords = [...validRecords, ...invalidRecords]
  if(invalidRecords.length == 0){
    const result = await bulkUploadV3(
      combinedRecords,
      projectId,
      ctx.userInfoUId,
      clientId,
      fileName,
      fileProcessingDetailId
    )

    const countresult = validationcountresult(result)

    if (Object.keys(countresult).length === 0) {
      logFablePlusAnalytics(result?.validRecordsResult, clientId)

      await blobService.moveBlobToCompletedContainer(fileName, blobData)

      await invalidateSHTableCache(clientId, projectId)
      await redis.del(stakeholderTemplateRedisKey(clientId, projectId))
      await redis.del(communicationTemplateRedisKey(clientId, projectId))
      await redis.del(changeImpactTemplateRedisKey(clientId, projectId))
      await invalidateFilterMetadataCache(projectId);
    }
    if (result?.errorResult?.length > 0) {
      // const allRecordtobePushedinErrorfile = [...result?.errorResult, ...result?.validRecordsResult]
      const allRecordtobePushedinErrorfile = [...result.errorResult, ...result.validRecordsResult, ...noChangeData];
      errorFileName = await processErrorFile(
        clientId,
        projectId,
        fileName,
        allRecordtobePushedinErrorfile,
        ctx
      )
    }

    if (Object.keys(countresult).length > 0) {
      const validationMessages = constant.validationErrorComment

      const formattedArray = Object.entries(countresult)
      .filter(([key]) => validationMessages[key])
      .map(([key, count]) => {
        const stringerror = `row(s) ${validationMessages[key]}`
        return `${count} ${stringerror}`;
      });
  
      return {
      success: false,
      totalRecord: combinedRecords?.length ?? 0,
      errorFileName,
      error : formattedArray
      }
    }
  }
  else{
    const countresult = validationcountresult({errorResult:invalidRecords})
    let formattedArray
    if (Object.keys(countresult).length > 0) {
      const validationMessages = constant.validationErrorComment

      formattedArray = Object.entries(countresult)
      .filter(([key]) => validationMessages[key])
      .map(([key, count]) => {
        const stringerror = `row(s) ${validationMessages[key]}`
        return `${count} ${stringerror}`;
      });
    }
    errorFileName = await processErrorFile(
      clientId,
      projectId,
      fileName,
      [...combinedRecords, ...noChangeData],
      ctx
    )
    return {
      success: false,
      totalRecord: combinedRecords?.length ?? 0,
      errorFileName,
      error : formattedArray
      }
  }

  return {
    success: true,
    totalRecord: combinedRecords?.length ?? 0,
    // totalRecordInserted: result?.validRecordsResult?.length ?? 0,
    // totalFailedInserted: result?.errorResult?.length ?? 0,
    errorFileName,
  }
}

const uploadValidation = async (blobData,fileName , csvData,shgData) => {

  const parts = fileName.split('.');
  const fileExtension = parts[parts.length - 1].toLowerCase();
// file type 
  if (fileExtension !== 'csv' || csvData.length === 0 ) {   // file name in body '.csv'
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
  const maxSizeInBytes = config.FILE_SIZE
  if (contentLength > maxSizeInBytes) {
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
  const columnsToCheck = ['Concerns or Barriers', 'Est # of Employees'];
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
      },
    )
  }

 

  if (csvData?.length > 0) {
    const isAllIdsMatched = csvData.every((csvRow) => {
      // Skip rows without an 'ID'
      if (!csvRow.ID) return true;

      // Check if the 'ID' matches any Level04uid in shgData
      return shgData[0]?.some((data) => data.Level04uid === csvRow.ID);
    });

    // If any ID is unmatched, throw an error
    if (!isAllIdsMatched) {
      throw new CustomError(
        constant.errorMsg.InvalidProject,
        HttpStatusCodes.UNPROCESSABLE_ENTITY,
        {
          success: false,
          error: [constant.errorMsg.InvalidProject],
        }
      )
    }
  }
}
const validationcountresult = (sprecords) => {
  const errortypejoi = constant.validationErrorTypebox
  const validationCounts = {};
  const ErrorDesc='Error Description'
  if (sprecords?.errorResult){
    sprecords?.errorResult.forEach((recordmessage) => { 
      const errorMessages = recordmessage?.ErrorDescription?.split(',') || recordmessage[ErrorDesc]?.split(',')
      if(recordmessage?.ErrorDescription){
      recordmessage.ErrorDescription = recordmessage?.ErrorDescription?.replaceAll('<comma>',',')
      }
      recordmessage[ErrorDesc] =  recordmessage[ErrorDesc]?.replaceAll('<comma>',',')
      const matchedValidationNames = new Set();
      let matchFound = false; // Flag to check if a match was found
    
      errorMessages.forEach((message) => {
        errortypejoi.forEach((validationObjectName) => {
          const validationObject = constant[validationObjectName];
          Object.entries(validationObject).forEach(([key, value]) => {
            value = value.endsWith('.') ? value.slice(0, -1) : value;
            message = message.endsWith('.') ? message.slice(0, -1) : message;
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
        if (!validationCounts["invalidInputJoiValidation"]) {
          validationCounts["invalidInputJoiValidation"] = 1;
        } else {
          validationCounts["invalidInputJoiValidation"] += 1;
        }
      }
    });
return validationCounts
  }
  return {}
// sprecords?.validRecordsResult[0].forEach((sperrorhandle)=>{
//   if (sperrorhandle.error.length>0) {
//     validationCounts["invalidInputJoiVlaidation"] = validationCounts["invalidInputJoiVlaidation"]?  validationCounts["invalidInputJoiVlaidation"] + 1 : 1;
//   }
// })

}

module.exports = {
  bulkUploadData,
  bulkUploadDataV2,
  bulkUploadDataV3,
  bulkUploadDataV4,
  getClientLabels,
  bulkUploadDataV5,
  uploadValidation,
  validationcountresult,
  validateData,
  bulkUpload,
  executeBulkUploadProcedure,
  handleBulkUploadError,
  bulkUploadV1,
  bulkUploadV3,
  bulkUploadV2,
  processCsvData,handleMultilineAndTab,validateJson,
  executeBulkUploadVerification,executeBulkUploadNewProcedure,executeBulkUploadNewProcedure_v2,
  processErrorFile
}
