const sequelize = require('../config/database')
const Constant = require('../config/constant')
const { getClientLabelDetails } = require('../controller/AdminController')
const xlsxPopulate = require('xlsx-populate')
const { getBlockBlobClient } = require('../utils/blob-client')
const { redis } = require('../redis')
const { tgpsTemplateRedisKey } = require('../utils/redis-key')

const tgpsTemplate = async (clientUId) => {
  try {
    const results = await sequelize.query(
      'EXEC [usp_getlevel1andlevel2] @ClientUId=:clientUId',
      {
        replacements: { clientUId },
        type: sequelize.QueryTypes.RAW,
      }
    )

    const groupedData = groupData(results)
    const level1 = groupedData.level1 ? groupedData.level1 : []
    const level2 = groupedData.level2 ? groupedData.level2 : []
    return {
      level1,
      level2,
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const tgpsTemplateV2 = async (clientUId) => {
  try {
    const results = await sequelize.query(
      'EXEC [usp_getlevel1andlevel2_v2] @ClientUId=:clientUId',
      {
        replacements: { clientUId },
        type: sequelize.QueryTypes.RAW,
      }
    )

    const groupedData = groupData(results)
    const level1 = groupedData.level1 ? groupedData.level1 : []
    const level2 = groupedData.level2 ? groupedData.level2 : []
    return {
      level1,
      level2,
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const masterDataWriting = async (blobData, masterData) => {
  const workbookTemplate = await xlsxPopulate.fromDataAsync(blobData)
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

  return await workbookTemplate.outputAsync()
}

const tgpsTemplateExport = async ({ clientId }) => {
  try {
    let fileBuffer = await redis.get(tgpsTemplateRedisKey(clientId), {
      returnBuffers: true,
    })

    if (!fileBuffer) {
      // Get customize labels from DB
      const labels = await getClientLabelDetails(clientId)
      // Get master data from DB
      const masterData = await tgpsTemplate(clientId)
      // Instance of blob storage
      const blobServiceClient = getBlockBlobClient()
      // Get template file on blob storage
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        Constant.CONTAINER_NAMES.Template
      )
      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(Constant.TGPSTemplateName)

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()

      // Master data writing on template file
      const blobWithMasterData = await masterDataWriting(blobData, masterData)
      const workbookTemplate =
        await xlsxPopulate.fromDataAsync(blobWithMasterData)

      // Access the desired sheet
      const templateSheet = workbookTemplate.sheet('Demographic Template')

      // Indexes to write on sheet
      const headerIndex = 2

      // Write customize label headers
      const headerMapping = {
        Level01: {
          letter: 'D',
          property: labels[Constant.CLIENT_LABEL.Level01],
        },
        Level02: {
          letter: 'E',
          property: labels[Constant.CLIENT_LABEL.Level02],
        },
      }

      Object.keys(headerMapping).forEach((v) => {
        templateSheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property)
      })

      // Save the updated workbook
      fileBuffer = await workbookTemplate.outputAsync()

      redis.set(tgpsTemplateRedisKey(clientId), fileBuffer)
    }
    return { fileBuffer }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const tgpsTemplateExportV2 = async ({ clientId }) => {
  try {
    let fileBuffer = await redis.get(tgpsTemplateRedisKey(clientId), {
      returnBuffers: true,
    })

    if (!fileBuffer) {
      // Get customize labels from DB
      const labels = await getClientLabelDetails(clientId)
      // Get master data from DB
      const masterData = await tgpsTemplateV2(clientId)
      // Instance of blob storage
      const blobServiceClient = getBlockBlobClient()
      // Get template file on blob storage
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        Constant.CONTAINER_NAMES.Template
      )
      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(Constant.TGPSTemplateName)

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()

      // Master data writing on template file
      const blobWithMasterData = await masterDataWriting(blobData, masterData)
      const workbookTemplate =
        await xlsxPopulate.fromDataAsync(blobWithMasterData)

      // Access the desired sheet
      const templateSheet = workbookTemplate.sheet('Demographic Template')

      // Indexes to write on sheet
      const headerIndex = 2

      // Write customize label headers
      const headerMapping = {
        Level01: {
          letter: 'D',
          property: labels[Constant.CLIENT_LABEL.Level01],
        },
        Level02: {
          letter: 'E',
          property: labels[Constant.CLIENT_LABEL.Level02],
        },
      }

      Object.keys(headerMapping).forEach((v) => {
        templateSheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property)
      })

      // Save the updated workbook
      fileBuffer = await workbookTemplate.outputAsync()

      redis.set(tgpsTemplateRedisKey(clientId), fileBuffer)
    }
    return { fileBuffer }
  } catch (error) {
    console.error(error)
    throw error
  }
}

/**
 * grouping SP query result set based on keys
 * @param {*} results - query result
 * @returns {Array} It returns array of object for each option - locations, workstream, languages & org levels
 */

const getKey = (item) => {
  if (item.Level01) {
    return 'level1'
  }
  if (item.Level02) {
    return 'level2'
  }
}

const groupData = (results) => {
  const groupedData = {}

  results[0].forEach((item) => {
    const key = getKey(item)
    if (!groupedData[key]) {
      groupedData[key] = []
    }

    if (Object.keys(item)[0] == 'Level01') {
      groupedData[key].push(item.Level01)
      if (!groupedData[Constant.KEY_Level02]) {
        groupedData[Constant.KEY_Level02] = []
      }
      groupedData[Constant.KEY_Level02].push(item.Level02)
    }
  })

  return groupedData
}

const insertTgpsBulkDownloadHistory = async (
  clientUId,
  type,
  transactionType,
  userInfoUId
) => {
  // add download entry in bulk history table

  await sequelize.query(
    `    
    INSERT INTO BulkHistory
    (ClientUId,Type,TransactionType,RecordsCount,Status,CreatedBy)
    values 
		('${clientUId}', '${type}', '${transactionType}', 0, 'SUCCESS', '${userInfoUId}') 
      
  `,
    {
      type: sequelize.QueryTypes.RAW,
    }
  )
}

module.exports = {
  tgpsTemplateExport,
  tgpsTemplateExportV2,
  insertTgpsBulkDownloadHistory,
}
