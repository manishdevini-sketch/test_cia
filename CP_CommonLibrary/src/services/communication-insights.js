const constant = require('../enum/constant')
const {
  callStoredProcedure,
  callStoredProcedureMsSQL,
} = require('../db-utils/call-stored-procedure')
const { webjobAppInsightLogger } = require('../webjobAppInsightLogger')
const { isEmpty, cloneDeep, orderBy } = require('lodash')
const { stringify } = require('./utils/utils')

/**
 * function to get fatigue communication
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @returns
 */
const getFatigueCommunication = async (id, level, sequelize, ctx = '') => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getFatigueCommunication',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getfaitguecommunications',
      {
        ID: id,
        Level: level,
      }
    )

    if (!result.length) {
      return null
    }

    const fatigueCountMap = new Map()
    const response = {
      highestFatigue: {},
      top5FatigueShg: [],
    }

    const fatigueRes = await fatigueCommLogic(
      id,
      level,
      result,
      fatigueCountMap,
      response,
      sequelize
    )
    webjobAppInsightLogger.trackTrace({
      message: 'Completed getFatigueCommunication',
      id,
      level,
    })

    return fatigueRes == null ||
      fatigueRes.highestFatigue.stakeholderGroupName == undefined
      ? null
      : { label: fatigueRes.highestFatigue.stakeholderGroupName }
  } catch (error) {
    error.message =
      '{funcname:getFatigueCommunication,message:' + stringify(error) + '}'
    throw error
  }
}

