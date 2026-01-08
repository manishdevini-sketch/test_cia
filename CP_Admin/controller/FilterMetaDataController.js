const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')
const { filtermetadataV5RedisKey, filtermetadataV6RedisKey } = require('../utils/redis-key')
const { redis } = require('../redis')
const { callStoredProcedureMsSQL } = require('@cp/common')
const mssqlDB = require('../config/mssqldatabase')
const { MetaDataType } = require('../config/constant')
/**
 * ------------------------------------------------------------------------------------
 *        Version 6 Functions : with new filter meta data logic(Seperate SP's)
 * ------------------------------------------------------------------------------------
 */
const getMasterDataV6 = async (id, clientId, level, ctx) => {
  try {
    const redisResponseData = await redis.get(filtermetadataV5RedisKey(id), {
      returnBuffers: true,
    })
    const rediKeyName = filtermetadataV5RedisKey(id)

    if (redisResponseData) {
      console.log("*** Filter Meta Data V5 resposen from cache **** ", redisResponseData)
      return JSON.parse(redisResponseData);
    }

    const [workstreamData, stakeholderData, locationData, bphData] = await Promise.all([
      sequelize.query(
        'EXEC usp_getmasterdata_v5_workstream @id = :id, @level = :level, @clientId = :clientId',
        {
          replacements: {
            id,
            level,
            clientId
          },
          type: Sequelize.QueryTypes.RAW
        }
      ),
      sequelize.query(
        'EXEC usp_getmasterdata_v5_shg @id = :id, @level = :level, @clientId = :clientId',
        {
          replacements: {
            id,
            level,
            clientId
          },
          type: Sequelize.QueryTypes.RAW
        }
      ),
      sequelize.query(
        'EXEC usp_getmasterdata_v5_loc @id = :id, @level = :level, @clientId = :clientId',
        {
          replacements: {
            id,
            level,
            clientId
          },
          type: Sequelize.QueryTypes.RAW
        }
      ),
      sequelize.query(
        'EXEC usp_getmasterdata_v5_bph @id = :id, @level = :level, @clientId = :clientId',
        {
          replacements: {
            id,
            level,
            clientId
          },
          type: Sequelize.QueryTypes.RAW
        }
      )
    ]);

    const results = [{
      allLevelJSON: Array.isArray(stakeholderData) && stakeholderData.length ? stakeholderData : null,
      locationJSON: Array.isArray(locationData) && locationData.length ? locationData : null,
      workstreamJSON: Array.isArray(workstreamData) && workstreamData.length ? workstreamData : null,
      bphJSON: Array.isArray(bphData) && bphData.length ? bphData : null
    }]

    const responseObj = await transformResult(results);

    await redis.set(rediKeyName, JSON.stringify(responseObj));
    return responseObj;

  } catch (err) {
    console.error('Error in fetching master data:', err);
    throw new Error('Unable to fetch master data');
  }
};

const transformResult = async (inputData) => {
  const levels = [];
  const locations = [];
  const workstreams = [];
  const businessProcessHierarchy = [];

  if (!Array.isArray(inputData) || inputData.length === 0) {
    console.warn("Invalid input data");
    return { levels, locations, workstreams, businessProcessHierarchy };
  }

  inputData.forEach(item => {
    if (item.allLevelJSON && Array.isArray(item.allLevelJSON[0])) {
      item.allLevelJSON[0].forEach(mapping => {
        if (mapping.id && mapping.name && mapping.level) {
          levels.push({ id: mapping.id, name: mapping.name, level: mapping.level });
        }
      });
    } else {
      console.log("Invalid allLevelJSON format");
    }

    if (item.locationJSON && Array.isArray(item.locationJSON[0])) {
      item.locationJSON[0].forEach(mapping => {
        if (mapping.id && mapping.name && mapping.level) {
          locations.push({ id: mapping.id, name: mapping.name, level: mapping.level });
        }
      });
    } else {
      console.log("Invalid locationJSON format");
    }

    if (item.workstreamJSON && Array.isArray(item.workstreamJSON[0])) {
      item.workstreamJSON[0].forEach(mapping => {
        if (mapping.id && mapping.name) {
          workstreams.push({ id: mapping.id, name: mapping.name });
        }
      });
    } else {
      console.log("Invalid workstreamJSON format");
    }

    if (item.bphJSON && Array.isArray(item.bphJSON[0])) {
      item.bphJSON[0].forEach(mapping => {
        if (mapping.BusinessProcessHierarchyUId && mapping.name && mapping.Level) {
          businessProcessHierarchy.push({ id: mapping.BusinessProcessHierarchyUId, name: mapping.name, level: mapping.Level });
        }
      });
    } else {
      console.log("Invalid bphJSON format");
    }
  });

  return { levels, locations, workstreams, businessProcessHierarchy };
};

