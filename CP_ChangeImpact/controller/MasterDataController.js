
const {
  CustomError,
  InternalError,
  callStoredProcedureMsSQL
} = require('@cp/common')
const mssqlDB = require('../config/mssqldatabase')
const _ = require('lodash')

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

    checkForErrors(results.recordsets)

    const keys = [
      'workStream',
      'locations1',
      'locations2',
      'persona',
      'projects',
      'channel',
      'contentType',
      'changeImpact',
      'bph1',
      'bph2',
      'level1',
      'level2',
      'level3',
      'level4Location1',
      'projectLevel04',
      'Level4',
    ]
    const groupedData = groupData(results.recordsets.flat(1))
    return mapGroupedData(groupedData, keys)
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
  const keyMap = {
    WorkStreamName: 'workStream',
    locationLevel1: 'locations1',
    locationLevel2: 'locations2',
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
  }

  for (const [prop, key] of Object.entries(keyMap)) {
    if (item[prop]) {
      return key
    }
  }

  return 'level3List'
}

const groupData = (results) => {
  const groupedData = {}

  results.forEach((item) => {
    const key = getKey(item)

    if (!groupedData[key]) {
      groupedData[key] = []
    }

    groupedData[key].push(item)
  })

  return groupedData
}


const mapGroupedData = (groupedData, keys) => {
  return keys.reduce((acc, key) => {
    acc[key] = groupedData[key] ? _.map(groupedData[key], _.values) : []
    return acc
  }, {})
}

const checkForErrors = (results) => {
  if (results[0][0]?.error) {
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
}

module.exports = {
  getReferenceData,
}