const fatigueCommLogic = async (
  id,
  level,
  result,
  fatigueCountMap,
  response,
  sequelize
) => {
  try {
    if (result.length > 0) {
      for (const record of result) {
        if (record) {
          const fatigueObjList = fatigueCountMap.get(record.fatigue_count) || []
          fatigueObjList.push(record)
          fatigueCountMap.set(record.fatigue_count, fatigueObjList)
        }
      }

      // .... sorted map in reverse order to get highest fatigue count.....//
      const sortedDFatigueCountMap = new Map(
        [...fatigueCountMap].sort((a, b) => b[0] - a[0])
      )
      const [fatigueCount] = sortedDFatigueCountMap.keys()
      const highestFatigueCountList = sortedDFatigueCountMap.get(fatigueCount)
      // ....implement top 5 fatigue..//
      const top5FatigueData = await top5Fatigue(sortedDFatigueCountMap)

      //    check the duplicacy of highestFatigueCountList

      if (fatigueCount > 2) {
        if (highestFatigueCountList.length == 0) {
          result = result.sort((a, b) =>
            a.StakeholderGroupName.localeCompare(b.StakeholderGroupName)
          )
          response.highestFatigue.stakeholderGroupId = result[0].StakeholderID
          response.highestFatigue.stakeholderGroupName =
            result[0].StakeholderGroupName
        }
        if (highestFatigueCountList.length >= 2) {
          // call firstTieBreaker condition
          const record = await firstTieBreakerCondition(
            result,
            id,
            level,
            sequelize
          )

          if (record == null) {
            response.highestFatigue.stakeholderGroupId =
              highestFatigueCountList[0].StakeholderID
            response.highestFatigue.stakeholderGroupName =
              highestFatigueCountList[0].StakeholderGroupName
            response.top5FatigueShg = Array.from(top5FatigueData)[0]
            return response
          }

          if (record.length > 0) {
            for (const obj of record) {
              response.highestFatigue.stakeholderGroupId = obj.stakeHolderId
              response.highestFatigue.stakeholderGroupName = obj.stakeHolderName
            }
          }
        } else if (highestFatigueCountList.length > 0) {
          for (const obj of highestFatigueCountList) {
            response.highestFatigue.stakeholderGroupId = obj.StakeholderID
            response.highestFatigue.stakeholderGroupName =
              obj.StakeholderGroupName
          }
        }
      }
      response.top5FatigueShg = Array.from(top5FatigueData)
    }
    return response
  } catch (error) {
    error.message =
      '{funcname:fatigueCommLogic,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 *
 * @param {*} fatigueCountMap stakeholder comms map
 * @returns
 */
const top5Fatigue = async (fatigueCountMap) => {
  try {
    const top5Obj = []
    for (const [, value] of fatigueCountMap.entries()) {
      for (const singleObj of value) {
        if (top5Obj.length < 5) {
          const found = top5Obj.find(
            (e) => e.stakeholderGroupId === singleObj.StakeholderID
          )
          if (!found) {
            top5Obj.push({
              stakeholderGroupId: singleObj.StakeholderID,
              stakeholderGroupName: singleObj.StakeholderGroupName,
            })
          }
        }
      }
    }
    return top5Obj
  } catch (error) {
    error.message = '{funcname:top5Fatigue,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 *
 * @param {*} rs stakeholder array of object
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @returns
 */
const firstTieBreakerCondition = async (rs, id, level, sequelize) => {
  try {
    const firstTieBreakerResponse = []
    const shgCountMap = new Map()

    const shgCommMapCount = rs.reduce(function (prev, cur) {
      prev[cur.StakeholderID] = (prev[cur.StakeholderID] || 0) + 1
      return prev
    }, {})

    for (const [shgId, shgIdCount] of Object.entries(shgCommMapCount)) {
      const shgIdList = shgCountMap.get(shgIdCount)
      if (!shgIdList) {
        const shgArr = []
        shgArr.push(shgId)
        shgCountMap.set(shgIdCount, shgArr)
      } else {
        shgIdList.push(shgId)
        shgCountMap.set(shgIdCount, shgIdList)
      }
    }

    const sortedShgCountMap = new Map(
      [...shgCountMap].sort((a, b) => b[0] - a[0])
    )
    const [firstKey] = sortedShgCountMap.keys()
    const highestShgIdsCountList = sortedShgCountMap.get(firstKey)

    if (highestShgIdsCountList.length > 1) {
      // call SecondTieBreaker
      return await secondTieBreakerCondition(
        id,
        level,
        highestShgIdsCountList,
        sequelize
      )
    } else {
      for (const val of highestShgIdsCountList) {
        const obj = rs.find((o) => o.StakeholderID == val)
        if (obj) {
          firstTieBreakerResponse.push({
            stakeHolderId: obj.StakeholderID,
            stakeHolderName: obj.StakeholderGroupName,
          })
        }
      }
    }
    return firstTieBreakerResponse
  } catch (error) {
    error.message =
      '{funcname:firstTieBreakerCondition,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 *
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @param {*} ShgIds stakeholder id array
 * @returns
 */
const secondTieBreakerCondition = async (id, level, ShgIds, sequelize) => {
  try {
    const result = await getTieBreakerData(id, level, ShgIds, sequelize)

    if (isEmpty(result)) {
      return null
    }
    const { projectIdSet, shgMap, getShgObj } = result
    const outputArr = []
    if (level === constant.Ids_Level_Program) {
      for (const [key, value] of shgMap) {
        let totVal = 0

        for (const project of Array.from(projectIdSet)) {
          if (getShgObj[`${project}-${key}`]) {
            totVal +=
              getShgObj[`${project}-${key}`].totalAvg /
              getShgObj[`${project}-${key}`].count
          }
        }
        outputArr.push({
          stakeHolderId: key,
          stakeHolderName: value,
          stakeHolderAverage: totVal / Array.from(projectIdSet).length,
        })
      }
    } else {
      for (const [key, value] of shgMap) {
        outputArr.push({
          stakeHolderId: key,
          stakeHolderName: value,
          stakeHolderAverage: getShgObj[key].totalAvg / getShgObj[key].count,
        })
      }
    }

    return outputArr.reduce((accumulator, currentValue) => {
      if (accumulator.stakeHolderAverage < currentValue.stakeHolderAverage) {
        return [accumulator]
      } else if (
        accumulator.stakeHolderAverage == currentValue.stakeHolderAverage
      ) {
        return [
          {
            stakeHolderId: accumulator.stakeHolderId,
            stakeHolderName: accumulator.stakeHolderName,
            stakeHolderAverage: accumulator.stakeHolderAverage,
          },
        ]
      } else {
        return [currentValue]
      }
    }, [])
  } catch (err) {
    err.message =
      '{funcname:secondTieBreakerCondition,message:' + stringify(err) + '}'
    throw err
  }
}

/**
 *
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @param {*} ShgIds stakeholder id array
 * @returns
 */
const getTieBreakerData = async (id, level, ShgIds, sequelize) => {
  try {
    const [result] = await sequelize.query(
      'EXEC [usp_gettiebreakerdata] @ID=:id, @Level=:level, @Level04IdArray=:ShgIds',
      {
        replacements: {
          id,
          level,
          ShgIds:
            Array.isArray(ShgIds) && ShgIds.length > 0
              ? ShgIds.join(',')
              : ShgIds,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )

    if (!result.length) {
      return null
    }
    const getShgObj = {}
    const projectIdSet = new Set()
    const shgMap = new Map()
    for (const record of result) {
      const avg = (record.People + record.Process + record.Technology) / 3
      const ciriskscore = record.RiskLevelScore * record.RiskLikelihoodScore

      const key =
        level === constant.Ids_Level_Program
          ? `${record.ProjectID}-${record.StakeholderID}`
          : `${record.StakeholderID}`

      if (getShgObj[key]) {
        getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
        getShgObj[key].count = getShgObj[key].count + 1
        getShgObj[key].ciriskscoresum =
          getShgObj[key].ciriskscoresum + ciriskscore
        getShgObj[key].ciriskscorecount = getShgObj[key].ciriskscorecount + 1
      } else {
        projectIdSet.add(record.ProjectID)
        shgMap.set(record.StakeholderID, record.StakeholderGroupName)
        getShgObj[key] = {
          totalAvg: avg,
          count: 1,
          name: record.StakeholderGroupName,
          influence_level: record.InfluenceLevel,
          ciriskscoresum: ciriskscore,
          ciriskscorecount: 1,
        }
      }
    }
    return {
      projectIdSet,
      shgMap,
      getShgObj,
    }
  } catch (error) {
    error.message =
      '{funcname:getTieBreakerData,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 *
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @param {*} ShgIds stakeholder id array
 * @returns
 */
const getTieBreakerDataUpdatedLogic = async (id, level, ShgIds, sequelize) => {
  try {
    const [result] = await sequelize.query(
      'EXEC [usp_gettiebreakerdata] @ID=:id, @Level=:level, @Level04IdArray=:ShgIds',
      {
        replacements: {
          id,
          level,
          ShgIds:
            Array.isArray(ShgIds) && ShgIds.length > 0
              ? ShgIds.join(',')
              : ShgIds,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )

    if (!result.length) {
      return null
    }
    const getShgObj = {}
    const projectIdSet = new Set()
    const shgMap = new Map()
    for (const record of result) {
      const avg = (record.People + record.Process + record.Technology) / 3
      const ciriskscore = record.RiskLevelScore * record.RiskLikelihoodScore

      const key =
        level === constant.Ids_Level_Program
          ? `${record.ProjectID}-${record.StakeholderID}`
          : `${record.StakeholderID}`

      if (getShgObj[key]) {
        getShgObj[key].totalAvgSum = getShgObj[key].totalAvgSum + avg
        getShgObj[key].ciriskscoresum =
          getShgObj[key].ciriskscoresum + ciriskscore
      } else {
        projectIdSet.add(record.ProjectID)
        shgMap.set(record.StakeholderID, record.StakeholderGroupName)
        getShgObj[key] = {
          totalAvgSum: avg,
          name: record.StakeholderGroupName,
          influence_level: record.InfluenceLevel,
          ciriskscoresum: ciriskscore,
        }
      }
    }
    return {
      projectIdSet,
      shgMap,
      getShgObj,
    }
  } catch (error) {
    error.message =
      '{funcname:getTieBreakerData,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * function to get most delayed communication
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @returns
 */
const getMostDelayedCommunication = async (id, level, sequelize, ctx = '') => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getMostDelayedCommunication',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getoverduecommunications',
      {
        ID: id,
        Level: level,
      }
    )
    if (isEmpty(result)) {
      return null
    }

    let response = await mostDelayedCommLogic(id, level, result, sequelize)

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getMostDelayedCommunication with tie breaker',
      id,
      level,
    })
    response =
      response?.length > 1
        ? response.sort((a, b) => a.label.localeCompare(b.label))
        : response
    return response == null
      ? null
      : response.map((item) => ({
          label: item.Title,
          daysOverDue: item.DaysOverDue,
        }))
  } catch (error) {
    error.message =
      '{funcname:getMostDelayedCommunication,message:' + stringify(error) + '}'
    throw error
  }
}

const mostDelayedCommLogic = async (id, level, result, sequelize) => {
  try {
    for (const item of result) {
      item.StakeholderID = item.StakeholderID.split(',')
    }
    if (result.length === 1) {
      return result
    }

    result = result.sort((a, b) => a.Title.localeCompare(b.Title))
    let tieBreakerResult = await tieBreakerFunctionUpdated(
      id,
      level,
      result,
      sequelize
    )

    if (tieBreakerResult != null && tieBreakerResult.length > 0) {
      tieBreakerResult = tieBreakerResult.sort((a, b) =>
        a.Title.localeCompare(b.Title)
      )
      return [tieBreakerResult[0]]
    } else {
      return null
    }
  } catch (error) {
    error.message =
      '{funcname:mostDelayedCommLogic,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @param {*} nearestFutreDateRecordsArr upcomingCommunication data array
 * @returns
 */
const tieBreakerFunction = async (
  id,
  level,
  nearestFutreDateRecordsArr,
  sequelize
) => {
  try {
    const tiebreaker1Arr = []
    const tiebreaker2Arr = []
    let commsAvg = []
    let communicationAvg
    let communicationrsavg
    for (const item of nearestFutreDateRecordsArr) {
      const result = await getTieBreakerData(
        id,
        level,
        item.StakeholderID,
        sequelize
      )

      if (isEmpty(result)) {
        return null
      }
      const { projectIdSet, shgMap, getShgObj } = result

      const outputArr = []
      if (level === constant.Ids_Level_Program) {
        for (const [key, value] of shgMap) {
          let totVal = 0
          let totalrs = 0
          for (const project of Array.from(projectIdSet)) {
            if (getShgObj[`${project}-${key}`]) {
              totVal +=
                getShgObj[`${project}-${key}`].totalAvg /
                getShgObj[`${project}-${key}`].count
              totalrs +=
                getShgObj[`${project}-${key}`].ciriskscoresum /
                getShgObj[`${project}-${key}`].ciriskscorecount
            }
          }
          outputArr.push({
            stakeHolderId: key,
            stakeHolderName: value?.split('|||')?.[0] || value,
            stakeHolderAverage: totVal / Array.from(projectIdSet).length,
            stakeHolderRiskScore: totalrs / Array.from(projectIdSet).length,
          })
        }
      } else {
        for (const [key, value] of shgMap) {
          outputArr.push({
            stakeHolderId: key,
            stakeHolderName: value?.split('|||')?.[0] || value,
            stakeHolderAverage: getShgObj[key].totalAvg / getShgObj[key].count,
            stakeHolderRiskScore:
              getShgObj[key].ciriskscoresum / getShgObj[key].ciriskscorecount,
          })
        }
      }
      communicationAvg =
        outputArr.reduce(
          (sum, stakeHolder) => sum + stakeHolder.stakeHolderAverage,
          0
        ) / outputArr.length
      communicationrsavg =
        outputArr.reduce(
          (sum, stakeHolder) => sum + stakeHolder.stakeHolderRiskScore,
          0
        ) / outputArr.length

      commsAvg.push({
        CommunicationID: item.CommunicationID,
        Title: item.Title,
        DaysOverDue: item.DaysOverDue,
        CommunicationAverage: communicationAvg,
        CommunicationAvgRiskScore: communicationrsavg,
      })
    }

    commsAvg = commsAvg.sort((a, b) => b.Title.localeCompare(a.Title))
    const highestcommsAvg = commsAvg.reduce((accumulator, currentValue) => {
      return accumulator.CommunicationAverage >
        currentValue.CommunicationAverage
        ? accumulator
        : currentValue
    })
    for (const val of commsAvg) {
      if (val.CommunicationAverage == highestcommsAvg.CommunicationAverage) {
        tiebreaker1Arr.push({
          CommunicationID: val.CommunicationID,
          Title: val.Title,
          DaysOverDue: val.DaysOverDue,
          CommunicationAverage: val.CommunicationAverage,
          CommunicationAvgRiskScore: val.CommunicationAvgRiskScore,
        })
      }
    }

    if (tiebreaker1Arr.length === 1) {
      return tiebreaker1Arr
    } else {
      const highesCommunicationAvgRiskScore = tiebreaker1Arr.reduce(
        (accumulator, currentValue) => {
          return accumulator.CommunicationAvgRiskScore >
            currentValue.CommunicationAvgRiskScore
            ? accumulator
            : currentValue
        }
      )
      for (const val of tiebreaker1Arr) {
        if (
          val.CommunicationAvgRiskScore ==
          highesCommunicationAvgRiskScore.CommunicationAvgRiskScore
        ) {
          tiebreaker2Arr.push({
            CommunicationID: val.CommunicationID,
            Title: val.Title,
            DaysOverDue: val.DaysOverDue,
            CommunicationAverage: val.CommunicationAverage,
            CommunicationAvgRiskScore: val.CommunicationAvgRiskScore,
            TieBreaker: 'This is from tiebreaker2',
          })
        }
      }
      return tiebreaker2Arr
    }
  } catch (error) {
    error.message =
      '{funcname:tieBreakerFunction,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @param {*} nearestFutreDateRecordsArr upcomingCommunication data array
 * @returns
 */
const tieBreakerFunctionUpdated = async (
  id,
  level,
  nearestFutreDateRecordsArr,
  sequelize
) => {
  try {
    const tiebreaker1Arr = []
    const tiebreaker2Arr = []
    const commsAvg = []
    let communicationAvg
    let communicationrsavg
    for (const item of nearestFutreDateRecordsArr) {
      // get raw changeintensity of each communication
      const result = await getTieBreakerDataUpdatedLogic(
        id,
        level,
        item.StakeholderID,
        sequelize
      )

      if (isEmpty(result)) {
        return null
      }
      const { projectIdSet, shgMap, getShgObj } = result

      const outputArr = []
      // calculate rowchangeintensity
      if (level === constant.Ids_Level_Program) {
        for (const [key, value] of shgMap) {
          let totVal = 0
          let totalrs = 0
          for (const project of Array.from(projectIdSet)) {
            if (getShgObj[`${project}-${key}`]) {
              totVal += getShgObj[`${project}-${key}`].totalAvgSum
              totalrs += getShgObj[`${project}-${key}`].ciriskscoresum
            }
          }
          outputArr.push({
            stakeHolderId: key,
            stakeHolderName: value?.split('|||')?.[0] || value,
            stakeHolderAverage: totVal,
            stakeHolderRiskScore: totalrs,
          })
        }
      } else {
        for (const [key, value] of shgMap) {
          outputArr.push({
            stakeHolderId: key,
            stakeHolderName: value?.split('|||')?.[0] || value,
            stakeHolderAverage: getShgObj[key].totalAvgSum,
            stakeHolderRiskScore: getShgObj[key].ciriskscoresum,
          })
        }
      }
      communicationAvg =
        outputArr.reduce(
          (sum, stakeHolder) => sum + stakeHolder.stakeHolderAverage,
          0
        ) / outputArr.length
      communicationrsavg =
        outputArr.reduce(
          (sum, stakeHolder) => sum + stakeHolder.stakeHolderRiskScore,
          0
        ) / outputArr.length

      commsAvg.push({
        CommunicationID: item.CommunicationID,
        Title: item.Title,
        DaysOverDue: item.DaysOverDue,
        CommunicationAverage: communicationAvg,
        CommunicationAvgRiskScore: communicationrsavg,
      })
    }

    const highestcommsAvg = commsAvg.reduce((accumulator, currentValue) => {
      return accumulator.CommunicationAverage >
        currentValue.CommunicationAverage
        ? accumulator
        : currentValue
    })
    for (const val of commsAvg) {
      if (val.CommunicationAverage == highestcommsAvg.CommunicationAverage) {
        tiebreaker1Arr.push({
          CommunicationID: val.CommunicationID,
          Title: val.Title,
          DaysOverDue: val.DaysOverDue,
          CommunicationAverage: val.CommunicationAverage,
          CommunicationAvgRiskScore: val.CommunicationAvgRiskScore,
        })
      }
    }

    if (tiebreaker1Arr.length === 1) {
      return tiebreaker1Arr
    } else {
      const highesCommunicationAvgRiskScore = tiebreaker1Arr.reduce(
        (accumulator, currentValue) => {
          return accumulator.CommunicationAvgRiskScore >
            currentValue.CommunicationAvgRiskScore
            ? accumulator
            : currentValue
        }
      )
      for (const val of tiebreaker1Arr) {
        if (
          val.CommunicationAvgRiskScore ==
          highesCommunicationAvgRiskScore.CommunicationAvgRiskScore
        ) {
          tiebreaker2Arr.push({
            CommunicationID: val.CommunicationID,
            Title: val.Title,
            DaysOverDue: val.DaysOverDue,
            CommunicationAverage: val.CommunicationAverage,
            CommunicationAvgRiskScore: val.CommunicationAvgRiskScore,
            TieBreaker: 'This is from tiebreaker2',
          })
        }
      }
      return tiebreaker2Arr
    }
  } catch (error) {
    error.message =
      '{funcname:tieBreakerFunction,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * function to get priority engagement communication
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @returns
 */
const getpriorityEngagementCommunication = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getpriorityEngagementCommunication',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getlevel04communications',
      {
        ID: id,
        Level: level,
      }
    )
    if (isEmpty(result)) {
      return null
    }

    const priorityRes = await priorityEngagementLogic(
      id,
      level,
      result,
      sequelize
    )
    const uniqueTitles = priorityRes
      ? [...new Set(priorityRes.map((item) => item.Title))].join(', ')
      : null

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getpriorityEngagementCommunication',
      id,
      level,
    })
    return priorityRes == null ? null : { label: uniqueTitles }
  } catch (error) {
    error.message =
      '{funcname:getpriorityEngagementCommunication,message:' +
      stringify(error) +
      '}'
    throw error
  }
}

const priorityEngagementLogic = async (id, level, result, sequelize) => {
  try {
    for (const item of result) {
      item.StakeholderID = item.StakeholderID.split(',')
    }

    let nearestFutreDateRecordsArr = []
    const targetStartDate = new Date(result[0].StartDate)

    for (const oneRecord of result) {
      if (
        new Date(oneRecord.StartDate).getTime() == targetStartDate.getTime()
      ) {
        nearestFutreDateRecordsArr.push(oneRecord)
      }
    }

    // Check if there are any duplicates in the filtered data
    const hasDuplicates = nearestFutreDateRecordsArr.length > 1
    if (!hasDuplicates) {
      return nearestFutreDateRecordsArr
    } else {
      nearestFutreDateRecordsArr = nearestFutreDateRecordsArr.sort((a, b) =>
        a.Title.localeCompare(b.Title)
      )

      const tieBreakerResult = await tieBreakerFunctionUpdated(
        id,
        level,
        nearestFutreDateRecordsArr,
        sequelize
      )

      webjobAppInsightLogger.trackTrace({
        message:
          'Completed getpriorityEngagementCommunication with tie breaker',
        id,
        level,
      })

      if (tieBreakerResult?.length > 0) {
        return [tieBreakerResult[0]]
      } else {
        return null
      }
    }
  } catch (error) {
    error.message =
      '{funcname:priorityEngagementLogic,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * This function get communications upcoming events from data base based on level
 * It return array of communications object of upcoming events
 *
 * @param id number
 * @param level string
 *
 * @return array of CommunicationDB
 */
const getUpComingEventsData = async (id, level, sequelize, context = '') => {
  try {
    let projectIds = [id]

    if (level === constant.Ids_Level_Program) {
      projectIds = await getProjectIds(context, id, level, sequelize)
    }

    const result = await callStoredProcedure(
      context,
      sequelize,
      'usp_getupcomingevents',
      {
        ProjectIDs: projectIds,
      }
    )

    return result[0]
  } catch (error) {
    throw error
  }
}

/**
 * This function get communications upcoming events from data base based on level
 * It return array of communications object of upcoming events
 *
 * @param id number
 * @param level string
 *
 * @return array of CommunicationDB
 */
const getUpComingEventsDataV2 = async (id, level, mssqlDB, context = '') => {
  try {
    const request = await mssqlDB.getRequest()
    let projectIds = [id]

    if (level === constant.Ids_Level_Program) {
      projectIds = await getProjectIds(context, id, level, request)
    }
    console.log('sp started')
    const result = await callStoredProcedureMsSQL(
      context,
      request,
      'usp_getupcomingevents_v2',
      {
        ProjectIDs: projectIds,
      }
    )
    console.log('sp executed')
    return result.recordsets[0]
  } catch (error) {
    throw error
  }
}

/**
 * It returns the project ids
 * @param {*} id It can be either program id or project id
 * @param {*} level Level can be either PROGRAM or PROJECT
 * @returns
 */
const getProjectIds = async (ctx, id, level, request) => {
  try {
    let projectIds
    if (level === constant.Ids_Level_Program) {
      console.log('sp started')
      const projectIdList = await callStoredProcedureMsSQL(
        ctx,
        request,
        'usp_getprojectids',
        {
          ID: id,
        }
      )
      console.log('sp executed')
      if (ctx?.userInfoUId && projectIdList?.[0]?.[0]?.ERROR === '403') {
        throw { code: 403, message: 'Forbidden' }
      }
      projectIds = projectIdList.recordsets[0][0].project_id
    } else if (level === constant.Ids_Level_Project) {
      projectIds = id
    }
    return projectIds
  } catch (error) {
    throw error
  }
}

async function checkFourthConditionV2(id, stakeholders, level, sequelize, ctx) {
  let stakeholdersWithTieScores = new Set()
  let stakeholdersWithTieScoresIndexes = new Set()

  // Identify ties in averageCiScore
  for (let i = 0; i < stakeholders.length - 1; i++) {
    if (stakeholders[i].averageCiScore === stakeholders[i + 1].averageCiScore) {
      stakeholdersWithTieScores.add(stakeholders[i])
      stakeholdersWithTieScores.add(stakeholders[i + 1])
      stakeholdersWithTieScoresIndexes.add(i)
      stakeholdersWithTieScoresIndexes.add(i + 1)
    } else if (i >= 2) {
      // If no tie is found and at least 3 elements have been checked, stop the loop
      break
    }
  }

  stakeholdersWithTieScores = Array.from(stakeholdersWithTieScores)
  stakeholdersWithTieScoresIndexes = Array.from(
    stakeholdersWithTieScoresIndexes
  )

  // If no stakeholders with tie scores are found, return the top 3 stakeholders
  if (!stakeholdersWithTieScores.length) {
    return stakeholders.slice(0, 3)
  }

  const stakeholderUIds = stakeholdersWithTieScores.map(
    (sh) => sh.stakeholderId
  )
  let tieBreakerRankings = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getrecommendateshgfourthcheck_v2',
    {
      id: id,
      stakeholderUIds: stakeholderUIds.join(','),
      level: level,
    }
  )

  if (!tieBreakerRankings?.[0]?.length) {
    return stakeholders.slice(0, 3)
  }

  tieBreakerRankings = tieBreakerRankings[0]
  const stakeholderClones = cloneDeep(stakeholders)

  // Shift tie-breaker positions based on their rankings.
  stakeholdersWithTieScoresIndexes.forEach(
    (tieBreakerCurrIdx, tieBreakerNewIdx) => {
      stakeholderClones[tieBreakerCurrIdx] = stakeholders.find(
        (sh) =>
          sh.stakeholderId === tieBreakerRankings[tieBreakerNewIdx].Level04UId
      )
    }
  )

  // Order by averageCiScore and return the top 3 stakeholders.
  return orderBy(stakeholderClones, ['averageCiScore'], ['desc']).slice(0, 3)
}

async function checkFourthCondition(projectId, stakeholders, sequelize, ctx) {
  let stakeholdersWithTieScores = new Set()
  let stakeholdersWithTieScoresIndexes = new Set()

  // Identify ties in averageCiScore
  for (let i = 0; i < stakeholders.length - 1; i++) {
    if (stakeholders[i].averageCiScore === stakeholders[i + 1].averageCiScore) {
      stakeholdersWithTieScores.add(stakeholders[i])
      stakeholdersWithTieScores.add(stakeholders[i + 1])
      stakeholdersWithTieScoresIndexes.add(i)
      stakeholdersWithTieScoresIndexes.add(i + 1)
    } else if (i >= 2) {
      // If no tie is found and at least 3 elements have been checked, stop the loop
      break
    }
  }

  stakeholdersWithTieScores = Array.from(stakeholdersWithTieScores)
  stakeholdersWithTieScoresIndexes = Array.from(
    stakeholdersWithTieScoresIndexes
  )

  // If no stakeholders with tie scores are found, return the top 3 stakeholders
  if (!stakeholdersWithTieScores.length) {
    return stakeholders.slice(0, 3)
  }

  const stakeholderUIds = stakeholdersWithTieScores.map(
    (sh) => sh.stakeholderId
  )
  let tieBreakerRankings = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getrecommendateshgfourthcheck',
    {
      ProjectUId: projectId,
      StakeholderUIds: stakeholderUIds.join(','),
    }
  )

  if (!tieBreakerRankings?.[0]?.length) {
    return stakeholders.slice(0, 3)
  }

  tieBreakerRankings = tieBreakerRankings[0]
  const stakeholderClones = cloneDeep(stakeholders)

  // Shift tie-breaker positions based on their rankings.
  stakeholdersWithTieScoresIndexes.forEach(
    (tieBreakerCurrIdx, tieBreakerNewIdx) => {
      stakeholderClones[tieBreakerCurrIdx] = stakeholders.find(
        (sh) =>
          sh.stakeholderId === tieBreakerRankings[tieBreakerNewIdx].Level04UId
      )
    }
  )

  // Order by averageCiScore and return the top 3 stakeholders.
  return orderBy(stakeholderClones, ['averageCiScore'], ['desc']).slice(0, 3)
}

/**
 * method to get stakeholder by ChangeIntensity
 *  @param {*} projectId projectId
 */
async function checkThirdCondition(projectId, sequelize, ctx) {
  const recommendationCandidates = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getrecommendateshgthirdcheck',
    {
      ProjectUId: projectId,
    }
  )

  if (!recommendationCandidates[0].length) {
    return
  }

  let shgSumArray = []

  shgSumArray = recommendationCandidates[0].reduce((ac, a) => {
    const ind = ac.findIndex((x) => x.Level04UId === a.Level04UId)
    ind === -1 ? ac.push(a) : (ac[ind].averageCiScore += a.averageCiScore)
    return ac
  }, [])

  shgSumArray = shgSumArray.sort(
    (a, b) => parseFloat(b.averageCiScore) - parseFloat(a.averageCiScore)
  )

  return shgSumArray.map((sh) => ({
    projectId: sh.ProjectUId,
    stakeholderId: sh.Level04UId,
    stakeholderGroupName: sh.Name,
    averageCiScore: sh.averageCiScore,
    locationUIds: sh.location,
  }))
}

async function checkThirdConditionV2(id, level, sequelize, ctx) {
  const recommendationCandidates = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getrecommendateshgthirdcheck_v3',
    {
      id: id,
      level: level,
    }
  )

  if (!recommendationCandidates[0].length) {
    return
  }

  let shgSumArray = []

  shgSumArray = recommendationCandidates[0].reduce((ac, a) => {
    const ind = ac.findIndex((x) => x.Level04UId === a.Level04UId)
    ind === -1 ? ac.push(a) : (ac[ind].averageCiScore += a.averageCiScore)
    return ac
  }, [])

  shgSumArray = shgSumArray.sort(
    (a, b) => parseFloat(b.averageCiScore) - parseFloat(a.averageCiScore)
  )

  return shgSumArray.map((sh) => ({
    projectId: sh.ProjectUId,
    stakeholderId: sh.Level04UId,
    stakeholderGroupName: sh.Name,
    averageCiScore: sh.averageCiScore,
    locationUIds: sh.location,
  }))
}

/**
 * method to get ImpactLevel of ChangeImpact associated to communication
 *  @param {*} projectId projectId
 *  @param {*} uniqueShgIds stakeholderIds
 */
async function checkSecondCondition(
  projectId,
  changeImpactUIds,
  sequelize,
  ctx
) {
  let ciScores = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getrecommendateshgsecondcheck',
    {
      ProjectUId: projectId,
      UniqueIds: changeImpactUIds.join(','),
    }
  )

  if (!ciScores[0].length) {
    return
  }

  ciScores = ciScores[0]
  const sumOfAvg = ciScores.reduce((sum, ci) => sum + ci.averageCiScore, 0)
  const finalAvg = sumOfAvg / ciScores.length
  let impactLevel = null

  if (finalAvg >= 0.01 && finalAvg <= 2) {
    impactLevel = constant.Impact_Category_Low
  } else if (finalAvg >= 2.01 && finalAvg <= 3) {
    impactLevel = constant.Impact_Category_Medium
  } else if (finalAvg >= 3.01 && finalAvg <= 5) {
    impactLevel = constant.Impact_Category_High
  }

  return impactLevel
}

/**
 * method to get ImpactLevel of ChangeImpact associated to communication
 *  @param {*} id programId or projectId
 *  @param {*} uniqueShgIds stakeholderIds
 *  @param {*} level level
 */
async function checkSecondConditionV2(
  id,
  level,
  changeImpactUIds,
  sequelize,
  ctx
) {
  let ciScores = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getrecommendateshgsecondcheck_v2',
    {
      id: id,
      UniqueIds: changeImpactUIds.join(','),
      level: level,
    }
  )

  if (!ciScores[0].length) {
    return
  }

  ciScores = ciScores[0]
  const sumOfAvg = ciScores.reduce((sum, ci) => sum + ci.averageCiScore, 0)
  const finalAvg = sumOfAvg / ciScores.length
  let impactLevel = null

  if (finalAvg >= 0.01 && finalAvg <= 2) {
    impactLevel = constant.Impact_Category_Low
  } else if (finalAvg >= 2.01 && finalAvg <= 3) {
    impactLevel = constant.Impact_Category_Medium
  } else if (finalAvg >= 3.01 && finalAvg <= 5) {
    impactLevel = constant.Impact_Category_High
  }

  return impactLevel
}

/**
 * method to get Recommendation of highest top 3 stakeholders based intensity for a project
 *  @param {*} projectId projectId
 */
const getShgRecommendation = async (projectId, sequelize, ctx = '') => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getShgRecommendation',
      projectId,
    })

    let communications = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getrecommendateshgfirstcheck',
      {
        ProjectId: projectId,
      }
    )

    if (!communications[0].length) {
      return constant.No_Records
    }

    communications = communications[0]
    const communicationUIds = communications.map(
      (comm) => comm.CommunicationUId
    )

    const commCIMapQuery = `SELECT DISTINCT cci.ChangeImpactUId
       FROM CommCIMap AS cci
       WHERE cci.CommunicationUId IN(:communicationUIds)
       AND cci.RowStatusUId='00100000-0000-0000-0000-000000000000'
    `
    const commCIMap = await sequelize.query(commCIMapQuery, {
      replacements: { communicationUIds },
      type: sequelize.QueryTypes.SELECT,
    })

    if (!commCIMap.length) {
      return constant.No_Records
    }

    const uniqueChangeImpactUIds = commCIMap.map((item) => item.ChangeImpactUId)

    const impactLevel = await checkSecondCondition(
      projectId,
      uniqueChangeImpactUIds,
      sequelize,
      ctx
    )

    const completedCommunications = communications.filter(
      (comm) => comm.Status === 'Completed'
    )

    const plannedAndActualPercentage = Number.parseFloat(
      (completedCommunications.length / communications.length) * 100
    ).toFixed(2)

    let recommendateStakeholders = []

    if (
      (plannedAndActualPercentage >= 0 &&
        plannedAndActualPercentage <= 50 &&
        impactLevel === constant.Impact_Category_Medium) ||
      (plannedAndActualPercentage >= 0 &&
        plannedAndActualPercentage <= 50 &&
        impactLevel === constant.Impact_Category_High) ||
      (plannedAndActualPercentage > 50 &&
        plannedAndActualPercentage <= 80 &&
        impactLevel === constant.Impact_Category_High) ||
      (plannedAndActualPercentage > 50 &&
        plannedAndActualPercentage <= 80 &&
        impactLevel === constant.Impact_Category_High)
    ) {
      recommendateStakeholders = await checkThirdCondition(
        projectId,
        sequelize,
        ctx
      )
    }

    recommendateStakeholders = await checkFourthCondition(
      projectId,
      recommendateStakeholders,
      sequelize,
      ctx
    )

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getShgRecommendation',
      projectId,
    })

    return recommendateStakeholders
  } catch (error) {
    error.message =
      '{funcname:getShgRecommendation,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * method to get Recommendation of highest top 3 stakeholders based intensity for a project
 *  @param {*} projectId projectId
 */
const getShgRecommendationV2 = async (projectId, sequelize, ctx = '') => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getShgRecommendationV2',
      projectId,
    })

    let impactAndCommSummary = callStoredProcedure(
      ctx,
      sequelize,
      'usp_shg_recommendations_impact_comm_summary',
      {
        ProjectUId: projectId,
      }
    )
    let recommendateStakeholders = callStoredProcedure(
      ctx,
      sequelize,
      'usp_shg_recommendations',
      {
        ProjectUId: projectId,
      }
    )
    let tieBreakerRankings = callStoredProcedure(
      ctx,
      sequelize,
      'usp_shg_recommendations_tie_breakers',
      {
        ProjectUId: projectId,
      }
    )

    ;[impactAndCommSummary, recommendateStakeholders, tieBreakerRankings] =
      await Promise.all([
        impactAndCommSummary,
        recommendateStakeholders,
        tieBreakerRankings,
      ])

    impactAndCommSummary = impactAndCommSummary[0][0]
    recommendateStakeholders = recommendateStakeholders[0]
    tieBreakerRankings = tieBreakerRankings[0]

    if (!impactAndCommSummary || !recommendateStakeholders.length) {
      webjobAppInsightLogger.trackTrace({
        message: 'Completed getShgRecommendationV2',
        projectId,
      })

      return constant.No_Records
    }

    const { impactLevel, completedCommunications, totalCommunications } =
      impactAndCommSummary

    const plannedAndActualPercentage = Number.parseFloat(
      (completedCommunications / totalCommunications) * 100
    ).toFixed(2)

    let recommendations = []

    if (
      (plannedAndActualPercentage >= 0 &&
        plannedAndActualPercentage <= 50 &&
        impactLevel === constant.Impact_Category_Medium) ||
      (plannedAndActualPercentage >= 0 &&
        plannedAndActualPercentage <= 50 &&
        impactLevel === constant.Impact_Category_High) ||
      (plannedAndActualPercentage > 50 &&
        plannedAndActualPercentage <= 80 &&
        impactLevel === constant.Impact_Category_High) ||
      (plannedAndActualPercentage > 50 &&
        plannedAndActualPercentage <= 80 &&
        impactLevel === constant.Impact_Category_High)
    ) {
      recommendations = shgRecommendationsTieBreakers(
        recommendateStakeholders,
        tieBreakerRankings
      )
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getShgRecommendationV2',
      projectId,
    })

    return recommendations
  } catch (error) {
    error.message =
      '{funcname:getShgRecommendationV2,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * method to get Recommendation of highest top 3 stakeholders based intensity for a project
 *  @param {*} id projectId
 *  @param {*} level PROGRAM OR PROJECT
 */
const getShgRecommendationV3 = async (id, level, mssqlDB, context) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getShgRecommendationV3',
      id,
      level,
    })
    const request = await mssqlDB.getRequest()
    let impactAndCommSummaryResult = callStoredProcedureMsSQL(
      context,
      request,
      'usp_shg_recommendations_summary',
      {
        id,
        level,
      }
    )

    let recommendateStakeholdersResult = callStoredProcedureMsSQL(
      context,
      request,
      'usp_shg_recommendations_Score',
      {
        id,
        level,
      }
    )

    let tieBreakerRankingsResult = callStoredProcedureMsSQL(
      context,
      request,
      'usp_shg_recommendations_tiebreakers',
      {
        id,
        level,
      }
    )

    ;[
      impactAndCommSummaryResult,
      recommendateStakeholdersResult,
      tieBreakerRankingsResult,
    ] = await Promise.all([
      impactAndCommSummaryResult,
      recommendateStakeholdersResult,
      tieBreakerRankingsResult,
    ])

    let impactAndCommSummary = impactAndCommSummaryResult.recordset
    const recommendateStakeholders = recommendateStakeholdersResult.recordset
    const tieBreakerRankings = tieBreakerRankingsResult.recordset
    impactAndCommSummary = impactAndCommSummary[0]

    if (!impactAndCommSummary || !recommendateStakeholders.length) {
      webjobAppInsightLogger.trackTrace({
        message: 'Completed getShgRecommendationV3',
        id,
        level,
      })

      return constant.No_Records
    }

    const { impactLevel, CompletedCommunications, TotalCommunications } =
      impactAndCommSummary

    const plannedAndActualPercentage = Number.parseFloat(
      (CompletedCommunications / TotalCommunications) * 100
    ).toFixed(2)

    let recommendations = []

    if (
      (plannedAndActualPercentage >= 0 &&
        plannedAndActualPercentage <= 50 &&
        impactLevel === constant.Impact_Category_Medium) ||
      (plannedAndActualPercentage >= 0 &&
        plannedAndActualPercentage <= 50 &&
        impactLevel === constant.Impact_Category_High) ||
      (plannedAndActualPercentage > 50 &&
        plannedAndActualPercentage <= 80 &&
        impactLevel === constant.Impact_Category_High) ||
      (plannedAndActualPercentage > 50 &&
        plannedAndActualPercentage <= 80 &&
        impactLevel === constant.Impact_Category_High)
    ) {
      recommendations = shgRecommendationsTieBreakers(
        recommendateStakeholders,
        tieBreakerRankings
      )
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getShgRecommendationV3',
      id,
      level,
    })

    return recommendations
  } catch (error) {
    error.message =
      '{funcname:getShgRecommendationV3,message:' + stringify(error) + '}'
    throw error
  }
}

