const constant = require('../config/constant')
const sequelize = require('../config/database')
const { getProjectIds } = require('./CommonUtilsController')
const { getPrioritizationData } = require('../services/stakeholder.service')

const { Sequelize } = require('sequelize')
const {
  getAverageCategoryScore,
  getPersonaData,
  getStakeholderAvgScoreAsPerCIV2,
  getAverageCategoryScoreV2,
  getOutputForStakeholderPrioritizationV2,
  getPersonaDataV2,
  getStakeholderAvgScoreAsPerCIV3,
  getPrioritizationDataForProgramLevel,
  getStakeholderAvgScoreAsPerCIV4,
  getPrioritizationDataForProgramLevelV2,
  getPersonaDataV4
} = require('@cp/common')

const logger = require('../logger/logger')
const { BadRequestError } = require('@cp/common/src/errors')

const prepareArray = (array) => {
  return Array.isArray(array) && array.length > 0 ? array.join(',') : array
}
// version2
const getStakeholderPrioritizationV2 = async ({
  context,
  projectIds,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  level,
}) => {
  try {
    logger.info('Get Stakeholder Prioritization ')

    const response = {
      dataByLevel04: [],
      dataByPersona: [],
    }
    const output = []

    if (projectIds === null || !projectIds.length) {
      return constant.No_Records
    }

    workstreams = prepareArray(workstreams)
    stakeholders = prepareArray(stakeholders)
    location1 = prepareArray(location1)
    location2 = prepareArray(location2)
    location3 = prepareArray(location3)
    bph1 = prepareArray(bph1)
    bph2 = prepareArray(bph2)
    bph3 = prepareArray(bph3)

    const outputArr = await getStakeholderAvgScoreAsPerCIV2(
      sequelize,
      projectIds,
      null,
      level,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      false,
      context
    )
    if (!outputArr.length || outputArr === constant.No_Records) {
      return constant.No_Records
    }

    const averageCategoryScoreObj = await getAverageCategoryScoreV2(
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
      false,
      context
    )

    response.dataByLevel04 = await getOutputForStakeholderPrioritizationV2(
      outputArr,
      averageCategoryScoreObj,
      output,
      false
    )

    response.dataByPersona = await getPersonaDataV2(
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
      false,
      context
    )

    return response
  } catch (err) {
    if (err.status) throw err
    throw new BadRequestError(err)
  }
}

async function getStakeholdergroups(clientUId) {
  try {
    logger.info('Get Stakeholder Data for clientUId')
    const rs = await sequelize.query(
      'EXEC [usp_getshgdetailsWithClientId]  @ClientID=:clientUId',
      {
        replacements: { clientUId },
        type: Sequelize.QueryTypes.RAW,
      }
    )
    return rs[0]
  } catch (error) {
    console.log(`getStakeholdergroups Error: ${error}`)
    throw error
  }
}

async function getStakeholdergroupsV2(clientId) {
  try {
    logger.info('Get Stakeholder Data for clientUId')
    const rs = await sequelize.query(
      'EXEC [usp_getshgdetailsWithClientId_v2]  @ClientID=:clientId',
      {
        replacements: { clientId },
        type: Sequelize.QueryTypes.RAW,
      }
    )
    return rs[0]
  } catch (error) {
    console.log(`getStakeholdergroups Error: ${error}`)
    throw error
  }
}

async function getClientdetails() {
  try {
    logger.info('Get Client details')
    const activeRowStatusUId = constant.ActiveStatusUId
    const clientquery = `select Name AS clientName,clientuid AS clientUuid from client where RowStatusUId = '${activeRowStatusUId}'`
    const rs = await sequelize.query(clientquery, {
      type: Sequelize.QueryTypes.SELECT,
    })
    return [{ clients: rs }]
  } catch (error) {
    console.log(`getClientdetails Error: ${error}`)
    throw error
  }
}

