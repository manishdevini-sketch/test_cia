const constant = require('../enum/constant')

const { callStoredProcedure } = require('../db-utils/call-stored-procedure')
const { webjobAppInsightLogger } = require('../webjobAppInsightLogger')
const { stringify, getMultiplyingFactor } = require('./utils/utils')
const { InternalError } = require('../errors')

/**
 * function to get total no of stakeholder groups
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @returns
 */
const totalNoOfStakeholderGroups = async (id, level, sequelize, ctx = '') => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started totalNoOfStakeholderGroups',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getstakeholdercount',
      {
        ID: id,
        Level: level,
      }
    )
    const shgRes = {
      count: 0,
    }
    if (result.length > 0) {
      shgRes.count = result.reduce((sum, item) => sum + item.ShgCount, 0)
    }
    webjobAppInsightLogger.trackTrace({
      message: 'Completed totalNoOfStakeholderGroups',
      id,
      level,
    })
    return !result.length ? null : shgRes
  } catch (error) {
    error.message =
      '{funcname:totalNoOfStakeholderGroups,message:' + stringify(error) + '}'
    throw error
  }
}

const totalNoOfStakeholderGroupsV2 = async (id, level, sequelize, ctx = '') => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started totalNoOfStakeholderGroupsV2',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getstakeholdercount',
      {
        ID: id,
        Level: level,
      }
    )
    const shgRes = {
      count: 0,
    }
    if (result.length > 0) {
      shgRes.count = result.reduce((sum, item) => sum + item.ShgCount, 0)
    }
    webjobAppInsightLogger.trackTrace({
      message: 'Completed totalNoOfStakeholderGroupsV2',
      id,
      level,
    })
    return !result.length ? null : shgRes
  } catch (error) {
    error.message =
      '{funcname:totalNoOfStakeholderGroupsV2,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * function to get most impacted stakeholder this month or stakeholder needs attention
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM / PROJECT
 * @param {*} flag MOST / LEAST
 * @returns
 */
const impactedStakeholder = async (id, level, flag, sequelize, ctx = '') => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started impactedStakeholder',
      id,
      level,
      flag,
    })
    const outputArr = await getImpactedStakeholderData(
      id,
      level,
      flag,
      sequelize,
      ctx
    )
    const result = await findMostOrLeastImpactedStakeholder(outputArr, flag)

    if (result != null) {
      delete result.stakeHolderAverage
      delete result.stakeHolderAttentionScore
      delete result.estimateNoOfEmp
      delete result.productOfCountAndMulti
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed impactedStakeholder',
      id,
      level,
      flag,
    })
    return result
  } catch (error) {
    error.message =
      '{funcname:impactedStakeholder,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * function to get impacted Stakeholders data with Average
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @returns
 */
const getImpactedStakeholderData = async (
  id,
  level,
  flag,
  sequelize,
  ctx = ''
) => {
  try {
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getimpactedstakeholders',
      {
        ID: id,
        Level: level,
        Flag: flag,
      }
    )
    if (!result.length) {
      return null
    }
    const getShgObj = {}
    const projectIdSet = new Set()
    const shgMap = new Map()
    const shgPerceptionCountObj = {}

    for (const record of result) {
      const avg = (record.People + record.Process + record.Technology) / 3

      const key =
        level === constant.Ids_Level_Program
          ? `${record.ProjectID}-${record.StakeholderID}`
          : `${record.StakeholderID}`
      if (shgPerceptionCountObj[`${record.StakeholderID}`]) {
        ++shgPerceptionCountObj[`${record.StakeholderID}`][
          `${record.PerceptionOfChange}`
        ]
      } else {
        shgPerceptionCountObj[`${record.StakeholderID}`] = {
          Neutral:
            record.PerceptionOfChange === constant.Perception_Of_Change_Neutral
              ? 1
              : 0,
          Positive:
            record.PerceptionOfChange === constant.Perception_Of_Change_Positive
              ? 1
              : 0,
          Negative:
            record.PerceptionOfChange === constant.Perception_Of_Change_Negative
              ? 1
              : 0,
          TBD:
            record.PerceptionOfChange === constant.Perception_Of_Change_TBD
              ? 1
              : 0,
        }
      }
      if (getShgObj[key]) {
        getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
        getShgObj[key].count = getShgObj[key].count + 1
      } else {
        projectIdSet.add(record.ProjectID)
        shgMap.set(
          record.StakeholderID,
          `${record.StakeholderGroupName}|||${record.InfluenceLevel}|||${record.EstimateNoOfEmployees}`
        )

        getShgObj[key] = {
          totalAvg: avg,
          count: 1,
          name: record.StakeholderGroupName,
          influence_level: record.InfluenceLevel,
          estimateNoOfEmp: record.EstimateNoOfEmployees,
        }
      }
    }
    const outputArr = []
    const finalArray = []
    if (level === constant.Ids_Level_Program) {
      for (const [key, value] of shgMap) {
        let totVal = 0

        let counts = 0
        for (const project of Array.from(projectIdSet)) {
          if (getShgObj[`${project}-${key}`]) {
            totVal =
              getShgObj[`${project}-${key}`].totalAvg /
              getShgObj[`${project}-${key}`].count
            counts += getShgObj[`${project}-${key}`].count
            if (flag == 'LEAST') {
              finalArray.push({
                label: value.split('|||')[0],
                stakeHolderAverage: totVal / Array.from(projectIdSet).length,
                stakeHolderAttentionScore:
                  totVal * parseInt(value.split('|||')[1]),
                estimateNoOfEmp: value.split('|||')[2],
              })
            }
          }
        }

        const multiplicationFactor =
          value?.split('|||')[2] == 'TBD'
            ? 4
            : value.split('|||')[2] == '5001+'
              ? 7
              : getMultiplyingFactor(value?.split('|||')[2]?.split('-')[0])
        const highestCount = counts * multiplicationFactor

        outputArr.push({
          label: value.split('|||')[0],
          stakeHolderAverage: totVal / Array.from(projectIdSet).length,
          stakeHolderAttentionScore: totVal * parseInt(value.split('|||')[1]),
          estimateNoOfEmp: value.split('|||')[2],
          productOfCountAndMulti: highestCount,
        })
      }
    } else {
      for (const [key, value] of shgMap) {
        const multiplicationFactor =
          getShgObj[key]?.estimateNoOfEmp == 'TBD'
            ? 4
            : getShgObj[key]?.estimateNoOfEmp == '5001+'
              ? 7
              : getMultiplyingFactor(
                getShgObj[key].estimateNoOfEmp?.split('-')[0]
              )

        const highestCount = getShgObj[key].count * multiplicationFactor
        outputArr.push({
          label: value.split('|||')[0],
          stakeHolderAverage: getShgObj[key].totalAvg / getShgObj[key].count,
          stakeHolderAttentionScore:
            (getShgObj[key].totalAvg / getShgObj[key].count) *
            parseInt(value.split('|||')[1]),
          estimateNoOfEmp: getShgObj[key]?.estimateNoOfEmp,
          productOfCountAndMulti: highestCount,
        })
      }
    }

    return flag === constant.LEAST && level == constant.Ids_Level_Program
      ? finalArray
      : outputArr
  } catch (err) {
    err.message =
      '{funcname:getImpactedStakeholderData,message:' + stringify(err) + '}'
    throw err
  }
}

const getImpactedStakeholderDataV2 = (result, level, flag) => {
  const getShgObj = {}
  const projectIdSet = new Set()
  const shgMap = new Map()
  const shgPerceptionCountObj = {}
  let totalCiRaw = 0
  for (const record of result) {
    const avg = (record.People + record.Process + record.Technology) / 3
    totalCiRaw = totalCiRaw + avg
    const key =
      level === constant.Ids_Level_Program
        ? `${record.ProjectID}-${record.StakeholderID}`
        : `${record.StakeholderID}`
    if (shgPerceptionCountObj[`${record.StakeholderID}`]) {
      ++shgPerceptionCountObj[`${record.StakeholderID}`][
        `${record.PerceptionOfChange}`
      ]
    } else {
      shgPerceptionCountObj[`${record.StakeholderID}`] = {
        Neutral:
          record.PerceptionOfChange === constant.Perception_Of_Change_Neutral
            ? 1
            : 0,
        Positive:
          record.PerceptionOfChange === constant.Perception_Of_Change_Positive
            ? 1
            : 0,
        Negative:
          record.PerceptionOfChange === constant.Perception_Of_Change_Negative
            ? 1
            : 0,
        TBD:
          record.PerceptionOfChange === constant.Perception_Of_Change_TBD
            ? 1
            : 0,
      }
    }
    if (getShgObj[key]) {
      getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
      getShgObj[key].count = getShgObj[key].count + 1
    } else {
      projectIdSet.add(record.ProjectID)
      shgMap.set(
        record.StakeholderID,
        `${record.StakeholderGroupName}|||${record.InfluenceLevel}|||${record.EstimateNoOfEmployees}`
      )

      getShgObj[key] = {
        totalAvg: avg,
        count: 1,
        name: record.StakeholderGroupName,
        influence_level: record.InfluenceLevel,
        estimateNoOfEmp: record.EstimateNoOfEmployees,
        significance:
          (constant.estimateMultiFactor[
            record.EstimateNoOfEmployees === '5001+' ||
              record.EstimateNoOfEmployees === 'TBD'
              ? record.EstimateNoOfEmployees
              : `[${record.EstimateNoOfEmployees}]`
          ] *
            record.InfluenceLevel) /
          21,
      }
    }
  }

  const significanceValues = Object.values(getShgObj).map(
    (item) => item.significance
  )
  const mean =
    significanceValues.reduce((acc, val) => acc + val, 0) /
    significanceValues.length
  const squaredDifferences = significanceValues.map((val) =>
    Math.pow(val - mean, 2)
  )
  const meanSquaredDifference =
    squaredDifferences.reduce((acc, val) => acc + val, 0) /
    (squaredDifferences.length - 1)
  const standardDeviation = Math.sqrt(meanSquaredDifference)

  for (const key of Object.keys(getShgObj)) {
    const significance = getShgObj[key].significance
    const zSignificance =
      standardDeviation === 0 ? 0 : (significance - mean) / standardDeviation
    getShgObj[key].zSignificance = zSignificance
    getShgObj[key].stakeHolderAttentionScore = Number.parseFloat(
      calculatePriorityScore(
        totalCiRaw,
        getShgObj[key].totalAvg,
        getShgObj[key].zSignificance
      ).toFixed(4)
    )
  }
  const outputArr = []
  const finalArray = []
  if (level === constant.Ids_Level_Program) {
    for (const [key, value] of shgMap) {
      let totVal = 0
      let counts = 0
      let stakeHolderAttentionScore = 0
      for (const project of Array.from(projectIdSet)) {
        if (getShgObj[`${project}-${key}`]) {
          totVal =
            getShgObj[`${project}-${key}`].totalAvg /
            getShgObj[`${project}-${key}`].count
          counts += getShgObj[`${project}-${key}`].count
          stakeHolderAttentionScore =
            getShgObj[`${project}-${key}`].stakeHolderAttentionScore
          if (flag == 'LEAST') {
            finalArray.push({
              id: key,
              name: value.split('|||')[0],
              stakeHolderAverage: totVal / Array.from(projectIdSet).length,
              stakeHolderAttentionScore,
              estimateNoOfEmp: value.split('|||')[2],
            })
          }
        }
      }

      const multiplicationFactor =
        value?.split('|||')[2] == 'TBD'
          ? 4
          : value.split('|||')[2] == '5001+'
            ? 7
            : getMultiplyingFactor(value?.split('|||')[2]?.split('-')[0])
      const highestCount = counts * multiplicationFactor
      outputArr.push({
        id: key,
        name: value.split('|||')[0],
        stakeHolderAverage: totVal / Array.from(projectIdSet).length,
        stakeHolderAttentionScore,
        estimateNoOfEmp: value.split('|||')[2],
        productOfCountAndMulti: highestCount,
      })
    }
  } else {
    for (const [key, value] of shgMap) {
      const multiplicationFactor =
        getShgObj[key]?.estimateNoOfEmp == 'TBD'
          ? 4
          : getShgObj[key]?.estimateNoOfEmp == '5001+'
            ? 7
            : getMultiplyingFactor(
              getShgObj[key].estimateNoOfEmp?.split('-')[0]
            )
      const stakeHolderAttentionScore =
        getShgObj[key].stakeHolderAttentionScore ?? 0
      const highestCount = getShgObj[key].count * multiplicationFactor

      outputArr.push({
        id: key,
        name: value.split('|||')[0],
        stakeHolderAverage: getShgObj[key].totalAvg,
        stakeHolderAttentionScore,
        estimateNoOfEmp: getShgObj[key]?.estimateNoOfEmp,
        productOfCountAndMulti: highestCount,
      })
    }
  }

  return flag === constant.LEAST && level == constant.Ids_Level_Program
    ? finalArray
    : outputArr
}

const calculateMidpoint = (estimate) => {
  let frequancy
  if (estimate === '5001+') {
    return 7
  } else if (estimate === 'TBD') {
    return 4
  } else {
    const [lower, upper] = estimate.split('-').map(Number)
    frequancy = (lower + upper) / 2
    return getRangeOfEstimate(frequancy)
  }
}

const getRangeOfEstimate = (estimate) => {
  if (estimate >= 1 && estimate <= 10) {
    return 1
  } else if (estimate >= 11 && estimate <= 50) {
    return 2
  } else if (estimate >= 51 && estimate <= 100) {
    return 3
  } else if (estimate >= 101 && estimate <= 500) {
    return 4
  } else if (estimate >= 501 && estimate <= 2000) {
    return 5
  } else if (estimate >= 2001 && estimate <= 5000) {
    return 6
  } else if (estimate >= 5001) {
    return 7
  }
}