function getTieBreakerScore(tieBreakerRankings, level04Id) {
  const ranking = tieBreakerRankings.find(
    (ranking) => ranking.Level04UId === level04Id
  )
  return ranking ? ranking.TieBreakerScore : 0
}

function shgRecommendationsTieBreakers(stakeholders, tieBreakerRankings) {
  // Group stakeholders with the same averageCIScore into arrays
  const groups = stakeholders.reduce((acc, stakeholder) => {
    // Convert score to a string to keep the same decicmal precision and to avoid re-arrange of the stakeholders
    const score = stakeholder.averageCIScore.toFixed(2)
    if (!acc[score]) {
      acc[score] = []
    }
    acc[score].push(stakeholder)
    return acc
  }, {})

  const sortedStakeholders = []

  // Sort each group by TieBreakerScore and collect the top 3
  for (const score in groups) {
    const group = groups[score]

    if (group.length > 1) {
      group.sort(
        (a, b) =>
          getTieBreakerScore(tieBreakerRankings, b.level04Id) -
          getTieBreakerScore(tieBreakerRankings, a.level04Id)
      )
    }

    sortedStakeholders.push(...group)
  }

  return sortedStakeholders.slice(0, 3)
}

/**
 * method to get PlannedAndActual communication
 * @param id uuid (projectUId/programUId)
 * @param level string (PROJECT or PROGRAM)
 * @param year string (YYYY format)
 * @param quarters string(1,2,3 or all quarters)
 * @param channel enum(Email,Virtual Event etc)
 * @param content enum(Other,Audio etc)
 * @returns object containing month, count for planned and actual comms
 */

