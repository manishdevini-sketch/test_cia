const sequelize = require('../config/database')
const { level, keyName } = require('../config/constant')
const {
  CustomError,
  callStoredProcedure,
  InternalError,
  callStoredProcedureMsSQL
} = require('@cp/common')
const { getClientLabels } = require('../utils/utlis')
const { getReferenceData } = require('./MasterDataController')
const { getBlockBlobClient } = require('../utils/blob-client')
const { asyncAwaitHandler } = require('../utils/async-await-handler')
const { redis } = require('../redis')
const { changeImpactTemplateRedisKey } = require('../utils/redis-key')
const constant = require('../config/constant')
const xlsxPopulate = require('xlsx-populate')
const _ = require('lodash')
const { ForbiddenError } = require('@cp/common/src/errors')
const mssqlDB = require('../config/mssqldatabase')
const moment = require('moment')

const getChangeImpactsData = async (lvl, id, userInfoUid, ctx) => {
  const { error, response } = await asyncAwaitHandler(
    callStoredProcedure(ctx, sequelize, 'usp_downloadchangeimpactdata', {
      Level: lvl,
      Id: id,
      UserInfoUid: userInfoUid,
    })
  )

  if (error) {
    throw new InternalError(JSON.stringify(error))
  }

  if (response?.[0]?.[0]?.ErrorMessage) {
    throw new InternalError(
      'Error Received from DB Stored Procedure: ' + response[0][0].ErrorMessage
    )
  }

  return response?.[0]?.[0]?.changeImpactTableJSON
    ? JSON.parse(response[0][0].changeImpactTableJSON)
    : null
}

const getTemplateChangeImpactsData = async (
  lvl,
  id,
  userInfoUid,
  clientId,
  ctx
) => {
  try {
    let isExisting = null
    if (lvl === level.PROGRAM) {
      const query = `Select * from Program where ProgramUId='${id}'`;

      isExisting = await mssqlDB.executeQuery(query);
    } else if (lvl === level.PROJECT) {
      const query = `Select * from Project where ProjectUId='${id}'`;

      isExisting = await mssqlDB.executeQuery(query);
    }

    const query = `select rolemap.clientuid from UserInfo userInfo  INNER JOIN UserRoleMap rolemap on rolemap.UserInfoUId = userInfo.UserInfoUId and rolemap.RowStatusUId = '00100000-0000-0000-0000-000000000000'      
      where userInfo.userInfoUId = '${userInfoUid}'      
      and userInfo.RowStatusUId = '00100000-0000-0000-0000-000000000000'`

    const isClientIdEquals = await mssqlDB.executeQuery(query);

    if (
      !isClientIdEquals || !isClientIdEquals.length || isClientIdEquals[0].clientuid.toUpperCase() != clientId.toUpperCase()
    ) {
      throw new ForbiddenError()
    }
    if (isExisting.length > 0) {
      const request = await mssqlDB.getRequest();
      const results = await callStoredProcedureMsSQL(
        ctx,
        request,
        'usp_templatechangeimpactdata_v1',
        {
          Level: lvl,
          Id: id,
          UserInfoUid: userInfoUid,
        },
      );

      // Error handling in stored procedure
      if (results?.recordsets?.[0]?.[0]?.error) {
        const [error] = JSON.parse(results?.recordsets[0][0].error)
        if (error.status === 500) {
          throw new InternalError(error.message)
        } else {
          throw new CustomError(error.message, error.status, {
            success: false,
            error: error.message,
          })
        }
      }
      return results ? results.recordset : null;

    } else {
      throw new CustomError('Id does not exist in DB', 404, 'Not Found')
    }
  } catch (error) {
    throw error
  }
}