const getImpactedStakeholderTieBreaker = (
  largestTotalAvgEntries,
  level3Map
) => {
  largestTotalAvgEntries.forEach((item) => {
    const level03Id = item.level03Id
    if (level3Map[level03Id]) {
      item.productOfEmp =
        level3Map[level03Id].estimatedNoofEmployee * level3Map[level03Id].count
    }
  })

  largestTotalAvgEntries = largestTotalAvgEntries?.length > 1 ? largestTotalAvgEntries.sort((a, b) => a.name.localeCompare(b.name)) : largestTotalAvgEntries;
  return largestTotalAvgEntries.reduce(
    (maxObj, item) => {
      return item.productOfEmp > maxObj.productOfEmp ? item : maxObj
    },
    { productOfEmp: 0 }
  )
}

const getImpactLevel03Program = (result) => {
  const getShgObj = {}
  const shgPerceptionCountObj = {}
  const level3Map = {}
  for (const record of result) {
    const avg = (record.People + record.Process + record.Technology) / 3
    const key = `${record.ChangeImpactID}-${record.level03Id}`
    const estimatedNoofEmployees = calculateMidpoint(
      record.EstimateNoOfEmployees
    )

    if (level3Map[record.level03Id]) {
      level3Map[record.level03Id].estimatedNoofEmployee +=
        estimatedNoofEmployees
      level3Map[record.level03Id].count++
    } else {
      level3Map[record.level03Id] = {
        estimatedNoofEmployee: estimatedNoofEmployees,
        count: 1,
      }
    }
    if (!getShgObj[key]) {
      getShgObj[key] = {
        totalAvg: avg,
        count: 1,
        name: record.level03,
        level03Id: record.level03Id,
        changeImpactId: record.ChangeImpactID,
        estimateNoOfEmp: estimatedNoofEmployees,
      }
    }
  }

  for (const key in getShgObj) {
    const value = getShgObj[key]
    const level03Id = value.level03Id

    if (shgPerceptionCountObj[level03Id]) {
      shgPerceptionCountObj[level03Id].totalAvg += value.totalAvg
      shgPerceptionCountObj[level03Id].count++
    } else {
      shgPerceptionCountObj[level03Id] = {
        totalAvg: value.totalAvg,
        count: 1,
        name: value.name,
        level03Id: value.level03Id,
        estimateNoOfEmp: value.estimateNoOfEmp,
      }
    }
  }

  const outputObject = {}
  for (const key in shgPerceptionCountObj) {
    const value = shgPerceptionCountObj[key]
    const totalAvg = value.totalAvg
    const sumOfAvgPPT = totalAvg

    outputObject[value.level03Id] = {
      sumOfAvgPPT,
      level03Id: value.level03Id,
      name: value.name,
    }
  }

  const largestTotalAverageOfAvg = Math.max(
    ...Object.values(outputObject).map((entry) => entry.sumOfAvgPPT)
  )

  const largest = Object.values(outputObject).filter(
    (entry) => entry.sumOfAvgPPT === largestTotalAverageOfAvg
  )
  if (largest.length > 1) {
    return getImpactedStakeholderTieBreaker(largest, level3Map)
  }
  return largest
}

const calculateMidpointOfEmpRange = (estimate) => {
  let midpoint
  if (estimate === '5001+') {
    midpoint = 5001
  } else {
    if (estimate === 'TBD') {
      estimate = '101-500'
    }
    const range = estimate.split('-')
    const lowerBound = parseInt(range[0])
    const upperBound = parseInt(range[1])
    midpoint = Math.floor((lowerBound + upperBound) / 2)
  }
  return midpoint
}

const getNeedsAttentionLevel03Program = (result) => {
  try {
    const level03Data = {}
    let totalCiRaw = 0

    // First loop: Calculate total averages, counts, and other metrics for each Level03UId
    for (const record of result) {
      const avg = (record.People + record.Process + record.Technology) / 3
      const estimateNumberOfEmployee = calculateMidpointOfEmpRange(
        record.EstimateNoOfEmployees
      )
      totalCiRaw += avg

      const key = `${record.Level03UId}`
      if (level03Data[key]) {
        level03Data[key].totalAvg += avg
        level03Data[key].count += 1
        level03Data[key].influence_level += record.InfluenceLevel
        level03Data[key].estimateNoOfEmp += estimateNumberOfEmployee
      } else {
        level03Data[key] = {
          totalAvg: avg,
          count: 1,
          name: record.Level03Name,
          influence_level: record.InfluenceLevel,
          estimateNoOfEmp: estimateNumberOfEmployee,
        }
      }
    }

    // Second loop: Calculate significance and other derived metrics
    for (const key of Object.keys(level03Data)) {
      const data = level03Data[key]
      const avginfluencelevel = data.influence_level / data.count
      const multiplyingFactor = getRangeOfEstimate(data.estimateNoOfEmp)
      data.significance = (multiplyingFactor * avginfluencelevel) / 21
    }

    const significanceValues = Object.values(level03Data).map(
      (item) => item.significance
    )
    const mean =
      significanceValues.reduce((acc, val) => acc + val, 0) /
      significanceValues.length
    const squaredDifferences = significanceValues.map((val) =>
      Math.pow(val - mean, 2)
    )
    const meanSquaredDifference =
      squaredDifferences.length === 1
        ? 0
        : squaredDifferences.reduce((acc, val) => acc + val, 0) /
        (squaredDifferences.length - 1)
    const standardDeviation = Math.sqrt(meanSquaredDifference)

    let maxAttentionScore = -1
    let needAttentionObj = {}

    // Third loop: Calculate Z significance and attention scores
    for (const key of Object.keys(level03Data)) {
      const data = level03Data[key]
      const zSignificance =
        standardDeviation === 0
          ? 0
          : (data.significance - mean) / standardDeviation
      data.zSignificance = zSignificance
      data.stakeHolderAttentionScore = Number.parseFloat(
        calculatePriorityScore(
          totalCiRaw,
          data.totalAvg,
          zSignificance
        ).toFixed(4)
      )

      if (data.stakeHolderAttentionScore > maxAttentionScore) {
        maxAttentionScore = data.stakeHolderAttentionScore
        needAttentionObj = { id: key, name: data.name }
      }
    }

    return needAttentionObj
  } catch (err) {
    err.message =
      '{funcname:getNeedsAttentionLevel03Program,message:' +
      stringify(err) +
      '}'
    throw err
  }
}

const getImpactedStakeholderDataV3 = (result, level, flag) => {
  const getShgObj = {}
  const projectIdSet = new Set()
  const shgMap = new Map()
  const shgPerceptionCountObj = {}
  let totalCiRaw = 0

  if (level == constant.IDS_LEVEL.Program && flag == constant.MOST) {
    return getImpactLevel03Program(result)
  }

  if (level == constant.IDS_LEVEL.Program && flag == constant.LEAST) {
    return getNeedsAttentionLevel03Program(result)
  }

  for (const record of result) {
    const avg = (record.People + record.Process + record.Technology) / 3
    totalCiRaw = totalCiRaw + avg
    const key =
      level === constant.Ids_Level_Program
        ? `${record.ProjectID}-${record.StakeholderID}`
        : `${record.StakeholderID}`
    if (shgPerceptionCountObj[`${record.StakeholderID}`]) {
      ++shgPerceptionCountObj[`${record.StakeholderID}`][
        `${record.PerceptionOfChange}`
      ]
    } else {
      shgPerceptionCountObj[`${record.StakeholderID}`] = {
        Neutral:
          record.PerceptionOfChange === constant.Perception_Of_Change_Neutral
            ? 1
            : 0,
        Positive:
          record.PerceptionOfChange === constant.Perception_Of_Change_Positive
            ? 1
            : 0,
        Negative:
          record.PerceptionOfChange === constant.Perception_Of_Change_Negative
            ? 1
            : 0,
        TBD:
          record.PerceptionOfChange === constant.Perception_Of_Change_TBD
            ? 1
            : 0,
      }
    }
    if (getShgObj[key]) {
      getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
      getShgObj[key].count = getShgObj[key].count + 1
    } else {
      projectIdSet.add(record.ProjectID)
      shgMap.set(
        record.StakeholderID,
        `${record.StakeholderGroupName}|||${record.InfluenceLevel}|||${record.EstimateNoOfEmployees}`
      )

      getShgObj[key] = {
        totalAvg: avg,
        count: 1,
        name: record.StakeholderGroupName,
        influence_level: record.InfluenceLevel,
        estimateNoOfEmp: record.EstimateNoOfEmployees,
        significance:
          (constant.estimateMultiFactor[
            record.EstimateNoOfEmployees === '5001+' ||
              record.EstimateNoOfEmployees === 'TBD'
              ? record.EstimateNoOfEmployees
              : `[${record.EstimateNoOfEmployees}]`
          ] *
            record.InfluenceLevel) /
          21,
      }
    }
  }

  const significanceValues = Object.values(getShgObj).map(
    (item) => item.significance
  )
  const mean =
    significanceValues.reduce((acc, val) => acc + val, 0) /
    significanceValues.length
  const squaredDifferences = significanceValues.map((val) =>
    Math.pow(val - mean, 2)
  )
  const meanSquaredDifference =
    squaredDifferences.reduce((acc, val) => acc + val, 0) /
    (squaredDifferences.length - 1)
  const standardDeviation = Math.sqrt(meanSquaredDifference)

  for (const key of Object.keys(getShgObj)) {
    const significance = getShgObj[key].significance
    const zSignificance =
      standardDeviation === 0 ? 0 : (significance - mean) / standardDeviation
    getShgObj[key].zSignificance = zSignificance
    getShgObj[key].stakeHolderAttentionScore = Number.parseFloat(
      calculatePriorityScore(
        totalCiRaw,
        getShgObj[key].totalAvg,
        getShgObj[key].zSignificance
      ).toFixed(4)
    )
  }
  const outputArr = []
  const finalArray = []
  if (level === constant.Ids_Level_Program) {
    for (const [key, value] of shgMap) {
      let totVal = 0
      let counts = 0
      let stakeHolderAttentionScore = 0
      for (const project of Array.from(projectIdSet)) {
        if (getShgObj[`${project}-${key}`]) {
          totVal =
            getShgObj[`${project}-${key}`].totalAvg /
            getShgObj[`${project}-${key}`].count
          counts += getShgObj[`${project}-${key}`].count
          stakeHolderAttentionScore =
            getShgObj[`${project}-${key}`].stakeHolderAttentionScore
          if (flag == 'LEAST') {
            finalArray.push({
              id: key,
              name: value.split('|||')[0],
              stakeHolderAverage: totVal / Array.from(projectIdSet).length,
              stakeHolderAttentionScore,
              estimateNoOfEmp: value.split('|||')[2],
            })
          }
        }
      }

      const multiplicationFactor =
        value?.split('|||')[2] == 'TBD'
          ? 4
          : value.split('|||')[2] == '5001+'
            ? 7
            : getMultiplyingFactor(value?.split('|||')[2]?.split('-')[0])
      const highestCount = counts * multiplicationFactor
      outputArr.push({
        id: key,
        name: value.split('|||')[0],
        stakeHolderAverage: totVal / Array.from(projectIdSet).length,
        stakeHolderAttentionScore,
        estimateNoOfEmp: value.split('|||')[2],
        productOfCountAndMulti: highestCount,
      })
    }
  } else {
    for (const [key, value] of shgMap) {
      const multiplicationFactor =
        getShgObj[key]?.estimateNoOfEmp == 'TBD'
          ? 4
          : getShgObj[key]?.estimateNoOfEmp == '5001+'
            ? 7
            : getMultiplyingFactor(
              getShgObj[key].estimateNoOfEmp?.split('-')[0]
            )
      const stakeHolderAttentionScore =
        getShgObj[key].stakeHolderAttentionScore ?? 0
      const highestCount = getShgObj[key].count * multiplicationFactor

      outputArr.push({
        id: key,
        name: value.split('|||')[0],
        stakeHolderAverage: getShgObj[key].totalAvg / getShgObj[key].count,
        stakeHolderAttentionScore,
        estimateNoOfEmp: getShgObj[key]?.estimateNoOfEmp,
        productOfCountAndMulti: highestCount,
      })
    }
  }

  return flag === constant.LEAST && level == constant.Ids_Level_Program
    ? finalArray
    : outputArr
}

/**
 * function to filter most impacted stakeholder group
 * @param {*} outputArr Array of objects for Stakeholders with Average
 * @param {*} flag MOST / LEAST
 * @returns
 */