async function getClientdetailsV2() {
  try {
    logger.info('Get Client details')
    const activeRowStatusUId = constant.ActiveStatusUId
    const clientquery = `select Name AS name,clientuid AS id from client where RowStatusUId = '${activeRowStatusUId}'`
    const rs = await sequelize.query(clientquery, {
      type: Sequelize.QueryTypes.SELECT,
    })
    return [{ clients: rs }]
  } catch (error) {
    console.log(`getClientdetails Error: ${error}`)
    throw error
  }
}

/**
 * stakeholder prioritization & stakeholder recommendations api
 */
const getStakeholderPrioritizationV3 = async ({
  context,
  workstreams,
  stakeholders,
  location1,
  location2,
  location3,
  bph1,
  bph2,
  bph3,
  level,
  id,
}) => {
  try {
    logger.info('Get Stakeholder Prioritization v3')

    const response = {
      dataByLevel01: [],
      dataByLevel02: [],
      dataByLevel03: [],
      dataByLevel04: [],
      dataByPersona: [],
    }
    const output = []

    workstreams = prepareArray(workstreams)
    stakeholders = prepareArray(stakeholders)
    location1 = prepareArray(location1)
    location2 = prepareArray(location2)
    location3 = prepareArray(location3)
    bph1 = prepareArray(bph1)
    bph2 = prepareArray(bph2)
    bph3 = prepareArray(bph3)

    if (level == 'PROJECT') {
      const outputArr = await getStakeholderAvgScoreAsPerCIV3(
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
        false,
        context
      )
      if (!outputArr.length || outputArr === constant.No_Records) {
        return constant.No_Records
      }
      response.dataByLevel01 = null
      response.dataByLevel02 = null
      response.dataByLevel03 = null
      const projectIds = await getProjectIds(context, id, level)
      const averageCategoryScoreObj = await getAverageCategoryScoreV2(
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
        false,
        context
      )

      response.dataByLevel04 = await getOutputForStakeholderPrioritizationV2(
        outputArr,
        averageCategoryScoreObj,
        output,
        false
      )

      response.dataByPersona = await getPersonaDataV2(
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
        false,
        context
      )
    }
    if (level == 'PROGRAM') {
      let result = await getPrioritizationDataForProgramLevel(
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
        false,
        context
      )

      if (!result.length) {
        return constant.No_Records
      }
      response.dataByLevel04 = null
      response.dataByPersona = null
      result = result.map((res) => {
        res.estimateNumberOfEmployees = res.estimateNoOfEmployees
        return res
      })

      response.dataByLevel01 = result
        .filter((el) => el.level === 1)
        .map(
          ({
            level,
            rawChangeIntensity,
            significance,
            estimateNoOfEmployees,
            ...rest
          }) => rest
        )
      response.dataByLevel02 = result
        .filter((el) => el.level === 2)
        .map(
          ({
            level,
            rawChangeIntensity,
            significance,
            estimateNoOfEmployees,
            ...rest
          }) => rest
        )
      response.dataByLevel03 = result
        .filter((el) => el.level === 3)
        .map(
          ({
            level,
            rawChangeIntensity,
            significance,
            estimateNoOfEmployees,
            ...rest
          }) => rest
        )
    }

    return response
  } catch (err) {
    if (err.status) throw err
    throw new BadRequestError(err)
  }
}

/**
 * stakeholder prioritization & stakeholder recommendations api
 */
const getStakeholderPrioritizationV4 = async ({
  context,
  level,
  id,
  hasFilter,
  filterObj,
}) => {
  try {
    const response = {
      dataByLevel01: [],
      dataByLevel02: [],
      dataByLevel03: [],
      dataByLevel04: [],
      dataByPersona: [],
    }
    let finalResult = []
    let {
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
    } = filterObj

    workstreams = prepareArray(workstreams)
    stakeholders = prepareArray(stakeholders)
    location1 = prepareArray(location1)
    location2 = prepareArray(location2)
    location3 = prepareArray(location3)
    bph1 = prepareArray(bph1)
    bph2 = prepareArray(bph2)
    bph3 = prepareArray(bph3)

    const filterObjConverted = {
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3
    }

    if (level === constant.Ids_Level_Project) {
      finalResult = await projectLevelData(
        response,
        id,
        level,
        filterObjConverted,
        hasFilter,
        context
      )
    } else if (level === constant.Ids_Level_Program) {
      finalResult = await programLevelData(
        response,
        id,
        level,
        filterObjConverted,
        hasFilter,
        context
      )
    }

    return finalResult
  } catch (err) {
    if (err.status) throw err
    throw new BadRequestError(err)
  }
}

