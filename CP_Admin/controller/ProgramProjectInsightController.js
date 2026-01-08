const sequelize = require('../config/database')
const Constant = require('../config/constant')
const mssqlDB = require('../config/mssqldatabase');

const {
  getHighestChangeImpactCurrentMonthV2,
  getHighestChangeImpactCurrentMonthV3,
  getMostImpactedStakeholderGroupV2,
  getMostImpactedCategoryCurrentMonthV2,
  getTotalNoOfStakeholderGroupsV2,
  getImpactedStakeholderV2,
  getFatigueCommunicationV2,
  getpriorityEngagementCommunicationV2,
  getMostDelayedCommunicationV2,
  getTotalNoOfLevel03,
  getFatigueCommunicationV3,
  getImpactedStakeholderV3,
  getMostImpactedStakeholderGroupV3,
  getPrioritizationData,
  getImpactedStakeholderV4,
  getCompletedCommunication,
  getNeedAttentionStakeholderForProject,
  getNeedAttentionStakeholderForProgram,
  getUpcomingCommunication,
  getDelayedCommunication,
  getImpactedLevel03,
} = require('../services/insights')

const { estimateMultiFactor } = require('../config/constant')

const { getPrioritizationDataForProgramLevelV2 } = require('@cp/common')
const { sortResultsByName } = require('../utils/utils')

const getProgramProjectInsightsV2 = async (id, level, type, ctx) => {
  try {
    const result = {}

    if (
      type == Constant.pageType.PROJECT ||
      type == Constant.pageType.PROGRAM ||
      type == Constant.pageType.CHANGEIMPACT
    ) {
      const [mostImpactedShg, highestCICurrMonth] = await Promise.all([
        getMostImpactedStakeholderGroupV2(id, level, sequelize, ctx),
        getHighestChangeImpactCurrentMonthV2(id, level, sequelize, ctx),
      ])
      result.mostImpactedShgData = mostImpactedShg
      result.highestCICurrMonth = highestCICurrMonth
    }

    if (type == Constant.pageType.CHANGEIMPACT) {
      const mostImpactedCategoryCurrMonth =
        await getMostImpactedCategoryCurrentMonthV2(id, level, sequelize, ctx)
      result.mostImpactedCategoryCurrMonth = mostImpactedCategoryCurrMonth
    }

    if (type == Constant.pageType.STAKEHOLDER) {
      const [totalStakeholderGroups, mostImpactedStakeholderCurrMonth] =
        await Promise.all([
          getTotalNoOfStakeholderGroupsV2(id, level, sequelize, ctx),
          getImpactedStakeholderV2(id, level, 'MOST', sequelize, ctx),
        ])
      result.totalStakeholderGroups = totalStakeholderGroups
      result.mostImpactedStakeholderCurrMonth = mostImpactedStakeholderCurrMonth
    }

    if (
      type == Constant.pageType.PROJECT ||
      type == Constant.pageType.PROGRAM ||
      type == Constant.pageType.STAKEHOLDER
    ) {
      const stakeholderNeedsAttention = await getImpactedStakeholderV2(
        id,
        level,
        'LEAST',
        sequelize,
        ctx
      )
      result.stakeholderNeedsAttention = stakeholderNeedsAttention
    }

    if (type == Constant.pageType.COMMUNICATION) {
      const [
        fatigueCommunication,
        mostDelayedCommunication,
        priorityEngagementCommunication,
      ] = await Promise.all([
        getFatigueCommunicationV2(id, level, sequelize, ctx),
        getMostDelayedCommunicationV2(id, level, sequelize, ctx),
        getpriorityEngagementCommunicationV2(id, level, sequelize, ctx),
      ])

      result.fatigueCommunication = fatigueCommunication
      result.mostDelayedCommunication = mostDelayedCommunication
      result.priorityEngagementCommunication = priorityEngagementCommunication
    }

    return result
  } catch (error) {
    console.error(error)
    throw error
  }
}

/**
 * ---------------------------------------------
 *        Version 3 Functions
 * ---------------------------------------------
 */
