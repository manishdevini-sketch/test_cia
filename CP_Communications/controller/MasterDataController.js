const mssqlDB = require('../config/mssqldatabase');
const constant = require('../config/constant');
const { CustomError, callStoredProcedureMsSQL } = require('@cp/common');
const _ = require('lodash');

const mapGroupedData = (groupedData) => {
  return Object.fromEntries(
    Object.entries(groupedData).map(([key, value]) => [
      key,
      value ? _.map(value, _.values) : [],
    ]),
  );
};

/**
 * Function to get reference data
 * @param {*} id - program or project Id
 * @param {*} clientId
 * @param {*} level
 * @param {*} accessToken accessToken from headers
 * @returns {Promise<Array>} It returns array of reference data
 */
const getReferenceData = async (id, clientId, level, ctx) => {
  try {
    const request = await mssqlDB.getRequest();
    const results = await callStoredProcedureMsSQL(
      ctx,
      request,
      'usp_gettemplatemasterdata_v2_Redesigned',
      {
        Level: level,
        ID: id,
        ClientID: clientId,
      },
    );

    // if client Id not found in DB
    if (results?.recordsets?.[0]?.[0]?.error) {
      const error = JSON.parse(results?.recordsets[0][0].error)[0];
      if (error.status === 404)
        throw new CustomError(constant.errorMsg.NOTFOUND, 404, {
          success: false,
          error: constant.errorMsg.NOTFOUND,
        });
      else throw new Error();
    }

    const groupedData = groupData(results.recordsets ?? null);

    return mapGroupedData(groupedData);
  } catch (error) {
    console.error(error);
    throw error;
  }
};

/**
 * grouping SP query result set based on keys
 * @param {*} results - query result
 * @returns {Array} It returns array of object for each option - locations, workstream, languages & org levels
 */

const getKey = (item) => {
  const keyMap = {
    WorkStreamName: 'workstream',
    locationLevel1: 'locations1',
    locationLevel2: 'locations2',
    locationLevel3: 'locations3',
    persona: 'persona',
    projectDependencies: 'projects',
    channels: 'channel',
    contentType: 'contentType',
    changeImpacts: 'changeImpact',
    businessProcessLevel1: 'bph1',
    businessProcessLevel2: 'bph2',
    level1: 'level1',
    level2: 'level2',
    languages: 'languages',
    level04Location1: 'level4Location1',
    level4locationLevel2: 'level4Location2',
    level4locationLevel3: 'level4Location3',
    level04Name: 'projectLevel04',
    level3: 'level3',
    Level4: 'Level4',
    LocationUId: 'LocationUId',
  };

  for (const [property, key] of Object.entries(keyMap)) {
    if (item[property]) {
      return key;
    }
  }

  return 'level3List';
};

const groupData = (results) => {
  const groupedData = {};

  results.forEach((item) => {
    if (item.length !== 0) {
      const key = getKey(item[0]);

      if (!groupedData[key]) {
        groupedData[key] = [];
      }

      // Handle lowestLocation
      if (item.Level4 !== undefined) {
        const lowestlocationKey = 'Level4';
        if (!groupedData[lowestlocationKey]) {
          groupedData[lowestlocationKey] = [];
        }
        groupedData[lowestlocationKey] = item;
      }
      
      // Handle locationLevel3
      if (item.locationLevel3 !== undefined) {
        const location3Key = 'locations3';
        if (!groupedData[location3Key]) {
          groupedData[location3Key] = [];
        }
        groupedData[location3Key] = item;
      }

      // Handle locationsLevel2
      if (item.locationsLevel2 !== undefined) {
        const location2Key = 'location2';
        if (!groupedData[location2Key]) {
          groupedData[location2Key] = [];
        }
        groupedData[location2Key] = item;
      }
      groupedData[key] = item;
    }
  });

  return groupedData;
};

module.exports = {
  getReferenceData,
};
