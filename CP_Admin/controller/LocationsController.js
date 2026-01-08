const { CustomError, HttpStatusCodes } = require('@cp/common')
const { map, values } = require('lodash')
const csvtojson = require('csvtojson')
const xlsxPopulate = require('xlsx-populate')
const { dataValidationSchemaLocation, dataValidationSchemaLocationV2 } = require('../utils/joi-validation')
const {
  getBlockBlobClient,
  getBlobService,
  streamToBuffer,
} = require('../utils/blob-client')
const { locationTemplateRedisKey } = require('../utils/redis-key')
const { redis } = require('../redis')
const constant = require('../config/constant')
const sequelize = require('../config/database')
const { capitalizeWithoutRemovingSpecialChars } = require('../utils/utils')
const ClientLabelMapping = require('../model/ClientLabelMapping')
const XlsxPopulate = require('xlsx-populate')
const { isEmpty } = require('lodash')
const { invalidateSgCommCiTemplateCache } = require('../utils/invalidate-ci-shg-comms-template-cache')
const _ = require('lodash')
const { Sequelize } = require('sequelize')
const ERROR_DESCRIPTION = 'Error Description';

const moment = require('moment');

const dateFormat = 'DD-MMM-YYYY'
const headerTitleRange = 'A1'


const getLocationsDownloadData = async (clientId, UserInfoUId) => {
  try {
    const results = await sequelize.query(
      'EXEC [usp_templateLocationHierarchy] @ClientUId=:clientId, @UserInfoUId=:UserInfoUId',
      {
        replacements: { clientId, UserInfoUId },
        type: sequelize.QueryTypes.RAW,
      }
    )
    if (results[0][0].error) {
      const [error] = JSON.parse(results[0][0]?.error)
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      })
    }

    let result = null
    if (results?.[0]?.[0]?.LocationsJSON) {
      result = JSON.parse(results[0][0].LocationsJSON)
    }
    return result
  } catch (error) {
    throw error
  }
}

const templateExport = async ({ clientId, userInfoUId }) => {
  try {
    let fileBuffer = await redis.get(locationTemplateRedisKey(clientId), {
      returnBuffers: true,
    })

    const clientName = await sequelize.query(
      `select name from client where clientuid=:clientId and rowstatusuid='00100000-0000-0000-0000-000000000000'`,
      {
        replacements: { clientId },
        type: sequelize.QueryTypes.RAW,
      }
    )
    const masterDataIndex = 2

    if (!fileBuffer) {
      // Get Location data from DB
      const data = await getLocationsDownloadData(clientId, userInfoUId)
      const labels = await getClientLabels(clientId)

      // Instance of blob storage
      const blobServiceClient = getBlockBlobClient()
      // Get template file on blob storage
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )
      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(
          constant.LocationsTemplateName
        )

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()

      const workbookTemplate = await xlsxPopulate.fromDataAsync(blobData)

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
      const instructionLetter = 'B'
      const notesLetter = 'E'

      // Write customize label headers
      const headerMapping = {
        Location1: {
          letter: 'C',
          property: labels[constant.LocationFieldName.Location1],
        },

        Location2: {
          letter: 'E',
          property: labels[constant.LocationFieldName.Location2],
        },
        Location3: {
          letter: 'G',
          property: labels[constant.LocationFieldName.Location3],
        },
      }

      const instructionMapping = {
        Location1: {
          letter: `${instructionLetter}31`,
          property: labels[constant.LocationFieldName.Location1],
        },
        Location2: {
          letter: `${instructionLetter}32`,
          property: labels[constant.LocationFieldName.Location2],
        },
        Location3: {
          letter: `${instructionLetter}33`,
          property: labels[constant.LocationFieldName.Location3],
        },
        Location2Notes: {
          letter: `${notesLetter}32`,
          property: `In order to add ${labels[constant.LocationFieldName.Location2]},
           ${labels[constant.LocationFieldName.Location1]} input is mandatory `,
        },
        Location3Notes: {
          letter: `${notesLetter}33`,
          property: `In order to add ${labels[constant.LocationFieldName.Location3]},
        ${labels[constant.LocationFieldName.Location1]} and ${labels[constant.LocationFieldName.Location2]} input is mandatory `,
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
          `B${dataIndex}:N${data.length + dataIndex}`
        )
        rangeData.value(map(data, values))
      }

      // Save the updated workbook
      fileBuffer = await workbookTemplate.outputAsync()

      redis.set(locationTemplateRedisKey(clientId), fileBuffer)
    }

    return { fileBuffer }
  } catch (error) {
    console.error(error)
    throw error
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
      if (element.Field === constant.LocationFieldName.Location1) {
        labelsObj[constant.LocationFieldName.Location1] = element.LabelName
      }
      if (element.Field === constant.LocationFieldName.Location2) {
        labelsObj[constant.LocationFieldName.Location2] = element.LabelName
      }
      if (element.Field === constant.LocationFieldName.Location3) {
        labelsObj[constant.LocationFieldName.Location3] = element.LabelName
      }
    })

    if (
      !labelsObj[constant.LocationFieldName.Location1] ||
      !labelsObj[constant.LocationFieldName.Location2] ||
      !labelsObj[constant.LocationFieldName.Location3]
    ) {
      throw new Error('Missing Labels!')
    }
    return labelsObj
  } catch (error) {
    console.log(error)
    throw error
  }
}

