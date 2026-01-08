const { DataNotFound, InternalError } = require('@cp/common')
const {
  getBlockBlobClient,
  streamToBuffer,
  getBlobService,
} = require('../utils/blob-client')
const XlsxPopulate = require('xlsx-populate')
const csvtojson = require('csvtojson')
const constant = require('../config/constant')
const ClientLabelMapping = require('../model/ClientLabelMapping')
const { dataValidationSchemaBph, dataValidationSchemaBphv3 } = require('../utils/joi-validation')
const { CustomError, HttpStatusCodes } = require('@cp/common')
const { transformKeys, isJSONValid } = require('../utils/utils')
const { isEmpty, map, values } = require('lodash')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { bphTemplateRedisKey } = require('../utils/redis-key')
const { invalidateCiTemplateCache } = require('../utils/invalidate-ci-shg-comms-template-cache')
const _ = require('lodash')
const { Sequelize } = require('sequelize')
const ERROR_DESCRIPTION = 'Error Description';
const moment = require('moment');

const dateFormat = 'DD-MMM-YYYY'
const headerTitleRange = 'A1'

async function validateData(csvData, clientId) {
  const labelsObj = await getClientLabels(clientId)
  const validationSchema = dataValidationSchemaBph(labelsObj)
  const bphRecords = (await getBPHTableData(clientId)) ?? []
  const validationFailedRecords = []
  const validationPassedRecords = []

  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    })
    if (validationResult.error) {
      data[ERROR_DESCRIPTION] = validationResult.error?.details
        ? validationResult.error?.details
          .map((error) => error.message)
          .join(', ')
        : constant.errorMsg.MANDATORY_FIELD_ERROR
      validationFailedRecords.push(data)
    } else {
      let failedRecord = false
      for (const bphData of bphRecords) {
        if (
          bphData.processLevel1 === data[labelsObj[constant.PROCESS_LEVEL.Level1]] &&
          bphData.processLevel2 === data[labelsObj[constant.PROCESS_LEVEL.Level2]] &&
          bphData.processLevel3 === data[labelsObj[constant.PROCESS_LEVEL.Level3]]) {
          data[ERROR_DESCRIPTION] = 'Unique entry is required to be accepted'
          failedRecord = true
          validationFailedRecords.push(data)
          break;
        }
      }
      if (!failedRecord) {
        validationPassedRecords.push(data)
      }

    }
  })

  return {
    validationPassedRecords,
    validationFailedRecords,
  }
}