const getProgramProjectInsightsV3 = async (id, level, type, ctx) => {
  try {
    const result = {}

    if (isProjectProgramOrChangeImpactV3(type)) {
      await handleProjectProgramOrChangeImpactV3(id, level, type, ctx, result)
    }

    if (type == Constant.pageType.CHANGEIMPACTV3) {
      await handleChangeImpactV3(id, level, ctx, result)
    }

    if (type == Constant.pageType.STAKEHOLDER) {
      await handleStakeholder(id, level, ctx, result)
    }

    if (isProjectProgramOrStakeholder(type)) {
      await handleProjectProgramOrStakeholder(id, level, ctx, result)
    }

    if (type == Constant.pageType.COMMUNICATION) {
      await handleCommunication(id, level, ctx, result)
    }

    return result
  } catch (error) {
    console.error(error)
    throw error
  }
}

/**
 * ---------------------------------------------
 *        Version 4 Functions
 * ---------------------------------------------
 */
const getProgramProjectInsightsV4 = async (
  id,
  level,
  type,
  period,
  category,
  ctx
) => {
  try {
    const result = {}

    if (isProjectProgramOrChangeImpactV3(type)) {
      await handleProjectProgramOrChangeImpactV4(id, level, type, period, ctx, result)
    }

    if (type == Constant.pageType.CHANGEIMPACTV3) {
      await handleChangeImpactV3(id, level, ctx, result)
    }

    if (isProjectProgramOrStakeholder(type)) {
      await handleStakeholderV2(id, level, period, category, ctx, result)
    }

    if (type == Constant.pageType.COMMUNICATION) {
      await handleCommunicationV2(id, level, ctx, result, category, period)
    }

    return result
  } catch (error) {
    console.error(error)

    throw error
  }
}



const isProjectProgramOrChangeImpactV3 = (type) => {
  return (
    type == Constant.pageType.PROJECT ||
    type == Constant.pageType.PROGRAM ||
    type == Constant.pageType.CHANGEIMPACTV3
  )
}

const handleProjectProgramOrChangeImpactV3 = async (
  id,
  level,
  type,
  ctx,
  result
) => {
  const [mostImpactedLevel04Data, highestCICurrMonth] = await Promise.all([
    getMostImpactedStakeholderGroupV3(id, level, sequelize, ctx),
    getHighestChangeImpactCurrentMonthV2(id, level, sequelize, ctx),
  ])
  if (type == Constant.pageType.CHANGEIMPACTV3) {
    if (level == Constant.levels.PROGRAM) {
      result.mostImpactedLevel03Data = mostImpactedLevel04Data
    } else {
      result.mostImpactedLevel04Data = mostImpactedLevel04Data
    }
  } else {
    result.mostImpactedShgData = mostImpactedLevel04Data
  }
  result.highestCICurrMonth = highestCICurrMonth
}

const handleProjectProgramOrChangeImpactV4 = async (id, level, type, period, ctx, result) => {
  const [mostImpactedLevel04Data, highestCICurrMonth] = await Promise.all([
    getMostImpactedStakeholderGroupV3(id, level, sequelize, ctx),
    getHighestChangeImpactCurrentMonthV3(id, level, period, mssqlDB, ctx),
  ])
  if (type == Constant.pageType.CHANGEIMPACTV3) {
    if (level == Constant.levels.PROGRAM) {
      result.mostImpactedLevel03Data = mostImpactedLevel04Data
    } else {
      result.mostImpactedLevel04Data = mostImpactedLevel04Data
    }
  } else {
    result.mostImpactedShgData = mostImpactedLevel04Data
  }
  result.highestCICurrMonth = highestCICurrMonth
}

const handleChangeImpactV3 = async (id, level, ctx, result) => {
  const mostImpactedCategoryCurrMonth =
    await getMostImpactedCategoryCurrentMonthV2(id, level, sequelize, ctx)
  result.mostImpactedCategoryCurrMonth = mostImpactedCategoryCurrMonth
}

