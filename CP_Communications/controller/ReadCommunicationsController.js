const sequelize = require('../config/database');
const mssqlDB = require('../config/mssqldatabase');
const sql = require('mssql');
const Constant = require('../config/constant')
const { redis } = require('../redis')
const {
  callStoredProcedure,
  callStoredProcedureMsSQL,
  CustomError,
  convertToNewLine,
} = require('@cp/common');
const { Communication } = require('../config/constant');
const {
  communicationTableV5RedisKey,
  communicationTableV7RedisKey
} = require('../utils/redis-key')

const { invalidateCommsTableCache } = require('../utils/invalidate-comms-table-cache');

const checkIfExists = async (query) => {
  const isExisting = await mssqlDB.executeQuery(query);
  return isExisting.length > 0;
};

const formatArrayParam = (param) =>
  Array.isArray(param) && param.length > 0 ? param.join(',') : '';

const querySelector = (level, id) =>
  level === 'PROJECT'
    ? `SELECT * FROM Project WHERE ProjectUId='${id}'`
    : `SELECT * FROM Program WHERE ProgramUId='${id}'`;

async function formatResponseV3(results) {
  return results.map((item) => {
    return {
      id: item.id,
      communicationId: item.communicationId,
      name: item.title,
      description: convertToNewLine(item.description),
      status: item.status,
      startDate: item.startDate,
      endDate: item.endDate,
      extendedProps: [
        {
          channel: item.channel,
          content: item.content ? item.content.split(',') : null,
          owner: item.owner,
          frequency: item.frequency,
          level04Ids: item.level04Ids ? item.level04Ids.split(',') : null,
          changeImpactIds: item.changeImpactIds
            ? item.changeImpactIds.split(',')
            : null,
          priority: item.priority,
          approver: item.approver,
          sender: item.sender,
          location1Ids: item.location1Ids ? item.location1Ids.split(',') : null,
          workstreams: item.workstreams
            ? JSON.parse('[' + item.workstreams.replace(/}{/g, '},{') + ']')
            : null,
          internalOrExternal: item.internalOrExternal,
          legalContact: item.legalContact,
          languageIds: item.languageIds ? item.languageIds.split(',') : null,
          contentSources: convertToNewLine(item.contentSources),
          engagementLevel: item.engagementLevel,
          personas: item.personas
            ? JSON.parse('[' + item.personas.replace(/}{/g, '},{') + ']')
            : null,
          projectId: item.projectuid,
          projectName: item.projectname,
        },
      ],
    };
  });
}

const prepareParamsV3 = (readCommunicationParams) => {
  const {
    id,
    level,
    month: monthCode,
    year,
    workstreams,
    level04Ids,
    location1Ids,
    location2Ids,
    location3Ids,
    businessProcessLevel1Ids,
    businessProcessLevel2Ids,
    businessProcessLevel3Ids,
  } = readCommunicationParams;
  return {
    ID: id,
    Level: level,
    MonthCode: monthCode,
    year,
    workstreams: formatArrayParam(workstreams),
    level04Ids: formatArrayParam(level04Ids),
    location1Ids: formatArrayParam(location1Ids),
    location2Ids: formatArrayParam(location2Ids),
    location3Ids: formatArrayParam(location3Ids),
    businessProcessLevel1Ids: formatArrayParam(businessProcessLevel1Ids),
    businessProcessLevel2Ids: formatArrayParam(businessProcessLevel2Ids),
    businessProcessLevel3Ids: formatArrayParam(businessProcessLevel3Ids),
  };
};

const prepareParamsV4 = (readCommunicationParams) => {
  const {
    id,
    level,
    startDate,
    endDate,
    workstreams,
    level04Ids,
    location1Ids,
    location2Ids,
    location3Ids,
    businessProcessLevel1Ids,
    businessProcessLevel2Ids,
    businessProcessLevel3Ids,
  } = readCommunicationParams;
  return {
    Id: id,
    Level: level,
    startDate,
    endDate,
    workstreams: formatArrayParam(workstreams),
    level04Ids: formatArrayParam(level04Ids),
    location1Ids: formatArrayParam(location1Ids),
    location2Ids: formatArrayParam(location2Ids),
    location3Ids: formatArrayParam(location3Ids),
    businessProcessLevel1Ids: formatArrayParam(businessProcessLevel1Ids),
    businessProcessLevel2Ids: formatArrayParam(businessProcessLevel2Ids),
    businessProcessLevel3Ids: formatArrayParam(businessProcessLevel3Ids),
  };
};