const findMostOrLeastImpactedStakeholder = async (outputArr, flag) => {
  try {
    if (outputArr == null || !outputArr.length) {
      return null
    }
    return outputArr.reduce((accumulator, currentValue) => {
      if (flag === constant.MOST) {
        if (accumulator.stakeHolderAverage > currentValue.stakeHolderAverage) {
          return accumulator
        } else if (
          accumulator.stakeHolderAverage < currentValue.stakeHolderAverage
        ) {
          return currentValue
        } else if (
          accumulator.stakeHolderAverage == currentValue.stakeHolderAverage
        ) {
          if (
            accumulator.productOfCountAndMulti >
            currentValue.productOfCountAndMulti ||
            accumulator.productOfCountAndMulti ==
            currentValue.productOfCountAndMulti
          ) {
            return {
              label: `${accumulator.label}`,
              stakeHolderAverage: accumulator.stakeHolderAverage,
              stakeHolderAttentionScore: accumulator.stakeHolderAttentionScore,
              estimateNoOfEmp: accumulator.estimateNoOfEmp,
              productOfCountAndMulti: accumulator.productOfCountAndMulti,
            }
          } else if (
            accumulator.productOfCountAndMulti <
            currentValue.productOfCountAndMulti
          ) {
            return {
              label: `${currentValue.label}`,
              stakeHolderAverage: currentValue.stakeHolderAverage,
              stakeHolderAttentionScore: currentValue.stakeHolderAttentionScore,
              estimateNoOfEmp: currentValue.estimateNoOfEmp,
              productOfCountAndMulti: currentValue.productOfCountAndMulti,
            }
          }
        }
      } else if (flag === constant.LEAST) {
        if (
          accumulator.stakeHolderAttentionScore >
          currentValue.stakeHolderAttentionScore
        ) {
          return accumulator
        } else if (
          accumulator.stakeHolderAttentionScore <
          currentValue.stakeHolderAttentionScore
        ) {
          return currentValue
        } else if (
          accumulator.stakeHolderAttentionScore ==
          currentValue.stakeHolderAttentionScore
        ) {
          if (
            accumulator.estimateNoOfEmp != constant.TBD &&
            currentValue.estimateNoOfEmp == constant.TBD
          ) {
            return {
              label: `${accumulator.label}`,
              stakeHolderAverage: accumulator.stakeHolderAverage,
              stakeHolderAttentionScore: accumulator.stakeHolderAttentionScore,
              estimateNoOfEmp: accumulator.estimateNoOfEmp,
            }
          } else if (
            accumulator.estimateNoOfEmp == constant.TBD &&
            currentValue.estimateNoOfEmp != constant.TBD
          ) {
            return {
              label: `${currentValue.label}`,
              stakeHolderAverage: currentValue.stakeHolderAverage,
              stakeHolderAttentionScore: currentValue.stakeHolderAttentionScore,
              estimateNoOfEmp: currentValue.estimateNoOfEmp,
            }
          }
          if (
            accumulator.estimateNoOfEmp == constant.TBD &&
            currentValue.estimateNoOfEmp == constant.TBD
          ) {
            return {
              label: `${accumulator.label}`,
              stakeHolderAverage: accumulator.stakeHolderAverage,
              stakeHolderAttentionScore: accumulator.stakeHolderAttentionScore,
              estimateNoOfEmp: accumulator.estimateNoOfEmp,
            }
          } else {
            const estimateNoofEmployeeAcc =
              accumulator.estimateNoOfEmp == constant.HIGHEST_RANGE
                ? constant.SEVEN
                : getMultiplyingFactor(
                  accumulator.estimateNoOfEmp?.split('-')[0]
                )
            const estimateNoofEmployeeCurr =
              currentValue.estimateNoOfEmp == constant.HIGHEST_RANGE
                ? constant.SEVEN
                : getMultiplyingFactor(
                  currentValue.estimateNoOfEmp?.split('-')[0]
                )
            if (estimateNoofEmployeeAcc > estimateNoofEmployeeCurr) {
              return {
                label: `${accumulator.label}`,
                stakeHolderAverage: accumulator.stakeHolderAverage,
                stakeHolderAttentionScore:
                  accumulator.stakeHolderAttentionScore,
                estimateNoOfEmp: accumulator.estimateNoOfEmp,
              }
            } else if (estimateNoofEmployeeAcc < estimateNoofEmployeeCurr) {
              return {
                label: `${currentValue.label}`,
                stakeHolderAverage: currentValue.stakeHolderAverage,
                stakeHolderAttentionScore:
                  currentValue.stakeHolderAttentionScore,
                estimateNoOfEmp: currentValue.estimateNoOfEmp,
              }
            } else {
              return accumulator
            }
          }
        }
      }
      return accumulator
    })
  } catch (err) {
    err.message =
      '{funcname:findMostOrLeastImpactedStakeholder,message:' +
      stringify(err) +
      '}'
    throw err
  }
}

const findMostOrLeastImpactedStakeholderV2 = async (outputArr, flag) => {
  try {
    if (outputArr == null || !outputArr.length) {
      return null
    }
    outputArr = outputArr?.length > 1 ? outputArr.sort((a, b) => a.name.localeCompare(b.name)) : outputArr
    return outputArr.reduce((accumulator, currentValue) => {
      if (flag === constant.MOST) {
        if (accumulator.stakeHolderAverage > currentValue.stakeHolderAverage) {
          return accumulator
        } else if (
          accumulator.stakeHolderAverage < currentValue.stakeHolderAverage
        ) {
          return currentValue
        } else if (
          accumulator.stakeHolderAverage == currentValue.stakeHolderAverage
        ) {
          if (
            accumulator.productOfCountAndMulti >
            currentValue.productOfCountAndMulti ||
            accumulator.productOfCountAndMulti ==
            currentValue.productOfCountAndMulti
          ) {
            return {
              id: `${accumulator.id}`,
              name: `${accumulator.name}`,
              stakeHolderAverage: accumulator.stakeHolderAverage,
              stakeHolderAttentionScore: accumulator.stakeHolderAttentionScore,
              estimateNoOfEmp: accumulator.estimateNoOfEmp,
              productOfCountAndMulti: accumulator.productOfCountAndMulti,
            }
          } else if (
            accumulator.productOfCountAndMulti <
            currentValue.productOfCountAndMulti
          ) {
            return {
              id: `${currentValue.id}`,
              name: `${currentValue.name}`,
              stakeHolderAverage: currentValue.stakeHolderAverage,
              stakeHolderAttentionScore: currentValue.stakeHolderAttentionScore,
              estimateNoOfEmp: currentValue.estimateNoOfEmp,
              productOfCountAndMulti: currentValue.productOfCountAndMulti,
            }
          }
        }
      } else if (flag === constant.LEAST) {
        if (
          accumulator.stakeHolderAttentionScore >
          currentValue.stakeHolderAttentionScore
        ) {
          return accumulator
        } else if (
          accumulator.stakeHolderAttentionScore <
          currentValue.stakeHolderAttentionScore
        ) {
          return currentValue
        } else if (
          accumulator.stakeHolderAttentionScore ==
          currentValue.stakeHolderAttentionScore
        ) {
          if (
            accumulator.estimateNoOfEmp != constant.TBD &&
            currentValue.estimateNoOfEmp == constant.TBD
          ) {
            return {
              id: `${accumulator.id}`,
              name: `${accumulator.name}`,
              stakeHolderAverage: accumulator.stakeHolderAverage,
              stakeHolderAttentionScore: accumulator.stakeHolderAttentionScore,
              estimateNoOfEmp: accumulator.estimateNoOfEmp,
            }
          } else if (
            accumulator.estimateNoOfEmp == constant.TBD &&
            currentValue.estimateNoOfEmp != constant.TBD
          ) {
            return {
              id: `${currentValue.id}`,
              name: `${currentValue.name}`,
              stakeHolderAverage: currentValue.stakeHolderAverage,
              stakeHolderAttentionScore: currentValue.stakeHolderAttentionScore,
              estimateNoOfEmp: currentValue.estimateNoOfEmp,
            }
          }
          if (
            accumulator.estimateNoOfEmp == constant.TBD &&
            currentValue.estimateNoOfEmp == constant.TBD
          ) {
            return {
              id: `${accumulator.id}`,
              name: `${accumulator.name}`,
              stakeHolderAverage: accumulator.stakeHolderAverage,
              stakeHolderAttentionScore: accumulator.stakeHolderAttentionScore,
              estimateNoOfEmp: accumulator.estimateNoOfEmp,
            }
          } else {
            const estimateNoofEmployeeAcc =
              accumulator.estimateNoOfEmp == constant.HIGHEST_RANGE
                ? constant.SEVEN
                : getMultiplyingFactor(
                  accumulator.estimateNoOfEmp?.split('-')[0]
                )
            const estimateNoofEmployeeCurr =
              currentValue.estimateNoOfEmp == constant.HIGHEST_RANGE
                ? constant.SEVEN
                : getMultiplyingFactor(
                  currentValue.estimateNoOfEmp?.split('-')[0]
                )
            if (estimateNoofEmployeeAcc > estimateNoofEmployeeCurr) {
              return {
                id: `${accumulator.id}`,
                name: `${accumulator.name}`,
                stakeHolderAverage: accumulator.stakeHolderAverage,
                stakeHolderAttentionScore:
                  accumulator.stakeHolderAttentionScore,
                estimateNoOfEmp: accumulator.estimateNoOfEmp,
              }
            } else if (estimateNoofEmployeeAcc < estimateNoofEmployeeCurr) {
              return {
                id: `${currentValue.id}`,
                name: `${currentValue.name}`,
                stakeHolderAverage: currentValue.stakeHolderAverage,
                stakeHolderAttentionScore:
                  currentValue.stakeHolderAttentionScore,
                estimateNoOfEmp: currentValue.estimateNoOfEmp,
              }
            } else {
              return accumulator
            }
          }
        }
      }
      return accumulator
    })
  } catch (err) {
    err.message =
      '{funcname:findMostOrLeastImpactedStakeholderV2,message:' +
      stringify(err) +
      '}'
    throw err
  }
}

