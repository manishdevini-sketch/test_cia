const sequelize = require('../config/database');
const constant = require('../config/constant');
const {
  CustomError,
  callStoredProcedure,
  InternalError,
  DataNotFound,
  callStoredProcedureMsSQL,
} = require('@cp/common');
const { getClientLabels } = require('../utils/utlis');
const { getReferenceData } = require('./MasterDataController');
const { getBlockBlobClient } = require('../utils/blob-client');
const xlsxPopulate = require('xlsx-populate');
const _ = require('lodash');
const { asyncAwaitHandler } = require('../utils/async-await-handler');
const { redis } = require('../redis');
const { communicationTemplateRedisKey } = require('../utils/redis-key');
const idError = 'Id does not exist in DB';
const mssqlDB = require('../config/mssqldatabase');
const moment = require('moment');

const getCommunicationDownloadData = async (id, level, UserInfoUId, ctx) => {
  let isExisting = null;

  if (level === constant.Ids_Level_Program) {
    const { error, response } = await asyncAwaitHandler(
      sequelize.query('Select * from Program where ProgramUId=:id', {
        replacements: { id },
      }),
    );
    if (error) {
      throw new InternalError('Error retrieving program data from DB');
    }
    isExisting = response;
  } else if (level === constant.Ids_Level_Project) {
    const { error, response } = await asyncAwaitHandler(
      sequelize.query('Select * from Project where ProjectUId=:id', {
        replacements: { id },
      }),
    );
    if (error) {
      throw new InternalError('Error retrieving project data from DB');
    }
    isExisting = response;
  }

  if (isExisting[0].length > 0) {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_downloadCommunicationData',
      {
        Id: id,
        Level: level,
        UserInfoUId,
      },
    );
    return JSON.parse(results[0][0].communication) ?? null;
  } else {
    throw new DataNotFound(idError);
  }
};