const handleStakeholder = async (id, level, ctx, result) => {
  if (level == Constant.Ids_Level_Program) {
    const [totalLevel03, mostImpactedLevel03CurrMonth] = await Promise.all([
      getTotalNoOfLevel03(id, level, sequelize, ctx),
      getImpactedStakeholderV3(id, level, 'MOST', sequelize, ctx),
    ])
    result.totalLevel03Groups = totalLevel03
    result.mostImpactedLevel03CurrMonth = mostImpactedLevel03CurrMonth
  } else {
    const [totalLevel04, mostImpactedLevel04CurrMonth] = await Promise.all([
      getTotalNoOfStakeholderGroupsV2(id, level, sequelize, ctx),
      getImpactedStakeholderV2(id, level, 'MOST', sequelize, ctx),
    ])
    result.totalLevel04Groups = totalLevel04
    result.mostImpactedLevel04CurrMonth = mostImpactedLevel04CurrMonth
  }
}

const handleStakeholderV2 = async (
  id,
  level,
  period,
  category,
  ctx,
  result
) => {
  if (category == Constant.shgWidgetCategory.MostImpacted) {
    result.mostImpacted =
      level == Constant.Ids_Level_Program
        ? await getImpactedLevel03(id, level, period, sequelize, ctx)
        : await getImpactedStakeholderV4(id, level, period, sequelize, ctx)
  }
  if (category == Constant.shgWidgetCategory.NeedsAttention) {
    result.needsAttention =
      level == Constant.Ids_Level_Program
        ? await getNeedAttentionStakeholderForProgram(id, level, period, sequelize, ctx)
        : await getNeedAttentionStakeholderForProject(id, level, period, sequelize, ctx)
  }
}

const handleStakeholderNeedsAttention = async (id, level, period, ctx, result) => {
  result.needsAttention =
    level == Constant.Ids_Level_Program
      ? await getNeedAttentionStakeholderProgram(id, level, 'MOST', sequelize, ctx)
      : await getNeedAttentionStakeholderProject(id, level, period, sequelize, ctx)
}

const isProjectProgramOrStakeholder = (type) => {
  return (
    type == Constant.pageType.PROJECT ||
    type == Constant.pageType.PROGRAM ||
    type == Constant.pageType.STAKEHOLDER
  )
}

const handleProjectProgramOrStakeholder = async (id, level, ctx, result) => {
  if (level === Constant.Ids_Level_Program) {
    const filterObj = {
      workstreams: '',
      stakeholders: '',
      location1: '',
      location2: '',
      location3: '',
      bph1: '',
      bph2: '',
      bph3: '',
    }
    result.level03NeedsAttention = null

    const level04NeedsAttention = await getPrioritizationDataForProgramLevelV2(
      sequelize,
      id,
      level,
      filterObj,
      'N',
      false,
      ctx
    )
    if (level04NeedsAttention.length) {
      const resultData = level04NeedsAttention.filter((el) => el.level === 3)
      const highestAttentionScore = Math.max(
        ...resultData.map((item) => item.attentionScore)
      )
      let highestScoreObjects = resultData.filter(
        (item) => item.attentionScore === highestAttentionScore
      )

      highestScoreObjects =
        highestScoreObjects.length > 1
          ? sortResultsByName(highestScoreObjects)
          : highestScoreObjects
      const resultValue =
        highestScoreObjects.length == 1
          ? {
            id: highestScoreObjects[0]?.id,
            name: highestScoreObjects[0]?.name,
          }
          : filterBasedOnEmpRange(highestScoreObjects)

      result.level03NeedsAttention = resultValue
    }
  } else {
    const filterObj = {
      workstreams: '',
      stakeholders: '',
      location1: '',
      location2: '',
      location3: '',
      bph1: '',
      bph2: '',
      bph3: '',
      orgUIds: '',
      baUIds: '',
      sbaUIds: '',
    }
    const response = {
      dataByLevel04: [],
    }
    const hasFilter = 'N'

    let resultObj = await getPrioritizationData(
      sequelize,
      id,
      level,
      filterObj,
      'N',
      ctx
    )

    if (!resultObj.personaObj) {
      return Constant.No_Records
    }

    resultObj = resultObj.mergedArray
    resultObj = resultObj.map((res) => {
      res.estimateNumberOfEmployees = res.estimateNoOfEmployees
      return res
    })

    // List of fields to remove based on the filter condition
    const fieldsForHasFilterY = [
      'level',
      'rawChangeIntensity',
      'significance',
      'estimateNoOfEmployees',
      'attentionScore',
      'absoluteInfluenceScore',
    ]
    const fieldsForHasFilterNotY = [
      'level',
      'rawChangeIntensity',
      'significance',
      'estimateNoOfEmployees',
      'influenceLevel',
      'impact',
      'averageCategoryScore',
      'absoluteInfluenceScore',
    ]

    const fieldsToRemove =
      hasFilter === 'Y' ? fieldsForHasFilterY : fieldsForHasFilterNotY

    if (level == Constant.Ids_Level_Project) {
      response.dataByLevel04 = removeExtraFields(resultObj, 4, fieldsToRemove)
    }
    const level04NeedsAttention = await getHighNeedsAttention(
      response.dataByLevel04
    )

    if (level04NeedsAttention != null) {
      delete level04NeedsAttention.attentionScore
      delete level04NeedsAttention.estimateNumberOfEmployees
    }
    result.level04NeedsAttention = level04NeedsAttention
  }
}