const getStakeholderAvgScoreAsPerCI = async (
  sequelize,
  projectIds,
  programId,
  level,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  isWebJob,
  context = ''
) => {
  webjobAppInsightLogger.trackTrace({
    message: 'Get Stakeholder Avg Score As Per CI',
    id: projectIds,
    level,
  })

  if (projectIds == null || !projectIds.length) {
    return constant.No_Records
  }

  let sqlQueryRes = ''
  try {
    sqlQueryRes = await callStoredProcedure(
      context,
      sequelize,
      'usp_getshgscoreasperci',
      {
        projectIds,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )
    sqlQueryRes = sqlQueryRes[0]

    if (!sqlQueryRes.length) {
      return []
    }
    const getShgObj = {}
    const projectIdSet = new Set()
    const shgMap = new Map()
    const shgPerceptionCountObj = {}
    let totalCiRaw = 0
    try {
      for (const record of sqlQueryRes) {
        const avg = (record.People + record.Process + record.Technology) / 3
        totalCiRaw = totalCiRaw + avg
        const key =
          level === constant.Ids_Level_Program
            ? `${record.ProjectUId}-${record.Level04UId}`
            : `${record.Level04UId}`
        try {
          if (shgPerceptionCountObj[`${record.Level04UId}`]) {
            ++shgPerceptionCountObj[`${record.Level04UId}`][
              `${record.PerceptionOfChange}`
            ]
          } else {
            shgPerceptionCountObj[`${record.Level04UId}`] = {
              Neutral:
                record.PerceptionOfChange ===
                  constant.Perception_Of_Change_Neutral
                  ? 1
                  : 0,
              Positive:
                record.PerceptionOfChange ===
                  constant.Perception_Of_Change_Positive
                  ? 1
                  : 0,
              Negative:
                record.PerceptionOfChange ===
                  constant.Perception_Of_Change_Negative
                  ? 1
                  : 0,
              TBD:
                record.PerceptionOfChange === constant.Perception_Of_Change_TBD
                  ? 1
                  : 0,
            }
          }
          if (getShgObj[key]) {
            getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
            getShgObj[key].count = getShgObj[key].count + 1
          } else {
            projectIdSet.add(record.ProjectUId)
            shgMap.set(
              record.Level04UId,
              `${record.Name}|||${record.InfluenceLevel}`
            )
            getShgObj[key] = {
              totalAvg: avg,
              count: 1,
              name: record.Name,
              influenceLevel: record.InfluenceLevel,
              estimateNumberOfEmployees: record.EstimateNoOfEmployees,
              significance:
                (constant.estimateMultiFactor[record.EstimateNoOfEmployees] *
                  record.InfluenceLevel) /
                21,
            }
          }
        } catch (err) {
          throw err
        }
      }

      const significanceValues = Object.values(getShgObj).map(
        (item) => item.significance
      )
      const mean =
        significanceValues.reduce((acc, val) => acc + val, 0) /
        significanceValues.length
      const squaredDifferences = significanceValues.map((val) =>
        Math.pow(val - mean, 2)
      )
      const meanSquaredDifference =
        squaredDifferences.reduce((acc, val) => acc + val, 0) /
        (squaredDifferences.length - 1)
      const standardDeviation = Math.sqrt(meanSquaredDifference)

      for (const key of Object.keys(getShgObj)) {
        const significance = getShgObj[key].significance
        const zSignificance =
          standardDeviation === 0
            ? 0
            : (significance - mean) / standardDeviation
        getShgObj[key].zSignificance = zSignificance
        getShgObj[key].attentionScore = Number.parseFloat(
          calculatePriorityScore(
            totalCiRaw,
            getShgObj[key].totalAvg,
            getShgObj[key].zSignificance
          ).toFixed(4)
        )
      }
      const outputArr = []
      if (level === constant.Ids_Level_Program) {
        for (const [key, value] of shgMap) {
          let totVal = 0
          let influenceLevel = 0
          let estimateNumberOfEmployees = ''
          let attentionScore = 0
          for (const project of Array.from(projectIdSet)) {
            if (getShgObj[`${project}-${key}`]) {
              totVal +=
                getShgObj[`${project}-${key}`].totalAvg /
                getShgObj[`${project}-${key}`].count
              influenceLevel = getShgObj[`${project}-${key}`].influenceLevel
              estimateNumberOfEmployees =
                getShgObj[`${project}-${key}`].estimateNumberOfEmployees
              attentionScore = getShgObj[`${project}-${key}`].attentionScore
            }
          }
          outputArr.push({
            id: key,
            name: value.split('|||')[0],
            influenceLevel,
            estimateNumberOfEmployees:
              estimateNumberOfEmployees === constant.TBD
                ? constant.DEFAULT_TBD_SIZE
                : estimateNumberOfEmployees,
            impact: Number.parseFloat(
              (totVal / Array.from(projectIdSet).length).toFixed(2)
            ),
            attentionScore,
            programId: programId != null ? programId : '',
          })
        }
      } else {
        for (const [key, value] of shgMap) {
          outputArr.push({
            id: key,
            name: value.split('|||')[0],
            influenceLevel: getShgObj[key].influenceLevel,
            estimateNumberOfEmployees:
              getShgObj[key].estimateNumberOfEmployees === constant.TBD
                ? constant.DEFAULT_TBD_SIZE
                : getShgObj[key].estimateNumberOfEmployees,
            impact: Number.parseFloat(
              (getShgObj[key].totalAvg / getShgObj[key].count).toFixed(2)
            ),
            attentionScore: getShgObj[key].attentionScore,
          })
        }
        if (isWebJob) {
          outputArr.forEach((item) => {
            item.projectId = projectIds
          })
        }
      }

      return outputArr
    } catch (err) {
      throw err
    }
  } catch (err) {
    throw err
  }
}

// version 2
const getStakeholderAvgScoreAsPerCIV2 = async (
  sequelize,
  projectIds,
  programId,
  level,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  isWebJob,
  context = ''
) => {
  webjobAppInsightLogger.trackTrace({
    message: 'Get Stakeholder Avg Score As Per CI',
    id: projectIds,
    level,
  })

  if (projectIds == null || !projectIds.length) {
    return constant.No_Records
  }

  let sqlQueryRes = ''
  try {
    sqlQueryRes = await callStoredProcedure(
      context,
      sequelize,
      'usp_getshgscoreasperci',
      {
        projectIds,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )
    sqlQueryRes = sqlQueryRes[0]

    if (!sqlQueryRes.length) {
      return []
    }
    const getShgObj = {}
    const projectIdSet = new Set()
    const shgMap = new Map()
    const shgPerceptionCountObj = {}
    let totalCiRaw = 0
    try {
      for (const record of sqlQueryRes) {
        const avg = (record.People + record.Process + record.Technology) / 3
        totalCiRaw = totalCiRaw + avg
        const key =
          level === constant.Ids_Level_Program
            ? `${record.ProjectUId}-${record.Level04UId}`
            : `${record.Level04UId}`
        try {
          if (shgPerceptionCountObj[`${record.Level04UId}`]) {
            ++shgPerceptionCountObj[`${record.Level04UId}`][
              `${record.PerceptionOfChange}`
            ]
          } else {
            shgPerceptionCountObj[`${record.Level04UId}`] = {
              Neutral:
                record.PerceptionOfChange ===
                  constant.Perception_Of_Change_Neutral
                  ? 1
                  : 0,
              Positive:
                record.PerceptionOfChange ===
                  constant.Perception_Of_Change_Positive
                  ? 1
                  : 0,
              Negative:
                record.PerceptionOfChange ===
                  constant.Perception_Of_Change_Negative
                  ? 1
                  : 0,
              TBD:
                record.PerceptionOfChange === constant.Perception_Of_Change_TBD
                  ? 1
                  : 0,
            }
          }
          if (getShgObj[key]) {
            getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
            getShgObj[key].count = getShgObj[key].count + 1
          } else {
            projectIdSet.add(record.ProjectUId)
            shgMap.set(
              record.Level04UId,
              `${record.Name}|||${record.InfluenceLevel}`
            )
            getShgObj[key] = {
              totalAvg: avg,
              count: 1,
              name: record.Name,
              influenceLevel: record.InfluenceLevel,
              estimateNumberOfEmployees: record.EstimateNoOfEmployees,
              significance:
                (constant.estimateMultiFactor[record.EstimateNoOfEmployees] *
                  record.InfluenceLevel) /
                21,
            }
          }
        } catch (err) {
          throw err
        }
      }

      const significanceValues = Object.values(getShgObj).map(
        (item) => item.significance
      )
      const mean =
        significanceValues.reduce((acc, val) => acc + val, 0) /
        significanceValues.length
      const squaredDifferences = significanceValues.map((val) =>
        Math.pow(val - mean, 2)
      )
      const meanSquaredDifference =
        significanceValues.length == 1 && squaredDifferences[0] == 0
          ? 0
          : squaredDifferences.reduce((acc, val) => acc + val, 0) /
          (squaredDifferences.length - 1)
      const standardDeviation = Math.sqrt(meanSquaredDifference)

      for (const key of Object.keys(getShgObj)) {
        const significance = getShgObj[key].significance
        const zSignificance =
          standardDeviation === 0
            ? 0
            : (significance - mean) / standardDeviation
        getShgObj[key].zSignificance = zSignificance
        getShgObj[key].attentionScore = Number.parseFloat(
          calculatePriorityScore(
            totalCiRaw,
            getShgObj[key].totalAvg,
            getShgObj[key].zSignificance
          ).toFixed(4)
        )
      }
      const outputArr = []
      if (level === constant.Ids_Level_Program) {
        for (const [key, value] of shgMap) {
          let totVal = 0
          let influenceLevel = 0
          let estimateNumberOfEmployees = ''
          let attentionScore = 0
          for (const project of Array.from(projectIdSet)) {
            if (getShgObj[`${project}-${key}`]) {
              totVal +=
                getShgObj[`${project}-${key}`].totalAvg /
                getShgObj[`${project}-${key}`].count
              influenceLevel = getShgObj[`${project}-${key}`].influenceLevel
              estimateNumberOfEmployees =
                getShgObj[`${project}-${key}`].estimateNumberOfEmployees
              attentionScore = getShgObj[`${project}-${key}`].attentionScore
            }
          }
          outputArr.push({
            id: key,
            name: value.split('|||')[0],
            influenceLevel,
            estimateNumberOfEmployees:
              estimateNumberOfEmployees === constant.TBD
                ? constant.DEFAULT_TBD_SIZE
                : estimateNumberOfEmployees,
            impact: Number.parseFloat(
              (totVal / Array.from(projectIdSet).length).toFixed(2)
            ),
            attentionScore,
            programId: programId != null ? programId : '',
          })
        }
      } else {
        for (const [key, value] of shgMap) {
          outputArr.push({
            id: key,
            name: value.split('|||')[0],
            influenceLevel: getShgObj[key].influenceLevel,
            estimateNumberOfEmployees:
              getShgObj[key].estimateNumberOfEmployees === constant.TBD
                ? constant.DEFAULT_TBD_SIZE
                : getShgObj[key].estimateNumberOfEmployees,
            impact: Number.parseFloat(
              (getShgObj[key].totalAvg / getShgObj[key].count).toFixed(2)
            ),
            attentionScore: getShgObj[key].attentionScore,
          })
        }
        if (isWebJob) {
          outputArr.forEach((item) => {
            item.projectId = projectIds
          })
        }
      }

      return outputArr
    } catch (err) {
      throw err
    }
  } catch (err) {
    throw err
  }
}
/**
 * function to get priorityScore for Stakeholders
 * @param {*} totalAvg Average of all ci for Stakeholder
 * @param {*} totalCiRaw sum of all totalAvg of all stakeholders
 * @param {*} zSignificance
 * @returns
 */
const calculatePriorityScore = (totalCiRaw, totalAvg, zSignificance) => {
  const CINormalization = totalCiRaw === 0 ? 0 : totalAvg / totalCiRaw
  return CINormalization + (zSignificance / 3) * (1 - CINormalization)
}

const getAverageCategoryScore = async (
  sequelize,
  projectIds,
  workstreamIds,
  stakeholderIds,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  isWebJob,
  context = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Get Average Category Score ',
      id: projectIds,
    })

    let rs = await callStoredProcedure(
      context,
      sequelize,
      'usp_stakeholderprioritization',
      {
        projectIds,
        workstreams: workstreamIds,
        stakeholders: stakeholderIds,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )
    rs = rs[0]

    if (!rs.length) {
      return []
    }

    const res = []
    if (rs.length > 0) {
      for (const obj of rs) {
        res.push({
          stakeholderID: obj.stakeholderID,
          stakeholderGroupName: obj.stakeholderGroupName,
          peopleAvg: obj.peopleAvg,
          technologyAvg: obj.techAvg,
          processAvg: obj.processAvg,
          personaId: obj.personaId,
          personaDetail: obj.personaDetails,
        })
      }
    }
    return res
  } catch (err) {
    throw new InternalError(err)
  }
}

// version2
const getAverageCategoryScoreV2 = async (
  sequelize,
  projectIds,
  workstreamIds,
  stakeholderIds,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  isWebJob,
  context = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Get Average Category Score ',
      id: projectIds,
    })

    let rs = await callStoredProcedure(
      context,
      sequelize,
      'usp_stakeholderprioritization_v2',
      {
        projectIds,
        workstreams: workstreamIds,
        stakeholders: stakeholderIds,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )
    rs = rs[0]

    if (!rs.length) {
      return []
    }

    const res = []
    if (rs.length > 0) {
      for (const obj of rs) {
        res.push({
          stakeholderID: obj.stakeholderID,
          stakeholderGroupName: obj.stakeholderGroupName,
          peopleAvg: obj.peopleAvg,
          technologyAvg: obj.techAvg,
          processAvg: obj.processAvg,
          personaIds: obj.personaIds,
          personaGroup: obj.personaGroup,
        })
      }
    }
    return res
  } catch (err) {
    throw new InternalError(err)
  }
}

const getPersonaData = async (
  sequelize,
  projectIds,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  averageCategoryScoreObj,
  isWebJob,
  context = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Get Persona Data',
      id: projectIds,
    })

    let rs = await callStoredProcedure(
      context,
      sequelize,
      'usp_getstakeholderpersona',
      {
        projectIds,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )

    rs = rs[0]

    let sumImpactTotal = 0
    rs.forEach((obj) => {
      sumImpactTotal += obj.impactTotal
      obj.significance =
        (constant.estimateMultiFactor[obj.EstimateNoOfEmployees] *
          obj.InfluenceLevel) /
        21
    })
    const meanSignificance =
      rs.reduce((sum, obj) => sum + obj.significance, 0) / rs.length
    const variance =
      rs.reduce(
        (sum, obj) => sum + Math.pow(obj.significance - meanSignificance, 2),
        0
      ) /
      (rs.length - 1)
    const standardDeviation = Math.sqrt(variance)

    for (const obj of rs) {
      obj.zSignificance =
        standardDeviation === 0
          ? 0
          : (obj.significance - meanSignificance) / standardDeviation
      obj.attentionScore = calculatePriorityScore(
        sumImpactTotal,
        obj.impactTotal,
        obj.zSignificance
      )
    }

    const res = []

    if (rs.length > 0) {
      const personeObjMap = new Map() // personaId is key - whole object is value
      const personaShgMap = new Map() // personaId is key - list of shg is value

      for (const oneRecord of rs) {
        if (oneRecord) {
          await mapPersonaWithObj(personeObjMap, oneRecord)
          await mapPersonaWithShgId(personaShgMap, oneRecord)
        }
      }

      //  calculation with individual persona id with impact score and influence number
      for (const [key, value] of personeObjMap.entries()) {
        let influenceSum = 0
        let impactSum = 0
        let influenceLevel = null
        let impactLevel = null
        let totalAttention = 0

        // calculating the total influence score
        const uniqueInfluenceMap = new Map()
        let influenceCount = 0
        value.forEach((element) => {
          const influenceScore = uniqueInfluenceMap.get(element.Level04UId)
          if (!influenceScore) {
            uniqueInfluenceMap.set(element.Level04UId, element.InfluenceLevel)
            influenceSum = influenceSum + element.InfluenceLevel
            influenceCount++
          }
        })

        value.forEach((element) => {
          impactSum = impactSum + element.score
          totalAttention += element.attentionScore
        })

        const influenceAvg = Number.parseFloat(
          influenceSum / influenceCount
        ).toFixed(2)
        const impactAvg = Number.parseFloat(
          (impactSum / value.length).toFixed(2)
        )
        influenceLevel = Number.parseFloat(influenceAvg)
        impactLevel = impactAvg

        if (isWebJob) {
          // influence if block -- Low(1-1.67),Medium(1.68-2.33),High(2.34-3) PERSONA_INFLUENCE_VALUE
          if (
            influenceAvg >= constant.PERSONA_INFLUENCE_VALUE.LOW1 &&
            influenceAvg <= constant.PERSONA_INFLUENCE_VALUE.LOW2
          ) {
            influenceLevel = constant.Impact_Category_Low
          } else if (
            influenceAvg >= constant.PERSONA_INFLUENCE_VALUE.MEDIUM1 &&
            influenceAvg <= constant.PERSONA_INFLUENCE_VALUE.MEDIUM2
          ) {
            influenceLevel = constant.Impact_Category_Medium
          } else if (
            influenceAvg >= constant.PERSONA_INFLUENCE_VALUE.HIGH1 &&
            influenceAvg <= constant.PERSONA_INFLUENCE_VALUE.HIGH2
          ) {
            influenceLevel = constant.Impact_Category_High
          }

          // Impact if block -- No impact (0), Low (0.01- 2), Medium (2.01 - 3), High (3.01 -5) PERSONA_IMPACT_VALUE
          if (impactAvg == constant.PERSONA_IMPACT_VALUE.NO_IMPACT) {
            impactLevel = constant.Impact_Category_NoImpact
          } else if (
            impactAvg >= constant.PERSONA_IMPACT_VALUE.LOW1 &&
            impactAvg <= constant.PERSONA_IMPACT_VALUE.LOW2
          ) {
            impactLevel = constant.Impact_Category_Low
          } else if (
            impactAvg >= constant.PERSONA_IMPACT_VALUE.MEDIUM1 &&
            impactAvg <= constant.PERSONA_IMPACT_VALUE.MEDIUM2
          ) {
            impactLevel = constant.Impact_Category_Medium
          } else if (
            impactAvg >= constant.PERSONA_IMPACT_VALUE.HIGH1 &&
            impactAvg <= constant.PERSONA_IMPACT_VALUE.HIGH2
          ) {
            impactLevel = constant.Impact_Category_High
          }
        }

        // ......getting the category score..........//
        const averageCategoryScore = await getPersonaCategoryWiseScore(
          key,
          personaShgMap,
          averageCategoryScoreObj
        )

        // ..... preparing the response.....//
        const estimateNumberOfEmployees =
          await mapPersonaEstimateNumberOfEmployees(value)

        res.push({
          id: value[0].Level04PersonaMapUId,
          name: key,
          influenceLevel,
          impact: impactLevel,
          attentionScore: Number.parseFloat(
            (totalAttention / value.length).toFixed(4)
          ),
          averageCategoryScore,
          estimateNumberOfEmployees,
          personaAverage: impactAvg,
        })
      }
    }
    return res
  } catch (err) {
    throw new InternalError(err)
  }
}