const getPlannedAndActualCommunicationsresponse = async (
  id,
  level,
  year,
  quarter,
  channel,
  content,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  sequelize,
  ctx = ''
) => {
  const plannedCommData = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getplannedcommunications',
    {
      id,
      level,
      year,
      quarter,
      channel,
      contenttype: content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
    }
  )

  const actualCommData = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getactualcommunications',
    {
      id,
      level,
      year,
      quarter,
      channel,
      contenttype: content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
    }
  )

  return plannedCommData[0].map((itemA, index) => {
    const itemB = actualCommData[0].find((itemB) => itemB.month === itemA.month)
    return { ...itemA, ...itemB }
  })
}

/**
 * function to get fatigue communication
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @param {*} result result object
 * @param {*} response response object
 * @returns
 */
const fatigueCommLogicV2 = async (id, level, result, response, sequelize) => {
  try {
    if (result.length > 0) {
      const fatigueCountMap = new Map()
      for (const record of result) {
        if (record) {
          const fatigueObjList = fatigueCountMap.get(record.fatigue_count) || []
          fatigueObjList.push(record)
          fatigueCountMap.set(record.fatigue_count, fatigueObjList)
        }
      }

      // .... sorted map in reverse order to get highest fatigue count.....//
      const sortedDFatigueCountMap = new Map(
        [...fatigueCountMap].sort((a, b) => b[0] - a[0])
      )
      const [fatigueCount] = sortedDFatigueCountMap.keys()
      let highestFatigueCountList = sortedDFatigueCountMap.get(fatigueCount)
      // ....implement top 5 fatigue..//
      let top5FatigueData = await top5FatigueV2(sortedDFatigueCountMap)

      //    check the duplicacy of highestFatigueCountList

      if (fatigueCount > 2) {
        if (highestFatigueCountList.length == 0) {
          result = result.sort((a, b) => a.name.localeCompare(b.name))
          response.highestFatigue.id = result[0].id
          response.highestFatigue.name = result[0].name
        }
        if (highestFatigueCountList.length >= 2) {
          // call firstTieBreaker condition

          const record = await firstTieBreakerConditionV2(
            result,
            highestFatigueCountList,
            id,
            level,
            sequelize
          )

          highestFatigueCountList = highestFatigueCountList.sort((a, b) =>
            a.name.localeCompare(b.name)
          )
          if (record == null) {
            response.highestFatigue.id = highestFatigueCountList[0].id
            response.highestFatigue.name = highestFatigueCountList[0].name
            response.top5FatigueShg = Array.from(top5FatigueData)[0]
            return response
          }

          if (record.length > 0) {
            for (const obj of record) {
              response.highestFatigue.id = obj.id
              response.highestFatigue.name = obj.name
            }
          }
        } else if (highestFatigueCountList.length > 0) {
          for (const obj of highestFatigueCountList) {
            response.highestFatigue.id = obj.id
            response.highestFatigue.name = obj.name
          }
        }
      }
      top5FatigueData =
        Array.from(top5FatigueData).length > 1
          ? Array.from(top5FatigueData).sort((a, b) =>
              a.name.localeCompare(b.name)
            )
          : Array.from(top5FatigueData)
      response.top5FatigueShg = Array.from(top5FatigueData)
    }
    return response
  } catch (error) {
    error.message =
      '{funcname:fatigueCommLogic,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 *
 * @param {*} fatigueCountMap stakeholder comms map
 * @returns
 */
const top5FatigueV2 = async (fatigueCountMap) => {
  try {
    const top5Obj = []
    for (const [, value] of fatigueCountMap.entries()) {
      for (const singleObj of value) {
        if (top5Obj.length < 5) {
          const found = top5Obj.find((e) => e.id === singleObj.id)
          if (!found) {
            top5Obj.push({
              id: singleObj.id,
              name: singleObj.name,
            })
          }
        }
      }
    }
    return top5Obj
  } catch (error) {
    error.message = '{funcname:top5Fatigue,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 *
 * @param {*} rs stakeholder array of object
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @returns
 */
const firstTieBreakerConditionV2 = async (
  rs,
  highestFatigueCountList,
  id,
  level,
  sequelize
) => {
  try {
    const firstTieBreakerResponse = []
    const levelCommCountMap = new Map()

    for (const oneObj of highestFatigueCountList) {
      const levelid = rs.filter((obj) => obj.id === oneObj.id)
      if (levelid) {
        const totalCommCount = levelid.reduce((sum, currentObject) => {
          return sum + currentObject.fatigue_count
        }, 0)

        const fatigueIdList = levelCommCountMap.get(totalCommCount) || []
        fatigueIdList.push(oneObj.id)
        levelCommCountMap.set(totalCommCount, fatigueIdList)
      }
    }

    const sortedlevelCountMap = new Map(
      [...levelCommCountMap].sort((a, b) => b[0] - a[0])
    )
    const [firstKey] = sortedlevelCountMap.keys()
    const mostFatigueIdList = sortedlevelCountMap.get(firstKey)

    if (mostFatigueIdList.length > 1) {
      // call SecondTieBreaker
      return await secondTieBreakerConditionV2UpdatedLogic(
        id,
        level,
        mostFatigueIdList,
        sequelize
      )
    } else {
      for (const val of mostFatigueIdList) {
        const obj = highestFatigueCountList.find((o) => o.id == val)
        if (obj) {
          firstTieBreakerResponse.push({
            id: obj.id,
            name: obj.name,
          })
        }
      }
    }

    return firstTieBreakerResponse
  } catch (error) {
    error.message =
      '{funcname:firstTieBreakerCondition,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 *
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @param {*} levelIds stakeholder id/level03 id array
 * @returns
 */
const secondTieBreakerConditionV2UpdatedLogic = async (
  id,
  level,
  levelIds,
  sequelize
) => {
  try {
    const result = await getTieBreakerDataV2UpdatedLogic(
      id,
      level,
      levelIds,
      sequelize
    )

    if (isEmpty(result)) {
      return null
    }
    const { projectIdSet, shgMap, getShgObj } = result
    const outputArr = []
    if (level === constant.Ids_Level_Program) {
      for (const [key, value] of shgMap) {
        let totVal = 0

        for (const project of Array.from(projectIdSet)) {
          if (getShgObj[`${project}-${key}`]) {
            totVal += getShgObj[`${project}-${key}`].totalAvgSum
          }
        }
        outputArr.push({
          id: key,
          name: value,
          average: totVal,
        })
      }
    } else {
      for (const [key, value] of shgMap) {
        outputArr.push({
          id: key,
          name: value,
          average: getShgObj[key].totalAvgSum,
        })
      }
    }
    const maxAverage = Math.max(...outputArr.map((obj) => obj.average))
    const maxAverageObjects = outputArr.filter(
      (obj) => obj.average === maxAverage
    )
    if (maxAverageObjects.length === 1) {
      return maxAverageObjects
    } else if (maxAverageObjects.length > 1) {
      maxAverageObjects.sort((a, b) => a.name.localeCompare(b.name))
      return [maxAverageObjects[0]]
    } else {
      outputArr.sort((a, b) => a.name.localeCompare(b.name))
      return [outputArr[0]]
    }
  } catch (err) {
    err.message =
      '{funcname:secondTieBreakerCondition,message:' + stringify(err) + '}'
    throw err
  }
}

const secondTieBreakerConditionV2 = async (id, level, levelIds, sequelize) => {
  try {
    const result = await getTieBreakerDataV2(id, level, levelIds, sequelize)

    if (isEmpty(result)) {
      return null
    }
    const { projectIdSet, shgMap, getShgObj } = result
    let outputArr = []
    if (level === constant.Ids_Level_Program) {
      for (const [key, value] of shgMap) {
        let totVal = 0

        for (const project of Array.from(projectIdSet)) {
          if (getShgObj[`${project}-${key}`]) {
            totVal +=
              getShgObj[`${project}-${key}`].totalAvg /
              getShgObj[`${project}-${key}`].count
          }
        }
        outputArr.push({
          id: key,
          name: value,
          average: totVal / Array.from(projectIdSet).length,
        })
      }
    } else {
      for (const [key, value] of shgMap) {
        outputArr.push({
          id: key,
          name: value,
          average: getShgObj[key].totalAvg / getShgObj[key].count,
        })
      }
    }
    const minAverage = Math.min(...outputArr.map((obj) => obj.average))
    const minAverageObjects = outputArr.filter(
      (obj) => obj.average === minAverage
    )
    if (minAverageObjects.length === 1) {
      return minAverageObjects
    } else if (minAverageObjects.length > 1) {
      minAverageObjects.sort((a, b) => a.name.localeCompare(b.name))
      return [minAverageObjects[0]]
    } else {
      outputArr.sort((a, b) => a.name.localeCompare(b.name))
      return [outputArr[0]]
    }
  } catch (err) {
    err.message =
      '{funcname:secondTieBreakerCondition,message:' + stringify(err) + '}'
    throw err
  }
}

/**
 *
 * @param {*} id Program/Project UID
 * @param {*} level PROGRAM/PROJECT
 * @param {*} levelIds stakeholder id/level03 id array
 * @returns
 */
const getTieBreakerDataV2UpdatedLogic = async (
  id,
  level,
  levelIds,
  sequelize
) => {
  try {
    const [result] = await sequelize.query(
      'EXEC [usp_gettiebreakerdata_v2] @ID=:id, @Level=:level, @IdArray=:levelIds',
      {
        replacements: {
          id,
          level,
          levelIds:
            Array.isArray(levelIds) && levelIds.length > 0
              ? levelIds.join(',')
              : levelIds,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )

    if (!result.length) {
      return null
    }
    const getShgObj = {}
    const projectIdSet = new Set()
    const shgMap = new Map()
    for (const record of result) {
      const avg = (record.People + record.Process + record.Technology) / 3
      const ciriskscore = record.RiskLevelScore * record.RiskLikelihoodScore

      const key =
        level === constant.Ids_Level_Program
          ? `${record.ProjectID}-${record.id}`
          : `${record.id}`

      if (getShgObj[key]) {
        getShgObj[key].totalAvgSum = getShgObj[key].totalAvgSum + avg
        getShgObj[key].ciriskscoresum =
          getShgObj[key].ciriskscoresum + ciriskscore
      } else {
        projectIdSet.add(record.ProjectID)
        shgMap.set(record.id, record.name)
        getShgObj[key] = {
          totalAvgSum: avg,
          name: record.name,
          influence_level: record.InfluenceLevel,
          ciriskscoresum: ciriskscore,
        }
      }
    }
    return {
      projectIdSet,
      shgMap,
      getShgObj,
    }
  } catch (error) {
    error.message =
      '{funcname:getTieBreakerData,message:' + stringify(error) + '}'
    throw error
  }
}

const getTieBreakerDataV2 = async (id, level, levelIds, sequelize) => {
  try {
    const [result] = await sequelize.query(
      'EXEC [usp_gettiebreakerdata_v2] @ID=:id, @Level=:level, @IdArray=:levelIds',
      {
        replacements: {
          id,
          level,
          levelIds:
            Array.isArray(levelIds) && levelIds.length > 0
              ? levelIds.join(',')
              : levelIds,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )

    if (!result.length) {
      return null
    }
    const getShgObj = {}
    const projectIdSet = new Set()
    const shgMap = new Map()
    for (const record of result) {
      const avg = (record.People + record.Process + record.Technology) / 3
      const ciriskscore = record.RiskLevelScore * record.RiskLikelihoodScore

      const key =
        level === constant.Ids_Level_Program
          ? `${record.ProjectID}-${record.id}`
          : `${record.id}`

      if (getShgObj[key]) {
        getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
        getShgObj[key].count = getShgObj[key].count + 1
        getShgObj[key].ciriskscoresum =
          getShgObj[key].ciriskscoresum + ciriskscore
        getShgObj[key].ciriskscorecount = getShgObj[key].ciriskscorecount + 1
      } else {
        projectIdSet.add(record.ProjectID)
        shgMap.set(record.id, record.name)
        getShgObj[key] = {
          totalAvg: avg,
          count: 1,
          name: record.name,
          influence_level: record.InfluenceLevel,
          ciriskscoresum: ciriskscore,
          ciriskscorecount: 1,
        }
      }
    }
    return {
      projectIdSet,
      shgMap,
      getShgObj,
    }
  } catch (error) {
    error.message =
      '{funcname:getTieBreakerData,message:' + stringify(error) + '}'
    throw error
  }
}

const getPlannedAndActualCommunicationsresponseV2 = async (
  id,
  level,
  year,
  quarter,
  channel,
  content,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  level1,
  level2,
  level3,
  sequelize,
  ctx = ''
) => {
  const plannedCommData = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getplannedcommunications_v3',
    {
      id,
      level,
      year,
      quarter,
      channel,
      contenttype: content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      level1,
      level2,
      level3,
    }
  )

  const actualCommData = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getactualcommunications_v2',
    {
      id,
      level,
      year,
      quarter,
      channel,
      contenttype: content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      level1,
      level2,
      level3,
    }
  )

  return plannedCommData[0].map((itemA, index) => {
    const itemB = actualCommData[0].find((itemB) => itemB.month === itemA.month)
    return { ...itemA, ...itemB }
  })
}

const getPlannedAndActualCommunicationsresponseV3 = async (
  id,
  level,
  JsonData,
  channel,
  content,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  level1,
  level2,
  level3,
  sequelize,
  ctx = ''
) => {
  const plannedCommData = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getplannedcommunications_v4',
    {
      id,
      level,
      JsonData,
      channel,
      contenttype: content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      level1,
      level2,
      level3,
    }
  )

  const actualCommData = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getactualcommunications_v3',
    {
      id,
      level,
      JsonData,
      channel,
      contenttype: content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      level1,
      level2,
      level3,
    }
  )

  return plannedCommData[0].map((itemA, index) => {
    const itemB = actualCommData[0].find((itemB) => itemB.month === itemA.month)
    return { ...itemA, ...itemB }
  })
}

const getPlannedAndActualCommunicationsresponseV4 = async (
  id,
  level,
  JsonData,
  channel,
  content,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  level1,
  level2,
  level3,
  mssqlDB,
  ctx = ''
) => {
  const request = await mssqlDB.getRequest();
  const result1 = await callStoredProcedureMsSQL(
    ctx,
    request,
    'usp_getplannedcommunicationsgraph',
    {
      id,
      level,
      JsonData,
      channel,
      contenttype: content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      level1,
      level2,
      level3,
    }
  )

  const result2 = await callStoredProcedureMsSQL(
    ctx,
    request,
    'usp_getactualcommunications_v3',
    {
      id,
      level,
      JsonData,
      channel,
      contenttype: content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      level1,
      level2,
      level3,
    }
  )

  const plannedCommData = result1?.recordset ?? [];
  const actualCommData = result2?.recordset ?? [];

  return plannedCommData.map((itemA, index) => {
    const itemB = actualCommData.find((itemB) => itemB.month === itemA.month)
    return { ...itemA, ...itemB }
  })
}

const completedCommunicationLogic = async (id, level, result, sequelize) => {
  try {
    // pick top 5 and map with DaysSinceCommunicationCompleted
    const top5Records = result.slice(0, 30);    
    // To remove the first 5 records
    const remainingData = result.slice(30);
    // Create a Map to store the records by DaysCompleted
    const recordsMap = new Map();
    const response = [];
    // Store each record in the map with DaysCompleted as the key
    for (const record of top5Records) {
      if (record) {
        const commObjList = recordsMap.get(record.days) || []
        commObjList.push(record)
        recordsMap.set(record.days, commObjList)
      }
    }

    for (const [, listOfComm] of recordsMap) {
      if (listOfComm.length > 1) {
        const tieBreakerResult = await tieBreakerFunctionV3(
          id,
          level,
          listOfComm,
          sequelize
        );

        if (tieBreakerResult != null && tieBreakerResult.length > 0) {
          //   tieBreakerResult = tieBreakerResult.sort((a, b) => a.Title.localeCompare(b.Title)) 
          tieBreakerResult.forEach(item => {
            delete item.CommunicationAverage;
            delete item.CommunicationAvgRiskScore;
          });
          response.push(...tieBreakerResult);
        }
      } else {
        response.push(...listOfComm);
      }
    }
    response.push(...remainingData);
    response.forEach(item => {
      if (item.StakeholderID) {
        item.stakeholderCount = item.StakeholderID.split(',').length;
      } else {
        item.stakeholderCount = 0; // default value if no data
      }
      item.empRange = item.empRange != null ? getEmpRange(item.empRange) : 'TBD';
      delete item.status;
      delete item.modifiedOn;
      delete item.StakeholderID;
    });
    return response;
  } catch (error) {
    error.message =
      '{funcname:completedCommunicationLogic,message:' + stringify(error) + '}'
    throw error
  }
}


const tieBreakerFunctionV3 = async (
  id,
  level,
  nearestFutreDateRecordsArr,
  sequelize
) => {
  try {
    const tiebreaker1Arr = []
    let commsAvg = []
    let noCiSg = []
    let communicationAvg
    let communicationrsavg
    for (const item of nearestFutreDateRecordsArr) {
      // get raw changeintensity of each communication
      const result = await getTieBreakerDataUpdatedLogicV1(
        id,
        level,
        item.StakeholderID,
        sequelize
      )

      if (!result || !result.projectIdSet || !result.shgMap || !result.getShgObj) {
        noCiSg.push(item);
        continue; 
      }
      const { projectIdSet, shgMap, getShgObj } = result

      const outputArr = []
      // calculate rowchangeintensity
      if (level === constant.Ids_Level_Program) {
        for (const [key, value] of shgMap) {
          let totVal = 0
          let totalrs = 0
          for (const project of Array.from(projectIdSet)) {
            if (getShgObj[`${project}-${key}`]) {
              totVal += getShgObj[`${project}-${key}`].totalAvgSum
              totalrs += getShgObj[`${project}-${key}`].ciriskscoresum
            }
          }
          outputArr.push({
            stakeHolderId: key,
            stakeHolderName: value?.split('|||')?.[0] || value,
            stakeHolderAverage: totVal,
            stakeHolderRiskScore: totalrs,
          })
        }
      } else {
        for (const [key, value] of shgMap) {
          outputArr.push({
            stakeHolderId: key,
            stakeHolderName: value?.split('|||')?.[0] || value,
            stakeHolderAverage: getShgObj[key].totalAvgSum,
            stakeHolderRiskScore: getShgObj[key].ciriskscoresum,
          })
        }
      }
      communicationAvg =
        outputArr.reduce(
          (sum, stakeHolder) => sum + stakeHolder.stakeHolderAverage,
          0
        ) / outputArr.length
      communicationrsavg =
        outputArr.reduce(
          (sum, stakeHolder) => sum + stakeHolder.stakeHolderRiskScore,
          0
        ) / outputArr.length

      commsAvg.push({
       ... item,
        CommunicationAverage: communicationAvg,
        CommunicationAvgRiskScore: communicationrsavg,
      })
    }

    // Sort the array by CommunicationAverage in descending order
    commsAvg = commsAvg.sort((a, b) => b.CommunicationAverage - a.CommunicationAverage);

    // map obj with highest communication average
    const recordsMap = new Map();
    for (const record of commsAvg) {
      if (record) {
        const commObjList = recordsMap.get(record.CommunicationAverage) || []
        commObjList.push(record)
        recordsMap.set(record.CommunicationAverage, commObjList)
      }
    }

    for (const [, listOfComm] of recordsMap) {
      if (listOfComm.length > 1) {
        // write tie breaker 2    
        // Sort the array by CommunicationriskscoreAverage in descending order
        const tiebreaker2Obj = listOfComm.sort((a, b) => b.CommunicationAvgRiskScore - a.CommunicationAvgRiskScore);
        // map obj with highest CommunicationriskscoreAverage
        const tiebreaker2Map = new Map();
        for (const record of tiebreaker2Obj) {
          if (record) {
            const commObjList = tiebreaker2Map.get(record.CommunicationAvgRiskScore) || []
            commObjList.push(record)
            tiebreaker2Map.set(record.CommunicationAvgRiskScore, commObjList)
          }
        }
        for (const [, listOfComm] of tiebreaker2Map) {
        if (listOfComm.length > 1) {
            // sort based on alphabetical
            tiebreaker1Arr.push(...listOfComm.sort((a, b) => a.title.localeCompare(b.title)));
        }
        else{
          tiebreaker1Arr.push(...listOfComm);
        }
      }              
      }else{
        tiebreaker1Arr.push(...listOfComm);
      }
    }
    if(noCiSg.length >0){
      noCiSg = noCiSg.sort((a, b) => a.title.localeCompare(b.title));
      tiebreaker1Arr.push(...noCiSg);
    }
    return tiebreaker1Arr

  } catch (error) {
    error.message =
      '{funcname:tieBreakerFunction,message:' + stringify(error) + '}'
    throw error
  }
}

const getTieBreakerDataUpdatedLogicV1 = async (id, level, ShgIds, sequelize) => {
  try {
    const [result] = await sequelize.query(
      'EXEC [usp_gettiebreakerdata] @ID=:id, @Level=:level, @Level04IdArray=:ShgIds',
      {
        replacements: {
          id,
          level,
          ShgIds:
            Array.isArray(ShgIds) && ShgIds.length > 0
              ? ShgIds.join(',')
              : ShgIds,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )

    if (!result.length) {
      return null
    }
    const getShgObj = {}
    const projectIdSet = new Set()
    const shgMap = new Map()
    for (const record of result) {
      const avg = (record.People + record.Process + record.Technology) / 3
      const ciriskscore = record.RiskLevelScore * record.RiskLikelihoodScore

      const key =
        level === constant.Ids_Level_Program
          ? `${record.ProjectID}-${record.StakeholderID}`
          : `${record.StakeholderID}`

      if (getShgObj[key]) {
        getShgObj[key].totalAvgSum = getShgObj[key].totalAvgSum + avg
        getShgObj[key].ciriskscoresum =
          getShgObj[key].ciriskscoresum + ciriskscore
      } else {
        projectIdSet.add(record.ProjectID)
        shgMap.set(record.StakeholderID, record.StakeholderGroupName)
        getShgObj[key] = {
          totalAvgSum: avg,
          name: record.StakeholderGroupName,
          ciriskscoresum: ciriskscore,
        }
      }
    }
    return {
      projectIdSet,
      shgMap,
      getShgObj,
    }
  } catch (error) {
    error.message =
      '{funcname:getTieBreakerData,message:' + stringify(error) + '}'
    throw error
  }
}


function getEmpRange (value){
 
  if(value == null){
    return 'TBD';
  }

  if(value >= 0 && value <11){
    return '1-10';
  }
  if(value >= 11 && value < 51){
    return '11-50';
  }
  if(value >= 51 && value < 101){
    return '51-100';
  }
  if(value >= 101 && value < 501){
    return '101-500';
  }
  if(value >= 501 && value < 2001){
    return '501-2000';
  }
  if(value >= 2001 && value < 5001){
    return '2001-5000';
  }
  if(value >= 5001){
    return '5001+';
  }
  
}



module.exports = {
  getFatigueCommunication,
  getMostDelayedCommunication,
  getpriorityEngagementCommunication,
  getUpComingEventsData,
  getUpComingEventsDataV2,
  getShgRecommendation,
  getShgRecommendationV2,
  getShgRecommendationV3,
  getPlannedAndActualCommunicationsresponse,
  fatigueCommLogic,
  mostDelayedCommLogic,
  priorityEngagementLogic,
  fatigueCommLogicV2,
  getPlannedAndActualCommunicationsresponseV2,
  getPlannedAndActualCommunicationsresponseV3,
  getPlannedAndActualCommunicationsresponseV4,
  completedCommunicationLogic
}