/**
 * ------------------------------------------------------------------------------------
 *        Version 7 Functions : with new filter meta data logic(Seperate SP's)
 * ------------------------------------------------------------------------------------
 */

const getMasterDataV7 = async (id, clientId, level, pageType, ctx) => {
  try {
    const rediKeyName = await filtermetadataV6RedisKey(id, pageType);
    console.log('REDIS KEY : ', rediKeyName);
    const redisResponseData = await redis.get(rediKeyName, { returnBuffers: true });
    if (redisResponseData) {
      console.log(`Filter Meta Data V6 response from cache key - ${rediKeyName}`);
      return JSON.parse(redisResponseData);
    }

    const spMap = {
      [MetaDataType.CHANGEIMPACT]: [
        'usp_getfiltermeradataforCI_allmasters',
        'usp_getfiltermeradataforCI_Workstreams',
        'usp_getfiltermeradataforCI_BPH',
        'usp_getfiltermeradataforCI_locations',
      ],
      [MetaDataType.COMMUNICATION]: [
        'usp_getfiltermeradataforcomms_allmasters',
        'usp_getfiltermeradataforcomms_Workstreams',
        'usp_getfiltermeradataforcomms_BPH',
        'usp_getfiltermeradataforcomms_locations',
      ],
      [MetaDataType.STAKEHOLDER]: [
        'usp_getfiltermeradataforstakeholders_allmasters',
        'usp_getfiltermeradataforstakeholders_workstream',
        'usp_getfiltermeradataforstakeholders_bph',
        'usp_getfiltermeradataforstakeholders_locations',
      ],
    };

    const procedures = spMap[pageType];
    if (!procedures) throw new Error("Invalid page type provided");

    const parameters = pageType === MetaDataType.CHANGEIMPACT
      ? { id, level, clientUId: clientId }
      : { id, level, clientId };

    const results = await Promise.allSettled(
      procedures.map(async (sp) => {
        return callStoredProcedureMsSQL(ctx, await mssqlDB.getRequest(), sp, parameters);
      })
    );

    const errors = results.filter(result => result.status === 'rejected');
    if (errors.length > 0) {
      const errorMessages = errors.map(e => `Error in stored procedure: ${e.reason.message || e.reason}`);
      throw new Error(`Stored procedures failed:\n${errorMessages.join('\n')}`);
    }

    const [allMasterData, workstreamData, bphData, locationData] = results.map(result => result.value);

    const responseObj = {
      allMasterData: {
        level: allMasterData?.recordsets[0] || null,
        locations: allMasterData?.recordsets[1] || null,
        workstreams: allMasterData?.recordsets[2] || null,
        businessProcessHierarchy: allMasterData?.recordsets[3] || null,
      },
      workstreamJSON: workstreamData?.recordsets[0] || null,
      bphJSON: bphData?.recordsets[0] || null,
      locationJSON: locationData?.recordsets[0] || null,
    };

    redis.set(rediKeyName, JSON.stringify(responseObj));

    return responseObj;
  } catch (err) {
    console.error('Error in fetching filter meta data:', err);
    throw new Error('Unable to fetch filter meta data');
  }
};


module.exports = {
  getMasterDataV6,
  getMasterDataV7
}