const projectLevelData = async (
  response,
  id,
  level,
  filterObj,
  hasFilter,
  context
) => {
  const outputArr = await getStakeholderAvgScoreAsPerCIV4(
    sequelize,
    id,
    level,
    filterObj,
    hasFilter,
    false,
    context
  )

  if (!outputArr.length || outputArr === constant.No_Records) {
    return constant.No_Records
  }

  response.dataByLevel01 = null
  response.dataByLevel02 = null
  response.dataByLevel03 = null

  let averageCategoryScoreObj = []

  if (hasFilter === 'Y') {
    let {
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
    } = filterObj
    workstreams = prepareArray(workstreams)
    stakeholders = prepareArray(stakeholders)
    location1 = prepareArray(location1)
    location2 = prepareArray(location2)
    location3 = prepareArray(location3)
    bph1 = prepareArray(bph1)
    bph2 = prepareArray(bph2)
    bph3 = prepareArray(bph3)
    const projectIds = await getProjectIds(context, id, level)
    averageCategoryScoreObj = await getAverageCategoryScoreV2(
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
      false,
      context
    )

    const personaData = await getPersonaDataV2(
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
      false,
      context
    )
    response.dataByPersona = !personaData.length
      ? null
      : personaData.map(({ attentionScore, ...rest }) => rest)
  } else {
    delete response.dataByPersona
  }

  const level04Res = await getOutputForStakeholderPrioritizationV2(
    outputArr,
    averageCategoryScoreObj,
    [],
    false
  )

  if (hasFilter === 'Y') {
    response.dataByLevel04 = level04Res.map(
      ({ attentionScore, ...rest }) => rest
    )
  } else {
    response.dataByLevel04 = level04Res.map(
      ({ influenceLevel, impact, averageCategoryScore, ...rest }) => rest
    )
  }
  return response
}

const programLevelData = async (
  response,
  id,
  level,
  filterObj,
  hasFilter,
  context
) => {
  let result = await getPrioritizationDataForProgramLevelV2(
    sequelize,
    id,
    level,
    filterObj,
    hasFilter,
    false,
    context
  )

  if (!result.length) {
    return constant.No_Records
  }

  response.dataByLevel04 = null
  response.dataByPersona = null

  result = result.map((res) => {
    res.estimateNumberOfEmployees = res.estimateNoOfEmployees
    return res
  })

  if (hasFilter === 'Y') {
    response.dataByLevel01 = result
      .filter((el) => el.level === 1)
      .map(
        ({
          level,
          rawChangeIntensity,
          significance,
          estimateNoOfEmployees,
          attentionScore,
          absoluteInfluenceScore,
          ...rest
        }) => rest
      )
    response.dataByLevel02 = result
      .filter((el) => el.level === 2)
      .map(
        ({
          level,
          rawChangeIntensity,
          significance,
          estimateNoOfEmployees,
          attentionScore,
          absoluteInfluenceScore,
          ...rest
        }) => rest
      )
    response.dataByLevel03 = result
      .filter((el) => el.level === 3)
      .map(
        ({
          level,
          rawChangeIntensity,
          significance,
          estimateNoOfEmployees,
          attentionScore,
          absoluteInfluenceScore,
          ...rest
        }) => rest
      )
  } else {
    delete response.dataByPersona
    response.dataByLevel01 = result
      .filter((el) => el.level === 1)
      .map(
        ({
          level,
          rawChangeIntensity,
          significance,
          estimateNoOfEmployees,
          influenceLevel,
          impact,
          averageCategoryScore,
          absoluteInfluenceScore,
          ...rest
        }) => rest
      )
    response.dataByLevel02 = result
      .filter((el) => el.level === 2)
      .map(
        ({
          level,
          rawChangeIntensity,
          significance,
          estimateNoOfEmployees,
          influenceLevel,
          impact,
          averageCategoryScore,
          absoluteInfluenceScore,
          ...rest
        }) => rest
      )
    response.dataByLevel03 = result
      .filter((el) => el.level === 3)
      .map(
        ({
          level,
          rawChangeIntensity,
          significance,
          estimateNoOfEmployees,
          influenceLevel,
          impact,
          averageCategoryScore,
          absoluteInfluenceScore,
          ...rest
        }) => rest
      )
  }
  return response
}