const getTemplateChangeImpactsDataV2 = async (
  lvl,
  id,
  userInfoUid,
  clientId,
  ctx
) => {
  try {
    let isExisting = null
    if (lvl === level.PROGRAM) {
      const query = `Select * from Program where ProgramUId='${id}'`;

      isExisting = await mssqlDB.executeQuery(query);
    } else if (lvl === level.PROJECT) {
      const query = `Select * from Project where ProjectUId='${id}'`;

      isExisting = await mssqlDB.executeQuery(query);
    }

    const query = `select rolemap.clientuid from UserInfo userInfo  INNER JOIN UserRoleMap rolemap on rolemap.UserInfoUId = userInfo.UserInfoUId and rolemap.RowStatusUId = '00100000-0000-0000-0000-000000000000'      
      where userInfo.userInfoUId = '${userInfoUid}'      
      and userInfo.RowStatusUId = '00100000-0000-0000-0000-000000000000'`

    const isClientIdEquals = await mssqlDB.executeQuery(query);

    if (
      !isClientIdEquals || !isClientIdEquals.length || isClientIdEquals[0].clientuid.toUpperCase() != clientId.toUpperCase()
    ) {
      throw new ForbiddenError()
    }
    if (isExisting.length > 0) {
      const request = await mssqlDB.getRequest();
      const results = await callStoredProcedureMsSQL(
        ctx,
        request,
        'usp_templatechangeimpactdata_v4',
        {
          Level: lvl,
          Id: id,
          UserInfoUid: userInfoUid,
        },
      );

      // Error handling in stored procedure
      if (results?.recordsets?.[0]?.[0]?.error) {
        const [error] = JSON.parse(results?.recordsets[0][0].error)
        if (error.status === 500) {
          throw new InternalError(error.message)
        } else {
          throw new CustomError(error.message, error.status, {
            success: false,
            error: error.message,
          })
        }
      }
      return results ? results.recordsets : null;

    } else {
      throw new CustomError('Id does not exist in DB', 404, 'Not Found')
    }
  } catch (error) {
    throw error
  }
}

const masterDataWriting = async (blobData, masterData, projectName) => {
  const workbookTemplate = await xlsxPopulate.fromDataAsync(blobData)
  const masterDataSheet = workbookTemplate.sheet('masterData')
  const masterDataIndex = 2

  const writeDataToSheet = (data, startColumn, endColumn) => {
    if (data && data.length > 0) {
      const rangeData = masterDataSheet.range(
        `${startColumn}${masterDataIndex}:${endColumn}${data.length + masterDataIndex}`
      )
      rangeData.value(data)
    }
  }

  writeDataToSheet(masterData?.projectLevel04, 'A', 'A')
  writeDataToSheet(masterData?.workStream, 'N', 'N')
  writeDataToSheet(masterData?.projects, 'I', 'I')
  writeDataToSheet(masterData?.locations1, 'P', 'Q')
  writeDataToSheet(masterData?.level1, 'U', 'V')
  writeDataToSheet(masterData?.level2, 'W', 'X')
  writeDataToSheet(masterData?.level3, 'Y', 'Z')
  writeDataToSheet(masterData?.locations2, 'R', 'S')
  writeDataToSheet(masterData?.persona, 'AB', 'AC')
  writeDataToSheet(masterData?.bph1, 'AF', 'AG')
  writeDataToSheet(masterData?.bph2, 'AH', 'AI')
  writeDataToSheet(masterData?.level4Location1, 'AL', 'AO')
  writeDataToSheet(masterData?.Level4, 'AV', 'AZ')

  masterDataSheet.cell(`AQ${masterDataIndex}`).value(projectName)

  return await workbookTemplate.outputAsync()
}