module.exports.getReadCommunicationsV3 = async (readCommunicationParams) => {
  try {
    const {
      context,
      id,
      level
    } = readCommunicationParams;
    const query = querySelector(level, id);
    const exists = await checkIfExists(query);

    if (exists) {
      const params = prepareParamsV3(readCommunicationParams);

      const results = await callStoredProcedure(
        context,
        sequelize,
        'usp_getcommunication_v3',
        params,
      );

      return results[0][0] ? await formatResponseV3(results[0]) : null;
    } else {
      throw new CustomError(
        Communication.CUSTOM_ERROR_NOT_EXIST_DB,
        404,
        'Not Found',
      );
    }
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const getReadCommunicationsV4 = async (readCommunicationParams) => {
  try {
    const {
      context,
      id,
      level
    } = readCommunicationParams;
    const request = await mssqlDB.getRequest();
    const query = querySelector(level, id);
    const exists = await checkIfExists(query);

    if (exists) {
      const params = prepareParamsV4(readCommunicationParams);
      const results = await callStoredProcedureMsSQL(
        context,
        request,
        'usp_getcommunication_v5',
        params,
      );

      return results?.recordset ? await formatResponseV3(results.recordset) : null;
    } else {
      throw new CustomError(
        Communication.CUSTOM_ERROR_NOT_EXIST_DB,
        404,
        'Not Found',
      );
    }
  } catch (error) {
    console.error(error);
    throw error;
  }
};


const getReadCommunicationsV5 = async ({ id, level, context }) => {
  try {

    console.log('find All Communications details v5 ')

    const redisKey = communicationTableV5RedisKey(level, id)

    let table = await redis.get(redisKey)

    if (table) {
      console.log("table from redis")
      return JSON.parse(table)
    }

    const query = querySelector(level, id);
    const exists = await checkIfExists(query);

    if (exists) {
      try {
        const results = await mssqlDB.executeQuery(
          'EXEC [usp_getcommunication_v6] @Level=@level, @Id=@id',
          [
            {
              name: 'level', type: sql.NVarChar(sql.MAX), value: level
            },
            {
              name: 'id', type: sql.UniqueIdentifier, value: id
            }
          ]
        );

        if (results && Array.isArray(results) && results?.length > 0) {
          table = await formatResponseV5(results)
          redis.set(redisKey, JSON.stringify(table), Constant.TABLE_CACHE_TTL)
          return table;
        }
      }
      catch (error) {
        console.error(error);
        throw error;
      }
    } else {
      throw new CustomError(
        Communication.CUSTOM_ERROR_NOT_EXIST_DB,
        404,
        'Not Found',
      );
    }
  } catch (error) {
    console.error(error);
    throw error;
  }
};

const getReadCommunicationsV6 = async ({ id, level, activeColumns, context }, tableConfig) => {
  try {

    const query = querySelector(level, id);
    const exists = await checkIfExists(query);

    // Initialize requestedColumns
    let requestedColumns = ['projectuid', 'level01Ids', 'level02Ids', 'level03Ids', 'locations', 'location2Ids', 'location3Ids', 'workstreams'];

    // Filter the columns into SP1 and SP2 columns
    if (activeColumns?.length > 0 || tableConfig?.activeColumns?.length > 0) {
      if (activeColumns?.length > 0) {
        for (const element of activeColumns) {
          requestedColumns.push(element.name);
        }

      } else {
        for (const element of tableConfig?.activeColumns) {
          requestedColumns.push(element.name);
        }
      }
    } else {
      for (const element of Constant.defaultTableColumns) {
        requestedColumns.push(element.name);
      }
    }
    
    requestedColumns = [...new Set(requestedColumns)]
    const activeColumnsKey = requestedColumns.sort().join(',');
    const redisKey = communicationTableV7RedisKey(level, id, activeColumnsKey);
    console.log('Redis Key:', redisKey);
    let table = await redis.get(redisKey);
    if (table) {
      console.log('Table data sent from cache')
      return JSON.parse(table);
    }


    // Store procedure call
    const callStoreProcedure = async (columns) => {
      try {
        const params = [
          { name: 'level', type: sql.NVarChar(sql.MAX), value: level },
          { name: 'id', type: sql.UniqueIdentifier, value: id },
          ...Constant.allTableColumnList.map(col => {
            const mappedColumn = Constant.columnMapping[col] || col;
            return {
              name: col,
              type: sql.Bit,
              value: columns.includes(mappedColumn) // Check if the mapped or original column exists in `columns`
            };
          })
        ];

        return await mssqlDB.executeQuery(
          'EXEC [usp_getcommunicationTable] @Level = @level, @Id = @id, @title = @title, @status = @status, @channel = @channel, @priority = @priority, @approver = @approver, @sender = @sender, @contentSources = @contentSources, @owner = @owner, @projectname = @projectname, @projectuid = @projectuid, @startDate = @startDate, @endDate = @endDate, @frequency = @frequency, @internalOrExternal = @internalOrExternal, @legalContact = @legalContact, @engagementLevel = @engagementLevel, @workstreams = @workstreams, @languages = @languages, @content = @content, @ChangeImpactCount = @ChangeImpactCount, @level04 = @level04, @level03 = @level03, @level02 = @level02, @level01 = @level01, @location1 = @location1, @location2 = @location2, @location3 = @location3, @personas = @personas',
          params
        );

      } catch (error) {
        console.error(error);
        throw error;
      }
    };

    let finalTable;

    if (exists) {
      finalTable = await callStoreProcedure(requestedColumns);
    } else {
      throw new CustomError(
        Communication.CUSTOM_ERROR_NOT_EXIST_DB,
        404,
        'Not Found',
      );

    }


    // Formatting the result (assuming formatResponseV5 is defined elsewhere)
    table = await formatResponseV6(finalTable, requestedColumns);

    // Caching the table in Redis
    redis.set(redisKey, JSON.stringify(table), Constant.TABLE_CACHE_TTL);
    return table;

  } catch (error) {
    console.error(error);
    throw error;
  }
};

async function formatResponseV5(results) {
  return results.map((item) => {
    return {
      id: item.id,
      communicationId: item.communicationId,
      name: item.title,
      description: convertToNewLine(item.description),
      status: item.status,
      startDate: item.startDate,
      endDate: item.endDate,
      channel: item.channel,
      content: item.content ? [...new Set(item.content.split('|'))] : null,
      owner: item.owner,
      frequency: item.frequency,
      level04: item.level04 ? [...new Set(item.level04.split('|'))] : null,
      level03: item.level03 ? [...new Set(item.level03.split('|'))] : null,
      level02: item.level02 ? [...new Set(item.level02.split('|'))] : null,
      level01: item.level01 ? [...new Set(item.level01.split('|'))] : null,
      changeImpact: item.changeImpactCount ? item.changeImpactCount : 0,
      priority: item.priority,
      approver: item.approver,
      sender: item.sender,
      location1: item.location1 ? [...new Set(item.location1.split('|'))] : null,
      location2: item.location2 ? [...new Set(item.location2.split('|'))] : null,
      location3: item.location3 ? [...new Set(item.location3.split('|'))] : null,
      workstreams: item.workstreams ? JSON.parse('[' + item.workstreams.replace(/}\|{/g, '},{') + ']') : null,
      internalOrExternal: item.internalOrExternal,
      legalContact: item.legalContact,
      languages: item.languages ? [...new Set(item.languages.split('|'))] : null,
      contentSources: convertToNewLine(item.contentSources),
      engagementLevel: item.engagementLevel,
      personas: item.personas ? JSON.parse('[' + item.personas.replace(/}\|{/g, '},{') + ']') : null,
      projectId: item.projectuid,
      projectName: item.projectname
    };
  });
}

async function formatResponseV6(results, requestedColumns) {
  return results.map((item) => {
    const formatItem = {
      id: item.id,
      communicationId: item.communicationId,
      name: item.title ? item.title : null,
      //description: convertToNewLine(item.description),
      status: item.status ? item.status : null,
      startDate: item.startDate ? item.startDate : null,
      endDate: item.endDate ? item.endDate : null,
      channel: item.channel ? item.channel : null,
      content: item.content ? [...new Set(item.content.split('|'))] : null,
      owner: item.owner ? item.owner : null,
      frequency: item.frequency ? item.frequency : null,
      level04: item.Level04 ? [...new Set(item.Level04.split('|'))] : null,
      level03: item.Level03 ? [...new Set(item.Level03.split('|'))] : null,
      level02: item.Level02 ? [...new Set(item.Level02.split('|'))] : null,
      level01: item.Level01 ? [...new Set(item.Level01.split('|'))] : null,
      changeImpact: requestedColumns.includes('changeImpacts') ? (item.changeImpactCount ? item.changeImpactCount : 0) : null,
      priority: item.priority ? item.priority : null,
      approver: item.approver ? item.approver : null,
      sender: item.sender ? item.sender : null,
      location1: item.Location1 ? [...new Set(item.Location1.split('|').map(loc => loc.trim()))] : null,
      location2: item.Location2 ? [...new Set(item.Location2.split('|').map(loc => loc.trim()))] : null,
      location3: item.Location3 ? [...new Set(item.Location3.split('|').map(loc => loc.trim()))] : null,
      workstreams: item.workstreams ? JSON.parse('[' + item.workstreams.replace(/}\|{/g, '},{') + ']') : null,
      internalOrExternal: item.internalOrExternal ? item.internalOrExternal : null,
      legalContact: item.legalContact ? item.legalContact : null,
      languages: item.languages ? [...new Set(item.languages.split('|'))] : null,
      contentSources: item.contentSources ? convertToNewLine(item.contentSources) : null,
      engagementLevel: item.engagementLevel ? item.engagementLevel : null,
      personas: item.personas ? JSON.parse('[' + item.personas.replace(/}\|{/g, '},{') + ']') : null,
      projectId: item.projectuid ? item.projectuid : null,
      projectName: item.projectname ? item.projectname : null
    };
    return Object.fromEntries(
      Object.entries(formatItem).filter(([key, value]) => value !== null && value !== undefined || value == '')
    );
  });
}


module.exports = {
  getReadCommunicationsV4,
  getReadCommunicationsV5,
  getReadCommunicationsV6
};
