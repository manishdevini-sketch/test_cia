const constant = require('../config/constant')
const sequelize = require('../config/database')
const crypto = require('crypto');
const {
  dataValidationSchema,
  dataValidationSchemaV2,
} = require('../utils/joi-validation')
const {
  transformKeys,
  isJSONValid,
  getClientLabels,
} = require('../utils/utlis')
const { Sequelize, QueryTypes } = require('sequelize')
const XlsxPopulate = require('xlsx-populate')
const csvtojson = require('csvtojson')
const {
  getBlockBlobClient,
  streamToBuffer,
  getBlobService,
} = require('../utils/blob-client')
const { CustomError, InternalError, replaceSpaces } = require('@cp/common')
const { redis } = require('../redis')
const {
  changeImpactTemplateRedisKey,
  communicationTemplateRedisKey,
} = require('../utils/redis-key')
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache')
const { masterDataWriting } = require('./ChangeImpactDownloadController')
const { getReferenceData } = require('./MasterDataController')
const axios = require('axios')
const config = require('../config')
const { acquireToken } = require('../services/generate-token.service')
const { updateFileProcessingDetailStatus } = require('./ChangeImpactFileUploadController')
const { writeHeadersAndInstructionsV2, writeDataToSheetV2 } = require('./ChangeImpactDownloadController')
const _ = require('lodash')
const mssqlDB = require('../config/mssqldatabase')
const sql = require("mssql");
/**
 * function to return updated json data after adding/ replacing dynamic labels
 * @param {*} finalJson Json csv data
 * @param {*} clientId client Id Guid
 * @returns master labels based on client Id
 */
const processLabels = async (finalJson, clientId) => {
  const labelsObj = await getClientLabels(clientId)
  for (const [key, val] of Object.entries(labelsObj)) {
    for (const object1 of finalJson) {
      if (key != val && object1.hasOwnProperty(val)) {
        object1[key] = object1[val]
        delete object1[val]
      }
    }
  }
}

const handleMultilineAndTab = async (parsedArray) => {
  return parsedArray.map((obj) => ({
    ...obj,
    ChangeSummary: replaceSpaces(obj.ChangeSummary),
    CurrentState: replaceSpaces(obj.CurrentState),
    FutureState: replaceSpaces(obj.FutureState),
    Notes: replaceSpaces(obj.Notes),
  }))
}

/**
 * This method gives the updated date for the change impact template
 * @param {*} dataArray array of data
 * @returns object impact Id of title is present
 */