// version 2
const getPersonaDataV2 = async (
  sequelize,
  projectIds,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  averageCategoryScoreObj,
  isWebJob,
  context = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Get Persona Data',
      id: projectIds,
    })

    let rs = await callStoredProcedure(
      context,
      sequelize,
      'usp_getstakeholderpersona',
      {
        projectIds,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )

    rs = rs[0]

    let sumImpactTotal = 0
    rs.forEach((obj) => {
      sumImpactTotal += obj.impactTotal
      obj.significance =
        (constant.estimateMultiFactor[obj.EstimateNoOfEmployees] *
          obj.InfluenceLevel) /
        21
    })
    const meanSignificance =
      rs.reduce((sum, obj) => sum + obj.significance, 0) / rs.length
    const squaredDifferences = rs.map((val) =>
      Math.pow(val.significance - meanSignificance, 2)
    )
    const variance =
      rs.length == 1 && squaredDifferences[0] == 0
        ? 0
        : rs.reduce(
          (sum, obj) =>
            sum + Math.pow(obj.significance - meanSignificance, 2),
          0
        ) /
        (rs.length - 1)
    const standardDeviation = Math.sqrt(variance)

    for (const obj of rs) {
      obj.zSignificance =
        standardDeviation === 0
          ? 0
          : (obj.significance - meanSignificance) / standardDeviation
      obj.attentionScore = calculatePriorityScore(
        sumImpactTotal,
        obj.impactTotal,
        obj.zSignificance
      )
    }

    const res = []

    if (rs.length > 0) {
      const personeObjMap = new Map() // personaId is key - whole object is value
      const personaShgMap = new Map() // personaId is key - list of shg is value

      for (const oneRecord of rs) {
        if (oneRecord) {
          await mapPersonaWithObj(personeObjMap, oneRecord)
          await mapPersonaWithShgId(personaShgMap, oneRecord)
        }
      }

      //  calculation with individual persona id with impact score and influence number
      for (const [key, value] of personeObjMap.entries()) {
        let influenceSum = 0
        let impactSum = 0
        let influenceLevel = null
        let impactLevel = null
        let totalAttention = 0

        // calculating the total influence score
        const uniqueInfluenceMap = new Map()
        let influenceCount = 0
        value.forEach((element) => {
          const influenceScore = uniqueInfluenceMap.get(element.Level04UId)
          if (!influenceScore) {
            uniqueInfluenceMap.set(element.Level04UId, element.InfluenceLevel)
            influenceSum = influenceSum + element.InfluenceLevel
            influenceCount++
          }
        })

        value.forEach((element) => {
          impactSum = impactSum + element.score
          totalAttention += element.attentionScore
        })

        const influenceAvg = Number.parseFloat(
          influenceSum / influenceCount
        ).toFixed(2)
        const impactAvg = Number.parseFloat(
          (impactSum / value.length).toFixed(2)
        )
        influenceLevel = Number.parseFloat(influenceAvg)
        impactLevel = impactAvg

        if (isWebJob) {
          // influence if block -- Low(1-1.67),Medium(1.68-2.33),High(2.34-3) PERSONA_INFLUENCE_VALUE
          if (
            influenceAvg >= constant.PERSONA_INFLUENCE_VALUE.LOW1 &&
            influenceAvg <= constant.PERSONA_INFLUENCE_VALUE.LOW2
          ) {
            influenceLevel = constant.Impact_Category_Low
          } else if (
            influenceAvg >= constant.PERSONA_INFLUENCE_VALUE.MEDIUM1 &&
            influenceAvg <= constant.PERSONA_INFLUENCE_VALUE.MEDIUM2
          ) {
            influenceLevel = constant.Impact_Category_Medium
          } else if (
            influenceAvg >= constant.PERSONA_INFLUENCE_VALUE.HIGH1 &&
            influenceAvg <= constant.PERSONA_INFLUENCE_VALUE.HIGH2
          ) {
            influenceLevel = constant.Impact_Category_High
          }

          // Impact if block -- No impact (0), Low (0.01- 2), Medium (2.01 - 3), High (3.01 -5) PERSONA_IMPACT_VALUE
          if (impactAvg == constant.PERSONA_IMPACT_VALUE.NO_IMPACT) {
            impactLevel = constant.Impact_Category_NoImpact
          } else if (
            impactAvg >= constant.PERSONA_IMPACT_VALUE.LOW1 &&
            impactAvg <= constant.PERSONA_IMPACT_VALUE.LOW2
          ) {
            impactLevel = constant.Impact_Category_Low
          } else if (
            impactAvg >= constant.PERSONA_IMPACT_VALUE.MEDIUM1 &&
            impactAvg <= constant.PERSONA_IMPACT_VALUE.MEDIUM2
          ) {
            impactLevel = constant.Impact_Category_Medium
          } else if (
            impactAvg >= constant.PERSONA_IMPACT_VALUE.HIGH1 &&
            impactAvg <= constant.PERSONA_IMPACT_VALUE.HIGH2
          ) {
            impactLevel = constant.Impact_Category_High
          }
        }

        // ......getting the category score..........//
        const averageCategoryScore = await getPersonaCategoryWiseScore(
          key,
          personaShgMap,
          averageCategoryScoreObj
        )

        // ..... preparing the response.....//
        const estimateNumberOfEmployees =
          await mapPersonaEstimateNumberOfEmployees(value)

        res.push({
          id: value[0].Level04PersonaMapUId,
          name: key,
          influenceLevel,
          impact: impactLevel,
          attentionScore: Number.parseFloat(
            (totalAttention / value.length).toFixed(4)
          ),
          averageCategoryScore,
          estimateNumberOfEmployees,
          personaAverage: impactAvg,
        })
      }
    }
    return res
  } catch (err) {
    throw new InternalError(err)
  }
}

const mapPersonaWithObj = async (personeObjMap, oneRecord) => {
  const personaObjList = personeObjMap.get(oneRecord.PersonaName)
  if (!personaObjList) {
    const personaObjArr = []
    personaObjArr.push(oneRecord)
    personeObjMap.set(oneRecord.PersonaName, personaObjArr)
  } else {
    personaObjList.push(oneRecord)
    personeObjMap.set(oneRecord.PersonaName, personaObjList)
  }
}

const mapPersonaWithShgId = async (personaShgMap, oneRecord) => {
  const personaShgList = personaShgMap.get(oneRecord.PersonaName)
  if (!personaShgList) {
    const shgIds = []
    shgIds.push(oneRecord.Level04UId)
    personaShgMap.set(oneRecord.PersonaName, shgIds)
  } else {
    const isShgExist = personaShgList.find((obj) => {
      return obj == oneRecord.Level04UId
    })
    if (!isShgExist) {
      personaShgList.push(oneRecord.Level04UId)
      personaShgMap.set(oneRecord.PersonaName, personaShgList)
    }
  }
}

const getPersonaCategoryWiseScore = async (
  key,
  personaShgMap,
  averageCategoryScoreObj
) => {
  let averageCategoryObj = null
  let sumOfPeople = 0
  let sumOfTechnology = 0
  let sumOfProcess = 0

  const shgIdList = personaShgMap.get(key)
  for (const shgId of shgIdList) {
    averageCategoryObj = averageCategoryScoreObj.find((obj) => {
      return obj.stakeholderID == shgId
    })
    if (averageCategoryObj) {
      sumOfPeople = sumOfPeople + averageCategoryObj.peopleAvg
      sumOfTechnology = sumOfTechnology + averageCategoryObj.technologyAvg
      sumOfProcess = sumOfProcess + averageCategoryObj.processAvg
    }
  }

  return {
    peopleAvg: sumOfPeople,
    technologyAvg:sumOfTechnology,
    processAvg: sumOfProcess,
  }
}

const getOutputForStakeholderPrioritization = async (
  outputArr,
  averageCategoryScoreObj,
  output,
  isWebJob
) => {
  if (outputArr.length > 0) {
    for (const oneObj of outputArr) {
      /* Assigning categoryWiseChangeImpactsCount
oneObj[constant.categoryWiseChangeImpactsCound] = countofCI[oneObj.stakeHolderName];
*/
      /* Assigning average of CI Category(People, process, technology) Score */
      const obj = {
        peopleAvg: 0,
        technologyAvg: 0,
        processAvg: 0,
        personaId: null,
        personaDetail: null,
      }

      if (isWebJob) {
        const num = oneObj.impact
        const value = Number.parseFloat(num).toFixed(2)
        if (value == 0) {
          oneObj[constant.changeImpactLevel] = constant.Impact_Category_NoImpact
        } else if (value >= 0.01 && value <= 2.0) {
          oneObj[constant.changeImpactLevel] = constant.Impact_Category_Low
        } else if (value >= 2.01 && value <= 3.0) {
          oneObj[constant.changeImpactLevel] = constant.Impact_Category_Medium
        } else if (value >= 3.01 && value <= 5.0) {
          oneObj[constant.changeImpactLevel] = constant.Impact_Category_High
        }
      }

      if (averageCategoryScoreObj.length > 0) {
        const avg = averageCategoryScoreObj.find((obj) => {
          return obj.stakeholderID == oneObj.id
        })
        if (avg) {
          obj.peopleAvg = avg.peopleAvg
          obj.technologyAvg = avg.technologyAvg
          obj.processAvg = avg.processAvg
          obj.personaId = avg.personaId
          obj.personaDetail = avg.personaDetail
        }
      }
      oneObj[constant.averageCategoryScore] = obj
      output.push(oneObj)
    }
  }
  return output
}

const getOutputForStakeholderPrioritizationV2 = async (
  outputArr,
  averageCategoryScoreObj,
  output,
  isWebJob
) => {
  if (outputArr.length > 0) {
    for (const oneObj of outputArr) {
      /* Assigning categoryWiseChangeImpactsCount
oneObj[constant.categoryWiseChangeImpactsCound] = countofCI[oneObj.stakeHolderName];
*/
      /* Assigning average of CI Category(People, process, technology) Score */
      const obj = {
        peopleAvg: 0,
        technologyAvg: 0,
        processAvg: 0,
        personaIds: null,
        personaGroup: null,
      }

      if (isWebJob) {
        const num = oneObj.impact
        const value = Number.parseFloat(num).toFixed(2)
        if (value == 0) {
          oneObj[constant.changeImpactLevel] = constant.Impact_Category_NoImpact
        } else if (value >= 0.01 && value <= 2.0) {
          oneObj[constant.changeImpactLevel] = constant.Impact_Category_Low
        } else if (value >= 2.01 && value <= 3.0) {
          oneObj[constant.changeImpactLevel] = constant.Impact_Category_Medium
        } else if (value >= 3.01 && value <= 5.0) {
          oneObj[constant.changeImpactLevel] = constant.Impact_Category_High
        }
      }

      if (averageCategoryScoreObj.length > 0) {
        const avg = averageCategoryScoreObj.find((obj) => {
          return obj.stakeholderID == oneObj.id
        })
        if (avg) {
          obj.peopleAvg = avg.peopleAvg
          obj.technologyAvg = avg.technologyAvg
          obj.processAvg = avg.processAvg
          obj.personaIds = avg.personaIds
          obj.personaGroup = avg.personaGroup
        }
      }
      oneObj[constant.averageCategoryScore] = obj
      output.push(oneObj)
    }
  }
  return output
}

const getStakeholderAvgScoreAsPerCIV3 = async (
  sequelize,
  id,
  level,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  isWebJob,
  context = ''
) => {
  webjobAppInsightLogger.trackTrace({
    message: 'Get Stakeholder Avg Score As Per CI v3',
    id,
    level,
  })

  try {
    const sqlQueryRes = await getShgAverageScore(
      sequelize,
      id,
      level,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      isWebJob,
      context
    )

    if (!sqlQueryRes.length) {
      return []
    }

    const getShgObj = {}
    const shgMap = new Map()
    const shgPerceptionCountObj = {}
    let totalCiRaw = 0
    for (const record of sqlQueryRes) {
      const avg = (record.People + record.Process + record.Technology) / 3
      totalCiRaw = totalCiRaw + avg
      const key = `${record.Level04UId}`
      if (shgPerceptionCountObj[`${record.Level04UId}`]) {
        ++shgPerceptionCountObj[`${record.Level04UId}`][
          `${record.PerceptionOfChange}`
        ]
      } else {
        shgPerceptionCountObj[`${record.Level04UId}`] = {
          Neutral:
            record.PerceptionOfChange === constant.Perception_Of_Change_Neutral
              ? 1
              : 0,
          Positive:
            record.PerceptionOfChange === constant.Perception_Of_Change_Positive
              ? 1
              : 0,
          Negative:
            record.PerceptionOfChange === constant.Perception_Of_Change_Negative
              ? 1
              : 0,
          TBD:
            record.PerceptionOfChange === constant.Perception_Of_Change_TBD
              ? 1
              : 0,
        }
      }
      if (getShgObj[key]) {
        getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
        getShgObj[key].count = getShgObj[key].count + 1
      } else {
        shgMap.set(
          record.Level04UId,
          `${record.Name}|||${record.InfluenceLevel}`
        )
        getShgObj[key] = {
          totalAvg: avg,
          count: 1,
          name: record.Name,
          influenceLevel: record.InfluenceLevel,
          estimateNumberOfEmployees: record.EstimateNoOfEmployees,
          significance:
            (constant.estimateMultiFactor[record.EstimateNoOfEmployees] *
              record.InfluenceLevel) /
            21,
        }
      }
    }

    const standardDeviationAndMeanRes =
      await calcStandardDeviationAndMean(getShgObj)

    for (const key of Object.keys(getShgObj)) {
      const significance = getShgObj[key].significance
      const zSignificance =
        standardDeviationAndMeanRes.standardDeviation === 0
          ? 0
          : (significance - standardDeviationAndMeanRes.mean) /
          standardDeviationAndMeanRes.standardDeviation
      getShgObj[key].zSignificance = zSignificance
      getShgObj[key].attentionScore = Number.parseFloat(
        calculatePriorityScore(
          totalCiRaw,
          getShgObj[key].totalAvg,
          getShgObj[key].zSignificance
        ).toFixed(4)
      )
    }
    const outputArr = []
    for (const [key, value] of shgMap) {
      outputArr.push({
        id: key,
        name: value.split('|||')[0],
        influenceLevel: getShgObj[key].influenceLevel,
        estimateNumberOfEmployees:
          getShgObj[key].estimateNumberOfEmployees === constant.TBD
            ? constant.DEFAULT_TBD_SIZE
            : getShgObj[key].estimateNumberOfEmployees,
        impact: Number.parseFloat(
          (getShgObj[key].totalAvg / getShgObj[key].count).toFixed(2)
        ),
        attentionScore: getShgObj[key].attentionScore,
      })
    }
    if (isWebJob) {
      outputArr.forEach((item) => {
        item.projectId = id
      })
    }

    return outputArr
  } catch (err) {
    console.error(err)
    throw err
  }
}