const templateExport = async (
  { clientId, id, userInfoUid, projectName },
  ctx
) => {
  try {
    let fileBuffer = await redis.get(
      changeImpactTemplateRedisKey(clientId, id),
      { returnBuffers: true }
    )

    if (!fileBuffer) {

      const masterData = await getReferenceData(id, clientId, constant.level.PROJECT, ctx)
      const data = await getTemplateChangeImpactsData(constant.level.PROJECT, id, userInfoUid, clientId, ctx)
      const labels = await getClientLabels(clientId)
      const blobData = await getTemplateFileFromBlob()


      if (data && data[0] && data[0].error) {
        const [error] = JSON.parse(data[0].error);
        if (error.status === 500) {
          throw new InternalError(error.message)
        } else {
          throw new CustomError(error.message, error.status, {
            success: false,
            error: error.message,
          })
        }
      }

      const blobWithMasterData = await masterDataWriting(blobData, masterData, projectName)
      const workbookTemplate = await xlsxPopulate.fromDataAsync(blobWithMasterData)

      writeHeadersAndInstructions(workbookTemplate, labels)
      writeDataToSheet(workbookTemplate, data)

      fileBuffer = await workbookTemplate.outputAsync()
      redis.set(changeImpactTemplateRedisKey(clientId, id), fileBuffer)
    }

    return { fileBuffer }
  } catch (error) {
    console.error(JSON.stringify(error))
    throw error
  }
}