const getBPHTableData = async (clientUId) => {
  try {
    const result = await sequelize.query(
      `
    SELECT
      Lv01.BusinessProcessHierarchyUId,
      Lv01.Name processLevel1,
      Lv02.BusinessProcessHierarchyUId as BusinessProcessHierarchyUId2,
      Lv02.Name processLevel2,
      Lv03.BusinessProcessHierarchyUId as BusinessProcessHierarchyUId3,
      Lv03.Name processLevel3
    FROM [dbo].[BusinessProcessHierarchy] Lv01
    LEFT JOIN BusinessProcessHierarchy Lv02 ON Lv02.ParentId = Lv01.BusinessProcessHierarchyId AND Lv02.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    LEFT JOIN BusinessProcessHierarchy Lv03 ON Lv03.ParentId = Lv02.BusinessProcessHierarchyId AND Lv03.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    WHERE Lv01.ClientUId = :clientUId AND Lv01.ParentId = 0 AND Lv01.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    ORDER BY Lv01.BusinessProcessHierarchyId ASC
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
  }
  catch (error) {
    if (error) {
      return null
    }
  }
}

const fillEmptyAndRenameIds = (data) => {
  const defaultId = '00000000-0000-0000-0000-000000000000';

  return data.map(item => {
    const updatedItem = {
      ...item,
      level1id: item[constant.BusinessProcessHierarchy_ColumnID_API.Level1] || defaultId,
      level2id: item[constant.BusinessProcessHierarchy_ColumnID_API.Level2] || defaultId,
      level3id: item[constant.BusinessProcessHierarchy_ColumnID_API.Level3] || defaultId,
      [constant.PROCESS_LEVEL_SP.Level1]: item.ProcessLevel1,
      [constant.PROCESS_LEVEL_SP.Level2]: item.ProcessLevel2,
      [constant.PROCESS_LEVEL_SP.Level3]: item.ProcessLevel3,
      // [constant.PROCESS_LEVEL_SP.Level1]: titleCase(item.ProcessLevel1),
      // [constant.PROCESS_LEVEL_SP.Level2]: titleCase(item.ProcessLevel2),
      // [constant.PROCESS_LEVEL_SP.Level3]: titleCase(item.ProcessLevel3),
    };

    delete updatedItem[constant.BusinessProcessHierarchy_ColumnID_API.Level1]
    delete updatedItem[constant.BusinessProcessHierarchy_ColumnID_API.Level2]
    delete updatedItem[constant.BusinessProcessHierarchy_ColumnID_API.Level3]
    delete updatedItem.ProcessLevel1
    delete updatedItem.ProcessLevel2
    delete updatedItem.ProcessLevel3
    return updatedItem;
  });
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
      if (element.Field === constant.PROCESS_LEVEL.Level1) {
        labelsObj[constant.PROCESS_LEVEL.Level1] = element.LabelName
      }
      if (element.Field === constant.PROCESS_LEVEL.Level2) {
        labelsObj[constant.PROCESS_LEVEL.Level2] = element.LabelName
      }
      if (element.Field === constant.PROCESS_LEVEL.Level3) {
        labelsObj[constant.PROCESS_LEVEL.Level3] = element.LabelName
      }
    })

    if (
      !labelsObj[constant.PROCESS_LEVEL.Level1] ||
      !labelsObj[constant.PROCESS_LEVEL.Level2] ||
      !labelsObj[constant.PROCESS_LEVEL.Level3]
    ) {
      throw new Error('Missing Labels!')
    }
    return labelsObj
  } catch (error) {
    console.log(error)
    throw error
  }
}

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

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const bulkUpload = async (csvData, UserInfoUID, clientId, fileName = '') => {
  try {
    // Creating the json from csv data
    const jsonArray = JSON.stringify(csvData)

    const finalJson = JSON.parse(jsonArray)

    await processLabels(finalJson, clientId) // Handling the dynamic labels for Location1,Location2,Location3,Level04 , so that Json should contain fixed header

    const modifiedArray = finalJson.map(transformKeys)

    // Hot Fixes for matching keys with SP
    const newArray = fillEmptyAndRenameIds(modifiedArray)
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
    console.error(
      `BusinessProcessHierarchyBulkupload Bulk insert error: ${error}`
    )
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
        'EXEC [usp_bphbulkupload] @JsonCsvData=:updatedJSON, @clientUID=:clientId, @UserInfoUId=:UserInfoUID, @FileName=:fileName, @ValidRecords=:validRecords',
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
      const extractResult = JSON.parse(results[0][0].Output_JSON)
      if (extractResult.length > 0) {
        if (extractResult[0].OutputCode === 1) {
          return results
        } else if (extractResult[0]?.OutputMessage) {
          return { error: extractResult[0].OutputMessage }
        }
      }
      else {
        // Introduce a delay before the next attempt
        await delay(500)
      }
    } catch (error) {
      console.error(`Error during attempt ${retryAttempt}: ${error.message}`)
      message = error.message;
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

const bulkUploadData = async (fileName, clientId, UserInfoUId) => {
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
      await bulkUpload(validRecords, UserInfoUId, clientId, fileName)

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
        ciTemplateContainerClient.getBlockBlobClient(constant.BPHTemplateName)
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
      redis.del(bphTemplateRedisKey(clientId))
    }

    return {
      message: invalidRecords.length === 0 ? `Success` : `Failed`,
      errorFileName: invalidRecords.length > 0 ? errorRecordsBlobName : null,
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const processBPHErrorFile = async (clientId, fileName, invalidRecords) => {
  let errorFileName = null
  // Get client name
  const clientName = await sequelize.query(
    'select name from client where clientuid=:clientId and rowstatusuid=:rowStatusId',
    {
      replacements: { clientId, rowStatusId: constant.RowStatusId },
      type: sequelize.QueryTypes.RAW,
    }
  )
  const blobServiceClient = getBlockBlobClient()
  errorFileName = `${fileName.split('-')[0]}_${clientName[0][0].name}_BulkUpload_Error.xlsm`
  const bphTemplateContainerClient = blobServiceClient.getContainerClient(constant.CONTAINER_NAMES.Template)
  const blockBlobBPHTemplateClient = bphTemplateContainerClient.getBlockBlobClient(constant.BPHTemplateName)
  const errorContainerClient = blobServiceClient.getContainerClient(
    constant.CONTAINER_NAMES.Error
  )
  const blockBlobErrorClient = errorContainerClient.getBlockBlobClient(errorFileName)

  const response = await blockBlobBPHTemplateClient.download()
  const buffer = await streamToBuffer(response.readableStreamBody)

  const workbook = await XlsxPopulate.fromDataAsync(buffer)
  const sheet = workbook.sheet('Template')
  const instructionSheet = workbook.sheet('Instructions');
  const masterSheet = workbook.sheet('masterData')

  // Get customize labels from DB
  const labels = await getClientLabels(clientId);
  // Indexes to write on sheet
  const masterDataIndex = 2
  const headerIndex = 2;
  const instructionLetter = 'B';
  const exampleNotes = 'E';

  // Write customize label headers
  const instructionMapping = {
    ProcessLevel1: {
      letter: `${instructionLetter}34`,
      property: labels[constant.PROCESS_LEVEL.Level1],
    },
    ProcessLevel2: {
      letter: `${instructionLetter}36`,
      property: labels[constant.PROCESS_LEVEL.Level2],
    },
    ProcessLevel3: {
      letter: `${instructionLetter}38`,
      property: labels[constant.PROCESS_LEVEL.Level3],
    },
    // Notes customization
    ProcessLevel2Notes: {
      letter: `${exampleNotes}36`,
      property: `This is an optional field. Value in ${labels[constant.PROCESS_LEVEL.Level2]} willl be mapped to ${labels[constant.PROCESS_LEVEL.Level1]}`,
    },
    ProcessLevel3Notes: {
      letter: `${exampleNotes}38`,
      property: `This is an optional field. Value in ${labels[constant.PROCESS_LEVEL.Level3]} willl be mapped to ${labels[constant.PROCESS_LEVEL.Level2]}`,
    },
  };

  const headerMapping = {
    ProcessLevel1: {
      letter: 'C',
      property: labels[constant.PROCESS_LEVEL.Level1],
    },
    ProcessLevel2: {
      letter: 'E',
      property: labels[constant.PROCESS_LEVEL.Level2],
    },
    ProcessLevel3: {
      letter: 'G',
      property: labels[constant.PROCESS_LEVEL.Level3],
    },
  };

  invalidRecords.forEach((data, rowIndex) => {
    Object.keys(data).forEach((columnName, colIndex) => {
      sheet.cell(rowIndex + 3, colIndex + 2).value(data[columnName])
    })
  })

  Object.keys(instructionMapping).forEach((v) => {
    instructionSheet
      .cell(`${instructionMapping[v].letter}`)
      .value(instructionMapping[v].property);
  });

  masterSheet.cell(`A${masterDataIndex}`).value(clientName[0][0].name)

  Object.keys(headerMapping).forEach((v) => {
    sheet
      .cell(`${headerMapping[v].letter}${headerIndex}`)
      .value(headerMapping[v].property);
  });

  const updatedBuffer = await workbook.outputAsync()
  // Upload the updated Excel copy to the destination container
  await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)
  return errorFileName;
}

const processBPHErrorFilev3 = async (clientId, fileName, invalidRecords, email) => {
  let errorFileName = null
  // Get client name
  const clientName = await sequelize.query(
    'select name from client where clientuid=:clientId and rowstatusuid=:rowStatusId',
    {
      replacements: { clientId, rowStatusId: constant.RowStatusId },
      type: sequelize.QueryTypes.RAW,
    }
  )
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

  const headerName = `${clientName[0][0].name} | ${constant.BPHTemplateName.split('.')?.[0]} | File Downloaded ${moment().format(dateFormat)}`

  const bphTemplateContainerClient = blobServiceClient.getContainerClient(constant.CONTAINER_NAMES.Template)
  const blockBlobBPHTemplateClient = bphTemplateContainerClient.getBlockBlobClient(constant.BPHTemplateName)
  const errorContainerClient = blobServiceClient.getContainerClient(
    constant.CONTAINER_NAMES.Error
  )
  const blockBlobErrorClient = errorContainerClient.getBlockBlobClient(errorFileName)

  const response = await blockBlobBPHTemplateClient.download()
  const buffer = await streamToBuffer(response.readableStreamBody)

  const workbook = await XlsxPopulate.fromDataAsync(buffer)
  const sheet = workbook.sheet('Template')
  const instructionSheet = workbook.sheet('Instructions');
  const masterSheet = workbook.sheet('masterData')

  // Get customize labels from DB
  const labels = await getClientLabels(clientId);
  // Indexes to write on sheet
  const masterDataIndex = 2
  const headerIndex = 5;
  const instructionLetter = 'A';

  // Write customize label headers
  const instructionMapping = {
    ProcessLevel1: {
      letter: `${instructionLetter}7`,
      property: labels[constant.PROCESS_LEVEL.Level1],
    },
    ProcessLevel2: {
      letter: `${instructionLetter}9`,
      property: labels[constant.PROCESS_LEVEL.Level2],
    },
    ProcessLevel3: {
      letter: `${instructionLetter}11`,
      property: labels[constant.PROCESS_LEVEL.Level3],
    },
  };

  const headerMapping = {
    ProcessLevel1: {
      letter: 'D',
      property: labels[constant.PROCESS_LEVEL.Level1],
    },
    ProcessLevel2: {
      letter: 'F',
      property: labels[constant.PROCESS_LEVEL.Level2],
    },
    ProcessLevel3: {
      letter: 'H',
      property: labels[constant.PROCESS_LEVEL.Level3],
    },
    Status: {
      letter: 'I',
      property: 'Status',
    },
  };

  sheet.cell(headerTitleRange).value(headerName)
  invalidRecords.forEach((data, rowIndex) => {
    Object.keys(data).forEach((columnName, colIndex) => {
      sheet.cell(rowIndex + 6, colIndex + 3).value(data[columnName])
    })
  })

  Object.keys(instructionMapping).forEach((v) => {
    instructionSheet
      .cell(`${instructionMapping[v].letter}`)
      .value(instructionMapping[v].property);
  });

  masterSheet.cell(`A${masterDataIndex}`).value(clientName[0][0].name)

  Object.keys(headerMapping).forEach((v) => {
    sheet
      .cell(`${headerMapping[v].letter}${headerIndex}`)
      .value(headerMapping[v].property);
  });

  const updatedBuffer = await workbook.outputAsync()
  // Upload the updated Excel copy to the destination container
  await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length)
  return errorFileName;
}

const bulkUploadDataV2 = async (fileName, clientId, UserInfoUId) => {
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

    const csvString = (await blobData.downloadToBuffer()).toString('utf8')
    const csvData = (await csvtojson().fromString(csvString)) ?? []

    const {
      validationPassedRecords: validRecords,
      validationFailedRecords: invalidRecords,
    } = await validateData(csvData, clientId)

    if (validRecords.length > 0) {
      await bulkUpload(validRecords, UserInfoUId, clientId, fileName)
      await blobService.moveBlobToCompletedContainer(fileName, blobData)
      redis.del(bphTemplateRedisKey(clientId))
      // Reset cache for CI download template endpoint.
      await invalidateCiTemplateCache(clientId)
    }

    const errorFileName = invalidRecords.length > 0
      ? await processBPHErrorFile(clientId, fileName, invalidRecords)
      : null

    return {
      success: validRecords.length > 0,
      totalRecordToBeInserted: validRecords.length + invalidRecords.length,
      totalRecordInserted: validRecords.length,
      totalFailedInserted: invalidRecords.length,
      errorFileName,
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const templateExport = async (clientUId) => {
  try {
    console.log("BPH-REDIS-GET-Start", bphTemplateRedisKey(clientId));
    
    let file = await redis.get(bphTemplateRedisKey(clientUId), {
      returnBuffers: true,
    })

    if (!file) {
      
      const data = await getBPHDownloadData(clientUId)
      const blobServiceClient = getBlockBlobClient()
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )
      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(constant.BPHTemplateName)
      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
      const workbookTemplate = await XlsxPopulate.fromDataAsync(blobData)
      const sheet = workbookTemplate.sheet('Template')
      const instructionSheet = workbookTemplate.sheet('Instructions');

      // Get customize labels from DB
      const labels = await getClientLabels(clientUId);
      // Indexes to write on sheet
      const row = 3
      const headerIndex = 2;
      const instructionLetter = 'B';
      const exampleNotes = 'E';

      // Write customize label headers
      const instructionMapping = {
        ProcessLevel1: {
          letter: `${instructionLetter}34`,
          property: labels[constant.PROCESS_LEVEL.Level1],
        },
        ProcessLevel2: {
          letter: `${instructionLetter}36`,
          property: labels[constant.PROCESS_LEVEL.Level2],
        },
        ProcessLevel3: {
          letter: `${instructionLetter}38`,
          property: labels[constant.PROCESS_LEVEL.Level3],
        },
        // Notes customization
        ProcessLevel2Notes: {
          letter: `${exampleNotes}36`,
          property: `This is an optional field. Value in ${labels[constant.PROCESS_LEVEL.Level2]} willl be mapped to ${labels[constant.PROCESS_LEVEL.Level1]}`,
        },
        ProcessLevel3Notes: {
          letter: `${exampleNotes}38`,
          property: `This is an optional field. Value in ${labels[constant.PROCESS_LEVEL.Level3]} willl be mapped to ${labels[constant.PROCESS_LEVEL.Level2]}`,
        },
      };

      const headerMapping = {
        ProcessLevel1: {
          letter: 'C',
          property: labels[constant.PROCESS_LEVEL.Level1],
        },
        ProcessLevel2: {
          letter: 'E',
          property: labels[constant.PROCESS_LEVEL.Level2],
        },
        ProcessLevel3: {
          letter: 'G',
          property: labels[constant.PROCESS_LEVEL.Level3],
        },
      };

      Object.keys(instructionMapping).forEach((v) => {
        instructionSheet
          .cell(`${instructionMapping[v].letter}`)
          .value(instructionMapping[v].property);
      });

      Object.keys(headerMapping).forEach((v) => {
        sheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property);
      });

      if (data && data.length > 0) {
        const rangeData = sheet.range(
          `B${row}:G${data.length + 3}`
        )
        // TO DO: optimize
        rangeData.value(map(data, values))
      }

      file = await workbookTemplate.outputAsync()
      await redis.set(bphTemplateRedisKey(clientUId), file)
      console.log("BPH-REDIS-SETted-Start", bphTemplateRedisKey(clientId));
    }

    return file
  } catch (error) {
    throw error
  }
}

const getBPHDownloadData = async (clientUId) => {
  try {
    const result = await sequelize.query(
      `
      SELECT
        Lv01.BusinessProcessHierarchyUId,
		    Lv01.Name processLevel1,
		    Lv02.BusinessProcessHierarchyUId as BusinessProcessHierarchyUId2,
        Lv02.Name processLevel2,
		    Lv03.BusinessProcessHierarchyUId as BusinessProcessHierarchyUId3,
        Lv03.Name processLevel3
      FROM [dbo].[BusinessProcessHierarchy] Lv01
      LEFT JOIN BusinessProcessHierarchy Lv02 ON Lv02.ParentId = Lv01.BusinessProcessHierarchyId 
      AND Lv02.RowStatusUId = '00100000-0000-0000-0000-000000000000' and Lv02.level = '2' and Lv02.ClientUId = :clientUId
      LEFT JOIN BusinessProcessHierarchy Lv03 ON Lv03.ParentId = Lv02.BusinessProcessHierarchyId 
      AND Lv03.RowStatusUId = '00100000-0000-0000-0000-000000000000' and Lv03.level = '3' and Lv03.ClientUId = :clientUId
      WHERE Lv01.ClientUId = :clientUId AND Lv01.ParentId = 0 AND Lv01.RowStatusUId = '00100000-0000-0000-0000-000000000000'
      ORDER BY Lv01.BusinessProcessHierarchyId ASC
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

const insertBusinessProcessHierarchyBulkDownloadHistory = async (clientUId, type, transactionType, userInfoUId) => {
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
      count(*) as RecordsCount,
      Status='SUCCESS',
      CreatedBy='${userInfoUId}'
		From Client c 
		LEFT JOIN BusinessProcessHierarchy Lv01 ON Lv01.ClientUId = c.ClientUId AND Lv01.RowStatusUId = '${activeRowStatusUId}'
		LEFT JOIN BusinessProcessHierarchy Lv02 ON Lv02.ParentId = Lv01.BusinessProcessHierarchyId AND Lv02.RowStatusUId = '${activeRowStatusUId}'
		LEFT JOIN BusinessProcessHierarchy Lv03 ON Lv03.ParentId = Lv02.BusinessProcessHierarchyId AND Lv03.RowStatusUId = '${activeRowStatusUId}'
		WHERE c.ClientUId = '${clientUId}' AND Lv01.ParentId = 0 AND c.RowStatusUId = '${activeRowStatusUId}'
		group by c.ClientUId
  `,
    {
      type: sequelize.QueryTypes.RAW,
    }
  )
}

const templateExportv2 = async (clientUId) => {
  try {
    let file = await redis.get(bphTemplateRedisKey(clientUId), {
      returnBuffers: true,
    })

    if (!file) {
      const data = await getBPHDownloadData(clientUId)
      const blobServiceClient = getBlockBlobClient()
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )
      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(constant.BPHTemplateName)
      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()
      const workbookTemplate = await XlsxPopulate.fromDataAsync(blobData)
      const sheet = workbookTemplate.sheet('Template')
      const instructionSheet = workbookTemplate.sheet('Definitions');

      // Get customize labels from DB
      const labels = await getClientLabels(clientUId);
      // Indexes to write on sheet
      const row = 6
      const headerIndex = 5;
      const instructionLetter = 'A';

      const clientName = await sequelize.query(
        'select name from client where clientuid=:clientId and rowstatusuid=:rowStatusId',
        {
          replacements: { clientId: clientUId, rowStatusId: constant.RowStatusId },
          type: sequelize.QueryTypes.RAW,
        }
      )
      
      const headerName = `${clientName[0][0].name} | ${constant.BPHTemplateName.split('.')?.[0]} | File Downloaded ${moment().format(dateFormat)}`

      // Write customize label headers
      const instructionMapping = {
        ProcessLevel1: {
          letter: `${instructionLetter}6`,
          property: labels[constant.PROCESS_LEVEL.Level1],
        },
        ProcessLevel2: {
          letter: `${instructionLetter}7`,
          property: labels[constant.PROCESS_LEVEL.Level2],
        },
        ProcessLevel3: {
          letter: `${instructionLetter}8`,
          property: labels[constant.PROCESS_LEVEL.Level3],
        },
      };

      const headerMapping = {
        ProcessLevel1: {
          letter: 'D',
          property: labels[constant.PROCESS_LEVEL.Level1],
        },
        ProcessLevel2: {
          letter: 'F',
          property: labels[constant.PROCESS_LEVEL.Level2],
        },
        ProcessLevel3: {
          letter: 'H',
          property: labels[constant.PROCESS_LEVEL.Level3],
        },
        Status: {
          letter: 'I',
          property: 'Status',
        }
      };

      sheet.cell(headerTitleRange).value(headerName)

      Object.keys(instructionMapping).forEach((v) => {
        instructionSheet
          .cell(`${instructionMapping[v].letter}`)
          .value(instructionMapping[v].property);
      });

      Object.keys(headerMapping).forEach((v) => {
        sheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property);
      });

      if (data && data.length > 0) {
        const rangeData = sheet.range(
          `C${row}:I${data.length + 5}`
        )
        const mappedData = _.map(data, (row) => {
          const values = _.values(row)
          values.push('Active') // Default value for column H
          return values
        })
        rangeData.value(mappedData)
        // TO DO: optimize
        // rangeData.value(map(data, values))
      }

      file = await workbookTemplate.outputAsync()

     await redis.set(bphTemplateRedisKey(clientUId), file)
    }

    return file
  } catch (error) {
    throw error
  }
}

const bulkUploadDataV3 = async (fileName, clientId, context, fileProcessingDetailId) => {
  try {

    const { userInfoUId, email } = context;
    const blobService = getBlobService();
    const blobData = blobService.getBlobFromContainer(
      constant.CONTAINER_NAMES.New,
      fileName
    );

    const csvString = (await blobData.downloadToBuffer()).toString('utf8');
    let csvData = (await csvtojson().fromString(csvString)) ?? [];
    csvData = csvData.filter(obj =>
      !Object.values(obj).every(value => value === '' || value === null)
    );
    const bphRecords = (await getBPHTableData(clientId)) ?? [];

    await uploadValidation(
      blobData,
      fileName,
      csvData,
      bphRecords
    );
    const failedToDeactivateRecordsFromSp = [];
    await sequelize.query(
      `update [dbo].[AdminFileProcessingDetail] set ProgressIndicator='Validating' where AdminFileProcessingDetailUId=:fileProcessingDetailId`,
      {
        replacements: { fileProcessingDetailId },
        type: Sequelize.QueryTypes.RAW,
      },
    );
    let {
      validationPassedRecords: validRecords,
      validationFailedRecords: invalidRecords,
      deactiveInvalidRecords,
      totalRecordsToBeDeactivated,
    } = await validateDataV3(csvData, clientId, bphRecords);
    const combinedErrorResult = [...invalidRecords, ...deactiveInvalidRecords]
    const countresult = validationcountresult(combinedErrorResult)


    if (Object.keys(countresult).length === 0) {

      if (totalRecordsToBeDeactivated.length > 0) {
        const jsonArray = JSON.stringify(totalRecordsToBeDeactivated);
        const finalJson = JSON.parse(jsonArray);

        await processLabels(finalJson, clientId); // Handling the dynamic labels for Location1,Location2,Location3,Level04 , so that Json should contain fixed header

        const modifiedArray = finalJson.map(transformKeys);

        // Hot Fixes for matching keys with SP
        const newArray = fillEmptyAndRenameIds(modifiedArray);
        const updatedJSON = JSON.stringify(newArray);

        if (!isJSONValid(updatedJSON)) {
          throw new CustomError(`Payload not in JSON format`, 422, {
            success: false,
            error: constant.errorMsg.INVALID,
          });
        }

        const resultsForSoftDelete = await executeSoftDeleteStoredProcedure(
          updatedJSON,
          userInfoUId,
          clientId,
          fileName
        );
        resultsForSoftDelete[0].forEach((data) => {
          if (data?.ValidationError) {
            failedToDeactivateRecordsFromSp.push(data)
          }
        })
        if (failedToDeactivateRecordsFromSp.length > 0) {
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

        await sequelize.query(
          `update [dbo].[AdminFileProcessingDetail] set ProgressIndicator='Processing' where AdminFileProcessingDetailUId=:fileProcessingDetailId`,
          {
            replacements: { fileProcessingDetailId },
            type: sequelize.QueryTypes.RAW,
          },
        );

        const bulkuploadresponse = await bulkUpload(validRecords, userInfoUId, clientId, fileName)
        if (bulkuploadresponse?.error) {
          invalidRecords.push({
            'Business Process Level 1 ID': '',
            'Business Process Level 1': '',
            'Business Process Level 2 ID': '',
            'Business Process Level 2': '',
            'Business Process Level 3 ID': '',
            'Business Process Level 3': '',
            'Status': '',
            ERROR_DESCRIPTION: `Insertion of ${validRecords.length} valid records failed due to ${bulkuploadresponse.error}.`
          });
        }

      }
      await blobService.moveBlobToCompletedContainer(fileName, blobData);
      
      await redis.flushAll();
      console.log("All values are flushed");
      return {
        success: true,
        totalRecord: validRecords.length,
      }
    }
    const errorFileName =
      combinedErrorResult.length > 0
        ? await processBPHErrorFilev3(clientId, fileName, [...combinedErrorResult, ...validRecords], email)
        : null;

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
    console.log('error', error);
    throw error
  }
};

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
        'EXEC [usp_deactivatebphbulkupload] @JsonData=:totalRecordsToBeDeactivated, @UserInfoUId=:UserInfoUID, @ClientUId=:clientId, @FileName=:fileName',
        {
          replacements: {
            totalRecordsToBeDeactivated,
            UserInfoUID,
            clientId,
            fileName,
          },
          type: Sequelize.QueryTypes.RAW,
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

async function validateDataV3(csvData, clientId, bphRecords) {
  const labelsObj = await getClientLabels(clientId);
  const validationSchema = dataValidationSchemaBphv3(labelsObj);
  const validationFailedRecords = [];
  const validationPassedRecords = [];
  const totalRecordsToBeDeactivated = [];
  const deactiveInvalidRecords = [];

  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    });

    if (validationResult.error && data.Status !== 'Deactive') {
      data[ERROR_DESCRIPTION] = validationResult.error?.details
        ? validationResult.error.details.map((error) => error.message).join(', ')
        : constant.errorMsg.MANDATORY_FIELD_ERROR;
      validationFailedRecords.push(data);
    } else if (validationResult.error && data.Status === 'Deactive') {
      data[constant.ERR_DESC] = validationResult.error?.details
        ? validationResult.error.details.map((error) => error.message).join(', ')
        : constant.errorMsg.MANDATORY_FIELD_ERROR;
      deactiveInvalidRecords.push(data);
    } else {
      let failedRecord = false;
      for (const bphData of bphRecords) {
        if (
          bphData.processLevel1 === data[labelsObj[constant.PROCESS_LEVEL.Level1]] &&
          bphData.processLevel2 === data[labelsObj[constant.PROCESS_LEVEL.Level2]] &&
          bphData.processLevel3 === data[labelsObj[constant.PROCESS_LEVEL.Level3]] &&
          data[labelsObj[constant.PROCESS_LEVEL.Level1] + ' ID'] == '' &&
          data[labelsObj[constant.PROCESS_LEVEL.Level2] + ' ID'] == '' &&
          data[labelsObj[constant.PROCESS_LEVEL.Level3] + ' ID'] == '' &&
          data.Status === 'Active') {

          data[ERROR_DESCRIPTION] = 'Unique entry is required to be accepted'
          failedRecord = true
          validationFailedRecords.push(data)
          break;
        }
      }
      if (!failedRecord) {
        data.Status === 'Active' ? validationPassedRecords.push(data) : totalRecordsToBeDeactivated.push(data);
      }
    }
  });

  return {
    validationPassedRecords,
    validationFailedRecords,
    totalRecordsToBeDeactivated,
    deactiveInvalidRecords,
  };
}
const uploadValidation = async (blobData, fileName, csvData, bphRecords) => {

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
  const columnsToCheck = [constant.BusinessProcessHierarchy_ColumnID_CSV.Level1, constant.BusinessProcessHierarchy_ColumnID_CSV.Level2];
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
      if (!csvRow[constant.BusinessProcessHierarchy_ColumnID_CSV.Level1]) return true;

      // Check if the 'ID' matches any Level04uid in commsData
      return bphRecords?.some((data) => data.BusinessProcessHierarchyUId === csvRow[constant.BusinessProcessHierarchy_ColumnID_CSV.Level1]);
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
  bulkUploadData,
  bulkUploadDataV2,
  bulkUploadDataV3,
  templateExport,
  templateExportv2,
  getBPHDownloadData,
  insertBusinessProcessHierarchyBulkDownloadHistory,
  executeSoftDeleteStoredProcedure,
  getClientLabels,
  getBPHTableData,
  validateDataV3,
  processBPHErrorFile,
  uploadValidation,
  validationcountresult,
  fillEmptyAndRenameIds,
  processLabels,
  validateData,

}