async function validateData(csvData, labelsObj) {
  const validationSchema = dataValidationSchemaLocation(labelsObj)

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
      validationPassedRecords.push(data)
    }
  })

  return {
    validationPassedRecords,
    validationFailedRecords,
  }
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const executeBulkUploadSP = async (
  csvData,
  userInfoUId,
  clientUId,
  fileName
) => {
  let message;
  let retryAttempt = 1
  const maxRetries = 3
  while (retryAttempt <= maxRetries) {
    try {
      const numOfRecs = Array.isArray(csvData) ? csvData.length : 0;
      const query = `
      EXEC [usp_bulkUploadLocationHierarchy] 
        @jsonCsvData=:jsonCsvData, 
        @clientUId=:clientUId, 
        @userInfoUId=:userInfoUId, 
        @fileName=:fileName,
        @ValidRecords=:numOfRecs
      `
      const replacements = {
        jsonCsvData: JSON.stringify(csvData),
        clientUId,
        userInfoUId,
        fileName,
        numOfRecs
      }
      const options = { replacements, type: sequelize.QueryTypes.RAW }

      const result = await sequelize.query(query, options)
      if (result.length > 0) {
        if (result[0][0].Output_JSON) {
          return;
        } else {
          const error = JSON.parse(result[0][0].error)
          return { error: error[0].message }
        }
      }
      else {
        // Introduce a delay before the next attempt
        await delay(500)
      }
    } catch (error) {
      console.error(
        `Error during location bulk upload attempt ${retryAttempt}: ${error.message}`
      )
      message = error.message;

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

const processErrorFile = async (clientId, fileName, invalidRecords, labels) => {
  let errorRecordsBlobName = null
  const clientName = await sequelize.query(
    'select name from client where clientuid=:clientId and rowstatusuid=:rowStatusId',
    {
      replacements: { clientId, rowStatusId: constant.RowStatusId },
      type: sequelize.QueryTypes.RAW,
    }
  )
  const blobServiceClient = getBlockBlobClient()
  errorRecordsBlobName =
    fileName.split('_')[0] +
    '_' +
    clientName[0][0].name +
    '_BulkUpload_Error' +
    '.xlsm'
  const locTemplateContainerClient = blobServiceClient.getContainerClient(
    constant.CONTAINER_NAMES.Template
  )
  const blockBlobLocTemplateClient =
    locTemplateContainerClient.getBlockBlobClient(
      constant.LocationsTemplateName
    )
  const errorContainerClient = blobServiceClient.getContainerClient(
    constant.CONTAINER_NAMES.Error
  )
  const blockBlobErrorClient =
    errorContainerClient.getBlockBlobClient(errorRecordsBlobName)
  const response = await blockBlobLocTemplateClient.download()
  const buffer = await streamToBuffer(response.readableStreamBody)

  const masterDataIndex = 2
  // Load the template using xlsx-populate
  const workbook = await XlsxPopulate.fromDataAsync(buffer)

  const headerIndex = 2
  const instructionLetter = 'B'
  const notesLetter = 'E'

  // Write customize label headers
  const headerMapping = {
    Location1: {
      letter: 'C',
      property: labels[constant.LocationFieldName.Location1],
    },
    Location2: {
      letter: 'E',
      property: labels[constant.LocationFieldName.Location2],
    },
    Location3: {
      letter: 'G',
      property: labels[constant.LocationFieldName.Location3],
    },
  }

  const instructionMapping = {
    Location1: {
      letter: `${instructionLetter}31`,
      property: labels[constant.LocationFieldName.Location1],
    },
    Location2: {
      letter: `${instructionLetter}32`,
      property: labels[constant.LocationFieldName.Location2],
    },
    Location3: {
      letter: `${instructionLetter}33`,
      property: labels[constant.LocationFieldName.Location3],
    },
    Location2Notes: {
      letter: `${notesLetter}32`,
      property: `In order to add ${labels[constant.LocationFieldName.Location2]},
         ${labels[constant.LocationFieldName.Location1]} input is mandatory `,
    },
    Location3Notes: {
      letter: `${notesLetter}33`,
      property: `In order to add ${labels[constant.LocationFieldName.Location3]},
      ${labels[constant.LocationFieldName.Location1]} and ${labels[constant.LocationFieldName.Location2]} input is mandatory `,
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
  return errorRecordsBlobName
}

const bulkUpload = async (
  csvData,
  userInfoUId,
  clientUId,
  fileName = '',
  labels
) => {
  return await executeBulkUploadSP(
    csvData,
    userInfoUId,
    clientUId,
    fileName
  );
}

const bulkUploadData = async (fileName, clientId, userInfoUId) => {
  const blobService = getBlobService()
  const blobData = blobService.getBlobFromContainer(
    constant.CONTAINER_NAMES.New,
    fileName
  )

  // Get customize labels from DB
  const labels = await getClientLabels(clientId)

  const { contentLength } = await blobData.getProperties()
  // 10 MB file size check
  const maxSizeInBytes = 10 * 1024 * 1024
  if (contentLength > maxSizeInBytes) {
    throw new CustomError(constant.errorMsg.SIZE, 422, {
      success: false,
      error: constant.errorMsg.SIZE,
    })
  }

  const csvString = (await blobData.downloadToBuffer()).toString('utf-8')
  const csvData = (await csvtojson().fromString(csvString)) ?? []



  const {
    validationPassedRecords: validRecords,
    validationFailedRecords: invalidRecords,
  } = await validateData(csvData, labels)

  const updatedValidRecord = fillEmptyLocationIds(validRecords, labels)
  const updatedInvalidRecord = fillEmptyLocationIds(invalidRecords, labels)

  if (validRecords.length > 0) {
    await bulkUpload(
      updatedValidRecord,
      userInfoUId,
      clientId,
      fileName,
      labels
    )
    await blobService.moveBlobToCompletedContainer(fileName, blobData)
    await redis.del(locationTemplateRedisKey(clientId))
    // Reset cache for SG CI COMM download template endpoint.
    await invalidateSgCommCiTemplateCache(clientId)
  }

  const errorFileName =
    updatedInvalidRecord.length > 0
      ? await processErrorFile(clientId, fileName, invalidRecords, labels)
      : null

  return {
    success: validRecords.length > 0,
    totalRecordToBeInserted: validRecords.length + updatedInvalidRecord.length,
    totalRecordInserted: validRecords.length,
    totalFailedInserted: updatedInvalidRecord.length,
    errorFileName,
  }
}

const templateExportv2 = async ({ clientId, userInfoUId }) => {
  try {
    let fileBuffer = await redis.get(locationTemplateRedisKey(clientId), {
      returnBuffers: true,
    })

    const clientName = await sequelize.query(
      `select name from client where clientuid=:clientId and rowstatusuid='00100000-0000-0000-0000-000000000000'`,
      {
        replacements: { clientId },
        type: sequelize.QueryTypes.RAW,
      }
    )
    const headerName = `${clientName[0][0].name} | ${constant.LocationsTemplateName.split('.')?.[0]} | File Downloaded ${moment().format(dateFormat)}`
    const masterDataIndex = 2

    if (!fileBuffer) {
      // Get Location data from DB
      const data = await getLocationsDownloadData(clientId, userInfoUId)
      const labels = await getClientLabels(clientId)

      // Instance of blob storage
      const blobServiceClient = getBlockBlobClient()
      // Get template file on blob storage
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template
      )
      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(
          constant.LocationsTemplateName
        )

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()

      const workbookTemplate = await xlsxPopulate.fromDataAsync(blobData)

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
      const instructionLetter = 'A'

      // Write customize label headers
      const headerMapping = {
        Location1: {
          letter: 'D',
          property: labels[constant.LocationFieldName.Location1],
        },

        Location2: {
          letter: 'F',
          property: labels[constant.LocationFieldName.Location2],
        },
        Location3: {
          letter: 'H',
          property: labels[constant.LocationFieldName.Location3],
        },
        Stauts: {
          letter: 'I',
          property: 'Status',
        },
      }

      const instructionMapping = {
        Location1: {
          letter: `${instructionLetter}6`,
          property: labels[constant.LocationFieldName.Location1],
        },
        Location2: {
          letter: `${instructionLetter}7`,
          property: labels[constant.LocationFieldName.Location2],
        },
        Location3: {
          letter: `${instructionLetter}8`,
          property: labels[constant.LocationFieldName.Location3],
        }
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
          `C${dataIndex}:P${data.length + dataIndex}`
        )
        const mappedData = _.map(data, (row) => {
          const values = _.values(row)
          values.push('Active') // Default value for column H
          return values
        })
        rangeData.value(map(mappedData, values))
      }

      // Save the updated workbook
      fileBuffer = await workbookTemplate.outputAsync()

      redis.set(locationTemplateRedisKey(clientId), fileBuffer)
    }

    return { fileBuffer }
  } catch (error) {
    console.error(error)
    throw error
  }
}
function fillEmptyLocationIds(data, labels) {
  const defaultId = '00000000-0000-0000-0000-000000000000'
  const updatedArray = []

  data.forEach((item) => {
    const updatedItem = {}
    if (item[labels[constant.LocationFieldName.Location1]]) {
      updatedItem[constant.LocationLevel.Location1Id] =
        item.Location1Id || defaultId
      updatedItem[constant.LocationLevel.Location1] =
        capitalizeWithoutRemovingSpecialChars(
          item[labels[constant.LocationFieldName.Location1]]
        )
    }

    if (item[labels[constant.LocationFieldName.Location2]]) {
      updatedItem[constant.LocationLevel.Location2Id] =
        item.Location2Id || defaultId
      updatedItem[constant.LocationLevel.Location2] =
        capitalizeWithoutRemovingSpecialChars(
          item[labels[constant.LocationFieldName.Location2]]
        )
    } else if (item[labels[constant.LocationFieldName.Location1]]) {
      updatedItem[constant.LocationLevel.Location2Id] = null
      updatedItem[constant.LocationLevel.Location2] = null
    }

    if (item[labels[constant.LocationFieldName.Location3]]) {
      updatedItem[constant.LocationLevel.Location3Id] =
        item.Location3Id || defaultId
      updatedItem[constant.LocationLevel.Location3] =
        capitalizeWithoutRemovingSpecialChars(
          item[labels[constant.LocationFieldName.Location3]]
        )
    } else if (item[labels[constant.LocationFieldName.Location1]]) {
      updatedItem[constant.LocationLevel.Location3Id] = null
      updatedItem[constant.LocationLevel.Location3] = null
    }

    updatedArray.push(updatedItem)
  })
  return updatedArray
}

const bulkUploadDatav2 = async (fileName, clientId, context, fileProcessingDetailId) => {
  try {
    const blobService = getBlobService()
    const blobData = blobService.getBlobFromContainer(
      constant.CONTAINER_NAMES.New,
      fileName
    )
    let SPErrorLen = false;


    // Get customize labels from DB
    const labels = await getClientLabels(clientId)

    

    const csvString = (await blobData.downloadToBuffer()).toString('utf-8')
    let csvData = (await csvtojson().fromString(csvString)) ?? []
    csvData = csvData.filter(obj =>
      !Object.values(obj).every(value => value === '' || value === null)
    );
    const activeRowStatusUid = '00100000-0000-0000-0000-000000000000';
    const locationData = await sequelize.query(
      `SELECT
                L1.LocationUId AS Location1Id,
                L1.Name AS LocationLevel1,
                L2.LocationUId AS Location2Id,
                L2.Name AS LocationLevel2,
                L3.LocationUId AS Location3Id,
                L3.Name AS LocationLevel3
            FROM LocationHierarchy L1
            LEFT JOIN LocationHierarchy L2 ON L2.ParentId = L1.LocationUId AND L2.Level = 2 AND L2.RowStatusUId = :activeRowStatusUid
            and L2.ClientUId = :clientId
            LEFT JOIN LocationHierarchy L3 ON L3.ParentId = L2.LocationUId AND L3.Level = 3 AND L3.RowStatusUId = :activeRowStatusUid
            and L3.ClientUId = :clientId
            WHERE 
                L1.Level = 1
                AND L1.RowStatusUId = :activeRowStatusUid
                AND L1.ClientUId = :clientId`,
      {
        replacements: {activeRowStatusUid,clientId},
        type: sequelize.QueryTypes.SELECT,
      }
    );
    await uploadValidation(
      blobData,
      fileName,
      csvData,
      locationData
    );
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
    } = await validateDatav2(csvData, labels,clientId, locationData)
    const combinedErrorResult = [...invalidRecords, ...deactiveInvalidRecords]
    const countresult = validationcountresult(combinedErrorResult)
    const updatedValidRecord = fillEmptyLocationIds(validRecords, labels)
    // const updatedInvalidRecord = fillEmptyLocationIds(invalidRecords, labels)
    if (Object.keys(countresult).length === 0) {
    if (totalRecordsToBeDeactivated.length > 0) {
      totalRecordsToBeDeactivated = fillEmptyLocationIds(totalRecordsToBeDeactivated, labels)
      const resultsForSoftDelete = await executeSoftDeleteStoredProcedure(
        totalRecordsToBeDeactivated,
        context.userInfoUId,
        clientId,
        fileName
      );
      resultsForSoftDelete[0].forEach((data) => {
        if (data?.ValidationError) {
          data.Status = 'Deactive';
          data[constant.ERR_DESC] = data.ValidationError;
          delete data.ValidationError;
          invalidRecords.push(data);
          failedToDeactivateRecordsFromSp.push(data)
        }
      })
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
          type: Sequelize.QueryTypes.RAW,
        },
      );
      const bulkuploadresponse = await bulkUpload(
        updatedValidRecord,
        context.userInfoUId,
        clientId,
        fileName,
        labels
      )
      if (bulkuploadresponse?.error) {
        invalidRecords.push({
          'Location1Id': '',
          'Locations Level 1': '',
          'Location2Id': '',
          'Locations Level 2': '',
          'Location3Id': '',
          'Locations Level 3': '',
          'Status': '',
          ERROR_DESCRIPTION: `Insertion of ${validRecords.length} valid records failed due to ${bulkuploadresponse.error}.`
        });
        SPErrorLen = true;
      }

    }   
    await blobService.moveBlobToCompletedContainer(fileName, blobData)

    await redis.flushAll();
    console.log("All values are flushed");
    
    return {
      success: true,
      totalRecord: validRecords.length,
    }
  }
    const errorFileName =
      invalidRecords.length > 0
        ? await processErrorFileV2(clientId, fileName, [...combinedErrorResult,...validRecords], labels, context.email)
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
        }
  } catch (error) {
    console.log('error', error)
    throw error;
  }
}

