const constant = require('../config/constant')
const sequelize = require('../config/database')
const { callStoredProcedure, callStoredProcedureMsSQL } = require('@cp/common')
const perseptionScore = new Map([
  ['Positive', 3],
  ['Neutral', 2],
  ['Negative', 1],
  ['TBD', 0],
])
const perseptionScoreNew = new Map([
  ['Positive', 1],
  ['Neutral', 0],
  ['Negative', -1]
])

const getOverallPerceptionForCI = async (id, level, ctx) => {
  const result = new Map()

  const [listofCI] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getciperception',
    {
      ids: id,
      level,
    }
  )

  const ciPerceptionOfChangeMap = {}
  let stakeholderPerception = ''
  let employeeRange = ''
  let changeImpactId = ''

  const employeeEstFactor = new Map()
  employeeEstFactor.set('0-10', 1)
  employeeEstFactor.set('11-50', 2)
  employeeEstFactor.set('51-100', 3)
  employeeEstFactor.set('101-500', 4)
  employeeEstFactor.set('501-2000', 5)
  employeeEstFactor.set('2001-5000', 6)
  employeeEstFactor.set('5001+', 7)
  employeeEstFactor.set('TBD', 4)

  listofCI.forEach((element) => {
    stakeholderPerception = perseptionScore.get(element.PerceptionOfChange)
    employeeRange = element.stakeholders_impacted
    employeeRange = employeeRange.replace('[', '').replace(']', '')
    changeImpactId = element.changeImpactId

    /** If Changeimpact exist in Map calculate score */
    if (employeeRange) {
      if (ciPerceptionOfChangeMap[changeImpactId]) {
        ciPerceptionOfChangeMap[changeImpactId].perseptionScore =
          stakeholderPerception

        ciPerceptionOfChangeMap[changeImpactId].score =
          ciPerceptionOfChangeMap[changeImpactId].score +
          employeeEstFactor.get(employeeRange) * stakeholderPerception

        ciPerceptionOfChangeMap[changeImpactId].range =
          ciPerceptionOfChangeMap[changeImpactId].range +
          employeeEstFactor.get(employeeRange)

        ciPerceptionOfChangeMap[changeImpactId].overAllPerception =
          ciPerceptionOfChangeMap[changeImpactId].score /
          ciPerceptionOfChangeMap[changeImpactId].range
      }
      // Populate ciPerceptionOfChangeMap
      else {
        ciPerceptionOfChangeMap[changeImpactId] = {
          perseptionScore: stakeholderPerception,
          score: employeeEstFactor.get(employeeRange) * stakeholderPerception,
          range: employeeEstFactor.get(employeeRange), // Employee range  numerical equivalent
          overAllPerception: stakeholderPerception,
        }
      }

      if (
        ciPerceptionOfChangeMap[changeImpactId].overAllPerception >= 0 &&
        ciPerceptionOfChangeMap[changeImpactId].overAllPerception <= 1.69
      ) {
        result.set(changeImpactId, constant.Perception_Of_Change_Negative)
      }
      if (
        ciPerceptionOfChangeMap[changeImpactId].overAllPerception >= 1.7 &&
        ciPerceptionOfChangeMap[changeImpactId].overAllPerception <= 2.29
      ) {
        result.set(changeImpactId, constant.Perception_Of_Change_Neutral)
      }
      if (
        ciPerceptionOfChangeMap[changeImpactId].overAllPerception >= 2.3 &&
        ciPerceptionOfChangeMap[changeImpactId].overAllPerception <= 3
      ) {
        result.set(changeImpactId, constant.Perception_Of_Change_Positive)
      }
    }
  })

  return Array.from(result, (item) => {
    return { ChangeImpactId: item[0], PerceptionOfChange: item[1] }
  })
}

const getOverallPerceptionForCIV2 = async (id, level, ctx, request) => {
  const result = new Map()

  const listofCI = await callStoredProcedureMsSQL(
    ctx,
    request,
    'usp_getciperception',
    {
      ids: id,
      level,
    }
  )

  const ciPerceptionOfChangeMap = {}
  let stakeholderPerception = ''
  let employeeRange = ''
  let changeImpactId = ''

  const employeeEstFactor = new Map()
  employeeEstFactor.set('1-10', 1)
  employeeEstFactor.set('11-50', 2)
  employeeEstFactor.set('51-100', 3)
  employeeEstFactor.set('101-500', 4)
  employeeEstFactor.set('501-2000', 5)
  employeeEstFactor.set('2001-5000', 6)
  employeeEstFactor.set('5001+', 7)
  employeeEstFactor.set('TBD', 4)

  const isPerceptionsTBDObj = await areAllPerceptionsTBD(listofCI.recordset);
  listofCI.recordset.forEach((element) => {
    
    changeImpactId = element.changeImpactId;
    if (isPerceptionsTBDObj.hasOwnProperty(changeImpactId)) {
      result.set(changeImpactId, constant.Perception_Of_Change_TBD);
      return; // Skip further processing for this element
    }

    if (element.PerceptionOfChange === 'TBD') {
      return; // Skip processing for TBD perception
    }

    stakeholderPerception = perseptionScoreNew.get(element.PerceptionOfChange);
    employeeRange = element.stakeholders_impacted.replace('[', '').replace(']', '');

    // If we reach here, the changeImpactId is not in isPerceptionsTBDObj and PerceptionOfChange is not 'TBD'
    const employeeFactor = employeeEstFactor.get(employeeRange);
    const isExisting = ciPerceptionOfChangeMap[changeImpactId];

    if (isExisting) {
      isExisting.perseptionScore = stakeholderPerception;
      isExisting.score += employeeFactor * stakeholderPerception;
      isExisting.range += employeeFactor;
      isExisting.overAllPerception = isExisting.score / isExisting.range;
    } else {
      ciPerceptionOfChangeMap[changeImpactId] = {
        perseptionScore: stakeholderPerception,
        score: employeeFactor * stakeholderPerception,
        range: employeeFactor,
        overAllPerception: stakeholderPerception
      };
    }

    // Determine the overall perception status
    const overallPerception = ciPerceptionOfChangeMap[changeImpactId].overAllPerception;
    if (overallPerception > 0) {
      result.set(changeImpactId, constant.Perception_Of_Change_Positive);
    } else if (overallPerception == 0) {
      result.set(changeImpactId, constant.Perception_Of_Change_Neutral);
    } else if (overallPerception < 0) {
      result.set(changeImpactId, constant.Perception_Of_Change_Negative);
    }
  });

  return Array.from(result, (item) => {
    return { ChangeImpactId: item[0], PerceptionOfChange: item[1] }
  })
}

const areAllPerceptionsTBD = async (data) => {
  // Group data by changeImpactId
  const grouped = data.reduce((acc, item) => {
    if (!acc[item.changeImpactId]) {
      acc[item.changeImpactId] = [];
    }
    acc[item.changeImpactId].push(item.PerceptionOfChange);
    return acc;
  }, {});

  // Check each group if all PerceptionOfChange values are TBD
  const rawResult = Object.entries(grouped).reduce((result, [key, perceptions]) => {
    const allTBD = perceptions.every(p => p === 'TBD');
    result[key] = allTBD;
    return result;
  }, {});

  // Filter by true value
  return Object.fromEntries(
    Object.entries(rawResult).filter(([key, value]) => value)
  );
}


module.exports = {
  getOverallPerceptionForCI,
  getOverallPerceptionForCIV2
}
