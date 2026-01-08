const { getBlockBlobClient, streamToBuffer } = require('../utils/blob-client')
const XlsxPopulate = require('xlsx-populate')
const csvtojson = require('csvtojson')
const constant = require('../config/constant')
const ClientLabelMapping = require('../model/ClientLabelMapping')
const { dataValidationSchema, dataValidationSchemav2 } = require('../utils/joi-validation')
const { CustomError, HttpStatusCodes } = require('@cp/common')
const { transformKeys, isJSONValid } = require('../utils/utils')
const { isEmpty } = require('lodash')
const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')
const _ = require('lodash')
const { redis } = require('../redis')
const { organizationTemplateRedisKey } = require('../utils/redis-key')
const { invalidateSgCommCiTemplateCache } = require('../utils/invalidate-ci-shg-comms-template-cache')

const moment = require('moment');

const dateFormat = 'DD-MMM-YYYY'
const headerTitleRange = 'A1'

async function validateDatav3(csvData, clientId) {
  const labelsObj = await getClientLabels(clientId);
  const validationSchema = dataValidationSchemav2(labelsObj);
  const orgData = await sequelize.query(
    `SELECT 
      L1.LevelUId AS Level1UId,
      L1.Name AS level1Name,
      L2.LevelUId AS Level2UId,
      L2.Name AS level2Name,
      L3.LevelUId AS Level3UId,
      L3.Name AS level3Name
      FROM LevelHierarchy L3
      JOIN LevelHierarchy L2 ON L3.ParentId = L2.LevelUId AND L2.Level = 2
      JOIN LevelHierarchy L1 ON L2.ParentId = L1.LevelUId AND L1.Level = 1
      WHERE 
      L1.ClientUId = :clientId
      AND L1.RowStatusUId = '00100000-0000-0000-0000-000000000000'
      AND L2.RowStatusUId = '00100000-0000-0000-0000-000000000000'
      AND L3.RowStatusUId = '00100000-0000-0000-0000-000000000000'
      AND L3.Level = 3`,
    {
      replacements: { clientId },
      type: sequelize.QueryTypes.SELECT,
    }
  );
  const validationFailedRecords = [];
  const validationPassedRecords = [];
  const deactiveRecords = [];
  const deactiveInvalidRecords = [];
  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    });
    if (validationResult.error && data.Status !== 'Deactive') {
      data[constant.ERR_DESC] = validationResult.error?.details
        ? validationResult.error?.details
          .map((error) => error.message)
          .join(', ')
        : constant.errorMsg.MANDATORY_FIELD_ERROR;
      validationFailedRecords.push(data);
    } else if (validationResult.error && data.Status === 'Deactive') {
      data[constant.ERR_DESC] = validationResult.error?.details
        ? validationResult.error?.details
          .map((error) => error.message)
          .join(', ')
        : constant.errorMsg.MANDATORY_FIELD_ERROR;
      deactiveInvalidRecords.push(data);
    } else {
      validRecordsFunction(
        orgData,
        data,
        labelsObj,
        validationFailedRecords,
        validationPassedRecords,
        deactiveRecords
      );
    }
  });
  return {
    validationPassedRecords,
    validationFailedRecords,
    deactiveRecords,
    deactiveInvalidRecords,
  };
}

