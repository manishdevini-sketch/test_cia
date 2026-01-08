const { getBlockBlobClient, streamToBuffer } = require('../utils/blob-client')
const XlsxPopulate = require('xlsx-populate')
const csvtojson = require('csvtojson')
const constant = require('../config/constant')
const ClientLabelMapping = require('../model/ClientLabelMapping')
const { dataValidationSchema } = require('../utils/joi-validation')
const { CustomError } = require('@cp/common')
const { transformKeys, isJSONValid } = require('../utils/utils')
const { isEmpty } = require('lodash')
const sequelize = require('../config/database')
const _ = require('lodash')
const { redis } = require('../redis')
const { organizationTemplateRedisKey } = require('../utils/redis-key')
const { InternalError } = require('@cp/common/src/errors')

const moment = require('moment');

const dateFormat = 'DD-MMM-YYYY'
const headerTitleRange = 'A1'

async function validateData(csvData, clientId) {
  const labelsObj = await getClientLabels(clientId)
  const validationSchema = dataValidationSchema(labelsObj)
  const orgData = await sequelize.query(
    `SELECT Level01.Level01UId, Level01.Name as level1Name,     
            Level02.Level02UId, Level02.Name as level2Name,     
            Level03.Level03UId, Level03.Name as level3Name     
            FROM Level03     
            JOIN Level02 ON Level02.Level02UId = Level03.Level02UId
            and  Level02.rowstatusuid='00100000-0000-0000-0000-000000000000'   
            JOIN Level01 ON Level01.Level01UId = Level02.Level01UId 
            and  Level01.rowstatusuid='00100000-0000-0000-0000-000000000000'
            and  Level03.rowstatusuid='00100000-0000-0000-0000-000000000000'     
            WHERE Level01.ClientUId =:clientId`,
    {
      replacements: { clientId },
      type: sequelize.QueryTypes.SELECT,
    }
  )

  const validationFailedRecords = []
  const validationPassedRecords = []
  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    })
    if (validationResult.error) {
      data[constant.ERR_DESC] = validationResult.error?.details
        ? validationResult.error?.details
            .map((error) => error.message)
            .join(', ')
        : 'One or More mandatory field is empty or invalid'
      validationFailedRecords.push(data)
    } else {
      const matchingLevel1Obj = orgData.some(
        (e) =>
          e.level1Name === data[labelsObj[constant.OrganizationLevel.LEVEL1]]
      )

      const matchingLevel2Obj = orgData.some(
        (e) =>
          e.level2Name === data[labelsObj[constant.OrganizationLevel.LEVEL2]]
      )

      const matchingLevel3Obj = orgData.some(
        (e) =>
          e.level3Name === data[labelsObj[constant.OrganizationLevel.LEVEL3]]
      )

      const hasMultiParentsL2 = orgData.some(
        (e) =>
          e.level1Name !== data[labelsObj[constant.OrganizationLevel.LEVEL1]] &&
          e.level2Name === data[labelsObj[constant.OrganizationLevel.LEVEL2]]
      )

      const hasMultiParentsL3 = orgData.some(
        (e) =>
          (e.level1Name !==
            data[labelsObj[constant.OrganizationLevel.LEVEL1]] &&
            e.level3Name ===
              data[labelsObj[constant.OrganizationLevel.LEVEL3]]) ||
          (e.level2Name !==
            data[labelsObj[constant.OrganizationLevel.LEVEL2]] &&
            e.level3Name === data[labelsObj[constant.OrganizationLevel.LEVEL3]])
      )

      if (matchingLevel1Obj && matchingLevel2Obj && matchingLevel3Obj) {
        data[constant.ERR_DESC] = 'Unique entry is required to be accepted'
        validationFailedRecords.push(data)
      } else if (hasMultiParentsL2) {
        data[constant.ERR_DESC] = 'Level 2 cannot be mapped to multiple Level 1'
        validationFailedRecords.push(data)
      } else if (hasMultiParentsL3) {
        data[constant.ERR_DESC] = 'Level 3 cannot be mapped to multiple Level 2'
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

const getClientLabels = async (clientId) => {
  try {
    const labels = await ClientLabelMapping.findAll({
      attributes: ['Field', 'LabelName'],
      where: {
        RowStatusUId: '00100000-0000-0000-0000-000000000000',
        ClientUId: clientId,
      },
    })

    if (isEmpty(labels)) {
      throw new Error('No Labels Found!')
    }

    const labelsObj = {}

    labels.forEach((element) => {
      if (element.Field == constant.OrganizationLevel.LEVEL1) {
        labelsObj[constant.OrganizationLevel.LEVEL1] = element.LabelName
      }
      if (element.Field == constant.OrganizationLevel.LEVEL2) {
        labelsObj[constant.OrganizationLevel.LEVEL2] = element.LabelName
      }
      if (element.Field == constant.OrganizationLevel.LEVEL3) {
        labelsObj[constant.OrganizationLevel.LEVEL3] = element.LabelName
      }
    })
    if (
      !labelsObj[constant.OrganizationLevel.LEVEL1] ||
      !labelsObj[constant.OrganizationLevel.LEVEL2] ||
      !labelsObj[constant.OrganizationLevel.LEVEL3]
    ) {
      throw new Error('Missing Labels!')
    }
    return labelsObj
  } catch (error) {
    console.log(error)
    throw error
  }
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const bulkUpload = async (csvData, UserInfoUID, clientId, fileName = '') => {
  try {
    // Creating the json from csv data
    const jsonArray = JSON.stringify(csvData)
    const finalJson = JSON.parse(jsonArray)

    const modifiedArray = finalJson.map(transformKeys) // JOSN validation

    const newArray = modifiedArray.map((obj) => {
      const newObj = {
        ...obj,

        [constant.OrganizationLevel.OrganizationID]:
          obj.OrganizationID === 'null' || obj.OrganizationID === ''
            ? null
            : obj.OrganizationID,
        [constant.OrganizationLevel.BusinessAreaID]:
          obj.BusinessAreaID === 'null' || obj.BusinessAreaID === ''
            ? null
            : obj.BusinessAreaID,
        [constant.OrganizationLevel.SubBusinessAreaID]:
          obj.SubBusinessAreaID === 'null' || obj.SubBusinessAreaID === ''
            ? null
            : obj.SubBusinessAreaID,
      }

      delete newObj.Level01
      delete newObj.Level02
      delete newObj.Level03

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
      await executeStoredProcedure(
        csvData,
        updatedJSON,
        clientId,
        UserInfoUID,
        fileName
      )
    }
  } catch (error) {
    console.error(`Organization Bulk insert error: ${error}`)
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
        'EXEC [usp_level01bulkupload] @JsonCsvData=:updatedJSON,@UserInfoUId=:UserInfoUID, @FileName=:fileName, @ValidRecords=:validRecords, @ClientUId=:clientId',
        {
          replacements: {
            updatedJSON,
            UserInfoUID,
            fileName,
            validRecords,
            clientId,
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
      console.error(`Error during attempt ${retryAttempt}: ${error.message}`)

      // Introduce a delay before the next attempt
      await delay(500)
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

const organizationBulkUploadData = async (fileName, clientId, userInfoUId) => {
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
      throw new CustomError('File size exceeds 10 MB', 422, {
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
      errorRecordsBlobName =
        fileName.split('.')[0] + '_BulkUpload_Error' + '.xlsm'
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
      // Load the template using xlsx-populate
      const workbook = await XlsxPopulate.fromDataAsync(buffer)

      // Access the desired sheet of the Excel template
      const sheet = workbook.sheet('Template')

      invalidRecords.forEach((data, rowIndex) => {
        Object.keys(data).forEach((columnName, colIndex) => {
          sheet.cell(rowIndex + 6, colIndex + 3).value(data[columnName])
        })
      })

      // Save the updated workbook
      const updatedBuffer = await workbook.outputAsync()

      // Upload the updated Excel copy to the destination container
      await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)
    }

    if (invalidRecords.length === 0) {
      // Reset cache for download template endpoint.
      redis.del(organizationTemplateRedisKey(clientId))
    }

    return {
      message: invalidRecords.length === 0 ? `Success` : `Failed`,
      errorFileName: invalidRecords.length > 0 ? errorRecordsBlobName : null,
    }
  } catch (error) {
    throw error
  }
}

const getOrgData = async (clientId, UserInfoUId) => {
  try {
    let isExisting = null

    if (clientId) {
      isExisting = await sequelize.query(
        `Select * from client where clientUid=:clientId`,
        {
          replacements: { clientId },
          type: sequelize.QueryTypes.RAW,
        }
      )
    }

    if (isExisting[0].length > 0) {
      const results = await sequelize.query(
        'EXEC [usp_templateOrganizationData_v3] @clientUId=:clientId, @UserInfoUId=:UserInfoUId ',
        {
          replacements: { clientId, UserInfoUId },
          type: sequelize.QueryTypes.RAW,
        }
      )
      let result = null
      if (results?.[0]?.[0]?.OrgJSON) {
        result = JSON.parse(results[0][0].OrgJSON)
      }
      return result
    } else {
      throw new CustomError(
        constant.idNotExisit,
        404,
        constant.clientIdNotExist
      )
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const getOrgTemplateData = async (clientId, UserInfoUId) => {
  try {
    let isExisting = null

    if (clientId) {
      isExisting = await sequelize.query(
        `Select * from client where clientUid=:clientId`,
        {
          replacements: { clientId },
          type: sequelize.QueryTypes.RAW,
        }
      )
    }

    if (isExisting[0].length > 0) {
      const results = await sequelize.query(
        'EXEC [usp_templateOrganizationData_v3] @ClientUId=:clientId, @UserInfoUId=:UserInfoUId ',
        {
          replacements: { clientId, UserInfoUId },
          type: sequelize.QueryTypes.RAW,
        }
      )
      return results[0]
    } else {
      throw new CustomError(
        constant.idNotExisit,
        404,
        constant.clientIdNotExist
      )
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const templateExport = async ({ clientId, userInfoUId }) => {
  try {
    let fileBuffer = await redis.get(organizationTemplateRedisKey(clientId), {
      returnBuffers: true,
    })

    const clientName = await sequelize.query(
      'select name from client where clientuid=:clientId and rowstatusuid=:rowStatusId',
      {
        replacements: { clientId, rowStatusId: constant.RowStatusId },
        type: sequelize.QueryTypes.RAW,
      }
    )
    const masterDataIndex = 2

    if (!fileBuffer) {
      // Get Org data from DB
      const data = await getOrgTemplateData(clientId, userInfoUId)
      const labels = await getClientLabels(clientId)

      // Instance of blob storage
      const blobServiceClient = getBlockBlobClient()
      // Get template file on blob storage
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )
      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(constant.TemplateName)

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
      const workbookTemplate = await XlsxPopulate.fromDataAsync(blobData)

      // Access the desired sheet
      const templateSheet = workbookTemplate.sheet('Template')

      // Access Master sheet
      const masterSheet = workbookTemplate.sheet('masterData')

      // Access the desired sheet of the Excel template
      const instructionSheet = workbookTemplate.sheet('Instructions')


      masterSheet.cell(`A${masterDataIndex}`).value(clientName[0][0].name)

      // Indexes to write on sheet
      const dataIndex = 3
      const headerIndex = 2
      const instructionLetter = 'B';
      const notesLetter = 'E';

      // Write customize label headers
      const headerMapping = {
        Level01: {
          letter: 'C',
          property: labels[constant.CLIENT_LABEL_ORG.Level01],
        },

        Level02: {
          letter: 'E',
          property: labels[constant.CLIENT_LABEL_ORG.Level02],
        },
        Level03: {
          letter: 'G',
          property: labels[constant.CLIENT_LABEL_ORG.Level03],
        },
      }

      const instructionMapping = {
        Level01: {
            letter: `${instructionLetter}37`,
            property: labels[constant.ORG_LABEL.Level01],
        },
        Level02: {
          letter: `${instructionLetter}38`,
          property: labels[constant.ORG_LABEL.Level02],
        },
        Level03: {
            letter: `${instructionLetter}39`,
            property: labels[constant.ORG_LABEL.Level03],
        },
        Level02Notes: {
          letter: `${notesLetter}38`,
          property: `In order to add ${labels[constant.ORG_LABEL.Level02]},
           ${labels[constant.ORG_LABEL.Level01]} input is mandatory `,
      },
      Level03Notes: {
        letter: `${notesLetter}39`,
        property: `In order to add ${labels[constant.ORG_LABEL.Level03]},
        ${labels[constant.ORG_LABEL.Level01]} and ${labels[constant.ORG_LABEL.Level02]} input is mandatory `,
      },
      }
      
      Object.keys(headerMapping).forEach((v) => {
        templateSheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property)
      })

      Object.keys(instructionMapping).forEach((v) => {
        instructionSheet
          .cell(`${instructionMapping[v].letter}`)
          .value(instructionMapping[v].property)
      })

      if (data && data.length > 0) {
        const rangeData = templateSheet.range(
          `B${dataIndex}:G${data.length + dataIndex}`
        )
        rangeData.value(_.map(data, _.values))
      }

      // Save the updated workbook
      fileBuffer = await workbookTemplate.outputAsync()

      redis.set(organizationTemplateRedisKey(clientId), fileBuffer)
    }

    return { fileBuffer }
  } catch (error) {
    console.error(error)
    throw error
  }
}

/**
 * ---------------------------------------------
 *        Version 2 Functions
 * ---------------------------------------------
 */

const getOrgDataV2 = async (clientId, UserInfoUId) => {
  try {
    let isExisting = null

    if (clientId) {
      isExisting = await sequelize.query(
        `Select * from client where clientUid=:clientId`,
        {
          replacements: { clientId },
          type: sequelize.QueryTypes.RAW,
        }
      )
    }

    if (isExisting[0].length > 0) {
      const results = await sequelize.query(
        'EXEC [usp_templateOrganizationData_v2] @clientUId=:clientId, @UserInfoUId=:UserInfoUId ',
        {
          replacements: { clientId, UserInfoUId },
          type: sequelize.QueryTypes.RAW,
        }
      )
      let result = null
      if (results?.[0]?.[0]?.OrgJSON) {
        result = JSON.parse(results[0][0].OrgJSON)
      }
      return result
    } else {
      throw new CustomError(
        constant.idNotExisit,
        404,
        constant.clientIdNotExist
      )
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}
const templateExportv2 = async ({ clientId, userInfoUId }) => {
  try {
    let fileBuffer = await redis.get(organizationTemplateRedisKey(clientId), {
      returnBuffers: true,
    })

    const clientName = await sequelize.query(
      'select name from client where clientuid=:clientId and rowstatusuid=:rowStatusId',
      {
        replacements: { clientId, rowStatusId: constant.RowStatusId },
        type: sequelize.QueryTypes.RAW,
      }
    )

  const headerName = `${clientName[0][0].name} | ${constant.TemplateName.split('.')?.[0]} | File Downloaded ${moment().format(dateFormat)}`
    
    const masterDataIndex = 2

    if (!fileBuffer) {
      // Get Org data from DB
      const data = await getOrgTemplateData(clientId, userInfoUId)
      const labels = await getClientLabels(clientId)

      // Instance of blob storage
      const blobServiceClient = getBlockBlobClient()
      // Get template file on blob storage
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )
      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(constant.TemplateName)

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
      const workbookTemplate = await XlsxPopulate.fromDataAsync(blobData)

      // Access the desired sheet
      const templateSheet = workbookTemplate.sheet('Template')

      // Access Master sheet
      const masterSheet = workbookTemplate.sheet('masterData')

      // Access the desired sheet of the Excel template
      const instructionSheet = workbookTemplate.sheet('Definitions')


      masterSheet.cell(`A${masterDataIndex}`).value(clientName[0][0].name)

      // Indexes to write on sheet
      const dataIndex = 6
      const headerIndex = 5
      const instructionLetter = 'A';

      // Write customize label headers
      const headerMapping = {
        Level01: {
          letter: 'D',
          property: labels[constant.CLIENT_LABEL_ORG.Level01],
        },
        Level02: {
          letter: 'F',
          property: labels[constant.CLIENT_LABEL_ORG.Level02],
        },
        Level03: {
          letter: 'H',
          property: labels[constant.CLIENT_LABEL_ORG.Level03],
        },
        Status: {
          letter: 'I',
          property: 'Status',
        },
      }

      const instructionMapping = {
        Level01: {
            letter: `${instructionLetter}6`,
            property: labels[constant.ORG_LABEL.Level01],
        },
        Level02: {
          letter: `${instructionLetter}7`,
          property: labels[constant.ORG_LABEL.Level02],
        },
        Level03: {
            letter: `${instructionLetter}8`,
            property: labels[constant.ORG_LABEL.Level03],
        },
      }
      
      templateSheet.cell(headerTitleRange).value(headerName)
      Object.keys(headerMapping).forEach((v) => {
        templateSheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property)
      })

      Object.keys(instructionMapping).forEach((v) => {
        instructionSheet
          .cell(`${instructionMapping[v].letter}`)
          .value(instructionMapping[v].property)
      })

      if (data && data.length > 0) {
        const rangeData = templateSheet.range(
          `C${dataIndex}:I${data.length + dataIndex}`
        )
        const mappedData = _.map(data, (row) => {
          const values = _.values(row)
          values.push('Active') // Default value for column H
          return values
        })
        rangeData.value(mappedData)
      }

      // Save the updated workbook
      fileBuffer = await workbookTemplate.outputAsync()

      redis.set(organizationTemplateRedisKey(clientId), fileBuffer)
    }

    return { fileBuffer }
  } catch (error) {
    console.error(error)
    throw error
  }
}

module.exports = {
  organizationBulkUploadData,
  getOrgData,
  templateExport,
  getOrgDataV2,
  templateExportv2
}