const getPrioritizationDataForProgramLevel = async (
  sequelize,
  id,
  level,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  isWebJob,
  context = ''
) => {
  webjobAppInsightLogger.trackTrace({
    message: 'Get getPrioritizationDataForProgramLevel data',
    id,
  })

  try {
    const shgScoreForLevel123 = await getShgAverageScore(
      sequelize,
      id,
      level,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      isWebJob,
      context
    )

    if (!shgScoreForLevel123.length) {
      return []
    }

    let influenceAndEmpSizeRes = await callStoredProcedure(
      context,
      sequelize,
      'usp_getInfluenceScoreAndEmpSizeByLevel_1_2_3',
      {
        id,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )

    influenceAndEmpSizeRes = influenceAndEmpSizeRes[0]

    if (!influenceAndEmpSizeRes.length) {
      return []
    }

    const mergedArray = shgScoreForLevel123.map((obj1) => {
      const obj2 = influenceAndEmpSizeRes.find((obj2) => obj2.id === obj1.id)
      return { ...obj1, ...obj2 }
    })

    let totalCiRaw = 0

    for (const iterator of mergedArray) {
      totalCiRaw += iterator.rawChangeIntensity
      iterator.impact = +iterator.avgPPTScore.toFixed(2)
      iterator.influenceLevel = +iterator.influenceScore
      iterator.estimateNoOfEmployees = calcMidPointOfEstimateNoOfEmployees(
        iterator.estimateNoOfEmployees
      )
      iterator.averageCategoryScore = {
        peopleAvg: +iterator.avgPeopleScore.toFixed(2),
        processAvg: +iterator.avgProcessScore.toFixed(2),
        technologyAvg: +iterator.avgTechnologyScore.toFixed(2),
        personaIds: null,
        personaGroup: null,
      }

      iterator.significance =
        (iterator.influenceLevel *
          constant.estimateMultiFactor[iterator.estimateNoOfEmployees]) /
        21
      delete iterator.avgPPTScore
      delete iterator.influenceScore
      delete iterator.avgPeopleScore
      delete iterator.avgProcessScore
      delete iterator.avgTechnologyScore
    }

    const standardDeviationAndMeanRes =
      await calcStandardDeviationAndMean(mergedArray)

    for (const iterator1 of mergedArray) {
      const zSignificance =
        standardDeviationAndMeanRes.standardDeviation === 0
          ? 0
          : (iterator1.significance - standardDeviationAndMeanRes.mean) /
          standardDeviationAndMeanRes.standardDeviation
      const normalizedChangeIntensity =
        iterator1.rawChangeIntensity / totalCiRaw
      iterator1.attentionScore = +(
        normalizedChangeIntensity +
        (zSignificance / 3 + (1 - normalizedChangeIntensity))
      ).toFixed(2)
    }
    return mergedArray
  } catch (err) {
    console.error(err)
    throw err
  }
}

const getShgAverageScore = async (
  sequelize,
  id,
  level,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  isWebJob,
  context
) => {
  try {
    const shgScoreForLevel123 = await callStoredProcedure(
      context,
      sequelize,
      'usp_getshgscoreasperci_v2',
      {
        id,
        level,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )
    return shgScoreForLevel123[0]
  } catch (error) {
    console.error(error)
    throw error
  }
}

const calcStandardDeviationAndMean = async (mergedArray) => {
  try {
    const significanceValues = Object.values(mergedArray).map(
      (item) => item.significance
    )
    const mean =
      significanceValues.reduce((acc, val) => acc + val, 0) /
      significanceValues.length
    const squaredDifferences = significanceValues.map((val) =>
      Math.pow(val - mean, 2)
    )
    const meanSquaredDifference =
      squaredDifferences.length == 1 && squaredDifferences[0] == 0
        ? 0
        : squaredDifferences.reduce((acc, val) => acc + val, 0) /
        (squaredDifferences.length - 1)
    const standardDeviation = Math.sqrt(meanSquaredDifference)
    return {
      mean,
      standardDeviation,
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const calcStandardDeviationAndMeanProgramLevel = async (mergedArray) => {
  // Helper function to calculate the mean
  const calculateMean = (values) =>
    values.reduce((acc, val) => acc + val, 0) / values.length

  // Helper function to calculate the variance
  const calculateVariance = (values, mean) => {
    const squaredDifferences = values.map((val) => Math.pow(val - mean, 2))
    return squaredDifferences.length == 1 && squaredDifferences[0] == 0
      ? 0
      : squaredDifferences.reduce((acc, val) => acc + val, 0) /
      (values.length - 1)
  }

  // Helper function to calculate the standard deviation
  const calculateStandardDeviation = (variance) => Math.sqrt(variance)

  // Extract significance values for each level
  const getSignificanceValues = (level) =>
    mergedArray
      .filter((item) => item.level === level)
      .map((item) => item.significance)

  // Calculate mean, variance, and standard deviation for each level
  const calculateStats = (level) => {
    const values = getSignificanceValues(level)
    if (values.length === 0) return { mean: 0, standardDeviation: 0 }

    const mean = calculateMean(values)
    const variance = calculateVariance(values, mean)
    const standardDeviation = calculateStandardDeviation(variance)

    return { mean, standardDeviation }
  }

  // Calculate statistics for levels 1, 2, and 3
  const stats_L1 = calculateStats(1)
  const stats_L2 = calculateStats(2)
  const stats_L3 = calculateStats(3)

  // Return the results
  return {
    mean_L1: stats_L1.mean,
    standardDeviation_L1: stats_L1.standardDeviation,
    mean_L2: stats_L2.mean,
    standardDeviation_L2: stats_L2.standardDeviation,
    mean_L3: stats_L3.mean,
    standardDeviation_L3: stats_L3.standardDeviation,
  }
}

const calcMidPointOfEstimateNoOfEmployees = (input) => {
  // Split the input string by comma
  const groups = input.split(',')
  let sum = 0

  // Iterate over each group
  groups.forEach((group) => {
    if (group == '5001+') {
      const firstNumber = 5001
      const secondNumber = 5001
      sum += (firstNumber + secondNumber) / 2
    } else if (group == 'TBD') {
      const firstNumber = 101
      const secondNumber = 500
      sum += (firstNumber + secondNumber) / 2
    } else {
      const numbers = group.match(/\[(\d+)-(\d+)\]/)
      const firstNumber = parseInt(numbers[1])
      const secondNumber = parseInt(numbers[2])
      sum += (firstNumber + secondNumber) / 2
    }
  })

  const range = constant.empSizeRange.find(
    (range) => sum >= range.min && sum <= range.max
  )

  return range ? range.label : sum >= 5001 ? constant.HIGHEST_RANGE : '0'
}

const mapPersonaEstimateNumberOfEmployees = async (
  estimateNumberOfEmployee
) => {
  if (estimateNumberOfEmployee && estimateNumberOfEmployee.length > 0) {
    const tempResult = {}
    let totalEstimatedEmployee = 0
    estimateNumberOfEmployee.forEach((entry) => {
      const { Level04UId, EstimateNoOfEmployees } = entry
      if (!tempResult[Level04UId]) {
        tempResult[Level04UId] = Level04UId
        totalEstimatedEmployee += getEstimatedEmployeeMidValue(
          EstimateNoOfEmployees
        )
      }
    })

    return getEstimatedEmployeeRange(totalEstimatedEmployee)
  }
  return ''
}

const getEstimatedEmployeeRange = (estimateNumberOfEmployees) => {
  const range = constant.empSizeRange.find(
    (range) =>
      estimateNumberOfEmployees >= range.min &&
      estimateNumberOfEmployees <= range.max
  )
  return range ? range.label : '0'
}

const getEstimatedEmployeeMidValue = (estimateNumberOfEmployees) => {
  if (
    estimateNumberOfEmployees === null ||
    estimateNumberOfEmployees === undefined
  ) {
    return 0
  }

  if (estimateNumberOfEmployees == 'TBD') {
    estimateNumberOfEmployees = constant.DEFAULT_TBD_SIZE
  }
  const sizeValues = constant.empSizeRange.find(
    (range) => range.label == estimateNumberOfEmployees
  )
  return sizeValues?.min ? (sizeValues.min + sizeValues.max) / 2 : 0
}

const getStakeholderAvgScoreAsPerCIV4 = async (
  sequelize,
  id,
  level,
  filterObj,
  hasFilter,
  isWebJob,
  context = ''
) => {
  webjobAppInsightLogger.trackTrace({
    message: 'Get Stakeholder Avg Score As Per CI v4',
    id,
    level,
  })

  try {
    const sqlQueryRes = await getShgAverageScoreV2(
      sequelize,
      id,
      level,
      filterObj,
      hasFilter,
      isWebJob,
      context
    )

    if (!sqlQueryRes.length) {
      return []
    }

    const getShgObj = {}
    const shgMap = new Map()
    const shgPerceptionCountObj = {}
    for (const record of sqlQueryRes) {
      const avg = (record.People + record.Process + record.Technology) / 3
      const key = `${record.Level04UId}`
      if (shgPerceptionCountObj[`${record.Level04UId}`]) {
        ++shgPerceptionCountObj[`${record.Level04UId}`][
          `${record.PerceptionOfChange}`
        ]
      } else {
        shgPerceptionCountObj[`${record.Level04UId}`] = {
          Neutral:
            record.PerceptionOfChange === constant.Perception_Of_Change_Neutral
              ? 1
              : 0,
          Positive:
            record.PerceptionOfChange === constant.Perception_Of_Change_Positive
              ? 1
              : 0,
          Negative:
            record.PerceptionOfChange === constant.Perception_Of_Change_Negative
              ? 1
              : 0,
          TBD:
            record.PerceptionOfChange === constant.Perception_Of_Change_TBD
              ? 1
              : 0,
        }
      }
      if (getShgObj[key]) {
        getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
        getShgObj[key].count = getShgObj[key].count + 1
      } else {
        shgMap.set(
          record.Level04UId,
          `${record.Name}|||${record.InfluenceLevel}`
        )
        getShgObj[key] = {
          totalAvg: avg,
          count: 1,
          name: record.Name,
          influenceLevel: record.InfluenceLevel,
          estimateNumberOfEmployees: record.EstimateNoOfEmployees,
          significance:
            (constant.estimateMultiFactor[record.EstimateNoOfEmployees] *
              record.InfluenceLevel) /
            21,
        }
      }
    }

    const totalAvgs = Object.values(getShgObj).map((item) => item.totalAvg)
    const MAX_TOTAL_AVG = Math.max(...totalAvgs)
    const MIN_TOTAL_AVG = Math.min(...totalAvgs)

    const standardDeviationAndMeanRes =
      await calcStandardDeviationAndMean(getShgObj)

    for (const key of Object.keys(getShgObj)) {
      const significance = getShgObj[key].significance
      const zSignificance =
        standardDeviationAndMeanRes.standardDeviation === 0
          ? 0
          : (significance - standardDeviationAndMeanRes.mean) /
          standardDeviationAndMeanRes.standardDeviation
      getShgObj[key].zSignificance = zSignificance
      const CINormalization =
        MIN_TOTAL_AVG === MAX_TOTAL_AVG
          ? 0
          : (getShgObj[key].totalAvg - MIN_TOTAL_AVG) /
          (MAX_TOTAL_AVG - MIN_TOTAL_AVG)
      getShgObj[key].attentionScore = Number.parseFloat(
        (
          CINormalization +
          (getShgObj[key].zSignificance / 3) * (1 - CINormalization)
        ).toFixed(4)
      )
    }
    const outputArr = []
    for (const [key, value] of shgMap) {
      outputArr.push({
        id: key,
        name: value.split('|||')[0],
        influenceLevel: getShgObj[key].influenceLevel,
        estimateNumberOfEmployees:
          getShgObj[key].estimateNumberOfEmployees === constant.TBD
            ? constant.DEFAULT_TBD_SIZE
            : getShgObj[key].estimateNumberOfEmployees,
        impact: Number.parseFloat(
          (getShgObj[key].totalAvg / getShgObj[key].count).toFixed(2)
        ),
        attentionScore: getShgObj[key].attentionScore,
      })
    }
    if (isWebJob) {
      outputArr.forEach((item) => {
        item.projectId = id
      })
    }

    return outputArr
  } catch (err) {
    console.error(err)
    throw err
  }
}

const getShgAverageScoreV2 = async (
  sequelize,
  id,
  level,
  filterObj,
  hasFilter,
  isWebJob,
  context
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
    } = filterObj
    const shgScoreForLevel123 = await callStoredProcedure(
      context,
      sequelize,
      'usp_getshgscoreasperci',
      {
        id,
        level,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
        hasFilter,
      },
      isWebJob
    )
    return shgScoreForLevel123[0]
  } catch (error) {
    console.error(error)
    throw error
  }
}

const getPrioritizationDataForProgramLevelV2 = async (
  sequelize,
  id,
  level,
  filterObj,
  hasFilter,
  isWebJob,
  context = ''
) => {
  webjobAppInsightLogger.trackTrace({
    message: 'Get getPrioritizationDataForProgramLevelV2 data',
    id,
  })

  try {
    const shgScoreForLevel123 = await getShgAverageScoreV2(
      sequelize,
      id,
      level,
      filterObj,
      hasFilter,
      isWebJob,
      context
    )

    if (!shgScoreForLevel123.length) {
      return []
    }

    const {
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
    } = filterObj
    let influenceAndEmpSizeRes = await callStoredProcedure(
      context,
      sequelize,
      'usp_getInfluenceScoreAndEmpSizeByLevel',
      {
        id,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
        hasFilter,
      },
      isWebJob
    )

    if (!influenceAndEmpSizeRes.length) {
      return []
    }

    influenceAndEmpSizeRes = influenceAndEmpSizeRes[0]

    if (!influenceAndEmpSizeRes.length) {
      return []
    }

    const mergedArray = shgScoreForLevel123.map((obj1) => {
      const obj2 = influenceAndEmpSizeRes.find((obj2) => obj2.id === obj1.id)
      return { ...obj1, ...obj2 }
    })

    for (const iterator of mergedArray) {
      iterator.impact = +iterator.avgPPTScore.toFixed(2)
      iterator.influenceLevel = +iterator.influenceScore
      iterator.absoluteInfluenceScore = +iterator.absoluteInfluenceScore
      iterator.estimateNoOfEmployees = calcMidPointOfEstimateNoOfEmployees(
        iterator.estimateNoOfEmployees
      )
      iterator.averageCategoryScore = {
        peopleAvg: +iterator.avgPeopleScore.toFixed(2),
        processAvg: +iterator.avgProcessScore.toFixed(2),
        technologyAvg: +iterator.avgTechnologyScore.toFixed(2),
        personaIds: null,
        personaGroup: null,
      }

      iterator.significance =
        (iterator.absoluteInfluenceScore *
          constant.estimateMultiFactor[iterator.estimateNoOfEmployees]) /
        21
      delete iterator.avgPPTScore
      delete iterator.influenceScore
      delete iterator.avgPeopleScore
      delete iterator.avgProcessScore
      delete iterator.avgTechnologyScore
    }

    const result = mergedArray.reduce((acc, { level, rawChangeIntensity }) => {
      if (!acc[level]) {
        // Initialize min and max scores for the level
        acc[level] = { min: rawChangeIntensity, max: rawChangeIntensity }
      } else {
        // Update min and max scores for the level
        acc[level].min = Math.min(acc[level].min, rawChangeIntensity)
        acc[level].max = Math.max(acc[level].max, rawChangeIntensity)
      }
      return acc
    }, {})

    const standardDeviationAndMeanRes =
      await calcStandardDeviationAndMeanProgramLevel(mergedArray)

    for (const iterator1 of mergedArray) {
      let zSignificance = 0
      let normalizedChangeIntensity = 0
      if (iterator1.level == 1) {
        zSignificance =
          standardDeviationAndMeanRes.standardDeviation_L1 === 0
            ? 0
            : (iterator1.significance - standardDeviationAndMeanRes.mean_L1) /
            standardDeviationAndMeanRes.standardDeviation_L1

        normalizedChangeIntensity =
          result[1]?.min === result[1]?.max
            ? 0
            : (iterator1.rawChangeIntensity - result[1]?.min) /
            (result[1]?.max - result[1]?.min)
      } else if (iterator1.level == 2) {
        zSignificance =
          standardDeviationAndMeanRes.standardDeviation_L2 === 0
            ? 0
            : (iterator1.significance - standardDeviationAndMeanRes.mean_L2) /
            standardDeviationAndMeanRes.standardDeviation_L2

        normalizedChangeIntensity =
          result[2]?.min === result[2]?.max
            ? 0
            : (iterator1.rawChangeIntensity - result[2]?.min) /
            (result[2]?.max - result[2]?.min)
      } else if (iterator1.level == 3) {
        zSignificance =
          standardDeviationAndMeanRes.standardDeviation_L3 === 0
            ? 0
            : (iterator1.significance - standardDeviationAndMeanRes.mean_L3) /
            standardDeviationAndMeanRes.standardDeviation_L3

        normalizedChangeIntensity =
          result[3]?.min === result[3]?.max
            ? 0
            : (iterator1.rawChangeIntensity - result[3]?.min) /
            (result[3]?.max - result[3]?.min)
      } else {
        //Do nothing
      }
      iterator1.attentionScore = +(
        normalizedChangeIntensity +
        (zSignificance / 3) * (1 - normalizedChangeIntensity)
      ).toFixed(2)
    }
    return mergedArray
  } catch (err) {
    console.error(err)
    throw err
  }
}

const getPrioritizationDataForProgramLevelV3 = async (
  sequelize,
  id,
  level,
  filterObj,
  hasFilter,
  isWebJob,
  context = ''
) => {
  webjobAppInsightLogger.trackTrace({
    message: 'Get getPrioritizationDataForProgramLevelV3 data',
    id,
  })

  try {
    const shgScoreForLevel123 = await getShgAverageScoreV3(
      sequelize,
      id,
      level,
      filterObj,
      hasFilter,
      isWebJob,
      context
    )

    if (!shgScoreForLevel123.length) {
      return []
    }

    const {
      workstreams,
      orgUIds,
      baUIds,
      sbaUIds,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
    } = filterObj
    let influenceAndEmpSizeRes = await callStoredProcedure(
      context,
      sequelize,
      'usp_getInfluenceScoreAndEmpSizeByLevel_1_2_3_v5',
      {
        id,
        workstreams,
        orgUIds,
        baUIds,
        sbaUIds,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
        hasFilter,
      },
      isWebJob
    )

    if (!influenceAndEmpSizeRes.length) {
      return []
    }

    influenceAndEmpSizeRes = influenceAndEmpSizeRes[0]

    if (!influenceAndEmpSizeRes.length) {
      return []
    }

    const mergedArray = shgScoreForLevel123.map((obj1) => {
      const obj2 = influenceAndEmpSizeRes.find((obj2) => obj2.id === obj1.id)
      return { ...obj1, ...obj2 }
    })

    for (const iterator of mergedArray) {
      iterator.impact = +iterator.avgPPTScore.toFixed(2)
      iterator.influenceLevel = +iterator.influenceScore
      iterator.absoluteInfluenceScore = +iterator.absoluteInfluenceScore
      iterator.estimateNoOfEmployees = calcMidPointOfEstimateNoOfEmployees(
        iterator.estimateNoOfEmployees
      )
      iterator.averageCategoryScore = {
        peopleAvg: +iterator.avgPeopleScore.toFixed(2),
        processAvg: +iterator.avgProcessScore.toFixed(2),
        technologyAvg: +iterator.avgTechnologyScore.toFixed(2),
        personaIds: null,
        personaGroup: null,
      }

      iterator.significance =
        (iterator.absoluteInfluenceScore *
          constant.estimateMultiFactor[iterator.estimateNoOfEmployees]) /
        21
      delete iterator.avgPPTScore
      delete iterator.influenceScore
      delete iterator.avgPeopleScore
      delete iterator.avgProcessScore
      delete iterator.avgTechnologyScore
    }

    const result = mergedArray.reduce((acc, { level, rawChangeIntensity }) => {
      if (!acc[level]) {
        // Initialize min and max scores for the level
        acc[level] = { min: rawChangeIntensity, max: rawChangeIntensity }
      } else {
        // Update min and max scores for the level
        acc[level].min = Math.min(acc[level].min, rawChangeIntensity)
        acc[level].max = Math.max(acc[level].max, rawChangeIntensity)
      }
      return acc
    }, {})

    const standardDeviationAndMeanRes =
      await calcStandardDeviationAndMeanProgramLevel(mergedArray)

    for (const iterator1 of mergedArray) {
      let zSignificance = 0
      let normalizedChangeIntensity = 0
      if (iterator1.level == 1) {
        zSignificance =
          standardDeviationAndMeanRes.standardDeviation_L1 === 0
            ? 0
            : (iterator1.significance - standardDeviationAndMeanRes.mean_L1) /
            standardDeviationAndMeanRes.standardDeviation_L1

        normalizedChangeIntensity =
          result[1]?.min === result[1]?.max
            ? 0
            : (iterator1.rawChangeIntensity - result[1]?.min) /
            (result[1]?.max - result[1]?.min)
      } else if (iterator1.level == 2) {
        zSignificance =
          standardDeviationAndMeanRes.standardDeviation_L2 === 0
            ? 0
            : (iterator1.significance - standardDeviationAndMeanRes.mean_L2) /
            standardDeviationAndMeanRes.standardDeviation_L2

        normalizedChangeIntensity =
          result[2]?.min === result[2]?.max
            ? 0
            : (iterator1.rawChangeIntensity - result[2]?.min) /
            (result[2]?.max - result[2]?.min)
      } else if (iterator1.level == 3) {
        zSignificance =
          standardDeviationAndMeanRes.standardDeviation_L3 === 0
            ? 0
            : (iterator1.significance - standardDeviationAndMeanRes.mean_L3) /
            standardDeviationAndMeanRes.standardDeviation_L3

        normalizedChangeIntensity =
          result[3]?.min === result[3]?.max
            ? 0
            : (iterator1.rawChangeIntensity - result[3]?.min) /
            (result[3]?.max - result[3]?.min)
      } else {
        //Do nothing
      }
      iterator1.attentionScore = +(
        normalizedChangeIntensity +
        (zSignificance / 3) * (1 - normalizedChangeIntensity)
      ).toFixed(2)
    }
    return mergedArray
  } catch (err) {
    console.error(err)
    throw err
  }
}

const getShgAverageScoreV3 = async (
  sequelize,
  id,
  level,
  filterObj,
  hasFilter,
  isWebJob,
  context
) => {
  try {
    const {
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      orgUIds,
      baUIds,
      sbaUIds,
      bph1,
      bph2,
      bph3,
    } = filterObj
    const shgScoreForLevel123 = await callStoredProcedure(
      context,
      sequelize,
      'usp_getshgscoreasperci_v5',
      {
        id,
        level,
        workstreams,
        stakeholders,
        orgUIds,
        baUIds,
        sbaUIds,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
        hasFilter,
      },
      isWebJob
    )
    return shgScoreForLevel123[0]
  } catch (error) {
    console.error(error)
    throw error
  }
}

const getStakeholderAvgScoreAsPerCIV5 = async (
  sequelize,
  id,
  level,
  filterObj,
  hasFilter,
  isWebJob,
  context = ''
) => {
  webjobAppInsightLogger.trackTrace({
    message: 'Get Stakeholder Avg Score As Per CI v5',
    id,
    level,
  })

  try {
    const sqlQueryRes = await getShgAverageScoreV3(
      sequelize,
      id,
      level,
      filterObj,
      hasFilter,
      isWebJob,
      context
    )

    if (!sqlQueryRes.length) {
      return []
    }

    const getShgObj = {}
    const shgMap = new Map()
    const shgPerceptionCountObj = {}
    for (const record of sqlQueryRes) {
      const avg = (record.People + record.Process + record.Technology) / 3
      const key = `${record.Level04UId}`
      if (shgPerceptionCountObj[`${record.Level04UId}`]) {
        ++shgPerceptionCountObj[`${record.Level04UId}`][
          `${record.PerceptionOfChange}`
        ]
      } else {
        shgPerceptionCountObj[`${record.Level04UId}`] = {
          Neutral:
            record.PerceptionOfChange === constant.Perception_Of_Change_Neutral
              ? 1
              : 0,
          Positive:
            record.PerceptionOfChange === constant.Perception_Of_Change_Positive
              ? 1
              : 0,
          Negative:
            record.PerceptionOfChange === constant.Perception_Of_Change_Negative
              ? 1
              : 0,
          TBD:
            record.PerceptionOfChange === constant.Perception_Of_Change_TBD
              ? 1
              : 0,
        }
      }
      if (getShgObj[key]) {
        getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
        getShgObj[key].count = getShgObj[key].count + 1
      } else {
        shgMap.set(
          record.Level04UId,
          `${record.Name}|||${record.InfluenceLevel}`
        )
        getShgObj[key] = {
          totalAvg: avg,
          count: 1,
          name: record.Name,
          influenceLevel: record.InfluenceLevel,
          estimateNumberOfEmployees: record.EstimateNoOfEmployees,
          significance:
            (constant.estimateMultiFactor[record.EstimateNoOfEmployees] *
              record.InfluenceLevel) /
            21,
        }
      }
    }

    const totalAvgs = Object.values(getShgObj).map((item) => item.totalAvg)
    const MAX_TOTAL_AVG = Math.max(...totalAvgs)
    const MIN_TOTAL_AVG = Math.min(...totalAvgs)

    const standardDeviationAndMeanRes =
      await calcStandardDeviationAndMean(getShgObj)

    for (const key of Object.keys(getShgObj)) {
      const significance = getShgObj[key].significance
      const zSignificance =
        standardDeviationAndMeanRes.standardDeviation === 0
          ? 0
          : (significance - standardDeviationAndMeanRes.mean) /
          standardDeviationAndMeanRes.standardDeviation
      getShgObj[key].zSignificance = zSignificance
      const CINormalization =
        MIN_TOTAL_AVG === MAX_TOTAL_AVG
          ? 0
          : (getShgObj[key].totalAvg - MIN_TOTAL_AVG) /
          (MAX_TOTAL_AVG - MIN_TOTAL_AVG)
      getShgObj[key].attentionScore = Number.parseFloat(
        (
          CINormalization +
          (getShgObj[key].zSignificance / 3) * (1 - CINormalization)
        ).toFixed(4)
      )
    }
    const outputArr = []
    for (const [key, value] of shgMap) {
      outputArr.push({
        id: key,
        name: value.split('|||')[0],
        influenceLevel: getShgObj[key].influenceLevel,
        estimateNumberOfEmployees:
          getShgObj[key].estimateNumberOfEmployees === constant.TBD
            ? constant.DEFAULT_TBD_SIZE
            : getShgObj[key].estimateNumberOfEmployees,
        impact: Number.parseFloat(
          (getShgObj[key].totalAvg / getShgObj[key].count).toFixed(2)
        ),
        attentionScore: getShgObj[key].attentionScore,
      })
    }
    if (isWebJob) {
      outputArr.forEach((item) => {
        item.projectId = id
      })
    }

    return outputArr
  } catch (err) {
    console.error(err)
    throw err
  }
}

// version3
const getAverageCategoryScoreV3 = async (
  sequelize,
  projectIds,
  filteredStringObj,
  isWebJob,
  context = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Get Average Category Score v3',
      id: projectIds,
    })
    const { workstreams, stakeholders, orgUIds, baUIds, sbaUIds, location1, location2, location3, bph1, bph2, bph3 } = filteredStringObj
    let rs = await callStoredProcedure(
      context,
      sequelize,
      'usp_getpptscorebyprojectuid',
      {
        projectIds,
        workstreams,
        stakeholders,
        orgUIds,
        baUIds,
        sbaUIds,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )
    rs = rs[0]

    if (!rs.length) {
      return []
    }

    const res = []
    if (rs.length > 0) {
      for (const obj of rs) {
        res.push({
          stakeholderID: obj.stakeholderID,
          stakeholderGroupName: obj.stakeholderGroupName,
          peopleAvg: obj.peopleAvg,
          technologyAvg: obj.techAvg,
          processAvg: obj.processAvg,
          personaIds: obj.personaIds,
          personaGroup: obj.personaGroup,
        })
      }
    }
    return res
  } catch (err) {
    throw new InternalError(err)
  }
}

// version 3
const getPersonaDataV3 = async (
  sequelize,
  projectIds,
  filteredStringObj,
  averageCategoryScoreObj,
  isWebJob,
  context = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Get Persona Data v3',
      id: projectIds,
    })

    const { workstreams, stakeholders, location1, location2, location3, bph1, bph2, bph3, orgUIds, baUIds, sbaUIds } = filteredStringObj
    let rs = await callStoredProcedure(
      context,
      sequelize,
      'usp_getstakeholderpersona_v2',
      {
        projectIds,
        orgUIds,
        baUIds,
        sbaUIds,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )

    rs = rs[0]

    let sumImpactTotal = 0
    rs.forEach((obj) => {
      sumImpactTotal += obj.impactTotal
      obj.significance =
        (constant.estimateMultiFactor[obj.EstimateNoOfEmployees] *
          obj.InfluenceLevel) /
        21
    })
    const meanSignificance =
      rs.reduce((sum, obj) => sum + obj.significance, 0) / rs.length
    const squaredDifferences = rs.map((val) =>
      Math.pow(val.significance - meanSignificance, 2)
    )
    const variance =
      rs.length == 1 && squaredDifferences[0] == 0
        ? 0
        : rs.reduce(
          (sum, obj) =>
            sum + Math.pow(obj.significance - meanSignificance, 2),
          0
        ) /
        (rs.length - 1)
    const standardDeviation = Math.sqrt(variance)

    for (const obj of rs) {
      obj.zSignificance =
        standardDeviation === 0
          ? 0
          : (obj.significance - meanSignificance) / standardDeviation
      obj.attentionScore = calculatePriorityScore(
        sumImpactTotal,
        obj.impactTotal,
        obj.zSignificance
      )
    }

    const res = []

    if (rs.length > 0) {
      const personeObjMap = new Map() // personaId is key - whole object is value
      const personaShgMap = new Map() // personaId is key - list of shg is value

      for (const oneRecord of rs) {
        if (oneRecord) {
          await mapPersonaWithObj(personeObjMap, oneRecord)
          await mapPersonaWithShgId(personaShgMap, oneRecord)
        }
      }

      //  calculation with individual persona id with impact score and influence number
      for (const [key, value] of personeObjMap.entries()) {
        let influenceSum = 0
        let impactSum = 0
        let influenceLevel = null
        let totalAttention = 0

        // calculating the total influence score
        const uniqueInfluenceMap = new Map()
        let influenceCount = 0
        value.forEach((element) => {
          const influenceScore = uniqueInfluenceMap.get(element.Level04UId)
          if (!influenceScore) {
            uniqueInfluenceMap.set(element.Level04UId, element.InfluenceLevel)
            influenceSum = influenceSum + element.InfluenceLevel
            influenceCount++
          }
        })

        value.forEach((element) => {
          impactSum = impactSum + element.score
          totalAttention += element.attentionScore
        })

        const influenceAvg = Number.parseFloat(
          influenceSum / influenceCount
        ).toFixed(2)
        const impactAvg = Number.parseFloat(
          (impactSum / value.length).toFixed(2)
        )
        influenceLevel = Number.parseFloat(influenceAvg)

        if (isWebJob) {
          // influence if block -- Low(1-1.67),Medium(1.68-2.33),High(2.34-3) PERSONA_INFLUENCE_VALUE
          if (
            influenceAvg >= constant.PERSONA_INFLUENCE_VALUE.LOW1 &&
            influenceAvg <= constant.PERSONA_INFLUENCE_VALUE.LOW2
          ) {
            influenceLevel = constant.Impact_Category_Low
          } else if (
            influenceAvg >= constant.PERSONA_INFLUENCE_VALUE.MEDIUM1 &&
            influenceAvg <= constant.PERSONA_INFLUENCE_VALUE.MEDIUM2
          ) {
            influenceLevel = constant.Impact_Category_Medium
          } else if (
            influenceAvg >= constant.PERSONA_INFLUENCE_VALUE.HIGH1 &&
            influenceAvg <= constant.PERSONA_INFLUENCE_VALUE.HIGH2
          ) {
            influenceLevel = constant.Impact_Category_High
          }
        }
        // ......getting the category score..........//
        const averageCategoryScore = await getPersonaCategoryWiseScore(
          key,
          personaShgMap,
          averageCategoryScoreObj
        )

        // ..... preparing the response.....//
        const estimateNumberOfEmployees =
          await mapPersonaEstimateNumberOfEmployees(value)

        res.push({
          id: value[0].Level04PersonaMapUId,
          name: key,
          influenceLevel,
          impact: impactSum,
          attentionScore: Number.parseFloat(
            (totalAttention / value.length).toFixed(4)
          ),
          averageCategoryScore,
          estimateNumberOfEmployees,
          personaAverage: impactAvg,
        })
      }
    }
    const impactValues = res.map((element) => element.impact);
    const peopleValues = res.map((element) => element.averageCategoryScore.peopleAvg);
    const processValues = res.map((element) => element.averageCategoryScore.processAvg);
    const technologyValues = res.map((element) => element.averageCategoryScore.technologyAvg);
    const minImpact = Math.min(...impactValues);
    const maxImpact = Math.max(...impactValues);
    const minPeople = Math.min(...peopleValues);
    const maxPeople = Math.max(...peopleValues);
    const minProcess = Math.min(...processValues);
    const maxProcess = Math.max(...processValues);
    const minTechnology = Math.min(...technologyValues);
    const maxTechnology = Math.max(...technologyValues);
    res.forEach((element) => {
      const impactVal = (minImpact == maxImpact) ? 2.5
      :  parseFloat(Number.parseFloat((((element.impact - minImpact)/(maxImpact - minImpact))*5).toFixed(2)));
      element.impact = impactVal;
      element.averageCategoryScore.peopleAvg = (minPeople == maxPeople) ? 2.5
      :  parseFloat(Number.parseFloat((((element.averageCategoryScore.peopleAvg - minPeople)/(maxPeople - minPeople))*5).toFixed(2)));
      element.averageCategoryScore.processAvg = (minProcess == maxProcess) ? 2.5
      :  parseFloat(Number.parseFloat((((element.averageCategoryScore.processAvg - minProcess)/(maxProcess - minProcess))*5).toFixed(2)));
      element.averageCategoryScore.technologyAvg = (minPeople == maxTechnology) ? 2.5
      :  parseFloat(Number.parseFloat((((element.averageCategoryScore.technologyAvg - minTechnology)/(maxTechnology - minTechnology))*5).toFixed(2)));
      if (isWebJob) {
        // Impact if block -- No impact (0), Low (0.01- 2), Medium (2.01 - 3), High (3.01 -5) PERSONA_IMPACT_VALUE
        if (impactVal == constant.PERSONA_IMPACT_VALUE.NO_IMPACT) {
          element.impact = constant.Impact_Category_NoImpact
        } else if (
          impactVal >= constant.PERSONA_IMPACT_VALUE.LOW1 &&
          impactVal <= constant.PERSONA_IMPACT_VALUE.LOW2
        ) {
          element.impact = constant.Impact_Category_Low
        } else if (
          impactVal >= constant.PERSONA_IMPACT_VALUE.MEDIUM1 &&
          impactVal <= constant.PERSONA_IMPACT_VALUE.MEDIUM2
        ) {
          element.impact = constant.Impact_Category_Medium
        } else if (
          impactVal >= constant.PERSONA_IMPACT_VALUE.HIGH1 &&
          impactVal <= constant.PERSONA_IMPACT_VALUE.HIGH2
        ) {
          element.impact = constant.Impact_Category_High
        }
      }
    });
    return res
  } catch (err) {
    throw new InternalError(err)
  }
}