async function updateChangeImpactUID(modifiedArray) {
  return await Promise.all(
    modifiedArray.map(async (obj) => {
      obj.ChangeImpactID = obj.ID
        ? obj.ID
        : '00000000-0000-0000-0000-000000000000'
      return obj
    })
  )
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
/**
 * function to call bulk upload SP
 * @param {*} csvData array of data from csv file
 * @param {*} projectId projectId Guid
 * @param {*} UserInfoUID UserInfo Id Guid
 * @param {*} clientId client Id Guid
 * @param {*} fileName string
 * @returns true if SP insertion/ updation was successfull or else returns error
 */
const bulkUpload = async (
  csvData,
  projectId,
  userInfoUID,
  clientId,
  creatorName,
  fileName = ''
) => {
  try {
    // Creating the json from csv data
    const jsonArray = JSON.stringify(csvData)
    const finalJson = JSON.parse(jsonArray)

    await processLabels(finalJson, clientId) // Handling the dynamic labels for Location1,Location2,Location3,Level04 , so that Json should contain fixed header

    const modifiedArray = finalJson.map(transformKeys) // JOSN validation

    const updatedData = await handleMultilineAndTab(modifiedArray)

    // To update the ChangeImpactUId with "00000000-0000-0000-0000-000000000000"
    const updateUID = await updateChangeImpactUID(updatedData)

    const updatedJSON = JSON.stringify(updateUID)

    if (!isJSONValid(updatedJSON)) {
      throw new CustomError('Payload not in JSON format', 400, {
        success: false,
        error: constant.errorMsg.INVALID,
      })
    } else {
      // if it is valid json we are calling Stored procedure
      const validRecords = csvData.length
      let results

      let retryAttempt = 1
      const maxRetries = 3

      while (retryAttempt <= maxRetries) {
        try {
          results = await sequelize.query(
            'EXEC [usp_changeimpactbulkupload] @JsonCsvData=:updatedJSON, @projectUId=:projectId, @UserInfoUId=:userInfoUID, @FileName=:fileName, @ValidRecords=:validRecords, @creatorName=:creatorName',
            {
              replacements: {
                updatedJSON,
                projectId,
                userInfoUID,
                fileName,
                validRecords,
                creatorName,
              },
              type: Sequelize.QueryTypes.RAW,
            }
          )
          if (!results[0][0].error) {
            // No error, break out of the loop
            return results
          } else {
            handleBulkUploadError(results)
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
  } catch (error) {
    console.error(`Change Impact Bulk insert error: ${JSON.stringify(error)}`)
    throw error
  }
}

/* function to validate bulk upload csv file data
 * @param {*} csvData csv file data
 * @param {*} projectId projectId Guid
 * @param {*} clientId client Id Guid
 * @returns validation error if any
 */

async function validateData(csvData, projectId, clientId) {
  const labelsObj = await getClientLabels(clientId)
  const ciData = await sequelize.query(
    'select ChangeImpactUId, Title from ChangeImpact where ProjectUId=:projectId and RowStatusUId=:rowStatusUid',
    {
      replacements: {
        projectId,
        rowStatusUid: constant.RowStatusId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  const deletedCiData = await sequelize.query(
    'select ChangeImpactUId from ChangeImpact where ProjectUId=:projectId and RowStatusUId=:rowStatusUid',
    {
      replacements: {
        projectId,
        rowStatusUid: constant.InActiveRowStatusId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  // data validation check - required check, data tyep check, string length, enums matching using joi library
  const validationSchema = dataValidationSchema(labelsObj)

  const validationFailedRecords = []
  const validationPassedRecords = []

  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    })
    const isAllIdsMatched = data['ID']?ciData[0]?.some((ci) => ci.ChangeImpactUId === data['ID']):true;
    if (validationResult.error) {
      data['Error Description'] = validationResult.error?.details
        ? validationResult.error?.details
          .map((error) => error.message)
          .join(', ')
        : 'One or More mandatory field is empty or invalid'
      validationFailedRecords.push(data)
    } else {
      const cidConst = 'ID'
      const matchingTitleObj = ciData[0].some(
        (e) => e.Title.toLowerCase() === data.Title.toLowerCase()
      )
      const matchingChangeImpactUIDObj = ciData[0].some(
        (e) => e.ChangeImpactUId === data[cidConst]
      )

      const isNotUniqueTitle = data[cidConst]
        ? matchingTitleObj && !matchingChangeImpactUIDObj
        : !data[cidConst] &&
        ciData[0].some(
          (e) => e.Title.toLowerCase() === data.Title.toLowerCase()
        )

      const matchingDeletedCiData = deletedCiData[0]?.some(
        (e) => e.ChangeImpactUId === data[cidConst]
      )
      if (matchingDeletedCiData) {
        data[constant.ErrorDescription] = `Change Impact is already deleted.`
        validationFailedRecords.push(data)
      } else if (isNotUniqueTitle) {
        data['Error Description'] = `${data.Title} is not a unique title`
        validationFailedRecords.push(data)
      } 
      else if (!isAllIdsMatched) {
        data['Error Description'] = data['Error Description']?data['Error Description'] + ',Change impact does not exists in project'
            :'Change impact does not exists in project'
        validationFailedRecords.push(data)
      } 
      else {
        validationPassedRecords.push(data)
      }
    }
  })

  return {
    validationPassedRecords,
    validationFailedRecords,
  }
}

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

/* function to validate & upload data and return error file name if any validation fails
 * @param {*} fileName uploaded csv file name string
 * @param {*} projectId projectId Guid
 * @param {*} clientId client Id Guid
 * @param {*} roles Object to get userInfoID
 * @returns error file if any invalid records or success if no invalid records
 */
const bulkUploadData = async (
  fileName,
  clientId,
  projectId,
  userInfoUId,
  ctx
) => {
  let creatorName = await sequelize.query(
    'select name from userinfo where userinfouid=:userInfoUId',
    {
      replacements: {
        userInfoUId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )
  creatorName = creatorName[0][0].name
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
  const csvString = Buffer.from(blobData).toString('utf-8')
  const csvData = (await csvtojson().fromString(csvString)) ?? []

  // validating the data for required fields and unique title
  const validatedData = await validateData(csvData, projectId, clientId)
  // Filtering valid records
  const validRecords = validatedData.validationPassedRecords
  const invalidRecords = validatedData.validationFailedRecords
  let errorRecordsBlobName = ''
  // Calling Stored procedure for Bulk insert incase 0 invalid records
  if (invalidRecords.length === 0) {
    await bulkUpload(
      validRecords,
      projectId,
      userInfoUId,
      clientId,
      creatorName,
      fileName
    )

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
  } else if (invalidRecords?.length > 0) {
    errorRecordsBlobName = await processErrorFile(
      projectId,
      clientId,
      fileName,
      invalidRecords,
      ctx
    )
  }

  if (invalidRecords?.length === 0) {
    // Reset cache for download template endpoint and stakeholder table endpoints.
    await invalidateSHTableCache(clientId, projectId)
    await redis.del(changeImpactTemplateRedisKey(clientId, projectId))
    await redis.del(communicationTemplateRedisKey(clientId, projectId))
  }

  return {
    message: invalidRecords.length === 0 ? 'Success' : 'Failed',
    errorFileName: invalidRecords.length > 0 ? errorRecordsBlobName : null,
  }
}

const processErrorFile = async (
  projectId,
  clientId,
  fileName,
  invalidRecords,
  ctx
) => {
  let errorRecordsBlobName = null
  const blobServiceClient = getBlockBlobClient()
  const [projectName, userName, clientName] = await Promise.all([
    sequelize.query(
      'select name from Project where projectuid=:projectId and RowStatusUId=:rowStatusId',
      {
        replacements: {
          projectId:projectId,
          rowStatusId: constant.RowStatusId,
        },
        type: Sequelize.QueryTypes.RAW,
      }
    ),
    sequelize.query(
      'select name from UserInfo where userInfoUId=:userInfoUId and RowStatusUId=:rowStatusId',
      {
        replacements: {
          userInfoUId: ctx.userInfoUId,
          rowStatusId: constant.RowStatusId,
        },
        type: sequelize.QueryTypes.SELECT,
      }
    ),
    sequelize.query(
      'select name from client where clientUId=:clientId and RowStatusUId=:rowStatusId',
      {
        replacements: {
          clientId: clientId,
          rowStatusId: constant.RowStatusId,
        },
        type: sequelize.QueryTypes.SELECT,
      }
    ),
  ]);
  const date = new Date();
  // This formats it to something like '2024-12-17_15-30-00'
  const dateString = date.toISOString().replace(/T/, '_').replace(/\..+/, '');
  if (projectName[0].length > 0) {
    errorRecordsBlobName =
      clientName[0].name +
      '_' +
      projectName[0][0].name +
      '_' +
      userName[0].name +
      '_' +
      'ChangeImpact_BulkUpload_Error' +
      '_' +
      dateString +
      '.xlsm';
    const ciTemplateContainerClient = blobServiceClient.getContainerClient(
      constant.CONTAINER_NAMES.Template
    )
    const blockBlobCITemplateClient =
      ciTemplateContainerClient.getBlockBlobClient(constant.TemplateName)
    const errorContainerClient = blobServiceClient.getContainerClient(
      constant.CONTAINER_NAMES.Error
    )
    const blockBlobErrorClient =
      errorContainerClient.getBlockBlobClient(errorRecordsBlobName)
    const response = await blockBlobCITemplateClient.download()
    const buffer = await streamToBuffer(response.readableStreamBody)

    // Get master data from DB
    const masterData = await getReferenceData(
      projectId,
      clientId,
      constant.level.PROJECT,
      ctx
    )

    // Master data writing on template file
    const blobWithMasterData = await masterDataWriting(
      buffer,
      masterData,
      projectName[0]
    )

    // Get customize labels from DB
    const labels = await getClientLabels(clientId)

    const headerIndex = 2
    const instructionLetter = 'B'
    const exampleNotes = 'E'

    // Write customize label headers
    const headerMapping = {
      Level01: {
        letter: 'H',
        property: labels[constant.CLIENT_LABEL.Level01],
      },
      Level02: {
        letter: 'I',
        property: labels[constant.CLIENT_LABEL.Level02],
      },
      Level03: {
        letter: 'J',
        property: labels[constant.CLIENT_LABEL.Level03],
      },
      Level04: {
        letter: 'L',
        property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
      },
      LocationLevel01: {
        letter: 'W',
        property: labels[constant.LOCATION_LEVEL.Location1],
      },
      LocationLevel02: {
        letter: 'X',
        property: labels[constant.LOCATION_LEVEL.Location2],
      },
      LocationLevel03: {
        letter: 'Y',
        property: labels[constant.LOCATION_LEVEL.Location3],
      },
      BphLevel01: {
        letter: 'Z',
        property: labels[constant.BPH_LEVEL.ProcessLevel1],
      },
      BphLevel02: {
        letter: 'AA',
        property: labels[constant.BPH_LEVEL.ProcessLevel2],
      },
      BphLevel03: {
        letter: 'AB',
        property: labels[constant.BPH_LEVEL.ProcessLevel3],
      },
    }

    const instructionMapping = {
      Level01: {
        letter: `${instructionLetter}40`,
        property: labels[constant.CLIENT_LABEL.Level01],
      },
      Level02: {
        letter: `${instructionLetter}41`,
        property: labels[constant.CLIENT_LABEL.Level02],
      },
      Level03: {
        letter: `${instructionLetter}42`,
        property: labels[constant.CLIENT_LABEL.Level03],
      },
      Level04: {
        letter: `${instructionLetter}44`,
        property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
      },
      LocationLevel01: {
        letter: `${instructionLetter}91`,
        property: labels[constant.LOCATION_LEVEL.Location1],
      },
      LocationLevel02: {
        letter: `${instructionLetter}92`,
        property: labels[constant.LOCATION_LEVEL.Location2],
      },
      LocationLevel03: {
        letter: `${instructionLetter}93`,
        property: labels[constant.LOCATION_LEVEL.Location3],
      },
      BphLevel01: {
        letter: `${instructionLetter}94`,
        property: labels[constant.BPH_LEVEL.ProcessLevel1],
      },
      BphLevel02: {
        letter: `${instructionLetter}95`,
        property: labels[constant.BPH_LEVEL.ProcessLevel2],
      },
      BphLevel03: {
        letter: `${instructionLetter}96`,
        property: labels[constant.BPH_LEVEL.ProcessLevel3],
      },
      // Notes customization
      Level01Notes: {
        letter: `${exampleNotes}40`,
        property: `List of ${labels[constant.CLIENT_LABEL.Level01]}`,
      },
      Level02Notes: {
        letter: `${exampleNotes}41`,
        property: `List of ${labels[constant.CLIENT_LABEL.Level02]}`,
      },
      Level03Notes: {
        letter: `${exampleNotes}42`,
        property: `List of ${labels[constant.CLIENT_LABEL.Level03]}`,
      },
      LocationLevel01Notes: {
        letter: `${exampleNotes}91`,
        property: `Select from the list of all ${labels[constant.LOCATION_LEVEL.Location1]} (master data). `,
      },
      LocationLevel02Notes: {
        letter: `${exampleNotes}92`,
        property: `List of ${labels[constant.LOCATION_LEVEL.Location2]} (master Data), on selection of ${labels[constant.LOCATION_LEVEL.Location1]}, ${labels[constant.LOCATION_LEVEL.Location2]} drop-downs only show values corresponding to the selected parent states`,
      },
      LocationLevel03Notes: {
        letter: `${exampleNotes}93`,
        property: `List of${labels[constant.LOCATION_LEVEL.Location3]} (master Data), on selection of ${labels[constant.LOCATION_LEVEL.Location1]} and ${labels[constant.LOCATION_LEVEL.Location2]}, ${labels[constant.LOCATION_LEVEL.Location3]} drop-downs only show values corresponding to the selected parent states `,
      },
      BphLevel01Notes: {
        letter: `${exampleNotes}94`,
        property: `Select  from the list of all ${labels[constant.BPH_LEVEL.ProcessLevel1]}(master data).`,
      },
      BphLevel02Notes: {
        letter: `${exampleNotes}95`,
        property: `Select  from the list of all ${labels[constant.BPH_LEVEL.ProcessLevel2]}(master data).`,
      },
      BphLevel03Notes: {
        letter: `${exampleNotes}96`,
        property: `Select  from the list of all ${labels[constant.BPH_LEVEL.ProcessLevel3]}(master data).`,
      },
      Level04Notes: {
        letter: `${exampleNotes}44`,
        property: `a) on selection of any higher org level, children are auto-populated.
              b) on selection of Personas, associated ${labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD]} are auto-populated.`,
      },
      personaNotes: {
        letter: `${exampleNotes}43`,
        property: `List Of Persona`,
      },
    }

    // Load the template using xlsx-populate
    const workbook = await XlsxPopulate.fromDataAsync(blobWithMasterData)

    // Access the desired sheet of the Excel template
    const sheet = workbook.sheet('Template')
    const instructionSheet = workbook.sheet('Instructions')

    const transformDatesInvalidRecord = invalidRecords.map((record) => {
      record[constant.StartDate] = record[constant.StartDate]
        ? new Date(record[constant.StartDate]).toISOString()
        : null
      record[constant.EndDate] = record[constant.EndDate]
        ? new Date(record[constant.EndDate]).toISOString()
        : null
      return record
    })
    transformDatesInvalidRecord.forEach((data, rowIndex) => {
      Object.keys(data).forEach((columnName, colIndex) => {
        sheet.cell(rowIndex + 3, colIndex + 2).value(data[columnName])
      })
    })

    Object.keys(instructionMapping).forEach((v) => {
      instructionSheet
        .cell(`${instructionMapping[v].letter}`)
        .value(instructionMapping[v].property)
    })

    Object.keys(headerMapping).forEach((v) => {
      sheet
        .cell(`${headerMapping[v].letter}${headerIndex}`)
        .value(headerMapping[v].property)
    })

    // Save the updated workbook
    const updatedBuffer = await workbook.outputAsync()

    // Upload the updated Excel copy to the destination container
    await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)

    return errorRecordsBlobName
  } else {
    throw new CustomError('Project does not exists', 422, {
      success: false,
      error: 'Project does not exists',
    })
  }
}

const bulkUploadDataV2 = async (
  fileName,
  clientId,
  projectId,
  userInfoUId,
  ctx
) => {
  try {
    const blobService = getBlobService()
    const blobData = blobService.getBlobFromContainer(
      constant.CONTAINER_NAMES.New,
      fileName
    )

    const { contentLength } = await blobData.getProperties()
    // 10 MB file size check
    const maxSizeInBytes = 10 * 1024 * 1024
    if (contentLength > maxSizeInBytes) {
      throw new CustomError(constant.errorMsg.SIZE, 422, {
        success: false,
        error: constant.errorMsg.SIZE,
      })
    }

    const csvString = (await blobData.downloadToBuffer()).toString()
    const csvData = (await csvtojson().fromString(csvString)) ?? []
    const {
      validationPassedRecords: validRecords,
      validationFailedRecords: invalidRecords,
    } = await validateData(csvData, projectId, clientId)

    if (validRecords.length > 0) {
      const userInfo = await sequelize.query(
        'SELECT name FROM UserInfo WHERE UserInfoUId=:userInfoUId',
        {
          replacements: {
            userInfoUId,
          },
          type: Sequelize.QueryTypes.RAW,
        }
      )
      const creatorName = userInfo[0][0].name

      await bulkUpload(
        validRecords,
        projectId,
        userInfoUId,
        clientId,
        creatorName,
        fileName
      )

      await blobService.moveBlobToCompletedContainer(fileName, blobData)

      await invalidateSHTableCache(clientId, projectId)
      await redis.del(changeImpactTemplateRedisKey(clientId, projectId))
      await redis.del(communicationTemplateRedisKey(clientId, projectId))
    }
    let errorFileName = null
    if (invalidRecords.length > 0) {
      errorFileName = await processErrorFile(
        projectId,
        clientId,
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
  } catch (error) {
    throw error
  }
}

const bulkUploadSchedular = async (context) => {
  try {
    const randomString = crypto.randomBytes(5)
        .toString('base64')
        .replace(/[^a-zA-Z0-9]/g, '')
        .substring(0, 5);
    context.log('randomString ', randomString)
    context.log('Fetch & update category/sub category scores ', randomString)
    await fetchAndUpdateSubCategoriesScores(context, randomString)

    context.log('CI Bulk Upload Schedular Started! ', randomString)
    context.log('getAllReadyFileDetails start time : ', new Date().toISOString(), randomString)

    const filesForBulkUPload = await getAllReadyFileDetails()
    
    if (filesForBulkUPload.length > 0) {
      // for (const element of filesForBulkUPload) {
        // await sequelize.query(` 
        //   update CIFileProcessingDetail
        //   SET Status='ReadyForUpload',
        //   modifiedon=GETDATE()
        //   where FileProcessingDetailUid='${filesForBulkUPload[0].FileProcessingDetailUId}'
        // `)
        let result 
        console.time('usp_changeimpactbulkuploadbyschedular_opt')
        try {
          result = await sequelize.query(
            'EXEC [dbo].[usp_changeimpactbulkuploadbyschedular_opt] @FileProcessingDetailUId=:FileProcessingDetailUId, @projectUID=:projectUID,@UserInfoUId=:UserInfoUId,@FileName=:FileName,@createdBy=:createdBy,@ValidRecords=:ValidRecords',
            {
              replacements: {
                FileProcessingDetailUId: filesForBulkUPload[0].FileProcessingDetailUId,
                projectUID: filesForBulkUPload[0].ProjectUId,
                UserInfoUId: filesForBulkUPload[0].CreatedBy,
                FileName: filesForBulkUPload[0].FileName,
                createdBy: filesForBulkUPload[0].CreatedBy,
                ValidRecords: filesForBulkUPload[0].ValidCount
              },
              type: QueryTypes.RAW,
            }
          )
        } catch (error) {
          const isTimeout =
          error.name === 'SequelizeDatabaseError' && error.original?.code === 'ETIMEDOUT' ||
          error.name === 'SequelizeTimeoutError';
          if (isTimeout) {
            await handleSPTimeout(filesForBulkUPload[0].FileProcessingDetailUId)
          }
        }
        
        console.timeEnd('usp_changeimpactbulkuploadbyschedular_opt')

        if (result[0]?.error) {
          throw result[0].error
        }

        await invalidateSHTableCache(filesForBulkUPload[0].ClientUId, filesForBulkUPload[0].ProjectUId)
        await redis.del(
          changeImpactTemplateRedisKey(filesForBulkUPload[0].ClientUId, filesForBulkUPload[0].ProjectUId)
        )
        await redis.del(
          communicationTemplateRedisKey(filesForBulkUPload[0].ClientUId, filesForBulkUPload[0].ProjectUId)
        )

        context.log('moveBlobToCompletedContainer start time : ', new Date().toISOString())

        const fileName = result[0][0]?.FileName
        const blobService = getBlobService()
        const blobData = blobService.getBlobFromContainer(
          constant.CONTAINER_NAMES.New,
          fileName
        )
        await blobService.moveBlobToCompletedContainer(fileName, blobData)
        context.log('moveBlobToCompletedContainer end time : ', new Date().toISOString(), randomString)

        
      // }
    }
    const endTime = new Date();
    context.log(endTime.toISOString(), 'CI Bulk Upload Schedular Completed!', randomString);


  } catch (error) {
    context.log(JSON.stringify(error))
    throw error
  }
}

const getAllReadyFileDetails = async () => {
  const query = `SELECT TOP 1
  t.FileProcessingDetailUId,      
  t.FileName,      
  t.ClientUId,      
  t.ProjectUId,      
  t.CreatedBy,      
  COUNT(   CASE      
               WHEN (i.IsValidRecord = 'Y' and (i.ErrorDescription is null OR i.ErrorDescription = '')) THEN      
                   1      
           END      
       ) AS ValidCount      
FROM CIFileProcessingDetail t      
  JOIN ChangeImpactIntermediate i      
      ON t.FileProcessingDetailUId = i.FileProcessingDetailUId      
WHERE t.Status = 'InProgress' AND i.IsDataProcessed ='N'      
GROUP BY t.FileProcessingDetailUId,      
       t.ClientUId,      
       t.ProjectUId,      
       t.CreatedBy,      
       t.FileName,
       t.CreatedOn      
HAVING COUNT(   CASE      
                  WHEN i.IsValidRecord = 'Y' THEN      
                      1      
              END      
          ) = SUM(   CASE      
                         WHEN (i.AIStatus = 'Completed' OR i.AIStatus ='Failed') THEN      
                             1      
                         ELSE      
                             0      
                     END      
                 )  order by t.CreatedOn`
  return await sequelize.query(query, { type: QueryTypes.SELECT })
}

const changeImpactIntermediate = async (context) => {
  try {
    context.log('File processing started')
    const fetchDraftRecords = await getCIDraftRecord()
    if (!fetchDraftRecords[0].length) {
      context.log('No File found in Draft status')
      return
    }

//    for (const element of fetchDraftRecords[0]) {
      await processFile(
        context,
        fetchDraftRecords[0][0].filepath,
        fetchDraftRecords[0][0].projectId,
        fetchDraftRecords[0][0].clientId,
        fetchDraftRecords[0][0].fileProcessingDetailId
      )
//    }
    context.log.info('File Processing completed!')
  } catch (error) {
    context.log('changeImpactIntermediate ', error)
    throw error
  }
}

const changeImpactIntermediate2 = async (context) => {
  try {
    context.log('File processing started')
    const fetchDraftRecords = await getCIDraftRecord()
    if (!fetchDraftRecords[0].length) {
      context.log('No File found in Draft status')
      return
    }

      await processFile2(
        context,
        fetchDraftRecords[0][0].filepath,
        fetchDraftRecords[0][0].projectId,
        fetchDraftRecords[0][0].clientId,
        fetchDraftRecords[0][0].fileProcessingDetailId
      )
    context.log.info('File Processing completed!')
  } catch (error) {
    context.log('changeImpactIntermediate ', error)
    throw error
  }
}

async function processFile(
  context,
  filepath,
  projectId,
  clientId,
  fileProcessingDetailId
) {
  context.log('Fetch File data from : ', filepath, fileProcessingDetailId , ' blob start time : ', new Date().toISOString())
  const blobService = getBlobService()
  const blobData = blobService.getBlobFromContainer(
    constant.CONTAINER_NAMES.New,
    filepath
  )
  context.log('Fetch File data from blob end time : ', new Date().toISOString(), filepath, fileProcessingDetailId)

  context.log('Convert File to csv start time : ', new Date().toISOString(), filepath, fileProcessingDetailId)
  const csvString = (await blobData.downloadToBuffer()).toString()
  const csvData = await csvtojson({
    noheader: false,
    headers: null,
    delimiter: ',',
  }).fromString(csvString)
  const filteredCsvData = csvData.filter((item) => item.Title && item.Title.trim() !== '');
  context.log('Convert File to csv end time : ', new Date().toISOString(), filepath, fileProcessingDetailId)

  context.log('Add UID to csv data start time : ', new Date().toISOString(), filepath, fileProcessingDetailId)
  const csvDataWithUID = addUIDToCsvData(
    filteredCsvData,
    fileProcessingDetailId,
    projectId
  )
  const updatedData = sanitizeCsvData(csvDataWithUID)
 
  // ProgressIndicator changed to Validating
  await sequelize.query(` 
    update CIFileProcessingDetail
    SET ProgressIndicator = 'Validating'
    where FileProcessingDetailUid='${fileProcessingDetailId}'
  `)
  const {
    validationPassedRecords: validRecords,
    validationFailedRecords: invalidRecords,
  } = await validateDataV2(updatedData, projectId, clientId, context)
  const combinedResult = [
    ...transformData(validRecords, true),
    ...transformData(invalidRecords, false),
  ]
  let dataToProcess
  try{
    const jsonArray = JSON.stringify(combinedResult)
    const finalJson = JSON.parse(jsonArray)
    await processLabels(finalJson, clientId)

    // ProgressIndicator changed to Processing 
  await sequelize.query(` 
    update CIFileProcessingDetail
    SET ProgressIndicator = 'Processing'
    where FileProcessingDetailUid='${fileProcessingDetailId}'
  `)
    context.log('spValidationsDataTransformation start time : ', new Date().toISOString(), filepath, fileProcessingDetailId)
     dataToProcess = await spValidationsDataTransformation(JSON.stringify(finalJson));
  } catch(error){
    context.log('spValidationsDataTransformation catch block invoked at : ', new Date().toISOString(), filepath, fileProcessingDetailId)
    updateFileProcessingDetailStatus(fileProcessingDetailId, 'Failed', 'CHANGEIMPACT');
    return error;
  }
  context.log('insertChangeImpactIntermediate start time : ', new Date().toISOString(), dataToProcess[0].length, filepath, fileProcessingDetailId)
  await insertChangeImpactIntermediate(dataToProcess[0])
  context.log('insertChangeImpactIntermediate end time : ', new Date().toISOString(), filepath, fileProcessingDetailId)


  await updateFileProcessingDetail(
    context,
    fileProcessingDetailId,
    dataToProcess[0].filter(item => item.IsValidRecord === "Y").length,
    dataToProcess[0].filter(item => item.IsValidRecord === "N").length
  )
  context.log.info('File Processed ', filepath, fileProcessingDetailId)
}


async function processFile2(
  context,
  filepath,
  projectId,
  clientId,
  fileProcessingDetailId
) {
  context.log('Fetch File data from : ', filepath, fileProcessingDetailId , ' blob start time : ', new Date().toISOString())
  const blobService = getBlobService()
  const blobData = blobService.getBlobFromContainer(
    constant.CONTAINER_NAMES.New,
    filepath
  )
  context.log('Fetch File data from blob end time : ', new Date().toISOString(), filepath, fileProcessingDetailId)

  context.log('Convert File to csv start time : ', new Date().toISOString(), filepath, fileProcessingDetailId)
  const csvString = (await blobData.downloadToBuffer()).toString()
  const csvData = await csvtojson({
    noheader: false,
    headers: null,
    delimiter: ',',
  }).fromString(csvString)
  const cleanedData = csvData.filter(obj =>
    !Object.values(obj).every(value => value === '' || value === null)
  );
  const filteredCsvData = cleanedData.filter(value =>
    value[constant.CI_TEMPLATE_FIELD.ACTION_TYPE] === constant.OptionsEnum.actionType.Edit ||
    value[constant.CI_TEMPLATE_FIELD.ACTION_TYPE] === constant.OptionsEnum.actionType.Add
  ).map(row => {
    if (row.ShgLoc === '' || row.ShgLoc === undefined) {
      row.ShgLoc = [];
    }
    return row;
  });

  const noChangeData = cleanedData.filter(value =>
    value[constant.CI_TEMPLATE_FIELD.ACTION_TYPE].toLowerCase() === constant.OptionsEnum.actionType.NoChange.toLowerCase()
  );

  if(noChangeData.length == cleanedData.length){
  
    await sequelize.query(` 
      update CIFileProcessingDetail
      SET ProgressIndicator = 'Processing', Status = 'Completed'
      where FileProcessingDetailUid='${fileProcessingDetailId}'
    `) 

  }
  else {
  context.log('Convert File to csv end time : ', new Date().toISOString(), filepath, fileProcessingDetailId)
  context.log('Add UID to csv data start time : ', new Date().toISOString(), filepath, fileProcessingDetailId)
  const csvDataWithUID = addUIDToCsvData(
    filteredCsvData,
    fileProcessingDetailId,
    projectId
  )
  context.log('Add UID to csv data end time : ', new Date().toISOString(), filepath, fileProcessingDetailId)

  context.log('Sanitize csv data start time : ', new Date().toISOString(), filepath, fileProcessingDetailId)
  const updatedData = sanitizeCsvData(csvDataWithUID)
  context.log('Sanitize csv data end time : ', new Date().toISOString(), filepath, fileProcessingDetailId)

  context.log('Sanitize csv data start time : ', new Date().toISOString(), filepath, fileProcessingDetailId)
  // ProgressIndicator changed to Validating
  await sequelize.query(` 
    update CIFileProcessingDetail
    SET ProgressIndicator = 'Validating'
    where FileProcessingDetailUid='${fileProcessingDetailId}'
  `)

  const getClientLowestLevelLocationQuery = `SELECT dbo.fn_getClientLowestLocation('${clientId}') AS LowestLocation`;
  const lowestLocRes = await mssqlDB.executeQuery(getClientLowestLevelLocationQuery);


  const {
    validationPassedRecords: validRecords,
    validationFailedRecords: invalidRecords,
  } = await validateDataV3(updatedData, projectId, clientId, context, lowestLocRes[0]?.LowestLocation)
  const combinedResult = [
    ...transformData(validRecords, true),
    ...transformData(invalidRecords, false)
  ]

  const noChangeResult = [
    ...transformData(noChangeData, true)
  ]
  let dataToProcess
  let dataToNotProcess
  let countresult
  let noChangefinalArray
  // let combinedresult
  // let rawCsvData 
  try{
    const jsonArray = JSON.stringify(combinedResult)
    // rawCsvData = combinedResult
    const noChangejsonArray = JSON.stringify(noChangeResult)
    const finalJson = JSON.parse(jsonArray)
    noChangefinalArray = JSON.parse(noChangejsonArray)
    await processLabels(finalJson, clientId)
    await processLabels(noChangefinalArray, clientId)

    console.time('LocMapping');
    await getShgLocMapping(
      JSON.stringify(finalJson),
        projectId,fileProcessingDetailId
      )
    console.timeEnd('LocMapping')

      console.time('ValidationSP');
       dataToProcess = await spValidationsDataTransformationv2(JSON.stringify(finalJson), fileProcessingDetailId);
      console.timeEnd('ValidationSP')
       if(dataToProcess[0][0]?.error){
        updateFileProcessingDetailStatus(fileProcessingDetailId, 'Failed', 'CHANGEIMPACT');
        context.log('Error log while validation data : ', dataToProcess[0][0]?.error)
       }
       dataToNotProcess = await spNoChangeDataValidationsDataTransformation(JSON.stringify(noChangefinalArray),fileProcessingDetailId);
       context.log('log while validation nochangesdata : ', dataToNotProcess);
    countresult = validationcountresult(dataToProcess)
   } catch(error){
    updateFileProcessingDetailStatus(fileProcessingDetailId, 'Failed', 'CHANGEIMPACT');
    return error;
  }
    if (Object.keys(countresult).length === 0) {
      // ProgressIndicator changed to Processing 
    await sequelize.query(` 
      update CIFileProcessingDetail
      SET ProgressIndicator = 'Processing'
      where FileProcessingDetailUid='${fileProcessingDetailId}'
    `)
  await insertChangeImpactIntermediate(dataToProcess[0], fileProcessingDetailId)
  context.log('insertChangeImpactIntermediate : ', dataToProcess[0]);
  // setting inprogress status for 2nd scheduler
  await updateFileProcessingDetail(
    context,
    fileProcessingDetailId,
    dataToProcess[0].filter(item => item.IsValidRecord === "Y").length,
    dataToProcess[0].filter(item => item.IsValidRecord === "N").length
  )
  context.log.info('File Processed ', filepath, fileProcessingDetailId)
  context.log('insertChangeImpactIntermediate end time : ', new Date().toISOString(), filepath, fileProcessingDetailId)
  }
  else {
    // dataToProcess[0] = dataToProcess[0].map(item1 => {
    //   const match = rawCsvData.find(item2 => item2.Title === item1.Title);
    //   return {
    //     ...item1, // Pull all fields from array1
    //     ShgLoc: match?.ShgLoc ?? [] // Optional chaining with fallback
    //   };
    // });
    // Note: get the response of error file name in this function and update in CIFileProcessingDetail table
    const combinedData = [...(dataToProcess[0] || []),...(dataToNotProcess[0] || [])];  
    console.log("combinedData", combinedData)  
    const ciErroFileNameResult = await createErrorFileCI(combinedData, clientId,projectId, context, fileProcessingDetailId)
    const validationMessages = constant?.validationErrorComment
    const formattedArray = Object.entries(countresult)
    .filter(([key]) => validationMessages[key])
    .map(([key, count]) => {
      const stringerror = `row(s) ${validationMessages[key]}`
      return `${count} ${stringerror}`;
    });
    const errorResponseString = JSON.stringify(formattedArray)
    
    await upsertRecord(fileProcessingDetailId, errorResponseString, ciErroFileNameResult);
    context.log("invalid Records detected");
    
    }
  }
  
}
async function upsertRecord(fileProcessingDetailId, errorResponseString, ciErroFileNameResult) {
  
  try {
    const query = `exec usp_insertorupdatechangeimpactbulkuploaderror
     @FileProcessingDetailUId=:fileProcessingDetailId,
     @ErrorResponse=:errorResponseString,
     @ErrorFileName=:ciErroFileNameResult`
    return await sequelize.query(query, {
      replacements: { fileProcessingDetailId, errorResponseString, ciErroFileNameResult},
      type: QueryTypes.UPDATE,
    })
  } catch (error) {
    console.error('Error in upsert operation:', error);
  }
}

async function spValidationsDataTransformation(combinedResult) {
  const query = `exec usp_cibulkuploadverification_v2 @JsonCsvData=:combinedResult`
  return await sequelize.query(query, {
    replacements: { combinedResult },
    type: QueryTypes.UPDATE,
  })
}
const validationcountresult = (sprecords) => {
  const errortypejoi = constant.validationErrorTypebox
  const validationCounts = {};
  if (sprecords){
    sprecords[0].forEach((recordmessage) => { 
      const errorMessages = recordmessage?.ErrorDescription?.split(',');
      recordmessage.ErrorDescription = recordmessage?.ErrorDescription ? recordmessage.ErrorDescription.replaceAll('<comma>',','): ''
      const matchedValidationNames = new Set();
      let matchFound = false; // Flag to check if a match was found
    if (errorMessages) {
      errorMessages?.forEach((message) => {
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
    }
    });
return validationCounts
  }
  return {}

}

async function createErrorFileCI(data, clientId, projectId,context, fileProcessingDetailId) {
  // get client lowest level location
  const getClientLowestLevelLocationQuery = `SELECT dbo.fn_getClientLowestLocation('${clientId}') AS LowestLocation`;
  const lowestLocRes = await mssqlDB.executeQuery(getClientLowestLevelLocationQuery);

  // Get userinfo id from CIfileproceesingdetail table
  const userInfoIdResult = 
  await sequelize.query(
    'select CreatedBy from [dbo].[CIFileProcessingDetail] where FileProcessingDetailUId=:fileProcessingDetailId',
    {
      replacements: {
        fileProcessingDetailId: fileProcessingDetailId,
      },
      type: sequelize.QueryTypes.SELECT,
    },
  )
      // Get customize labels from DB
      const labels = await getClientLabels(clientId);
      // Get master data from DB
      context.userInfoUId = userInfoIdResult[0].CreatedBy
      const masterData = await getReferenceData(projectId, clientId, constant.level.PROJECT, null)
      const projectSelectionQuery = 'select name from Project where projectuid=:projectUId and RowStatusUId=:rowStatus';
      const [projectName, programName, userName,clientName] = await Promise.all([
        sequelize.query(projectSelectionQuery, {
          replacements: {
            projectUId: projectId,
            rowStatus: constant.RowStatusId,
          },
          type: sequelize.QueryTypes.SELECT,
        }),
        sequelize.query(
          `select prg.name from Program prg INNER JOIN Project prj ON prj.ProgramUID = prg.ProgramUId AND prj.RowStatusUId='00100000-0000-0000-0000-000000000000' where prj.projectuid=:projectId and prg.RowStatusUId='00100000-0000-0000-0000-000000000000'`,
          {
            replacements: { projectId },
            type: Sequelize.QueryTypes.SELECT,
          }
        ),
        sequelize.query(
          'select name from UserInfo where userInfoUId=:userInfoUId and RowStatusUId=:rowStatus',
          {
            replacements: {
              userInfoUId: userInfoIdResult[0]?.CreatedBy,
              rowStatus: constant.RowStatusId,
            },
            type: sequelize.QueryTypes.SELECT,
          },
        ),
        sequelize.query(
          'select name from client where clientUId=:clientId and RowStatusUId=:rowStatus',
          {
            replacements: {
              clientId,
              rowStatus: constant.RowStatusId,
            },
            type: sequelize.QueryTypes.SELECT,
          },
        ),
      ]);
      
      const date = new Date();
      // This formats it to something like '2024-12-17_15-30-00'
      const dateString = date.toISOString().replace(/T/, '_').replace(/\..+/, '');
      const errorFileName =
        clientName[0].name +
        '_' +
        projectName[0].name +
        '_' +
        userName[0].name +
        '_' +
        'ChangeImpact_BulkUpload_Error' +
        '_' +
        dateString +
        '.xlsm';

      // Instance of blob storage
      const blobServiceClient = getBlockBlobClient();

      // Get template file on blob storage
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(constant.CONTAINER_NAMES.Template);
      const blockBlobCSVDownloadClient = containerCsvDownloadClient.getBlockBlobClient(constant.TemplateName);
      const errorContainerClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Error
      )
      const blockBlobErrorClient = errorContainerClient.getBlockBlobClient(errorFileName)
      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()

      // Master data writing on template file
      const blobWithMasterData = await masterDataWriting(
          blobData,
          masterData,
          projectName?.[0]?.name
        )

      const workbookTemplate = await XlsxPopulate.fromDataAsync(blobWithMasterData)

      // Access the desired sheet
      const templateSheet = workbookTemplate.sheet('Template_Change Impacts')
     
      // Indexes to write on sheet
      const dataIndex = 5
      writeHeadersAndInstructionsV2(workbookTemplate, labels,  projectName[0]?.name, programName[0]?.name, lowestLocRes[0]?.LowestLocation)
      
      console.log('createErrorFileCI data', data);
      writeDataToSheetV2(workbookTemplate, data, 'Y')
      
     
      const transformDataRecord = transformData(data);
      transformDataRecord.forEach(item => {
        delete item.AIGeneratedfields 
        delete item.ChangeImpactUId 
        delete item.CILocationJson 
        delete item.FileProcessingDetailUId
        delete item.IsValidRecord 
        delete item.AIStatus
        delete item.AIRequired
        delete item.ProjectUId
        if(lowestLocRes[0]?.LowestLocation ==1 ){
          delete item.Location3
          delete item.Location2
        }
        if(lowestLocRes[0]?.LowestLocation ==2){
          delete item.Location3
          delete item.Location1
        }
        if(lowestLocRes[0]?.LowestLocation ==3 ){
          delete item.Location1
          delete item.Location2
        }

      })

      const exampleSheet = workbookTemplate.sheet('Template_Examples CI')
      const definitionsSheet = workbookTemplate.sheet('Definitions')
      if (lowestLocRes[0]?.LowestLocation === 1) {
        templateSheet
          .cell(`AT2`)
          .value(
            `What are the ${labels[constant.LOCATION_LEVEL.Location1]} this impact is affecting?`
          )
        exampleSheet
          .cell(`AS2`)
          .value(
            `What are the ${labels[constant.LOCATION_LEVEL.Location1]} this impact is affecting?`
          )
        definitionsSheet
          .cell(`C50`)
          .value('Top-level locations affected by the change')
        definitionsSheet
          .cell(`D50`)
          .value(
            'To map the geographical impact of the change. To refine the locations, please use the communication detail page'
          )
        definitionsSheet
          .cell(`G50`)
          .value(
            `What are the ${labels[constant.LOCATION_LEVEL.Location1]} this impact is affecting? \nList of locations (${labels[constant.LOCATION_LEVEL.Location1]})`
          )
        definitionsSheet.cell(`G50`).style('wrapText', true)
        const rangeData = exampleSheet.range(`AS5:AS9`)
        rangeData.value('Asia')
      }
      if (lowestLocRes[0]?.LowestLocation === 2) {
        templateSheet
          .cell(`AT2`)
          .value(
            `What are the ${labels[constant.LOCATION_LEVEL.Location2]} this impact is affecting?`
          )
        exampleSheet
          .cell(`AS2`)
          .value(
            `What are the ${labels[constant.LOCATION_LEVEL.Location2]} this impact is affecting?`
          )
        definitionsSheet
          .cell(`C50`)
          .value(
            `Secondary-level locations associated with ${labels[constant.LOCATION_LEVEL.Location2]}.`
          )
        definitionsSheet
          .cell(`D50`)
          .value(
            'To refine the understanding of the geographical impact. To refine the locations, please use the communication detail page'
          )
        definitionsSheet
          .cell(`G50`)
          .value(
            `What are the ${labels[constant.LOCATION_LEVEL.Location2]} this impact is affecting? \nList of locations (${labels[constant.LOCATION_LEVEL.Location2]})`
          )
        definitionsSheet.cell(`G50`).style('wrapText', true)
        const rangeData = exampleSheet.range(`AS5:AS9`)
        rangeData.value('Asia/India')
      }
      if (lowestLocRes[0]?.LowestLocation === 3) {
        templateSheet
          .cell(`AT2`)
          .value(
            `What are the ${labels[constant.LOCATION_LEVEL.Location3]} this impact is affecting?`
          )
        exampleSheet
          .cell(`AS2`)
          .value(
            `What are the ${labels[constant.LOCATION_LEVEL.Location3]} this impact is affecting?`
          )
        definitionsSheet
          .cell(`C50`)
          .value(
            `Third-level locations associated with ${labels[constant.LOCATION_LEVEL.Location3]}.`
          )
        definitionsSheet
          .cell(`D50`)
          .value(
            'To further narrow down location-specific impacts. To refine the locations, please use the communication detail page'
          )
        definitionsSheet
          .cell(`G50`)
          .value(
            `What are the ${labels[constant.LOCATION_LEVEL.Location3]} this impact is affecting? \nList of locations (${labels[constant.LOCATION_LEVEL.Location3]})`
          )
        definitionsSheet.cell(`G50`).style('wrapText', true)
        const rangeData = exampleSheet.range(`AS5:AS9`)
        rangeData.value('Asia/India/Mumbai')
      }

      if (transformDataRecord && transformDataRecord.length > 0) {
          const rangeData = templateSheet.range(`C5:BC${transformDataRecord.length + dataIndex}`)
          rangeData.value(_.map(transformDataRecord, _.values))
      }

      const fileBuffer = await workbookTemplate.outputAsync();

      await blockBlobErrorClient.uploadData(fileBuffer, fileBuffer.length)
      
      return errorFileName

}


async function spValidationsDataTransformationv2(combinedResult, fileProcessingDetailId) {
  try {
  const query = `exec usp_cibulkuploaddataverification @JsonCsvData=:combinedResult`
  return await sequelize.query(query, {
    replacements: { combinedResult },
    type: QueryTypes.UPDATE,
  })
}
catch(error)
{
  console.log("error in spValidationsDataTransformationv2 ",error);
  const isTimeout =
      error.name === 'SequelizeDatabaseError' && error.original?.code === 'ETIMEDOUT' ||
      error.name === 'SequelizeTimeoutError';
      if (isTimeout) {
        await handleSPTimeout(fileProcessingDetailId)
      }
  throw error
}
}

async function spNoChangeDataValidationsDataTransformation(combinedResult, fileProcessingDetailId) {
  try {
  const query = `exec usp_ciprocessnochangedata @JsonCsvData=:combinedResult`
  return await sequelize.query(query, {
    replacements: { combinedResult },
    type: QueryTypes.UPDATE,
  })
}
catch(error)
{
  console.log("error in spNoChangeDataValidationsDataTransformation ",error);
  const isTimeout =
      error.name === 'SequelizeDatabaseError' && error.original?.code === 'ETIMEDOUT' ||
      error.name === 'SequelizeTimeoutError';
      if (isTimeout) {
        await handleSPTimeout(fileProcessingDetailId)
      }
  throw error
}
}

// Helper Functions:
const findMismatchedCIds = (array1, array2) => {
  const filteredArray2 = array2.filter(item => item.ID !== '' && item.ID != null);
  const idsArray1 = new Set(array1.map(item => item.ChangeImpactUId));

  // Check if any id from array1 is not in array2
  for (const item of filteredArray2) {
    if (!idsArray1.has(item.ID)) {
      return true;
    }
  }
  return false;
};

async function validateDataV2(csvData, projectId, clientId, context) {
  context.log('validateDataV2 start time : ', new Date().toISOString())
  const labelsObj = await getClientLabels(clientId)
  const ciData = await sequelize.query(
    `select ChangeImpactUId, 'CI-' + CONCAT(REPLICATE('0', 4 - LEN(ChangeImpactId)), ChangeImpactId) AS ImpactID, Title from ChangeImpact where ProjectUId=:projectId and RowStatusUId=:rowStatusUid`,
    {
      replacements: {
        projectId,
        rowStatusUid: constant.RowStatusId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  const deletedCiData = await sequelize.query(
    'select ChangeImpactUId from ChangeImpact where ProjectUId=:projectId and RowStatusUId=:rowStatusUid',
    {
      replacements: {
        projectId,
        rowStatusUid: constant.InActiveRowStatusId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  // data validation check - required check, data tyep check, string length, enums matching using joi library
  const validationSchema = dataValidationSchemaV2(labelsObj)

  const validationFailedRecords = []
  const validationPassedRecords = []
  const isMismatchedRecord = await findMismatchedCIds(ciData[0],csvData)
  const seenImpactIDs = new Set();
  if(isMismatchedRecord) {
    csvData.forEach((data) => {
      data[constant.ErrorDescription] = `Incorrect file uploaded, please upload correct file.`
        validationFailedRecords.push(data)
    })
  }else{  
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
      const cidConst = 'ID'
      const matchingChangeImpactUIDObj = ciData[0].some(
        (e) => e.ChangeImpactUId === data[cidConst]
      )
      const matchingTitleObj = ciData[0].some(
        (e) => e.Title.toLowerCase() === data.Title.toLowerCase()
      )
      const isNotUniqueTitle = data[cidConst]
        ? matchingTitleObj && !matchingChangeImpactUIDObj
        : !data[cidConst] &&
        ciData[0].some(
          (e) => e.Title.toLowerCase() === data.Title.toLowerCase()
        )
      const matchingDeletedCiData = deletedCiData[0]?.some(
        (e) => e.ChangeImpactUId === data[cidConst]
      )
      const matchingImpactId =  data[constant.CI_TEMPLATE_FIELD.IMPACT_ID] !== '' && data[cidConst] !== '' ? ciData[0].some(
        (e) => data[constant.CI_TEMPLATE_FIELD.IMPACT_ID] === e.ImpactID &&
          e.ChangeImpactUId === data[cidConst]
      ) : true;
      
      if(seenImpactIDs.has(data[constant.CI_TEMPLATE_FIELD.IMPACT_ID])) {
        data[constant.ErrorDescription] = constant.CI_TEMPLATE_FIELD.IMPACT_ID + constant.invalidInputJoiValidation.alreadyExists
      } else {
        seenImpactIDs.add(data[constant.CI_TEMPLATE_FIELD.IMPACT_ID]);  
        if(!matchingImpactId){
          data[constant.ErrorDescription] = constant.CI_TEMPLATE_FIELD.IMPACT_ID + constant.invalidInputJoiValidation.notValidValue
        }
      }
      if (matchingDeletedCiData) {
        data[constant.ErrorDescription] =  data[constant.ErrorDescription]  === '' ? 
        'ID' + constant.invalidInputJoiValidation.notValidValue : data[constant.ErrorDescription] + ', ID' + constant.invalidInputJoiValidation.notValidValue
      } else if (isNotUniqueTitle) {
        data[constant.ErrorDescription] = data[constant.ErrorDescription]  === '' ? 
        constant.CI_TEMPLATE_FIELD.TITLE + constant.invalidInputJoiValidation.alreadyExists : 
        data[constant.ErrorDescription] + ', ' + constant.CI_TEMPLATE_FIELD.TITLE + constant.invalidInputJoiValidation.alreadyExists
      }

      if (data[constant.ErrorDescription] === ''  || !data[constant.ErrorDescription]) {
        validationPassedRecords.push(data)
      } else {
        validationFailedRecords.push(data)
      }
    }
  })
  }
  context.log('validateDataV2 end time : ', new Date().toISOString())
  return {
    validationPassedRecords,
    validationFailedRecords,
  }
}


async function validateDataV3(csvData, projectId, clientId, context, lowestLocationLevel) {
  context.log('validateDataV3 start time : ', new Date().toISOString())
  const labelsObj = await getClientLabels(clientId)
  const ciData = await sequelize.query(
    `select ChangeImpactUId, 'CI-' + CONCAT(REPLICATE('0', 4 - LEN(ChangeImpactId)), ChangeImpactId) AS ImpactID, Title from ChangeImpact where ProjectUId=:projectId and RowStatusUId=:rowStatusUid`,
    {
      replacements: {
        projectId,
        rowStatusUid: constant.RowStatusId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  const deletedCiData = await sequelize.query(
    'select ChangeImpactUId from ChangeImpact where ProjectUId=:projectId and RowStatusUId=:rowStatusUid',
    {
      replacements: {
        projectId,
        rowStatusUid: constant.InActiveRowStatusId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  // data validation check - required check, data tyep check, string length, enums matching using joi library
  const validationSchema = dataValidationSchemaV2(labelsObj, lowestLocationLevel)

  const validationFailedRecords = []
  const validationPassedRecords = []
  const isMismatchedRecord = await findMismatchedCIds(ciData[0],csvData)
  const seenImpactIDs = new Set();
  if(isMismatchedRecord) {
    csvData.forEach((data) => {
      data[constant.ErrorDescription] = `Incorrect file uploaded, please upload correct file.`
        validationFailedRecords.push(data)
    })
  }else{  
  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    })
    if (validationResult.error) {
      // data['Error Description'] = validationResult.error?.details
      //   ? [...new Set(validationResult.error?.details.map((error) => error.message))].join(', ')
      //   : 'One or More mandatory field is empty or invalid'
      // validationFailedRecords.push(data)

      const errorDetail = validationResult.error?.details

      if (errorDetail?.length) {
        const messages = [...new Set(errorDetail.map((e) => e.message))]

        if (messages.length > 1) {
          // Remove trailing dot from all 
          for (let i = 0; i < messages.length; i++) {
            if (messages[i].endsWith('.')) {
              messages[i] = messages[i].slice(0, -1);
            }
          }
        }
        const errorMessage = messages.join(', ');
        data['Error Description'] = errorMessage.endsWith('.') ? errorMessage: errorMessage + '.';
      } else {
        data['Error Description'] = 'One or More mandatory field is empty or invalid';
      }

      validationFailedRecords.push(data);
    } else {
      const cidConst = 'ID'
      const matchingChangeImpactUIDObj = ciData[0].some(
        (e) => e.ChangeImpactUId === data[cidConst]
      )
      const matchingTitleObj = ciData[0].some(
        (e) => e.Title.toLowerCase() === data.Title.toLowerCase()
      )
      const isNotUniqueTitle = data[cidConst]
        ? matchingTitleObj && !matchingChangeImpactUIDObj
        : !data[cidConst] &&
        ciData[0].some(
          (e) => e.Title.toLowerCase() === data.Title.toLowerCase()
        )
      const matchingDeletedCiData = deletedCiData[0]?.some(
        (e) => e.ChangeImpactUId === data[cidConst]
      )
      const matchingImpactId =  data[constant.CI_TEMPLATE_FIELD.IMPACT_ID] !== '' && data[cidConst] !== '' ? ciData[0].some(
        (e) => data[constant.CI_TEMPLATE_FIELD.IMPACT_ID] === e.ImpactID &&
          e.ChangeImpactUId === data[cidConst]
      ) : true;
      if(data[constant.CI_TEMPLATE_FIELD.IMPACT_ID] != null && data[constant.CI_TEMPLATE_FIELD.IMPACT_ID] != '' && seenImpactIDs.has(data[constant.CI_TEMPLATE_FIELD.IMPACT_ID])) {
        data[constant.ErrorDescription] = constant.CI_TEMPLATE_FIELD.IMPACT_ID + constant.invalidInputJoiValidation.alreadyExists
      } else {
        seenImpactIDs.add(data[constant.CI_TEMPLATE_FIELD.IMPACT_ID]);  
        if(!matchingImpactId){
          data[constant.ErrorDescription] = constant.CI_TEMPLATE_FIELD.IMPACT_ID + constant.invalidInputJoiValidation.notValidValue
        }
      }
      if (matchingDeletedCiData) {
        data[constant.ErrorDescription] =  (data[constant.ErrorDescription]  === '' || data[constant.ErrorDescription] === undefined) ? 
        'ID' + constant.invalidInputJoiValidation.notValidValue : data[constant.ErrorDescription] + ', ID' + constant.invalidInputJoiValidation.notValidValue
      } else if (isNotUniqueTitle) {
        data[constant.ErrorDescription] = (data[constant.ErrorDescription]  === '' || data[constant.ErrorDescription] === undefined) ? 
        constant.CI_TEMPLATE_FIELD.TITLE + constant.invalidInputJoiValidation.alreadyExists : 
        data[constant.ErrorDescription] + ', ' + constant.CI_TEMPLATE_FIELD.TITLE + constant.invalidInputJoiValidation.alreadyExists
      }

      if (data[constant.ErrorDescription] === ''  || !data[constant.ErrorDescription]) {
        validationPassedRecords.push(data)
      } else {
        validationFailedRecords.push(data)
      }
    }
  })
  }
  context.log('validateDataV3 end time : ', new Date().toISOString())
  return {
    validationPassedRecords,
    validationFailedRecords,
  }
}


async function getCIDraftRecord() {
  try {
    return await sequelize.query(
      'EXEC [dbo].[usp_updatedraftfilestatustoprocessing_v1] ',
      {
        type: QueryTypes.RAW,
      }
    )
  } catch (error) {
    console.log('error in getCIDraftRecord',error)
    throw error
  }
}

function addUIDToCsvData(csvData, fileProcessingDetailId, projectId) {
  return csvData.map((item) => ({
    ...item,
    fileProcessingDetailUId: fileProcessingDetailId,
    ProjectUId: projectId,
  }))
}

function sanitizeCsvData(csvData) {
  return csvData.map((item) =>
    Object.fromEntries(
      Object.entries(item).map(([key, value]) => [
        key.replace(/\n/g, ' '),
        value,
      ])
    )
  )
}

async function insertChangeImpactIntermediate(combinedResult, fileProcessingDetailId) {
  try {
    const updatedDate = JSON.stringify(combinedResult)
  await sequelize.query(
    'EXEC [dbo].[usp_InsertChangeImpactIntermediate] @JsonData=:records',
    {
      replacements: { records: updatedDate },
      type: QueryTypes.RAW,
    }
  )
  } catch (error) {
    console.log('error in insertChangeImpactIntermediate',error)
    const isTimeout =
      error.name === 'SequelizeDatabaseError' && error.original?.code === 'ETIMEDOUT' ||
      error.name === 'SequelizeTimeoutError';
      if (isTimeout) {
        await handleSPTimeout(fileProcessingDetailId)
      }
    throw error;
  }
  
}

async function updateFileProcessingDetail(
  context,
  fileProcessingDetailUId,
  successCount,
  failureCount
) {
  context.log('updateFileProcessingDetail start time : ', new Date().toISOString())
  const totalRecCount = successCount + failureCount
  let status = constant.rowStatus.inProgress
  if (totalRecCount == failureCount) {
    status = constant.rowStatus.failed
  }
  await sequelize.query(
    `UPDATE CIFileProcessingDetail 
     SET TotalNumberOfRecords =:TotalNoOfRec, FailedRecordsCount =:failure, ModifiedOn = GETDATE() , Status = :status
     WHERE FileProcessingDetailUId = :fileProcessingDetailUId`,
    {
      replacements: {
        fileProcessingDetailUId,
        failure: failureCount,
        TotalNoOfRec: totalRecCount,
        status,
      },
      type: QueryTypes.UPDATE,
    }
  )
  context.log('updateFileProcessingDetail end time : ', new Date().toISOString())

}

const transformData = (records, isValid) => {
  return transformKeynames(records, isValid).map(processItem)
}

const processItem = (item) => {
  const { aiColumns } = constant
  let aiRequired = 0
  let aiStatus = 'Draft'
  const fieldnames = getMissingAIFields(item, aiColumns)

  if (fieldnames.length > 0 && item?.IsValidRecord === 'Y') {
    aiRequired = 1
  } else if (fieldnames.length == 0 && item?.IsValidRecord === 'Y') {
    aiStatus = 'Completed'
  }

  // Set the AI-related fields on the item
  item.AIRequired = aiRequired
  item.AIStatus = aiStatus
  item.AIGeneratedfields = fieldnames.length ? fieldnames.join(constant.Delimiter) : null

  return item
}

const getMissingAIFields = (item, aiColumns) => {
  const missingFields = []
  for (const key in aiColumns) {
    if (!item[key]) {
      item[key] = null // Set missing fields to null
      missingFields.push(aiColumns[key])
    }
  }
  return missingFields
}

const transformKeynames = (csvData, isValid) => {
  return csvData?.map((item) => {
    const newItem = createBaseItem(item, isValid)
    Object.entries(constant.TableColumns).forEach(([key, value]) => {
      if (newItem[value] !== undefined) {
        newItem[key] = newItem[value]
        if (key !== value) {
          delete newItem[value];
        }
      }
    })
    return newItem
  })
}

const createBaseItem = (item, isValid) => {
  return {
    ...item,
    IsValidRecord: isValid ? 'Y' : 'N',
    ChangeImpactUId: item.ID ? item.ID : '00000000-0000-0000-0000-000000000000',
  }
}

const fetchAndUpdateSubCategoriesScores = async (context, randomString) => {
  try {
  context.log('fetchAndUpdateSubCategoriesScores start time : ', new Date().toISOString(), randomString)

  const query = `EXEC [dbo].[usp_getciintermediatesubcategories] @batchSize=:batchSize`
  const batchSize = config.AIBATCHSIZE || 50
  const records = await sequelize.query(query, {
    replacements: { batchSize},
    type: QueryTypes.RAW ,
  })

  context.log('fetchAndUpdateSubCategoriesScores end time : ', new Date().toISOString(), randomString)

  if (records[0].length > 0) {
    context.log('data received for python call')

    const batchSize = 5
    const batchPromises = []
    
    // Iterate over the records and create batches
    for (let i = 0; i < records[0].length; i += batchSize) {
      const batch = records[0].slice(i, i + batchSize)
      
      // Add the processing of each batch as a promise to the array
      batchPromises.push(processPythonAPIBatch(batch, context, randomString))
    }

    // Wait for all batches to finish in parallel
    await Promise.all(batchPromises)

  }
} catch (error) {
  console.log('Error in fetchAndUpdateSubCategoriesScores:', error)
    throw error
}
}


async function processPythonAPIBatch(records, context, randomString) {
  try {

  context.log('processPythonAPIBatch start time : ', new Date().toISOString(), randomString)
  context.log('Records : ', records)

  context.log('callPythonAPI start time : ', new Date().toISOString(), randomString)

  // call python api to get the scores
  const pythonAPIResponse = await callPythonAPI(records, context)

  context.log('callPythonAPI end time : ', new Date().toISOString(), randomString)

  // update scores in the database ChangeImpactIntermediate table
  const stringifyFormatData = JSON.stringify(pythonAPIResponse)
  context.log('stringifyFormatData', stringifyFormatData)

  context.log('usp_updateciintermediatesubcategories start time : ', new Date().toISOString(), randomString)

  const query = `exec usp_updateciintermediatesubcategories @JsonArray=:stringifyFormatData`
  await sequelize.query(query, {
    replacements: { stringifyFormatData },
    type: QueryTypes.UPDATE,
  })
  context.log('usp_updateciintermediatesubcategories end time : ', new Date().toISOString(), randomString)

  context.log('processPythonAPIBatch end time : ', new Date().toISOString(), randomString)
      
} catch (error) {
  console.log('Error in processPythonAPIBatch:', error)
    throw error;
}
}


//Updating Old ChangImpact value in Sub categories scores table by changeimpactsubcatscores scheduler
async function processAIPythonresponse(records, context, randomString) {
  try {
 
  context.log('processAIPythonresponse start time : ', new Date().toISOString(), randomString)
  context.log('Records : ', records)

  context.log('callPythonAPI start time : ', new Date().toISOString(), randomString)

  // call python api to get the scores
  const pythonAPIResponse = await callPythonAPI(records, context)

  context.log('callPythonAPI end time : ', new Date().toISOString(), randomString)

  // update scores in the database ChangeImpactSubCategoriesscores table
  const stringifyFormatData = JSON.stringify(pythonAPIResponse)
  context.log('stringifyFormatData', stringifyFormatData)

  context.log('usp_updatecisubcategoriesscores start time : ', new Date().toISOString(), randomString)

  const query = `exec usp_updatecisubcategoriesscores @JsonArray=:stringifyFormatData`
  await sequelize.query(query, {
    replacements: { stringifyFormatData },
    type: QueryTypes.UPDATE,
  })
  context.log('processAIPythonresponse end time : ', new Date().toISOString(), randomString)
     
} catch (error) {
  console.log('Error in processAIPythonresponse:', error)
    throw error;
}
}
const callPythonAPI = async (data, context) => {
  // call python api
  const apiPayload = await constructAiApiPayload(data)
  const token = await acquireToken()
  context.log('apiPayload', apiPayload)
  return await invokingAiApi(apiPayload, token, context)
}

// Helper function to assign a field or null if not present
const getField = (obj, field) => {
  const value = obj?.[field];
  return value == 0 ? 0 : (Number(value) || null);
};


// Helper function to construct categories
const constructCategories = (inputJson) => ({
  People: getField(inputJson, 'People'),
  Process: getField(inputJson, 'Process'),
  Technology: getField(inputJson, 'Technology'),
})

// Helper function to construct subcategories for People, Process, and Technology
const constructSubcategories = (inputJson) => ({
  People: {
    EmployeeExperience: getField(inputJson, 'EmployeeExperience'),
    Leadership: getField(inputJson, 'Leadership'),
    CultureAndBehavior: getField(inputJson, 'CultureAndBehavior'),
    LearningOrSkilling: getField(inputJson, 'LearningOrSkilling'),
    IDE: getField(inputJson, 'IDE'),
  },
  Process: {
    OpModel: getField(inputJson, 'OpModel'),
    ProcessAndProcedures: getField(inputJson, 'ProcessAndProcedures'),
    OrgDesign: getField(inputJson, 'OrgDesign'),
    RolesAndResponsibilities: getField(inputJson, 'RolesAndResponsibilities'),
    WaysOfWorking: getField(inputJson, 'WaysOfWorking'),
    Governance: getField(inputJson, 'Governance'),
    Sustainability: getField(inputJson, 'Sustainability'),
  },
  Technology: {
    DataAndAnalytics: getField(inputJson, 'DataAndAnalytics'),
    InsightsAndReporting: getField(inputJson, 'InsightsAndReporting'),
    Security: getField(inputJson, 'Security'),
    SystemsAndPlatforms: getField(inputJson, 'SystemsAndPlatforms'),
    ToolsAndTemplates: getField(inputJson, 'ToolsAndTemplates'),
  },
})

// Main function to process the input array
async function constructAiApiPayload(inputArray) {
  return inputArray.map((inputJson) => ({
    ChangeImpactUId:
      inputJson.ChangeImpactUId || '00000000-0000-0000-0000-000000000000',
    ChangeSummary: inputJson.ChangeSummary.replace(/['":\\ ]|\\n|\n/g, ' '),
    AIGeneratedFields: {
      Categories: constructCategories(inputJson),
      Subcategories: constructSubcategories(inputJson),
    },
  }))
}

async function invokingAiApi(apiPayload, token, context) {
  try {
    context.log(new Date().toISOString(), 'The AI API invocation has started for the bulk upload.')
    const apiEndpoint = `${config.API_URL}/topicextraction/scoring`
    const response = await axios.post(apiEndpoint, apiPayload, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token,
      },
    })
    context.log('pythonres', response?.data)
    const endTime = new Date();
    context.log(endTime.toISOString(), 'The AI API invocation has ended for the bulk upload.');
    return response.data
  } catch (error) {
    context.log('AI API failed', error.response?.data || error.message)
    const errorMessage = error?.message || error.response?.data
    const JsonArray = JSON.stringify(apiPayload)

    const query = `exec usp_updateciintermediatesubcategorieserror @JsonArray=:JsonArray, @errorMessage=:errorMessage`
    await sequelize.query(query, {
      replacements: { JsonArray, errorMessage },
      type: QueryTypes.UPDATE,
    })
    throw error
  }
}

const getShgLocMapping = async (
  updatedJSON,
  projectId,
  fileProcessingDetailId
) => {
  try {
      const query = `exec usp_bulkupload_ci_shglocmap_v1 @JsonCsvData=:updatedJSON, @projectUId=:projectId, @FileProcessingDetailUId=:fileProcessingDetailId`
    return await sequelize.query(query, {
      replacements: { updatedJSON, projectId, fileProcessingDetailId },
      type: sequelize.QueryTypes.SELECT,
    })
    } catch (error) {
      console.error(`Error during attempt getShgLocMapping: ${error}`)
      console.error(`Error during attempt getShgLocMapping: ${error.message}`)
      const isTimeout =
      error.name === 'SequelizeDatabaseError' && error.original?.code === 'ETIMEDOUT' ||
      error.name === 'SequelizeTimeoutError';
      if (isTimeout) {
        await handleSPTimeout(fileProcessingDetailId)
      }
      throw error
    }
}

async function handleSPTimeout(fileProcessingDetailId) {
  try {
    await sequelize.query(
      `
      UPDATE CIFileProcessingDetail
      SET Status = 'Failed', ModifiedOn =GETDATE()
      WHERE FileProcessingDetailUid = :id
      `,
      {
        replacements: { id: fileProcessingDetailId },
        type: sequelize.QueryTypes.UPDATE,
      }
    );
    console.log('Status updated to Failed due to timeout.');
  } catch (updateError) {
    console.error('Failed to update status after timeout:', updateError);
  }
}


module.exports = {
  bulkUploadData,
  bulkUploadDataV2,
  bulkUploadSchedular,
  changeImpactIntermediate,
  changeImpactIntermediate2,
  processAIPythonresponse,
}