/**
 * stakeholder prioritization & stakeholder recommendations v5 api
 */
const getStakeholderPrioritizationV5 = async ({
  context,
  level,
  id,
  hasFilter,
  filterObj,
}) => {
  try {
    const response = {
      dataByLevel01: [],
      dataByLevel02: [],
      dataByLevel03: [],
      dataByLevel04: [],
      dataByPersona: [],
    }

    let result = await getPrioritizationData(
      sequelize,
      id,
      level,
      filterObj,
      hasFilter,
      context
    )
  
    if (!result.personaObj) {
      return constant.No_Records
    }
  
    if(level === constant.Ids_Level_Program) {
      response.dataByLevel04 = null
      response.dataByPersona = null
    }else {
      const personaData = await getPersonaDataV4(
        sequelize,
        id,
        filterObj,
        false,
        context
      )
      response.dataByPersona = !personaData.length
        ? null
        : personaData.map(({ attentionScore, ...rest }) => rest)
    }
    
    result = result.mergedArray
    result = result.map((res) => {
      res.estimateNumberOfEmployees = res.estimateNoOfEmployees
      return res
    })
  
    if(hasFilter === 'N') {
      delete response.dataByPersona
    }
   
    // List of fields to remove based on the filter condition
  const fieldsForHasFilterY = ['level','rawChangeIntensity', 'significance', 'estimateNoOfEmployees', 'attentionScore', 'absoluteInfluenceScore'];
  const fieldsForHasFilterNotY = ['level','rawChangeIntensity', 'significance', 'estimateNoOfEmployees', 'influenceLevel', 'impact', 'averageCategoryScore', 'absoluteInfluenceScore'];

  const fieldsToRemove = hasFilter === 'Y' ? fieldsForHasFilterY : fieldsForHasFilterNotY;

  response.dataByLevel01 = removeExtraFields(result, 1, fieldsToRemove);
  response.dataByLevel02 = removeExtraFields(result, 2, fieldsToRemove);
  response.dataByLevel03 = removeExtraFields(result, 3, fieldsToRemove);
  if(level == constant.Ids_Level_Project) {
    response.dataByLevel04 = removeExtraFields(result, 4, fieldsToRemove);
  }
    return response
  } catch (err) {
    if (err.status) throw err
    throw new BadRequestError(err)
  }
}

const removeExtraFields = (result, level, fieldsToRemove) => {
  return result
    .filter((el) => el.level === level)
    .map(({ level, rawChangeIntensity, significance, estimateNoOfEmployees, absoluteInfluenceScore, ...rest }) => {
      // Remove the fields dynamically
      fieldsToRemove.forEach(field => delete rest[field]);
      return rest;
    });
};


module.exports = {
  getAverageCategoryScore,
  getPersonaData,
  getStakeholdergroups,
  getClientdetails,
  getClientdetailsV2,
  getStakeholdergroupsV2,
  getStakeholderPrioritizationV2,
  getStakeholderPrioritizationV3,
  getStakeholderPrioritizationV4,
  getStakeholderPrioritizationV5
}