const getPersonaDataV4 = async (
  sequelize,
  projectIds,
  filteredStringObj,
  isWebJob,
  context = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Get Persona Data v4',
      id: projectIds,
    })

    const { workstreams, stakeholders, location1, location2, location3, bph1, bph2, bph3, orgUIds, baUIds, sbaUIds } = filteredStringObj
    const [rs] = await callStoredProcedure(
      context,
      sequelize,
      'usp_getciPersonaHeatmapSummaryTable',
      {
        level: 'PROJECT',
        id: projectIds,
        level1: orgUIds,
        level2: baUIds,
        level3: sbaUIds,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )

    const personaSize = await GetPersonaSizeAndInfluence( sequelize,
      projectIds,
      filteredStringObj,
      isWebJob,
      context = '')

  const  finalResult =[]
  rs.map((element) => {
    return finalResult.push({
      id: element.id,
      name: element.name,
      impact:parseFloat(element.totalciavg.toFixed(2)),
      influenceLevel: personaSize.find((item) => item.name === element.name)?.influenceLevel,
      attentionScore: 0, // no need to calculate as we are not using in response
      estimateNumberOfEmployees: personaSize.find((item) => item.name === element.name)?.estimateNumberOfEmployees,
      personaAverage : parseFloat(element.totalciavg.toFixed(2)),
      averageCategoryScore: {
        peopleAvg: parseFloat(element.peopleaverage.toFixed(2)),
        processAvg: parseFloat(element.processaverage.toFixed(2)),
        technologyAvg: parseFloat(element.technologyaverage.toFixed(2))
      }
    })
  })
    return finalResult
  } catch (err) {
    throw new InternalError(err)
  }
}