const templateExportV2 = async (
  { clientId, id, userInfoUid, projectName, programName },
  ctx
) => {
  try {
    let fileBuffer = await redis.get(
      changeImpactTemplateRedisKey(clientId, id),
      { returnBuffers: true }
    )

    if (!fileBuffer) {

      const masterData = await getReferenceData(id, clientId, constant.level.PROJECT, ctx)
      let data = await getTemplateChangeImpactsDataV2(constant.level.PROJECT, id, userInfoUid, clientId, ctx)
      const labels = await getClientLabels(clientId)
      const blobData = await getTemplateFileFromBlob()

      const getClientLowestLevelLocationQuery = `SELECT dbo.fn_getClientLowestLocation('${clientId}') AS LowestLocation`;
      const lowestLocRes = await mssqlDB.executeQuery(getClientLowestLevelLocationQuery);
      console.log('lowestLocRes', lowestLocRes[0]?.LowestLocation);

      const groupLocData = await groupLocDataForTemplate(data[1])
      let uniqueLocCIData = await removeDuplicateLocations(data[0], lowestLocRes[0]?.LowestLocation)

      uniqueLocCIData.forEach(element => {
        const matchingItem = groupLocData.find(obj => obj.ChangeImpactUId === element.ChangeImpactID);
        element.ShgLoc = '';

        if (matchingItem) {
          const locArray = matchingItem.loc;
          const uniqueLocs = [...new Set(locArray)];
          element.ShgLoc = JSON.stringify(uniqueLocs);
        }
      });

      data = uniqueLocCIData
      data.forEach(item => {
        delete item.AIGeneratedFields
        if (lowestLocRes[0]?.LowestLocation === 2) {
          delete item.Location1;
          delete item.Location3;
        } else if (lowestLocRes[0]?.LowestLocation === 3) {
          delete item.Location1;
          delete item.Location2;
        }
        else if (lowestLocRes[0]?.LowestLocation === 1) {
          delete item.Location3;
          delete item.Location2;
        }
      });


      if (data && data[0] && data[0].error) {
        const [error] = JSON.parse(data[0].error);
        if (error.status === 500) {
          throw new InternalError(error.message)
        } else {
          throw new CustomError(error.message, error.status, {
            success: false,
            error: error.message,
          })
        }
      }

      const blobWithMasterData = await masterDataWriting(blobData, masterData, projectName)
      const workbookTemplate = await xlsxPopulate.fromDataAsync(blobWithMasterData)


      const templateSheet = workbookTemplate.sheet('Template_Change Impacts')
      const exampleSheet = workbookTemplate.sheet('Template_Examples CI')
      const definitionsSheet = workbookTemplate.sheet('Definitions')
      if (lowestLocRes[0]?.LowestLocation === 1) {
        templateSheet.cell(`AT2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location1]} this impact is affecting?`);
        exampleSheet.cell(`AS2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location1]} this impact is affecting?`)
        definitionsSheet.cell(`C50`).value('Top-level locations affected by the change')
        definitionsSheet.cell(`D50`).value('To map the geographical impact of the change. To refine the locations, please use the communication detail page')
        definitionsSheet.cell(`G50`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location1]} this impact is affecting? \nList of locations (${labels[constant.LOCATION_LEVEL.Location1]})`)
        definitionsSheet.cell(`G50`).style("wrapText", true);
        const rangeData = exampleSheet.range(`AS5:AS9`)
        rangeData.value('Asia')
      }
      if (lowestLocRes[0]?.LowestLocation === 2) {
        templateSheet.cell(`AT2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location2]} this impact is affecting?`);
        exampleSheet.cell(`AS2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location2]} this impact is affecting?`)
        definitionsSheet.cell(`C50`).value(`Secondary-level locations associated with ${labels[constant.LOCATION_LEVEL.Location2]}.`)
        definitionsSheet.cell(`D50`).value('To refine the understanding of the geographical impact. To refine the locations, please use the communication detail page')
        definitionsSheet.cell(`G50`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location2]} this impact is affecting? \nList of locations (${labels[constant.LOCATION_LEVEL.Location2]})`)
        definitionsSheet.cell(`G50`).style("wrapText", true);
        const rangeData = exampleSheet.range(`AS5:AS9`)
        rangeData.value('Asia/India')
      }
      if (lowestLocRes[0]?.LowestLocation === 3) {
        templateSheet.cell(`AT2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location3]} this impact is affecting?`);
        exampleSheet.cell(`AS2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location3]} this impact is affecting?`)
        definitionsSheet.cell(`C50`).value(`Third-level locations associated with ${labels[constant.LOCATION_LEVEL.Location3]}.`)
        definitionsSheet.cell(`D50`).value('To further narrow down location-specific impacts. To refine the locations, please use the communication detail page')
        definitionsSheet.cell(`G50`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location3]} this impact is affecting? \nList of locations (${labels[constant.LOCATION_LEVEL.Location3]})`)
        definitionsSheet.cell(`G50`).style("wrapText", true);
        const rangeData = exampleSheet.range(`AS5:AS9`)
        rangeData.value('Asia/India/Mumbai')
      }

      writeHeadersAndInstructionsV2(workbookTemplate, labels, projectName, programName, lowestLocRes[0]?.LowestLocation)
      writeDataToSheetV2(workbookTemplate, data)

      fileBuffer = await workbookTemplate.outputAsync()
      redis.set(changeImpactTemplateRedisKey(clientId, id), fileBuffer)
    }

    return { fileBuffer }
  } catch (error) {
    console.error(JSON.stringify(error))
    throw error
  }
}

const removeDuplicateLocations = async (changeImpactData, lowestLocation) => {
  const locationFields = ['Location1', 'Location2', 'Location3'];
  const removeDuplicates = async (locationString) => {
    if (!locationString) return '';
    const locations = locationString.split('|');
    const uniqueLocations = [...new Set(locations)];
    return uniqueLocations.join('|');
  };

  const updatedData = await Promise.all(changeImpactData.map(async (data) => {
    const locationField = locationFields[lowestLocation - 1];
    data[locationField] = await removeDuplicates(data[locationField]);
    return data;
  }));

  return updatedData;
};

const groupLocDataForTemplate = async (data) => {
  const result = [];

  for (let i = 0; i < data.length; i++) {
    const { ChangeImpactUId, LocationUId } = data[i];
    let found = false;

    for (let j = 0; j < result.length; j++) {
      if (result[j].ChangeImpactUId === ChangeImpactUId) {
        // Check if LocationUId is already in the loc array
        let locExists = false;
        for (let k = 0; k < result[j].loc.length; k++) {
          if (result[j].loc[k] === LocationUId) {
            locExists = true;
            break;
          }
        }

        if (!locExists) {
          result[j].loc.push(LocationUId);
        }

        found = true;
        break;
      }
    }

    if (!found) {
      result.push({
        ChangeImpactUId: ChangeImpactUId,
        loc: [LocationUId]
      });
    }
  }
  return result;
}

const getTemplateFileFromBlob = async () => {
  const blobServiceClient = getBlockBlobClient()
  const containerCsvDownloadClient = blobServiceClient.getContainerClient(constant.CONTAINER_NAMES.Template)
  const blockBlobCSVDownloadClient = containerCsvDownloadClient.getBlockBlobClient(constant.TemplateName)
  return await blockBlobCSVDownloadClient.downloadToBuffer()
}

const writeHeadersAndInstructions = (workbookTemplate, labels) => {
  const templateSheet = workbookTemplate.sheet('Template')
  const instructionSheet = workbookTemplate.sheet('Instructions')

  const instructionLetter = 'B'
  const exampleNotes = 'E'

  const headerMapping = {
    Level01: { letter: 'H', property: labels[constant.CLIENT_LABEL.Level01] },
    Level02: { letter: 'I', property: labels[constant.CLIENT_LABEL.Level02] },
    Level03: { letter: 'J', property: labels[constant.CLIENT_LABEL.Level03] },
    Level04: { letter: 'L', property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] },
    LocationLevel01: { letter: 'AN', property: labels[constant.LOCATION_LEVEL.Location1] },
    LocationLevel02: { letter: 'AO', property: labels[constant.LOCATION_LEVEL.Location2] },
    LocationLevel03: { letter: 'AP', property: labels[constant.LOCATION_LEVEL.Location3] },
    BphLevel01: { letter: 'AQ', property: labels[constant.BPH_LEVEL.ProcessLevel1] },
    BphLevel02: { letter: 'AR', property: labels[constant.BPH_LEVEL.ProcessLevel2] },
    BphLevel03: { letter: 'AS', property: labels[constant.BPH_LEVEL.ProcessLevel3] },
  }

  const instructionMapping = {
    Level01: { letter: `${instructionLetter}40`, property: labels[constant.CLIENT_LABEL.Level01] },
    Level02: { letter: `${instructionLetter}41`, property: labels[constant.CLIENT_LABEL.Level02] },
    Level03: { letter: `${instructionLetter}42`, property: labels[constant.CLIENT_LABEL.Level03] },
    Level04: { letter: `${instructionLetter}44`, property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] },
    LocationLevel01: { letter: `${instructionLetter}109`, property: labels[constant.LOCATION_LEVEL.Location1] },
    LocationLevel02: { letter: `${instructionLetter}110`, property: labels[constant.LOCATION_LEVEL.Location2] },
    LocationLevel03: { letter: `${instructionLetter}111`, property: labels[constant.LOCATION_LEVEL.Location3] },
    BphLevel01: { letter: `${instructionLetter}112`, property: labels[constant.BPH_LEVEL.ProcessLevel1] },
    BphLevel02: { letter: `${instructionLetter}113`, property: labels[constant.BPH_LEVEL.ProcessLevel2] },
    BphLevel03: { letter: `${instructionLetter}114`, property: labels[constant.BPH_LEVEL.ProcessLevel3] },
    Level01Notes: { letter: `${exampleNotes}40`, property: `List of ${labels[constant.CLIENT_LABEL.Level01]}` },
    Level02Notes: { letter: `${exampleNotes}41`, property: `List of ${labels[constant.CLIENT_LABEL.Level02]}` },
    Level03Notes: { letter: `${exampleNotes}42`, property: `List of ${labels[constant.CLIENT_LABEL.Level03]}` },
    LocationLevel01Notes: { letter: `${exampleNotes}109`, property: `Auto populated Based on stakeholders selected. To refine the locations, please use the change impacts detail page.` },
    LocationLevel02Notes: { letter: `${exampleNotes}110`, property: `Auto populated Based on stakeholders selected. To refine the locations, please use the change impacts detail page.` },
    LocationLevel03Notes: { letter: `${exampleNotes}111`, property: `Auto populated Based on stakeholders selected. To refine the locations, please use the change impacts detail page.` },
    BphLevel01Notes: { letter: `${exampleNotes}112`, property: `Select from the list of all ${labels[constant.BPH_LEVEL.ProcessLevel1]}(master data).` },
    BphLevel02Notes: { letter: `${exampleNotes}113`, property: `Select from the list of all ${labels[constant.BPH_LEVEL.ProcessLevel2]}(master data).` },
    BphLevel03Notes: { letter: `${exampleNotes}114`, property: `Select from the list of all ${labels[constant.BPH_LEVEL.ProcessLevel3]}(master data).` },
    Level04Notes: { letter: `${exampleNotes}44`, property: `a) on selection of any higher org level, children are auto-populated. b) on selection of Personas, associated ${labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD]} are auto-populated.` },
    personaNotes: { letter: `${exampleNotes}43`, property: `List Of Persona` },
  }

  Object.keys(instructionMapping).forEach((v) => {
    instructionSheet.cell(`${instructionMapping[v].letter}`).value(instructionMapping[v].property)
  })

  Object.keys(headerMapping).forEach((v) => {
    templateSheet.cell(`${headerMapping[v].letter}2`).value(headerMapping[v].property)
  })
}

const writeHeadersAndInstructionsV2 = (workbookTemplate, labels, projectName, programName, lowestlevelloc) => {
  const templateSheet = workbookTemplate.sheet('Template_Change Impacts')
  const exampleSheet = workbookTemplate.sheet('Template_Examples CI')
  const definitionSheet = workbookTemplate.sheet('Definitions')

  const definitionLetter = 'B'
  const headerIndex = 4
  const programProjectRange = '1'
  const dateFormat = 'DD-MMM-YYYY'

  const headerTemplateMapping = {
    Level01: { letter: 'K', property: labels[constant.CLIENT_LABEL.Level01] },
    Level02: { letter: 'L', property: labels[constant.CLIENT_LABEL.Level02] },
    Level03: { letter: 'M', property: labels[constant.CLIENT_LABEL.Level03] },
    Level04: { letter: 'O', property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] },
    BphLevel01: { letter: 'AU', property: labels[constant.BPH_LEVEL.ProcessLevel1] },
    BphLevel02: { letter: 'AV', property: labels[constant.BPH_LEVEL.ProcessLevel2] },
    BphLevel03: { letter: 'AW', property: labels[constant.BPH_LEVEL.ProcessLevel3] },
  }

  // Conditionally remove or keep properties based on the `location` value
  if (lowestlevelloc === 1) {
    headerTemplateMapping.LocationLevel01 = { letter: 'AT', property: labels[constant.LOCATION_LEVEL.Location1] };  // Update for Level 1
  }
  if (lowestlevelloc === 2) {
    headerTemplateMapping.LocationLevel02 = { letter: 'AT', property: labels[constant.LOCATION_LEVEL.Location2] };  // Update for Level 1

  }
  if (lowestlevelloc === 3) {
    headerTemplateMapping.LocationLevel03 = { letter: 'AT', property: labels[constant.LOCATION_LEVEL.Location3] };  // Update for Level 1

  }

  const headerExampleMapping = {
    Level01: { letter: 'J', property: labels[constant.CLIENT_LABEL.Level01] },
    Level02: { letter: 'K', property: labels[constant.CLIENT_LABEL.Level02] },
    Level03: { letter: 'L', property: labels[constant.CLIENT_LABEL.Level03] },
    Level04: { letter: 'N', property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] },
    BphLevel01: { letter: 'AT', property: labels[constant.BPH_LEVEL.ProcessLevel1] },
    BphLevel02: { letter: 'AU', property: labels[constant.BPH_LEVEL.ProcessLevel2] },
    BphLevel03: { letter: 'AV', property: labels[constant.BPH_LEVEL.ProcessLevel3] },
  }

  if (lowestlevelloc === 1) {
    headerExampleMapping.LocationLevel01 = { letter: 'AS', property: labels[constant.LOCATION_LEVEL.Location1] };  // Update for Level 1
  }
  if (lowestlevelloc === 2) {
    headerExampleMapping.LocationLevel02 = { letter: 'AS', property: labels[constant.LOCATION_LEVEL.Location2] };  // Update for Level 1
  }
  if (lowestlevelloc === 3) {
    headerExampleMapping.LocationLevel03 = { letter: 'AS', property: labels[constant.LOCATION_LEVEL.Location3] };  // Update for Level 1
  }

  const definitionMapping = {
    Level01: { letter: `${definitionLetter}15`, property: labels[constant.CLIENT_LABEL.Level01] },
    Level02: { letter: `${definitionLetter}16`, property: labels[constant.CLIENT_LABEL.Level02] },
    Level03: { letter: `${definitionLetter}17`, property: labels[constant.CLIENT_LABEL.Level03] },
    Level04: { letter: `${definitionLetter}19`, property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] },
    BphLevel01: { letter: `${definitionLetter}50`, property: labels[constant.BPH_LEVEL.ProcessLevel1] },
    BphLevel02: { letter: `${definitionLetter}51`, property: labels[constant.BPH_LEVEL.ProcessLevel2] },
    BphLevel03: { letter: `${definitionLetter}52`, property: labels[constant.BPH_LEVEL.ProcessLevel3] },
  }

  if (lowestlevelloc === 1) {
    definitionMapping.LocationLevel01 = { letter: `${definitionLetter}50`, property: labels[constant.LOCATION_LEVEL.Location1] };
  }
  if (lowestlevelloc === 2) {
    definitionMapping.LocationLevel02 = { letter: `${definitionLetter}50`, property: labels[constant.LOCATION_LEVEL.Location2] }  // Update for Level 1
  }
  if (lowestlevelloc === 3) {
    definitionMapping.LocationLevel03 = { letter: `${definitionLetter}50`, property: labels[constant.LOCATION_LEVEL.Location3] };  // Update for Level 1
  }


  templateSheet.cell(`B${programProjectRange}`).value(`${programName} | ${projectName} | File Downloaded ${moment().format(dateFormat)}`)
  exampleSheet.cell(`A${programProjectRange}`).value(`${programName} | ${projectName} | File Downloaded ${moment().format(dateFormat)}`)

  Object.keys(definitionMapping).forEach((v) => {
    definitionSheet.cell(`${definitionMapping[v].letter}`).value(definitionMapping[v].property)
  })

  Object.keys(headerTemplateMapping).forEach((v) => {
    templateSheet.cell(`${headerTemplateMapping[v].letter}${headerIndex}`).value(headerTemplateMapping[v].property)
  })

  Object.keys(headerExampleMapping).forEach((v) => {
    exampleSheet
      .cell(`${headerExampleMapping[v].letter}${headerIndex}`)
      .value(headerExampleMapping[v].property)
  })

  if (lowestlevelloc === 1) {
    const rangeData = exampleSheet.range(`AS5:AS9`)
    rangeData.value('Asia')
  }
  if (lowestlevelloc === 2) {
    const rangeData = exampleSheet.range(`AS5:AS9`)
    rangeData.value('Asia/India')
  }
  if (lowestlevelloc === 3) {
    const rangeData = exampleSheet.range(`AS5:AS9`)
    rangeData.value('Asia/India/Mumbai')
  }
}

const writeDataToSheet = (workbookTemplate, data) => {
  const templateSheet = workbookTemplate.sheet('Template')
  const headers = templateSheet.range(`A2:AI2`).value()[0]

  const transformDatesRecord = data ? data.map((record) => record) : null

  if (transformDatesRecord && transformDatesRecord.length > 0) {
    transformDatesRecord.forEach((row, rowIndex) => {
      applyColorFormatting(templateSheet, headers, row, rowIndex)
    })

    const rangeData = templateSheet.range(`B3:AV${transformDatesRecord.length + 3}`)
    rangeData.value(_.map(transformDatesRecord, _.values))
  }
}

const writeDataToSheetV2 = (workbookTemplate, data, isErrorTemplate = 'N') => {
  const templateSheet = workbookTemplate.sheet('Template_Change Impacts')
  // const headers = templateSheet.range(`C5:BC5`).value()[0]
  console.log("data", data);
//  const transformDatesRecord = data ? data.map((record) => record) : null 

  if (data && data.length > 0) {
    // transformDatesRecord.forEach((row, rowIndex) => {
    //   //applyColorFormatting(templateSheet, headers, row, rowIndex)
    // })
    let rangeData = templateSheet.range(`C5:BB${data.length + 5}`)

    if (isErrorTemplate == 'Y') {
      rangeData = templateSheet.range(`C5:BB${data.length + 5}`)
    }
    rangeData.value(_.map(data, _.values))
  }
}

const applyColorFormatting = (templateSheet, headers, row, rowIndex) => {
  if (row.AIGeneratedFields === 'All') {
    applyColorToAllFields(templateSheet, headers, rowIndex)
  } else if (row.AIGeneratedFields && row.AIGeneratedFields !== "All" && row.AIGeneratedFields !== "") {
    applyColorToSpecificFields(templateSheet, headers, row, rowIndex)
  }
}

const applyColorToAllFields = (templateSheet, headers, rowIndex) => {
  for (let col = 16; col <= 35; col++) {
    const cell = templateSheet.cell(rowIndex + 3, col)
    const header = headers[col - 1];
    const color = header && [keyName.people.toLowerCase(), keyName.process.toLowerCase(), keyName.technology.toLowerCase()].includes(header.toLowerCase()) ? 'A100FF' : 'D999FE';
    // const color = [keyName.people.toLowerCase(), keyName.process.toLowerCase(), keyName.technology.toLowerCase()].includes(headers[col - 1].toLowerCase()) ? 'A100FF' : 'D999FE'
    cell.style("fill", color)
  }
}

const applyColorToSpecificFields = (templateSheet, headers, row, rowIndex) => {
  const headersToHighlight = row.AIGeneratedFields.split(constant.Delimiter)
  headersToHighlight.forEach((headerToFind) => {
    if (headerToFind) {
      const columnIndex = headers.findIndex(header => header && header.toLowerCase() === headerToFind.toLowerCase())
      if (columnIndex !== -1) {
        const targetCell = templateSheet.cell(rowIndex + 3, columnIndex + 1)
        const color = [keyName.people.toLowerCase(), keyName.process.toLowerCase(), keyName.technology.toLowerCase()].includes(headerToFind.toLowerCase()) ? 'A100FF' : 'D999FE'
        targetCell.style("fill", color)
      }
    }
  })
}

const insertBulkDownloadHistory = async (ctx, mssqlDB, id, userInfoUid) => {
  // add download entry in bulk history table
  const request = await mssqlDB.getRequest();
  await callStoredProcedureMsSQL(ctx, request, 'usp_insertbulkhistorydata', {
    Id: id,
    Level: constant.level.PROJECT,
    UserInfoUId: userInfoUid,
    type: 'changeimpact',
    ProjectId: id,
  })
}

module.exports = {
  getChangeImpactsData,
  templateExport,
  templateExportV2,
  insertBulkDownloadHistory,
  masterDataWriting,
  applyColorToSpecificFields,
  applyColorToAllFields,
  getTemplateChangeImpactsData,
  getTemplateFileFromBlob,
  writeHeadersAndInstructionsV2,
  writeDataToSheetV2
}