const getHighNeedsAttention = (outputArr) => {
  outputArr =
    outputArr?.length > 1
      ? outputArr.sort((a, b) => a.name.localeCompare(b.name))
      : outputArr
  return outputArr.reduce((accumulator, currentValue) => {
    if (accumulator.attentionScore > currentValue.attentionScore) {
      return accumulator
    } else if (accumulator.attentionScore < currentValue.attentionScore) {
      return currentValue
    }
    return accumulator
  })
}

const removeExtraFields = (result, level, fieldsToRemove) => {
  return result
    .filter((el) => el.level === level)
    .map(
      ({
        level,
        rawChangeIntensity,
        significance,
        estimateNoOfEmployees,
        absoluteInfluenceScore,
        ...rest
      }) => {
        // Remove the fields dynamically
        fieldsToRemove.forEach((field) => delete rest[field])
        return rest
      }
    )
}

const handleCommunication = async (id, level, ctx, result) => {
  const [
    fatigueCommunication,
    mostDelayedCommunication,
    priorityEngagementCommunication,
  ] = await Promise.all([
    getFatigueCommunicationV3(id, level, sequelize, ctx),
    getMostDelayedCommunicationV2(id, level, sequelize, ctx),
    getpriorityEngagementCommunicationV2(id, level, sequelize, ctx),
  ])

  result.fatigueCommunication = fatigueCommunication
  result.mostDelayedCommunication = mostDelayedCommunication
  result.priorityEngagementCommunication = priorityEngagementCommunication
}

const filterBasedOnEmpRange = (data) => {
  data.forEach((obj) => {
    obj.maxVal = estimateMultiFactor[obj.estimateNoOfEmployees]
  })
  const maxEmpRange = Math.max(...data.map((obj) => obj.maxVal))
  let result = data.filter((obj) => obj.maxVal === maxEmpRange)
  result = result?.length > 1 ? sortResultsByName(result) : result
  return { id: result[0].id, name: result[0].name }
}

const handleCommunicationV2 = async (id, level, ctx, result, category, period) => {

  if (category == 'upcoming') {
    result.upcomingCommunication = await getUpcomingCommunication(id, level, sequelize, period, ctx)
  } else if (category == 'delayed') {
    result.delayedCommunication = await getDelayedCommunication(id, level, sequelize, period, ctx)
  } else if (category === 'completed') {
    result.completedCommunication = await getCompletedCommunication(id, level, sequelize, period, ctx)
  }

}

module.exports = {
  getProgramProjectInsightsV2,
  getProgramProjectInsightsV3,
  getProgramProjectInsightsV4,
}