const getCommunicationTemplateData = async (id, UserInfoUId, ctx) => {
  try {
    const query = `Select * from Project where ProjectUId='${id}'`;
    const isExisting = await mssqlDB.executeQuery(query);

    if (isExisting.length > 0) {
      const request = await mssqlDB.getRequest();
      // add download entry in bulk history table
      const results = await callStoredProcedureMsSQL(
        ctx,
        request,
        'usp_bulkdownload_Comms_getTemplateData',
        {
          ProjectId: id,
          UserInfoUId,
        },
      );

      if (results?.recordsets?.[0]?.[0]?.error) {
        const error = JSON.parse(results?.recordsets[0][0].error)[0];
        if (error.status === 404)
          throw new CustomError(idError, 404, 'Not Found');
        else throw new CustomError(error.message, error.status, error.message);
      } else return results ? results.recordsets : null;
    }
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const masterDataWriting = async (blobData, masterData, projectName) => {
  console.log('masterDataWriting');
  const workbookTemplate = await xlsxPopulate.fromDataAsync(blobData);
  const masterDataSheet = workbookTemplate.sheet('masterData');
  const masterDataIndex = 2;

  const writeDataToSheet = (data, startColumn, endColumn) => {
    if (data && data.length > 0) {
      const rangeData = masterDataSheet.range(
        `${startColumn}${masterDataIndex}:${endColumn}${data.length + masterDataIndex}`,
      );
      rangeData.value(data);
    }
  };

  writeDataToSheet(masterData?.channel, 'A', 'A');
  writeDataToSheet(masterData?.projectLevel04, 'C', 'C');
  writeDataToSheet(masterData?.changeImpact, 'D', 'D');
  writeDataToSheet(masterData?.workstream, 'G', 'G');
  writeDataToSheet(masterData?.languages, 'I', 'I');
  writeDataToSheet(masterData?.locations1, 'P', 'Q');
  writeDataToSheet(masterData?.level1, 'U', 'V');
  writeDataToSheet(masterData?.level2, 'W', 'X');
  writeDataToSheet(masterData?.level3, 'Y', 'Z');
  writeDataToSheet(masterData?.locations2, 'R', 'S');
  writeDataToSheet(masterData?.persona, 'AB', 'AC');
  writeDataToSheet(masterData?.level4Location1, 'AL', 'AO');
  writeDataToSheet(masterData?.Level4, 'AV', 'AZ');

  // Project name
  masterDataSheet.cell(`L${masterDataIndex}`).value(projectName);

  return await workbookTemplate.outputAsync();
};

const templateExport = async (
  { clientId, id, userInfoUid, projectName },
  ctx,
) => {
  try {
    let fileBuffer = await redis.get(
      communicationTemplateRedisKey(clientId, id),
      { returnBuffers: true },
    );

    if (!fileBuffer) {
      // Get Communication data from DB
      const data = await getCommunicationTemplateData(id, userInfoUid, ctx);

      // Get customize labels from DB
      const labels = await getClientLabels(clientId);

      // Get master data from DB
      const masterData = await getReferenceData(
        id,
        clientId,
        constant.Ids_Level_Project,
        ctx,
      );

      // Instance of blob storage
      const blobServiceClient = getBlockBlobClient();

      // Get template file on blob storage
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template,
      );

      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(constant.TemplateName);

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer();

      // Master data writing on template file
      const blobWithMasterData = await masterDataWriting(
        blobData,
        masterData,
        projectName,
      );

      const workbookTemplate =
        await xlsxPopulate.fromDataAsync(blobWithMasterData);

      // Access the desired sheet
      const templateSheet = workbookTemplate.sheet('Template');


      // Indexes to write on sheet
      const dataIndex = 3;
      const headerIndex = 2;
      const instructionLetter = 'B';
      const exampleNotes = 'E';

      const headerMapping = {
        Level01: {
          letter: 'H',
          property: labels[constant.StakeholderGroup.LEVEL1],
        },
        Level02: {
          letter: 'I',
          property: labels[constant.StakeholderGroup.LEVEL2],
        },
        Level03: {
          letter: 'J',
          property: labels[constant.StakeholderGroup.LEVEL3],
        },
        Level04: {
          letter: 'L',
          property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
        },
        LocationLevel01: {
          letter: 'Q',
          property: labels[constant.LOCATION_LEVEL.Location1],
        },
        LocationLevel02: {
          letter: 'R',
          property: labels[constant.LOCATION_LEVEL.Location2],
        },
        LocationLevel03: {
          letter: 'S',
          property: labels[constant.LOCATION_LEVEL.Location3],
        },
      };



      Object.keys(headerMapping).forEach((v) => {
        templateSheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property);
      });

      const transformDatesRecord = data
        ? data.map((record) => {
            return record;
          })
        : null;

      if (transformDatesRecord && transformDatesRecord.length > 0) {
        const rangeData = templateSheet.range(
          `B${dataIndex}:AE${transformDatesRecord.length + 3}`,
        );
        // TO DO: optimize
        rangeData.value(_.map(transformDatesRecord, _.values));
      }
      // Save the updated workbook
      fileBuffer = await workbookTemplate.outputAsync();

      redis.set(communicationTemplateRedisKey(clientId, id), fileBuffer);
    }

    const exportFilename =
      constant.TemplateName.split('.')[0] +
      '_' +
      new Date().valueOf() +
      '.xlsm';

    return { fileBuffer, fileName: exportFilename };
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const templateExportV2 = async (
  { clientId, id, userInfoUid, projectName, programName },
  ctx,
) => {
  try {
    let fileBuffer = await redis.get(
      communicationTemplateRedisKey(clientId, id),
      { returnBuffers: true },
    );

    if (!fileBuffer) {
      // Get Communication data from DB
      let data = await getCommunicationTemplateData(id, userInfoUid, ctx);

      // Get customize labels from DB
      const labels = await getClientLabels(clientId);

      const getClientLowestLevelLocationQuery = `SELECT dbo.fn_getClientLowestLocation('${clientId}') AS LowestLocation`;
      const lowestLocRes = await mssqlDB.executeQuery(getClientLowestLevelLocationQuery);

      const groupLocData = await groupLocDataForTemplate(data[1])
      
      let uniqueLocData = await removeDuplicateLocations(data[0])
     
      uniqueLocData.forEach(element => {
          const matchingItem = groupLocData.find(obj => obj.CommunicationUID === element.communicationId);
          element['Communications Id'] = `CO-${element['Communications Id']}`; 
          element.ShgLoc = '';
      
          if (matchingItem) {
            const locArray = matchingItem.loc;
            const uniqueLocs = [...new Set(locArray)];
            element.ShgLoc = JSON.stringify(uniqueLocs);
          }
      });

      data = uniqueLocData;
       

      // Get master data from DB
      const masterData = await getReferenceData(
        id,
        clientId,
        constant.Ids_Level_Project,
        ctx,
      );

      // Instance of blob storage
      const blobServiceClient = getBlockBlobClient();

      // Get template file on blob storage
      const containerCsvDownloadClient = blobServiceClient.getContainerClient(
        constant.CONTAINER_NAMES.Template,
      );

      const blockBlobCSVDownloadClient =
        containerCsvDownloadClient.getBlockBlobClient(constant.TemplateName);

      const blobData = await blockBlobCSVDownloadClient.downloadToBuffer();

      // Master data writing on template file
      const blobWithMasterData = await masterDataWriting(
        blobData,
        masterData,
        projectName,
      );

      const workbookTemplate =
        await xlsxPopulate.fromDataAsync(blobWithMasterData);

      // Access the desired sheet
      const templateSheet = workbookTemplate.sheet('Template_Communications');
      const exampleSheet = workbookTemplate.sheet('Template Examples_Comms');
      const definitionsSheet = workbookTemplate.sheet('Definitions');


      // Indexes to write on sheet
      const dataIndex = 5;
      const headerIndex = 4;
      const definitionLetter = 'B';
      const programProjectRange = '1';
      const dateFormat = 'DD-MMM-YYYY';

      const headerTemplateMapping = {
        Level01: {
          letter: 'K',
          property: labels[constant.StakeholderGroup.LEVEL1],
        },
        Level02: {
          letter: 'L',
          property: labels[constant.StakeholderGroup.LEVEL2],
        },
        Level03: {
          letter: 'M',
          property: labels[constant.StakeholderGroup.LEVEL3],
        },
        Level04: {
          letter: 'O',
          property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
        },
      };

      if(lowestLocRes[0]?.LowestLocation === 1) {
        headerTemplateMapping.LocationLevel01 = {
          letter: 'T',
          property: labels[constant.LOCATION_LEVEL.Location1],
        }
      }

      if(lowestLocRes[0]?.LowestLocation === 2) {
        headerTemplateMapping.LocationLevel02 = {
          letter: 'T',
          property: labels[constant.LOCATION_LEVEL.Location2],
        }
      }

      if(lowestLocRes[0]?.LowestLocation === 3) {
        headerTemplateMapping.LocationLevel03 = {
          letter: 'T',
          property: labels[constant.LOCATION_LEVEL.Location3],
        }
      }

      const headerExampleMapping = {
        Level01: {
          letter: 'J',
          property: labels[constant.StakeholderGroup.LEVEL1],
        },
        Level02: {
          letter: 'K',
          property: labels[constant.StakeholderGroup.LEVEL2],
        },
        Level03: {
          letter: 'L',
          property: labels[constant.StakeholderGroup.LEVEL3],
        },
        Level04: {
          letter: 'N',
          property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
        },
      };

      if(lowestLocRes[0]?.LowestLocation === 1) {
        headerExampleMapping.LocationLevel01 = {
          letter: 'S',
          property: labels[constant.LOCATION_LEVEL.Location1],
        }
      }
      if(lowestLocRes[0]?.LowestLocation === 2) {
        headerExampleMapping.LocationLevel02 = {
          letter: 'S',
          property: labels[constant.LOCATION_LEVEL.Location2],
        }
      }
      if(lowestLocRes[0]?.LowestLocation === 3) {
        headerExampleMapping.LocationLevel03 = {
          letter: 'S',
          property: labels[constant.LOCATION_LEVEL.Location3],
        }
      }

      const definitionsMapping = {
        Level01: {
          letter: `${definitionLetter}14`,
          property: labels[constant.StakeholderGroup.LEVEL1],
        },
        Level02: {
          letter: `${definitionLetter}15`,
          property: labels[constant.StakeholderGroup.LEVEL2],
        },
        Level03: {
          letter: `${definitionLetter}16`,
          property: labels[constant.StakeholderGroup.LEVEL3],
        },
        Level04: {
          letter: `${definitionLetter}18`,
          property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
        },
    }

    if(lowestLocRes[0]?.LowestLocation === 1) {
      definitionsMapping.LocationLevel01 = {
        letter: `${definitionLetter}23`,
        property: labels[constant.LOCATION_LEVEL.Location1],
      }
    }
    if(lowestLocRes[0]?.LowestLocation === 2) {
      definitionsMapping.LocationLevel02 = {
        letter: `${definitionLetter}23`,
        property: labels[constant.LOCATION_LEVEL.Location2],
      }
    }
    if(lowestLocRes[0]?.LowestLocation === 3) {
      definitionsMapping.LocationLevel03 = {
        letter: `${definitionLetter}23`,
        property: labels[constant.LOCATION_LEVEL.Location3],
      }
    }

      templateSheet.cell(`B${programProjectRange}`).value(`${programName} | ${projectName} | File Downloaded ${moment().format(dateFormat)}`)
      exampleSheet.cell(`A${programProjectRange}`).value(`${programName} | ${projectName} | File Downloaded ${moment().format(dateFormat)}`)

      Object.keys(headerExampleMapping).forEach((v) => {
        exampleSheet
          .cell(`${headerExampleMapping[v].letter}${headerIndex}`)
          .value(headerExampleMapping[v].property);
      });

      Object.keys(headerTemplateMapping).forEach((v) => {
        templateSheet
          .cell(`${headerTemplateMapping[v].letter}${headerIndex}`)
          .value(headerTemplateMapping[v].property);
      });

      Object.keys(definitionsMapping).forEach((v) => {
        definitionsSheet
          .cell(`${definitionsMapping[v].letter}`)
          .value(definitionsMapping[v].property)
      })

      if (lowestLocRes[0]?.LowestLocation === 1) {
        templateSheet.cell(`T2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location1]} of the engagement?`);
        exampleSheet.cell(`S2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location1]} of the engagement?`)
        definitionsSheet.cell(`C23`).value('Top-level locations affected by the change')
        definitionsSheet.cell(`D23`).value('To identify where the communication or engagement is being targeted. To refine the locations, please use the communication detail page')
        definitionsSheet.cell(`G23`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location1]} of the engagement? \nList of locations (${labels[constant.LOCATION_LEVEL.Location1]})`)
        definitionsSheet.cell(`G23`).style("wrapText", true);
        const rangeData = exampleSheet.range(`S5:S9`)
        rangeData.value('Asia')
      }
      if (lowestLocRes[0]?.LowestLocation === 2) {
        templateSheet.cell(`T2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location2]} of the engagement?`);
        exampleSheet.cell(`S2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location2]} of the engagement?`)
        definitionsSheet.cell(`C23`).value(`Secondary-level locations associated with ${labels[constant.LOCATION_LEVEL.Location2]}.`)
        definitionsSheet.cell(`D23`).value('To provide more granular location details for the engagement. To refine the locations, please use the communication detail page')
        definitionsSheet.cell(`G23`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location2]} of the engagement? \nList of locations (${labels[constant.LOCATION_LEVEL.Location2]})`)
        definitionsSheet.cell(`G23`).style("wrapText", true);
        const rangeData = exampleSheet.range(`S5:S9`)
        rangeData.value('Asia/India')
      }
      if (lowestLocRes[0]?.LowestLocation === 3) {
        templateSheet.cell(`T2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location3]} of the engagement?`);
        exampleSheet.cell(`S2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location3]} of the engagement?`)
        definitionsSheet.cell(`C23`).value(`Third-level locations associated with ${labels[constant.LOCATION_LEVEL.Location3]}.`)
        definitionsSheet.cell(`D23`).value('To provide even more detailed geographic targeting for the engagement. To refine the locations, please use the communication detail page')
        definitionsSheet.cell(`G23`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location3]} of the engagement? \nList of locations (${labels[constant.LOCATION_LEVEL.Location3]})`)
        definitionsSheet.cell(`G23`).style("wrapText", true);
        const rangeData = exampleSheet.range(`S5:S9`)
        rangeData.value('Asia/India/Mumbai')
      }

      const transformDatesRecord = data
        ? data.map((record) => {
            return record;
          })
        : null;

      if (transformDatesRecord && transformDatesRecord.length > 0) {
        const rangeData = templateSheet.range(
          `C${dataIndex}:AE${transformDatesRecord.length + dataIndex}`,
        );
        // TO DO: optimize
        rangeData.value(_.map(transformDatesRecord, _.values));
      }
      // Save the updated workbook
      fileBuffer = await workbookTemplate.outputAsync();

      redis.set(communicationTemplateRedisKey(clientId, id), fileBuffer);
    }

    const exportFilename =
      constant.TemplateName.split('.')[0] +
      '_' +
      new Date().valueOf() +
      '.xlsm';

    return { fileBuffer, fileName: exportFilename };
  } catch (error) {
    console.error(error);
    throw error;
  }
};



const groupLocDataForTemplate = async (data) => {
  const result = [];
 
  for (let i = 0; i < data.length; i++) {
    const { CommunicationUID, LocationUId } = data[i];
    let found = false;
 
    for (let j = 0; j < result.length; j++) {
      if (result[j].CommunicationUID === CommunicationUID) {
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
        CommunicationUID: CommunicationUID,
        loc: [LocationUId]
      });
    }
  }
  return result;
}


const removeDuplicateLocations = async(dataArray) =>{
  return dataArray.map(entry => {
    const updatedEntry = { ...entry }; // Clone to avoid mutating original object
    if (updatedEntry.lowestlocation) {
      const uniqueLocations = [...new Set(updatedEntry.lowestlocation.split('|'))];
      updatedEntry.lowestlocation = uniqueLocations.join('|');
    }
    return updatedEntry;
  });
}

const insertBulkDownloadHistory = async (ctx, mssqlDB, id, userInfoUid) => {
  const request = await mssqlDB.getRequest();
  // add download entry in bulk history table
  await callStoredProcedureMsSQL(ctx, request, 'usp_insertbulkhistorydata', {
    Id: id,
    Level: constant.Ids_Level_Project,
    UserInfoUId: userInfoUid,
    type: 'Communication',
    ProjectId: id,
  });
};

module.exports = {
  templateExport,
  getCommunicationDownloadData,
  insertBulkDownloadHistory,
  masterDataWriting,
  templateExportV2
};