function validRecordsFunction(
  orgData,
  data,
  labelsObj,
  validationFailedRecords,
  validationPassedRecords,
  deactiveRecords
) {
  let hasMultiParentsL2;
  let hasMultiParentsL3;
  for (const item2 of orgData) {
    hasMultiParentsL2 = false;
    hasMultiParentsL3 = false;
    const matchingItem1 = data[labelsObj[constant.OrganizationLevel.LEVEL2]] === item2.level2Name;
    const matchingItem2 = data[labelsObj[constant.OrganizationLevel.LEVEL3]] === item2.level3Name;
    if (matchingItem2 && data[labelsObj[constant.OrganizationLevel.LEVEL2]] !== item2.level2Name) {
      hasMultiParentsL3 = true;
      break;
    }
    if (matchingItem1 && data[labelsObj[constant.OrganizationLevel.LEVEL1]] !== item2.level1Name) {
      hasMultiParentsL2 = true;
      break;
    }
  }
  const duplicateRecords = orgData.some(
    (e) =>
      data[constant.OrganizationLevel.OrganizationID] == '' &&
      data[constant.OrganizationLevel.BusinessAreaID] == '' &&
      data[constant.OrganizationLevel.SubBusinessAreaID] == '' &&
      e.level3Name === data[labelsObj[constant.OrganizationLevel.LEVEL3]] &&
      e.level2Name === data[labelsObj[constant.OrganizationLevel.LEVEL2]] &&
      e.level1Name === data[labelsObj[constant.OrganizationLevel.LEVEL1]]
  );
  if (hasMultiParentsL2) {
    data[constant.ERR_DESC] = 'Level 2 cannot be mapped to multiple Level 1';
    validationFailedRecords.push(data);
  } else if (hasMultiParentsL3) {
    data[constant.ERR_DESC] = 'Level 3 cannot be mapped to multiple Level 2';
    validationFailedRecords.push(data);
  } else if (duplicateRecords) {
    data[constant.ERR_DESC] = 'Unique entry is required to be accepted';
    validationFailedRecords.push(data);
  } else {
    data.Status === 'Active' ? validationPassedRecords.push(data) : deactiveRecords.push(data);
  }



}

