const constant = require('../config/constant')
const { callStoredProcedure, callStoredProcedureMsSQL } = require('@cp/common')
const mssqlDB = require('../config/mssqldatabase')

const getStakeholderGroupByPerceptionAtProgramLevel = async (
  ids,
  level,
  filtersObject,
  sequelize,
  ctx = ''
) => {
  try {
    const {
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
    } = filtersObject
    const result = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getshgbyperception_v2',
      {
        ids,
        level,
        workstreams: joinArray(workstreams),
        stakeholders: joinArray(stakeholders),
        location1: joinArray(location1),
        location2: joinArray(location2),
        location3: joinArray(location3),
        bph1: joinArray(bph1),
        bph2: joinArray(bph2),
        bph3: joinArray(bph3),
      }
    )

    const level3Data = fetchDataByLevel(result, 'level3')
    const level2Data = fetchDataByLevel(result, 'level2')
    const level1Data = fetchDataByLevel(result, 'level1')

    const finall3data = getTheDataByLevel(level3Data, 'level3')
    const finall2data = getTheDataByLevel(level2Data, 'level2')
    const finall1data = getTheDataByLevel(level1Data, 'level1')

    return {
      level1: finall1data.length > 0 ? finall1data : null,
      level2: finall2data.length > 0 ? finall2data : null,
      level3: finall3data.length > 0 ? finall3data : null,
      level4: null,
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

function fetchDataByLevel(result, level) {
  const mapOfObjects = new Map()

  result[0].forEach((obj) => {
    let idKey

    switch (level) {
      case 'level3':
        idKey = obj.level3Id
        break
      case 'level2':
        idKey = obj.level2Id
        break
      case 'level1':
        idKey = obj.level1Id
        break
    }

    if (!mapOfObjects.has(idKey)) {
      mapOfObjects.set(idKey, [])
    }

    mapOfObjects.get(idKey).push(obj)
  })

  return mapOfObjects
}

function getTheDataByLevel(mapOfObjects, flag) {
  const finalArray = []

  // Object mapping for flag to name
  const flagToName = {
    level3: 'l3Name',
    level2: 'l2Name',
    default: 'l1Name',
  }

  for (const [key, value] of mapOfObjects) {
    const levelMap = new Map()

    // Determine name using object mapping
    const name = flagToName[flag] || flagToName.default

    // Populate levelMap
    value.forEach((obj) => {
      const id = obj.ChangeimpactId
      if (!levelMap.has(id)) {
        levelMap.set(id, [])
      }
      levelMap.get(id).push(obj)
    })

    // Calculate counts
    let positiveInterpretation = 0
    let negativeInterpretation = 0
    let neutralInterpretation = 0

    for (const [, arrObj] of levelMap) {
      let sumOfMultiplicationFactor = 0
      let sumOfWeightedScore = 0

      arrObj.forEach((record) => {
        sumOfMultiplicationFactor +=
          record.EstimateNoOfEmployeesMultiplicationFactor
        sumOfWeightedScore +=
          record.PerceptionOfChangeScore *
          record.EstimateNoOfEmployeesMultiplicationFactor
      })

      const overallPerception =
        sumOfMultiplicationFactor !== 0
          ? sumOfWeightedScore / sumOfMultiplicationFactor
          : 0

      if (overallPerception === 0) neutralInterpretation++
      else if (overallPerception > 0) positiveInterpretation++
      else negativeInterpretation++
    }

    // Create result object
    const resultObj = {
      id: key,
      name: value[0][name],
      positiveCount: positiveInterpretation,
      neutralCount: neutralInterpretation,
      negativeCount: negativeInterpretation,
    }

    finalArray.push(resultObj)
  }

  return finalArray
}

const joinArray = (arr) =>
  Array.isArray(arr) && arr.length > 0 ? arr.join(',') : ''

const getStakeholderGroupByPerceptionV2 = async (
  ids,
  level,
  filtersObject,
  sequelize,
  context
) => {
  try {
    const {
      workstreamIds,
      level01Ids,
      level02Ids,
      level03Ids,
      level04Ids,
      location1Ids,
      location2Ids,
      location3Ids,
      businessProcessLevel1Ids,
      businessProcessLevel2Ids,
      businessProcessLevel3Ids,
    } = filtersObject

    const request = await mssqlDB.getRequest()
    const result = await callStoredProcedureMsSQL(
      context,
      request,
      'usp_getshgbyperception_Table',
      {
        id: ids,
        level,
        workstreams: joinArray(workstreamIds),
        level1: joinArray(level01Ids),
        level2: joinArray(level02Ids),
        level3: joinArray(level03Ids),
        stakeholders: joinArray(level04Ids),
        location1: joinArray(location1Ids),
        location2: joinArray(location2Ids),
        location3: joinArray(location3Ids),
        bph1: joinArray(businessProcessLevel1Ids),
        bph2: joinArray(businessProcessLevel2Ids),
        bph3: joinArray(businessProcessLevel3Ids),
      }
    )

    const recordsets = result?.recordsets?.[0] || []
    if (!recordsets?.length) {
      return constant.No_Records
    }

    const response = {
      level1: [],
      level2: [],
      level3: [],
      level4: level !== 'PROGRAM' ? [] : null,
    };
    
    recordsets.forEach((res) => {
      if (res.level === 1) {
        response.level1.push(res);
      } else if (res.level === 2) {
        response.level2.push(res);
      } else if (res.level === 3) {
        response.level3.push(res);
      } else if (res.level === 4 && level !== 'PROGRAM') {
        response.level4.push(res);
      }
    });
    return response
  } catch (error) {
    console.error(error)
    throw error
  }
}

module.exports = {
  getStakeholderGroupByPerceptionAtProgramLevel,
  getStakeholderGroupByPerceptionV2,
}