async function validateDatav2(csvData, labelsObj,clientId,locationData) {
  const validationSchema = dataValidationSchemaLocationV2(labelsObj)
  const validationFailedRecords = []
  const validationPassedRecords = []
  const totalRecordsToBeDeactivated = [];
  const deactiveInvalidRecords = [];
  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    })
    if (validationResult.error && data.Status !== 'Deactive') {
      data[ERROR_DESCRIPTION] = validationResult.error?.details
        ? validationResult.error?.details
          .map((error) => error.message)
          .join('|| ')
        : constant.errorMsg.MANDATORY_FIELD_ERROR
      validationFailedRecords.push(data)
    }
    else if (validationResult.error && data.Status === 'Deactive') {
      data[ERROR_DESCRIPTION] = validationResult.error?.details
        ? validationResult.error?.details
          .map((error) => error.message)
          .join('|| ')
        : constant.errorMsg.MANDATORY_FIELD_ERROR
      deactiveInvalidRecords.push(data)
    }
    else { 
   if(data.Status === 'Deactive'){
    totalRecordsToBeDeactivated.push(data);
    }
    else{
      const locationExists = locationData.some(item =>
        item.LocationLevel1 === data[labelsObj[constant.LocationFieldName.Location1]] &&
        item.LocationLevel2 === data[labelsObj[constant.LocationFieldName.Location2]] &&
        item.LocationLevel3 === data[labelsObj[constant.LocationFieldName.Location3]] && 
        data.Location1Id == '' && data.Location2Id == '' && data.Location3Id == ''
      );
      if(locationExists){
        data[ERROR_DESCRIPTION] = 'Location already exists';
        validationFailedRecords.push(data)
      }
      else{
      validationPassedRecords.push(data)
      }
    }
  }
  })
  return {
    validationPassedRecords,
    validationFailedRecords,
    totalRecordsToBeDeactivated,
    deactiveInvalidRecords,

  }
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
  const totalRecordsToBeDeactivatedStringified = JSON.stringify(totalRecordsToBeDeactivated)
  while (retryAttempt < maxRetries) {
    try {
      results = await sequelize.query(
        'EXEC [usp_deactivatelocationbulkupload] @jsonCsvData=:totalRecordsToBeDeactivatedStringified, @userInfoUId=:UserInfoUID, @clientUId=:clientId, @fileName=:fileName',
        {
          replacements: {
            totalRecordsToBeDeactivatedStringified,
            UserInfoUID,
            clientId,
            fileName,
          },
          type: Sequelize.QueryTypes.RAW,
        }
      );
      if (results?.length > 0) {
        return results;
      }
    } catch (error) {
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

const processErrorFileV2 = async (clientId, fileName, invalidRecords, labels, email) => {
  let errorRecordsBlobName = null
  const clientName = await sequelize.query(
    'select name from client where clientuid=:clientId and rowstatusuid=:rowStatusId',
    {
      replacements: { clientId, rowStatusId: constant.RowStatusId },
      type: sequelize.QueryTypes.RAW,
    }
  )

  const headerName = `${clientName[0][0].name} | ${constant.LocationsTemplateName.split('.')?.[0]} | File Downloaded ${moment().format(dateFormat)}`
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
  errorRecordsBlobName = `${fileName.split('-')[0]}_${clientName[0][0].name}_BulkUpload_Error_${dateTimeUserName}.xlsm`

  const locTemplateContainerClient = blobServiceClient.getContainerClient(
    constant.CONTAINER_NAMES.Template
  )
  const blockBlobLocTemplateClient =
    locTemplateContainerClient.getBlockBlobClient(
      constant.LocationsTemplateName
    )
  const errorContainerClient = blobServiceClient.getContainerClient(
    constant.CONTAINER_NAMES.Error
  )
  const blockBlobErrorClient =
    errorContainerClient.getBlockBlobClient(errorRecordsBlobName)
  const response = await blockBlobLocTemplateClient.download()
  const buffer = await streamToBuffer(response.readableStreamBody)

  const masterDataIndex = 2
  // Load the template using xlsx-populate
  const workbook = await XlsxPopulate.fromDataAsync(buffer)

  const headerIndex = 5
  const instructionLetter = 'A'

  // Write customize label headers
  const headerMapping = {
    Location1: {
      letter: 'D',
      property: labels[constant.LocationFieldName.Location1],
    },

    Location2: {
      letter: 'F',
      property: labels[constant.LocationFieldName.Location2],
    },
    Location3: {
      letter: 'H',
      property: labels[constant.LocationFieldName.Location3],
    },
    Stauts: {
      letter: 'I',
      property: 'Status',
    },
  }

  const instructionMapping = {
    Location1: {
      letter: `${instructionLetter}6`,
      property: labels[constant.LocationFieldName.Location1],
    },
    Location2: {
      letter: `${instructionLetter}7`,
      property: labels[constant.LocationFieldName.Location2],
    },
    Location3: {
      letter: `${instructionLetter}8`,
      property: labels[constant.LocationFieldName.Location3],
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
  return errorRecordsBlobName
}

const uploadValidation = async (blobData, fileName, csvData, locationData) => {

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
   const { Location1Id, Location2Id, Location3Id } = constant.LocationLevel
  const columnsToCheck = [Location1Id, Location2Id, Location3Id];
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
      if (!csvRow[Location1Id]) return true;

      // Check if the 'ID' matches any Level04uid in commsData
      return locationData?.some((data) => data.Location1Id === csvRow[Location1Id]);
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
      const errorMessages = recordmessage['Error Description'].split('||');
      recordmessage['Error Description'] = recordmessage['Error Description'].replaceAll('||',',')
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

module.exports = { bulkUploadData, getLocationsDownloadData, templateExport, templateExportv2, bulkUploadDatav2, executeSoftDeleteStoredProcedure, processErrorFileV2, validateDatav2,bulkUpload,getClientLabels }