const GetPersonaSizeAndInfluence = async (
  sequelize,
  projectIds,
  filteredStringObj,
  isWebJob,
  context = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'GetPersonaSizeAndInfluence',
      id: projectIds,
    })

    const { workstreams, stakeholders, location1, location2, location3, bph1, bph2, bph3, orgUIds, baUIds, sbaUIds } = filteredStringObj
    let [rs] = await callStoredProcedure(
      context,
      sequelize,
      'usp_getstakeholderpersona_SI',
      {
        projectIds,
        orgUIds,
        baUIds,
        sbaUIds,
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      },
      isWebJob
    )
    const res = []

    if (rs.length > 0) {
      const personeObjMap = new Map() // personaId is key - whole object is value
      const personaShgMap = new Map() // personaId is key - list of shg is value

      for (const oneRecord of rs) {
        if (oneRecord) {
          await mapPersonaWithObj(personeObjMap, oneRecord)
          await mapPersonaWithShgId(personaShgMap, oneRecord)
        }
      }

      //  calculation with individual persona id with impact score and influence number
      for (const [key, value] of personeObjMap.entries()) {

        let influenceSum = 0
        let influenceLevel = null

         // calculating the total influence score
         const uniqueInfluenceMap = new Map()
         let influenceCount = 0
         value.forEach((element) => {
           const influenceScore = uniqueInfluenceMap.get(element.Level04UId)
           if (!influenceScore) {
             uniqueInfluenceMap.set(element.Level04UId, element.InfluenceLevel)
             influenceSum = influenceSum + element.InfluenceLevel
             influenceCount++
           }
         })

         const influenceAvg = Number.parseFloat(
          influenceSum / influenceCount
        ).toFixed(2)
       
        influenceLevel = Number.parseFloat(influenceAvg)
        const estimateNumberOfEmployees =
          await mapPersonaEstimateNumberOfEmployees(value)

        res.push({
          name: key,
          estimateNumberOfEmployees,
          influenceLevel
        })
      }
    }
    return res
  } catch (err) {
    throw new InternalError(err)
  }
}

module.exports = {
  findMostOrLeastImpactedStakeholderV2,
  getImpactedStakeholderDataV3,
  getAverageCategoryScore,
  getAverageCategoryScoreV2,
  getStakeholderAvgScoreAsPerCI,
  getStakeholderAvgScoreAsPerCIV2,
  getOutputForStakeholderPrioritizationV2,
  getOutputForStakeholderPrioritization,
  getImpactedStakeholderDataV2,
  totalNoOfStakeholderGroups,
  totalNoOfStakeholderGroupsV2,
  impactedStakeholder,
  getPersonaDataV2,
  getPersonaData,
  getStakeholderAvgScoreAsPerCIV3,
  getPrioritizationDataForProgramLevel,
  getStakeholderAvgScoreAsPerCIV4,
  getPrioritizationDataForProgramLevelV2,
  getPrioritizationDataForProgramLevelV3,
  getStakeholderAvgScoreAsPerCIV5,
  getAverageCategoryScoreV3,
  getPersonaDataV3,
  getPersonaDataV4
}