async function validateData(csvData, clientId) {
  const labelsObj = await getClientLabels(clientId);
  const validationSchema = dataValidationSchema(labelsObj);
  const orgData = await sequelize.query(
    `SELECT Level01.Level01UId, Level01.Name as level1Name,     
            Level02.Level02UId, Level02.Name as level2Name,     
            Level03.Level03UId, Level03.Name as level3Name     
            FROM Level03     
            JOIN Level02 ON Level02.Level02UId = Level03.Level02UId     
            JOIN Level01 ON Level01.Level01UId = Level02.Level01UId     
            WHERE Level01.ClientUId =:clientId`,
    {
      replacements: { clientId },
      type: sequelize.QueryTypes.SELECT,
    }
  );
  const validationFailedRecords = [];
  const validationPassedRecords = [];
  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    });
    if (validationResult.error) {
      data[constant.ERR_DESC] = validationResult.error?.details
        ? validationResult.error?.details
          .map((error) => error.message)
          .join(', ')
        : constant.errorMsg.MANDATORY_FIELD_ERROR;
      validationFailedRecords.push(data);
    } else {
      const hasMultiParentsL2 = orgData.some(
        (e) =>
          e.Level01UId === data[labelsObj.OrganizationID] &&
          e.level2Name === data[labelsObj[constant.OrganizationLevel.LEVEL2]]
      );
      const hasMultiParentsL3 = orgData.some(
        (e) =>
          (e.Level01UId === data[labelsObj.OrganizationID] &&
            e.level3Name ===
            data[labelsObj[constant.OrganizationLevel.LEVEL3]]) ||
          (e.Level02UId ===
            data[labelsObj.BusinessAreaID] &&
            e.level3Name === data[labelsObj[constant.OrganizationLevel.LEVEL3]])
      );

      if (hasMultiParentsL2) {
        data[constant.ERR_DESC] = 'Level 2 cannot be mapped to multiple Level 1';
        validationFailedRecords.push(data);
      } else if (hasMultiParentsL3) {
        data[constant.ERR_DESC] = 'Level 3 cannot be mapped to multiple Level 2';
        validationFailedRecords.push(data);
      } else {
        validationPassedRecords.push(data);
      }
    }
  });
  return {
    validationPassedRecords,
    validationFailedRecords,
  };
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
      if (element.Field === constant.OrganizationLevel.LEVEL1) {
        labelsObj[constant.OrganizationLevel.LEVEL1] = element.LabelName
      }
      if (element.Field === constant.OrganizationLevel.LEVEL2) {
        labelsObj[constant.OrganizationLevel.LEVEL2] = element.LabelName
      }
      if (element.Field === constant.OrganizationLevel.LEVEL3) {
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


async function getModifiedArray(finalJson, labelsObj) {

  return finalJson.map((obj) => {

    const newObj = {
      ...obj,

      [constant.OrganizationLevel.LEVEL1]: obj[labelsObj[constant.OrganizationLevel.LEVEL1]],
      [constant.OrganizationLevel.LEVEL2]: obj[labelsObj[constant.OrganizationLevel.LEVEL2]],
      [constant.OrganizationLevel.LEVEL3]: obj[labelsObj[constant.OrganizationLevel.LEVEL3]]
    }

    if (labelsObj[constant.OrganizationLevel.LEVEL1] !== constant.OrganizationLevel.LEVEL1) {
      delete newObj[labelsObj[constant.OrganizationLevel.LEVEL1]];
    }
    if (labelsObj[constant.OrganizationLevel.LEVEL2] !== constant.OrganizationLevel.LEVEL2) {
      delete newObj[labelsObj[constant.OrganizationLevel.LEVEL2]];
    }
    if (labelsObj[constant.OrganizationLevel.LEVEL3] !== constant.OrganizationLevel.LEVEL3) {
      delete newObj[labelsObj[constant.OrganizationLevel.LEVEL3]];
    }

    return newObj
  }).map(transformKeys) // JOSN validation

}

async function getNewArray(modifiedArray) {
  const defaultId = '00000000-0000-0000-0000-000000000000';

  return modifiedArray.map((obj) => {
    return {
      ...obj,

      [constant.OrganizationLevel.OrganizationID]:
        obj.OrganizationID === 'null' || obj.OrganizationID === ''
          ? defaultId
          : obj.OrganizationID,
      [constant.OrganizationLevel.BusinessAreaID]:
        obj.BusinessAreaID === 'null' || obj.BusinessAreaID === ''
          ? defaultId
          : obj.BusinessAreaID,
      [constant.OrganizationLevel.SubBusinessAreaID]:
        obj.SubBusinessAreaID === 'null' || obj.SubBusinessAreaID === ''
          ? defaultId
          : obj.SubBusinessAreaID,

    }
  })

}


const bulkUpload = async (csvData, UserInfoUID, clientId, fileName = '') => {
  try {
    // Creating the json from csv data
    const jsonArray = JSON.stringify(csvData)
    const finalJson = JSON.parse(jsonArray)
    const labelsObj = await getClientLabels(clientId)
    const modifiedArray = await getModifiedArray(finalJson, labelsObj) // JOSN validation
    const newArray = await getNewArray(modifiedArray)
    const updatedJSON = JSON.stringify(newArray)

    if (!isJSONValid(updatedJSON)) {
      throw new CustomError(`Payload not in JSON format`, 422, {
        success: false,
        error: constant.errorMsg.INVALID,
      })
    } else {
      // if it is valid json we are calling Stored procedure
      return await executeStoredProcedure(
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
  let message;
  while (retryAttempt <= maxRetries) {
    try {
      results = await sequelize.query(
        'EXEC [usp_level01bulkupload_v4] @JsonCsvData=:updatedJSON,@UserInfoUId=:UserInfoUID, @FileName=:fileName, @ValidRecords=:validRecords, @ClientUId=:clientId',
        {
          replacements: {
            updatedJSON,
            UserInfoUID,
            fileName,
            validRecords,
            clientId,
          },
          type: Sequelize.QueryTypes.RAW,
        }
      )

      if (results[0][0].Output_JSON) {
        // No error, break out of the loop
        return results
      }
      else if (results[0][1]?.error) {
        const errorString = results[0][1]?.error;
        const errorArray = JSON.parse(errorString);
        if (errorArray.length > 0) {
          return { error: errorArray[0].message }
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
  // Error handling in stored procedure
  throw new CustomError(
    message,
    500,
    {
      success: false,
      error: message,
    }
  )
}

async function fillEmptyLocationIds(data) {
  const defaultId = '00000000-0000-0000-0000-000000000000'

  return data.map((item) => {
    const updatedItem = { ...item }

    if (item[constant.OrganizationHeader.LEVEL1]) {
      updatedItem[constant.OrganizationHeader.OrganizationID] =
        item.OrganizationID || defaultId
    }

    if (item[constant.OrganizationHeader.LEVEL2]) {
      updatedItem[constant.OrganizationHeader.BusinessAreaID] =
        item.BusinessAreaID || defaultId
    }

    if (item[constant.OrganizationHeader.LEVEL3]) {
      updatedItem[constant.OrganizationHeader.SubBusinessAreaID] =
        item.SubBusinessAreaID || defaultId
    }

    return updatedItem
  })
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
    const csvString = Buffer.from(blobData).toString('utf-8')
    const csvData = (await csvtojson().fromString(csvString)) ?? []

    const validatedData = await validateData(csvData, clientId)
    // Filtering valid records
    const validRecords = await fillEmptyLocationIds(validatedData.validationPassedRecords)
    const invalidRecords = await fillEmptyLocationIds(validatedData.validationFailedRecords)
    // Calling Stored procedure for Bulk insert incase 0 invalid records
    if (validRecords.length > 0) {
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

      // Reset cache for download template endpoint.
      redis.del(organizationTemplateRedisKey(clientId))
      // Reset cache for SG CI COMM download template endpoint.
      await invalidateSgCommCiTemplateCache(clientId)
    }


    let errorFileName = null
    if (invalidRecords.length > 0) {
      // Get client name
      const clientName = await sequelize.query(
        constant.CLIENT_NAME_QUERY,
        {
          replacements: { clientId, rowStatusId: constant.RowStatusId },
          type: sequelize.QueryTypes.RAW,
        }
      )
      errorFileName = `${fileName.split('-')[0]}_${clientName[0][0].name}_BulkUpload_Error.xlsm`
      const ciTemplateContainerClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )
      const blockBlobCITemplateClient =
        ciTemplateContainerClient.getBlockBlobClient(constant.TemplateName)
      const errorContainerClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Error
      )
      const blockBlobErrorClient =
        errorContainerClient.getBlockBlobClient(errorFileName)
      const response = await blockBlobCITemplateClient.download()
      const buffer = await streamToBuffer(response.readableStreamBody)

      // Get customize labels from DB
      const labels = await getClientLabels(clientId)


      const masterDataIndex = 2
      // Load the template using xlsx-populate
      const workbook = await XlsxPopulate.fromDataAsync(buffer)

      const headerIndex = 2
      const instructionLetter = 'B';
      const notesLetter = 'E';

      // Write customize label headers
      const headerMapping = {
        Level01: {
          letter: 'C',
          property: labels[constant.ORG_LABEL.Level01],
        },
        Level02: {
          letter: 'E',
          property: labels[constant.ORG_LABEL.Level02],
        },
        Level03: {
          letter: 'G',
          property: labels[constant.ORG_LABEL.Level03],
        }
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

      // Access Master sheet
      const masterSheet = workbook.sheet('masterData')



      // Access the desired sheet of the Excel template
      const sheet = workbook.sheet('Template')
      const instructionSheet = workbook.sheet('Instructions')

      invalidRecords.forEach((data, rowIndex) => {
        Object.keys(data).forEach((columnName, colIndex) => {
          sheet.cell(rowIndex + 3, colIndex + 2).value(data[columnName])
        })
      })

      Object.keys(headerMapping).forEach((v) => {
        sheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property)
      })

      masterSheet.cell(`A${masterDataIndex}`).value(clientName[0][0].name)

      Object.keys(instructionMapping).forEach((v) => {
        instructionSheet
          .cell(`${instructionMapping[v].letter}`)
          .value(instructionMapping[v].property)
      })


      // Save the updated workbook
      const updatedBuffer = await workbook.outputAsync()

      // Upload the updated Excel copy to the destination container
      await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)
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

const getOrgData = async (clientId, UserInfoUId) => {
  try {
    let isExisting = null

    if (clientId) {
      isExisting = await sequelize.query(
        'Select * from client where clientUid=:clientId',
        {
          replacements: { clientId },
          type: Sequelize.QueryTypes.RAW,
        }
      )
    }

    if (isExisting[0].length > 0) {
      const results = await sequelize.query(
        'EXEC [usp_templateOrganizationData] @clientUId=:clientId, @UserInfoUId=:UserInfoUId ',
        {
          replacements: { clientId, UserInfoUId },
          type: Sequelize.QueryTypes.RAW,
        }
      )
      let result = null
      if (results[0][0]?.OrgJSON) {
        result = JSON.parse(results[0][0].OrgJSON)
      }
      return result
    } else {
      throw new CustomError(
        'Id does not exist in DB',
        404,
        'ClientUId does not exist'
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
        'Select * from client where clientUid=:clientId',
        {
          replacements: { clientId },
          type: Sequelize.QueryTypes.RAW,
        }
      )
    }

    if (isExisting[0].length > 0) {
      const results = await sequelize.query(
        'EXEC [usp_templateOrganizationData] @ClientUId=:clientId, @UserInfoUId=:UserInfoUId ',
        {
          replacements: { clientId, UserInfoUId },
          type: Sequelize.QueryTypes.RAW,
        }
      )

      return JSON.parse(results[0][0].OrgJSON) ?? null
    } else {
      throw new CustomError(
        'Id does not exist in DB',
        404,
        'ClientUId does not exist'
      )
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const masterDataWriting = async (blobData, masterData) => {
  const workbookTemplate = await XlsxPopulate.fromDataAsync(blobData)
  // Writing the master data
  const masterDataSheet = workbookTemplate.sheet('masterData')
  const masterDataIndex = 2

  // Level1
  if (masterData?.level1 && masterData.level1.length > 0) {
    masterData?.level1.forEach((item, i) => {
      masterDataSheet.cell(`A${masterDataIndex + i}`).value(item)
    })
  }

  // Level2Map
  if (masterData?.level2 && masterData.level2.length > 0) {
    masterData?.level2.forEach((item, i) => {
      masterDataSheet.cell(`B${masterDataIndex + i}`).value(item)
    })
  }

  // Level3Map
  if (masterData?.level3 && masterData.level3.length > 0) {
    masterData?.level3.forEach((item, i) => {
      masterDataSheet.cell(`C${masterDataIndex + i}`).value(item)
    })
  }

  return await workbookTemplate.outputAsync()
}

const templateExport = async ({ clientId, userInfoUId }) => {
  try {
    let fileBuffer = await redis.get(organizationTemplateRedisKey(clientId), {
      returnBuffers: true,
    })

    const clientName = await sequelize.query(
      constant.CLIENT_NAME_QUERY,
      {
        replacements: { clientId, rowStatusId: constant.RowStatusId },
        type: Sequelize.QueryTypes.RAW,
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

      masterSheet.cell(`A${masterDataIndex}`).value(clientName[0][0].name)

      // Indexes to write on sheet
      const dataIndex = 3
      const headerIndex = 2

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

      Object.keys(headerMapping).forEach((v) => {
        templateSheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property)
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

const organizationBulkUploadDatav3 = async (fileName, clientId, context, fileProcessingDetailId) => {
  try {
    const { userInfoUId, email } = context;
    const blobServiceClient = getBlockBlobClient()
    const containercsvDownloadClient = blobServiceClient.getContainerClient(
      constant.CONTAINER_NAMES.New
    )
    const blockBlobCSVDownloadClient =
      containercsvDownloadClient.getBlockBlobClient(fileName)
    const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
    const orgLevel01IdData = await sequelize.query(
      `SELECT LevelUId FROM LevelHierarchy WHERE ClientUId = :clientId 
                AND RowStatusUId = :rowStatus AND Level = 1`,
        {
          replacements: {
            clientId,
            rowStatus: constant.RowStatusId,
          },
          type: sequelize.QueryTypes.SELECT,
        },
    );
    const csvString = Buffer.from(blobData).toString('utf-8')
    let csvData = (await csvtojson().fromString(csvString)) ?? [];
    csvData = csvData.filter(obj =>
      !Object.values(obj).every(value => value === '' || value === null)
    );

    await uploadValidation(
      blobData,
      fileName,
      csvData,
      orgLevel01IdData
    );
    // update status to validating in db
    await sequelize.query(
      `update [dbo].[AdminFileProcessingDetail] set ProgressIndicator='Validating' where AdminFileProcessingDetailUId=:fileProcessingDetailId`,
      {
        replacements: { fileProcessingDetailId },
        type: Sequelize.QueryTypes.RAW,
      },
    );
    const validatedData = await validateDatav3(csvData, clientId)
    const combinedErrorResult = [...validatedData.validationFailedRecords, ...validatedData.deactiveInvalidRecords]
    const countresult = validationcountresult(combinedErrorResult)
    const deactiveInvalidRecords = validatedData.deactiveInvalidRecords
    const totalRecordsToBeDeactivated = validatedData.deactiveRecords
    const validRecords = await fillEmptyLocationIds(validatedData.validationPassedRecords)

    if (Object.keys(countresult).length === 0) {
      // update status to processing in db
      await sequelize.query(
        `update [dbo].[AdminFileProcessingDetail] set ProgressIndicator='Processing' where AdminFileProcessingDetailUId=:fileProcessingDetailId`,
        {
          replacements: { fileProcessingDetailId },
          type: Sequelize.QueryTypes.RAW,
        },
      );
      if (totalRecordsToBeDeactivated.length > 0) {
        await deactivateValidRecords(clientId, totalRecordsToBeDeactivated, userInfoUId, fileName, failedToDeactivateRecordsFromSp, validatedData)
      }
      // Calling Stored procedure for Bulk insert incase 0 invalid records
      if (validRecords.length > 0) {
        const bulkuploadresponse = await bulkUpload(validRecords, userInfoUId, clientId, fileName)
        if (bulkuploadresponse?.error) {
          // handle sp issue
          throw new CustomError(bulkuploadresponse?.error, 422, {
            success: false,
            error: bulkuploadresponse?.error,
          })

        }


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

      if (copyResponse.operation.state.isCompleted) {
        await blockBlobCSVDownloadClient.delete()
        console.log(`File moved to Completed.`)
      } else {
        console.error(`File move failed.`)
      }
     
      await redis.flushAll();
      console.log("All values are flushed");

      // return response success
      return {
        success: true,
        totalRecord: validRecords.length,
      }
    }
    // Filtering valid records
    const failedToDeactivateRecordsFromSp = []

    let invalidRecords = await fillEmptyLocationIds(validatedData.validationFailedRecords)
    if (deactiveInvalidRecords.length > 0) {
      deactiveInvalidRecords.forEach((data) => {
        data.Status = 'Deactive'
      })
      invalidRecords = [...deactiveInvalidRecords, ...invalidRecords]
    }

    const errorFileName = await createErrorFile(clientId, email, fileName, blobServiceClient, [...invalidRecords, ...validatedData.validationPassedRecords])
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
    }
  } catch (error) {
    console.error(`Organization Bulk insert error: ${error}`)
    throw error
  }
}

async function deactivateValidRecords(clientId, totalRecordsToBeDeactivated, userInfoUId, fileName, failedToDeactivateRecordsFromSp, validatedData) {
  const labelsObj = await getClientLabels(clientId)
  const modifiedArray = await getModifiedArray(totalRecordsToBeDeactivated, labelsObj) // JOSN validation
  const newArray = await getNewArray(modifiedArray)
  const updatedJSON = JSON.stringify(newArray)
  const resultsForSoftDelete = await executeSoftDeleteStoredProcedure(
    updatedJSON,
    userInfoUId,
    clientId,
    fileName
  )
  resultsForSoftDelete[0].forEach((data) => {
    if (data?.ValidationError) {
      failedToDeactivateRecordsFromSp.push(data)
    }
  })
  if (failedToDeactivateRecordsFromSp.length > 0) {
    failedToDeactivateRecordsFromSp.forEach((data) => {
      data.Status = 'Deactive'
      data[constant.ERR_DESC] = data.ValidationError
      delete data.ValidationError
      validatedData.validationFailedRecords.push(data)
    })
  }
}

async function createErrorFile(clientId, email, fileName, blobServiceClient, invalidRecords) {
  const clientName = await sequelize.query(
    constant.CLIENT_NAME_QUERY,
    {
      replacements: { clientId, rowStatusId: constant.RowStatusId },
      type: sequelize.QueryTypes.RAW,
    }
  )
  const now = new Date()

  const day = String(now.getDate()).padStart(2, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0') // months are zero-based
  const year = now.getFullYear()

  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')


  const username = email.split('@')[0]
  const dateTimeUserName = `${username}_${day}-${month}-${year}_${hours}-${minutes}-${seconds}`
  // Combine both date and time
  const errorFileName = `${fileName.split('-')[0]}_${clientName[0][0].name}_BulkUpload_Error_${dateTimeUserName}.xlsm`

  const headerName = `${clientName[0][0].name} | ${constant.LocationsTemplateName.split('.')?.[0]} | File Downloaded ${moment().format(dateFormat)}`
  

  const ciTemplateContainerClient = blobServiceClient.getContainerClient(
    constant.CONTAINER_NAMES.Template
  )
  const blockBlobCITemplateClient = ciTemplateContainerClient.getBlockBlobClient(constant.TemplateName)
  const errorContainerClient = blobServiceClient.getContainerClient(
    constant.CONTAINER_NAMES.Error
  )
  const blockBlobErrorClient = errorContainerClient.getBlockBlobClient(errorFileName)
  const response = await blockBlobCITemplateClient.download()
  const buffer = await streamToBuffer(response.readableStreamBody)

  // Get customize labels from DB
  const labels = await getClientLabels(clientId)

  const masterDataIndex = 2
  // Load the template using xlsx-populate
  const workbook = await XlsxPopulate.fromDataAsync(buffer)

  const headerIndex = 5
  const instructionLetter = 'A'

  // Write customize label headers
  const headerMapping = {
    Level01: {
      letter: 'D',
      property: labels[constant.ORG_LABEL.Level01],
    },
    Level02: {
      letter: 'F',
      property: labels[constant.ORG_LABEL.Level02],
    },
    Level03: {
      letter: 'H',
      property: labels[constant.ORG_LABEL.Level03],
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
    }
  }

  // Access Master sheet
  const masterSheet = workbook.sheet('masterData')

  // Access the desired sheet of the Excel template
  const sheet = workbook.sheet('Template')
  const instructionSheet = workbook.sheet('Definitions')

  sheet.cell(headerTitleRange).value(headerName)
  invalidRecords.forEach((data, rowIndex) => {
    Object.keys(data).forEach((columnName, colIndex) => {
      sheet.cell(rowIndex + 6, colIndex + 3).value(data[columnName])
    })
  })

  Object.keys(headerMapping).forEach((v) => {
    sheet
      .cell(`${headerMapping[v].letter}${headerIndex}`)
      .value(headerMapping[v].property)
  })

  masterSheet.cell(`A${masterDataIndex}`).value(clientName[0][0].name)

  Object.keys(instructionMapping).forEach((v) => {
    instructionSheet
      .cell(`${instructionMapping[v].letter}`)
      .value(instructionMapping[v].property)
  })

  // Save the updated workbook
  const updatedBuffer = await workbook.outputAsync()

  // Upload the updated Excel copy to the destination container
  await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)
  return errorFileName
}

async function executeSoftDeleteStoredProcedure(
  totalRecordsToBeDeactivated,
  UserInfoUID,
  clientId,
  fileName
) {
  let results
  let retryAttempt = 1
  const maxRetries = 3
  let message;
  while (retryAttempt <= maxRetries) {
    try {
      results = await sequelize.query(
        'EXEC [usp_deactivateorgsbulkupload] @JsonData=:totalRecordsToBeDeactivated,@UserInfoUId=:UserInfoUID, @FileName=:fileName, @ClientUId=:clientId',
        {
          replacements: {
            totalRecordsToBeDeactivated,
            UserInfoUID,
            fileName,
            clientId,
          },
          type: Sequelize.QueryTypes.RAW,
        }
      )
      if (results.length > 0) {
        return results;
      }
    } catch (error) {
      console.error(`Error during attempt ${retryAttempt}: ${error.message}`)
      message = error.message;
      // Introduce a delay before the next attempt
      await delay(500)
    }
    retryAttempt++
  }
  // Error handling in stored procedure
  if (!results) {
    throw new CustomError(message, 500, {
      success: false,
      error: message,
    })
  }
}

const uploadValidation = async (blobData, fileName, csvData, orgLevel01IdData) => {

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
  const columnsToCheck = ['OrganizationID', 'BusinessAreaID'];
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
      if (!csvRow.OrganizationID) return true;

      // Check if the 'ID' matches any Level04uid in commsData
      return orgLevel01IdData?.some((data) => data.LevelUId === csvRow.OrganizationID);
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
module.exports = {
  organizationBulkUploadData,
  organizationBulkUploadDatav3,
  getOrgData,
  templateExport,
  masterDataWriting,
  createErrorFile,
  validateDatav3,
  getModifiedArray,
  getNewArray,
  fillEmptyLocationIds,
  bulkUpload,
  executeStoredProcedure
}
