const {
  CustomError,
  callStoredProcedure,
  webjobAppInsightLogger,
  stringify,
  getStakeholderGroupByPerception,
  getOverallCIScore,
} = require('@cp/common')
const _ = require('lodash')
const { pick, forEach } = require('lodash')
const { QueryTypes } = require('sequelize')
const sequelize = require('../config/database')
const { ChangeImpactModel } = require('../models/change-impact.model')
const { CILocationModel } = require('../models/ci-location.model')
const { CIWorkstreamModel } = require('../models/ci-workstream.model')
const { CIStakeholderModel } = require('../models/ci-stakeholder.model')
const {
  prepareData,
  prepareStakeholders,
  prepareLocations,
  prepareWorkstreams,
  bulkCreateIfNotEmpty,
} = require('./helperService')

/**
 * Method to create a new change impact
 * @param {string} projectUId project id
 * @param {Object} payload change impact data object
 * @returns {Promise<Object>} change impact
 */
const createChangeImpact = async (projectUId, payload) => {
  const {
    stakeholders,
    locations,
    workstreams,
    projectDependencies,
    ...changeImpactData
  } = payload
  if (projectDependencies && projectDependencies.length) {
    changeImpactData.projectDependencies = projectDependencies.join(',')
  }

  try {
    const changeImpact = await sequelize.transaction(async (transaction) => {
      const ci = await ChangeImpactModel.create(
        { ...changeImpactData, projectUId },
        {
          transaction,
        }
      )

      if (stakeholders && stakeholders.length) {
        const data = stakeholders.map((sh) => ({
          changeImpactUId: ci.uid,
          ...sh,
        }))
        await CIStakeholderModel.bulkCreate(data, { transaction })
      }

      if (locations) {
        const data = { changeImpactUId: ci.uid, ...locations }
        await CILocationModel.create(data, { transaction })
      }

      if (workstreams && workstreams.length) {
        const data = workstreams.map((workstreamUId) => ({
          changeImpactUId: ci.uid,
          workstreamUId,
        }))
        await CIWorkstreamModel.bulkCreate(data, { transaction })
      }

      return ci
    })

    return {
      ...changeImpact.dataValues,
      stakeholders,
      locations,
      workstreams,
      projectDependencies,
    }
  } catch (error) {
    throw error
  }
}

/**
 * Method to get all the change impacts
 * @param {string} projectUId project id
 * @returns {Promise<Object[]>} array of change impacts
 */
const readChangeImpact = async (projectUId) => {
  try {
    const changeImpacts = await ChangeImpactModel.findAll({
      where: {
        projectUId,
      },
      include: [
        'stakeholders',
        'location1',
        'location2',
        'location3',
        'workstreams',
      ],
    })

    return changeImpacts.map(({ dataValues }) => ({
      ...pick(dataValues, [
        'uid',
        'id',
        'projectUId',
        'title',
        'summary',
        'currentState',
        'futureState',
        'creator',
        'owner',
        'startDate',
        'endDate',
        'degreeOfImpactPeople',
        'degreeOfImpactProcess',
        'degreeOfImpactTechnology',
        'riskLevel',
        'riskLikelihood',
        'projectDependencies',
        'createdAt',
        'updatedAt',
      ]),
      stakeholders: dataValues.stakeholders.map(({ dataValues: sh }) => ({
        uid: sh.uid,
        name: sh.name,
        perceptionOfChange: sh.CILevel04Map.dataValues.perceptionOfChange,
        createdAt: sh.CILevel04Map.createdAt,
        updatedAt: sh.CILevel04Map.updatedAt,
      })),
      locations: {
        location1: dataValues.location1.map((loc) => ({
          uid: loc.uid,
          level1: loc.locationLevel1,
          createdAt: loc.CILevel04Location.createdAt,
          updatedAt: loc.CILevel04Location.updatedAt,
        })),
        location2: dataValues.location2.map((loc) => ({
          uid: loc.uid,
          level2: loc.locationLevel2,
          createdAt: loc.CILevel04Location.createdAt,
          updatedAt: loc.CILevel04Location.updatedAt,
        })),
        location3: dataValues.location3.map((loc) => ({
          uid: loc.uid,
          level3: loc.locationLevel3,
          createdAt: loc.CILevel04Location.createdAt,
          updatedAt: loc.CILevel04Location.updatedAt,
        })),
      },
      workstreams: dataValues.workstreams.map((ws) => ({
        uid: ws.uid,
        name: ws.name,
        createdAt: ws.CIWorkstreamMap.createdAt,
        updatedAt: ws.CIWorkstreamMap.updatedAt,
      })),
    }))
  } catch (error) {
    throw error
  }
}

/**
 * Method to update a change impact
 * @param {string} projectUId project uid
 * @param {string} changeImpactUId change impact uid
 * @param {Object} payload change impact data object
 * @returns {Promise<void>}
 */
const updateChangeImpact = async (projectUId, changeImpactUId, payload) => {
  const {
    stakeholders,
    locations,
    workstreams,
    projectDependencies,
    ...changeImpactData
  } = payload
  const changeImpact = await ChangeImpactModel.findOne({
    where: { projectUId, uid: changeImpactUId },
  })

  if (!changeImpact) {
    throw new CustomError('Not found', 404)
  }

  if (projectDependencies && projectDependencies.length) {
    changeImpactData.projectDependencies = projectDependencies.join(',')
  }

  try {
    await sequelize.transaction(async (transaction) => {
      await changeImpact.update(changeImpactData, { transaction })

      if (stakeholders && stakeholders.length) {
        const data = stakeholders.map((sh) => ({ changeImpactUId, ...sh }))
        await CIStakeholderModel.destroy({ where: { changeImpactUId } })
        await CIStakeholderModel.bulkCreate(data, { transaction })
      }

      if (locations) {
        const data = { changeImpactUId, ...locations }
        await CILocationModel.destroy({ where: { changeImpactUId } })
        await CILocationModel.create(data, { transaction })
      }

      if (workstreams) {
        await CIWorkstreamModel.destroy({ where: { changeImpactUId } })
      }
      if (workstreams && workstreams.length) {
        const data = workstreams.map((workstreamUId) => ({
          changeImpactUId,
          workstreamUId,
        }))
        await CIWorkstreamModel.bulkCreate(data, { transaction })
      }
    })
  } catch (error) {
    throw error
  }
}

/**
 * Method to bulk create change impacts
 * @param {string} projectUId project id
 * @param {Object[]} payload array of change impact data objects
 * @returns {Promise<void>}
 */
const bulkCreateChangeImpact = async (projectUId, payload) => {
  const data = prepareData(projectUId, payload)

  try {
    await sequelize.transaction(async (transaction) => {
      const ci = await ChangeImpactModel.bulkCreate(data, {
        transaction,
        validate: true,
      })

      const stakeholders = prepareStakeholders(payload, ci)
      const locations = prepareLocations(payload, ci)
      const workstreams = prepareWorkstreams(payload, ci)

      await bulkCreateIfNotEmpty(CIStakeholderModel, stakeholders, transaction)
      await bulkCreateIfNotEmpty(CILocationModel, locations, transaction)
      await bulkCreateIfNotEmpty(CIWorkstreamModel, workstreams, transaction)
    })
  } catch (error) {
    throw error
  }
}

/**
 * Method to get change impacts summary
 * @param {string} projectUId project id
 * @returns {Promise<Object>} change impacts summary
 */
const readChangeImpactExperience = async (projectUId) => {
  try {
    const result = await sequelize.query(
      'EXEC [usp_getchangeimpactsummary] @id=$1',
      {
        bind: [projectUId],
        type: QueryTypes.SELECT,
      }
    )
    return result.length ? result[0] : null
  } catch (error) {
    throw error
  }
}

/**
 * Method to get change impacts perception by stakeholder
 * @param {string} projectUId project id
 * @returns {Promise<Object[]>} change impacts perceptions
 */
const readChangeImpactPerception = async (projectUId) => {
  try {
    const result = await sequelize.query(
      'EXEC [usp_getchangeimpactperception] @id=$1',
      {
        bind: [projectUId],
        type: QueryTypes.SELECT,
      }
    )
    return result.length ? result : null
  } catch (error) {
    throw error
  }
}

/**
 * This function helps to get the stakeholder perception details and count
 * @param {*} ids PROJECT or PROGRAM UID
 * @param {*} level PROGRAM / PROJECT
 * @param {*} workstreamIds Array of GUID
 * @param {*} stakeholderIds Array of GUID
 * @param {*} location1 Array of GUID
 * @param {*} location2 Array of GUID
 * @param {*} location3 Array of GUID
 * @param {*} organizationIds Array of GUID
 * @param {*} businessAreaIds Array of GUID
 * @param {*} subBusinessAreaIds Array of GUID
 * @returns {Array of object} It returns stakeholder pecerption details and count as an array of object
 */
const getStakeholderGroupByPerceptions = async (details, ctx = '') => {
  try {
    const {
      ids,
      level,
      workstreams,
      level01Ids,
      level02Ids,
      level03Ids,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
    } = details
    webjobAppInsightLogger.trackTrace({
      message: 'Started getStakeholderGroupByPerceptions',
      id: ids,
      level,
    })
    const rs = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getshgbyperception',
      {
        ids,
        level,
        workstreams:
          Array.isArray(workstreams) && workstreams.length > 0
            ? workstreams.join(',')
            : workstreams,
        level01Ids:
          Array.isArray(level01Ids) && level01Ids.length > 0
            ? level01Ids.join(',')
            : level01Ids,
        level02Ids:
          Array.isArray(level02Ids) && level02Ids.length > 0
            ? level02Ids.join(',')
            : level02Ids,
        level03Ids:
          Array.isArray(level03Ids) && level03Ids.length > 0
            ? level03Ids.join(',')
            : level03Ids,
        stakeholders:
          Array.isArray(stakeholders) && stakeholders.length > 0
            ? stakeholders.join(',')
            : stakeholders,
        location1:
          Array.isArray(location1) && location1.length > 0
            ? location1.join(',')
            : location1,
        location2:
          Array.isArray(location2) && location2.length > 0
            ? location2.join(',')
            : location2,
        location3:
          Array.isArray(location3) && location3.length > 0
            ? location3.join(',')
            : location3,
        bph1: Array.isArray(bph1) && bph1.length > 0 ? bph1.join(',') : bph1,
        bph2: Array.isArray(bph2) && bph2.length > 0 ? bph2.join(',') : bph2,
        bph3: Array.isArray(bph3) && bph3.length > 0 ? bph3.join(',') : bph3,
      }
    )
    const res = getStakeholderGroupByPerception(rs)
    webjobAppInsightLogger.trackTrace({
      message: 'Completed getStakeholderGroupByPerceptions',
      id: ids,
      level,
    })

    return res.perceptionDetails.length === 0 &&
      Object.keys(res.maxCount).length === 0
      ? null
      : res
  } catch (error) {
    error.message =
      '{funcname:getStakeholderGroupByPerceptions,message:' +
      stringify(error) +
      '}'
    throw error
  }
}

const getStakeholderGroupByPerceptionsV2 = async (details, ctx = '') => {
  try {
    const {
      ids,
      level,
      workstreams,
      level01Ids,
      level02Ids,
      level03Ids,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
    } = details
    webjobAppInsightLogger.trackTrace({
      message: 'Started getStakeholderGroupByPerceptionsV2',
      id: ids,
      level,
    })
    const rs = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getshgbyperception',
      {
        ids,
        level,
        workstreams:
          Array.isArray(workstreams) && workstreams.length > 0
            ? workstreams.join(',')
            : workstreams,
        level01Ids:
          Array.isArray(level01Ids) && level01Ids.length > 0
            ? level01Ids.join(',')
            : level01Ids,
        level02Ids:
          Array.isArray(level02Ids) && level02Ids.length > 0
            ? level02Ids.join(',')
            : level02Ids,
        level03Ids:
          Array.isArray(level03Ids) && level03Ids.length > 0
            ? level03Ids.join(',')
            : level03Ids,
        stakeholders:
          Array.isArray(stakeholders) && stakeholders.length > 0
            ? stakeholders.join(',')
            : stakeholders,
        location1:
          Array.isArray(location1) && location1.length > 0
            ? location1.join(',')
            : location1,
        location2:
          Array.isArray(location2) && location2.length > 0
            ? location2.join(',')
            : location2,
        location3:
          Array.isArray(location3) && location3.length > 0
            ? location3.join(',')
            : location3,
        bph1: Array.isArray(bph1) && bph1.length > 0 ? bph1.join(',') : bph1,
        bph2: Array.isArray(bph2) && bph2.length > 0 ? bph2.join(',') : bph2,
        bph3: Array.isArray(bph3) && bph3.length > 0 ? bph3.join(',') : bph3,
      }
    )
    const res = getStakeholderGroupByPerception(rs)
    webjobAppInsightLogger.trackTrace({
      message: 'Completed getStakeholderGroupByPerceptionsV2',
      id: ids,
      level,
    })

    return res.perceptionDetails.length === 0 &&
      Object.keys(res.maxCount).length === 0
      ? null
      : res
  } catch (error) {
    error.message =
      '{funcname:getStakeholderGroupByPerceptionsV2,message:' +
      stringify(error) +
      '}'
    throw error
  }
}

/**
 * This function is to get the overall CI score for Graph
 * @param {*} id PROGRAM / PROJECT UID
 * @param {*} level PROGRAM/PROJECT
 * @returns It returs the overall CI score based on the filters selected
 */
const getOverallCIScores = async (params) => {
  try {
    const {
      ids,
      level,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
      context: ctx,
    } = params
    webjobAppInsightLogger.trackTrace({
      message: 'Started getOverallCIScore',
      id: ids,
      level,
    })
    const rs = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getoverallciscore',
      {
        ids,
        level,
        workstreams:
          Array.isArray(workstreams) && workstreams.length > 0
            ? workstreams.join(',')
            : workstreams,
        stakeholders:
          Array.isArray(stakeholders) && stakeholders.length > 0
            ? stakeholders.join(',')
            : stakeholders,
        location1:
          Array.isArray(location1) && location1.length > 0
            ? location1.join(',')
            : location1,
        location2:
          Array.isArray(location2) && location2.length > 0
            ? location2.join(',')
            : location2,
        location3:
          Array.isArray(location3) && location3.length > 0
            ? location3.join(',')
            : location3,
        bph1: Array.isArray(bph1) && bph1.length > 0 ? bph1.join(',') : bph1,
        bph2: Array.isArray(bph2) && bph2.length > 0 ? bph2.join(',') : bph2,
        bph3: Array.isArray(bph3) && bph3.length > 0 ? bph3.join(',') : bph3,
      }
    )

    const {
      peopleImpactLevel,
      peoplePercentage,
      processImpactLevel,
      processPercentage,
      technologyImpactLevel,
      technologyPercentage,
    } = getOverallCIScore(rs)

    const result = getPerception(
      rs,
      peopleImpactLevel,
      peoplePercentage,
      processImpactLevel,
      processPercentage,
      technologyImpactLevel,
      technologyPercentage
    )

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getOverallCIScore',
      id: ids,
      level,
    })
    return result
  } catch (error) {
    error.message =
      '{funcname:getOverallCIScore,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * This function is to get the overall CI score for Graph
 * @param {*} id PROGRAM / PROJECT UID
 * @param {*} level PROGRAM/PROJECT
 * @returns It returs the overall CI score based on the filters selected
 */
const getOverallCIScoresV2 = async (params) => {
  try {
    const {
      ids,
      level,
      workstreams,
      level1,
      level2,
      level3,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
      context: ctx,
    } = params
    webjobAppInsightLogger.trackTrace({
      message: 'Started getOverallCIScore_v2',
      id: ids,
      level,
    })
    const rs = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getoverallciscore_v2',
      {
        ids,
        level,
        workstreams:
          Array.isArray(workstreams) && workstreams.length > 0
            ? workstreams.join(',')
            : workstreams,
        level1:
          Array.isArray(level1) && level1.length > 0
            ? level1.join(',')
            : level1,
        level2:
          Array.isArray(level2) && level2.length > 0
            ? level2.join(',')
            : level2,
        level3:
          Array.isArray(level3) && level3.length > 0
            ? level3.join(',')
            : level3,
        stakeholders:
          Array.isArray(stakeholders) && stakeholders.length > 0
            ? stakeholders.join(',')
            : stakeholders,
        location1:
          Array.isArray(location1) && location1.length > 0
            ? location1.join(',')
            : location1,
        location2:
          Array.isArray(location2) && location2.length > 0
            ? location2.join(',')
            : location2,
        location3:
          Array.isArray(location3) && location3.length > 0
            ? location3.join(',')
            : location3,
        bph1: Array.isArray(bph1) && bph1.length > 0 ? bph1.join(',') : bph1,
        bph2: Array.isArray(bph2) && bph2.length > 0 ? bph2.join(',') : bph2,
        bph3: Array.isArray(bph3) && bph3.length > 0 ? bph3.join(',') : bph3,
      }
    )

    const {
      peopleImpactLevel,
      peoplePercentage,
      processImpactLevel,
      processPercentage,
      technologyImpactLevel,
      technologyPercentage,
    } = getOverallCIScore(rs)

    const result = getPerception(
      rs,
      peopleImpactLevel,
      peoplePercentage,
      processImpactLevel,
      processPercentage,
      technologyImpactLevel,
      technologyPercentage
    )

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getOverallCIScore_v2',
      id: ids,
      level,
    })

    return result
  } catch (error) {
    error.message =
      '{funcname:getOverallCIScore_v2,message:' + stringify(error) + '}'
    throw error
  }
}

function getPerception(
  rs,
  peopleImpactLevel,
  peoplePercentage,
  processImpactLevel,
  processPercentage,
  technologyImpactLevel,
  technologyPercentage
) {
  const result = []

  const peopleData = {
    label: 'People',
    count: rs[0][0].people_count,
    averageScore: rs[0][0].people_average,
    impactLevel: peopleImpactLevel,
    percentage:
      peoplePercentage == null ? 0 : Number(peoplePercentage.toFixed(2)),
  }

  const processData = {
    label: 'Process',
    count: rs[0][0].process_count,
    averageScore: rs[0][0].process_average,
    impactLevel: processImpactLevel,
    percentage:
      processPercentage == null ? 0 : Number(processPercentage.toFixed(2)),
  }

  const technologyData = {
    label: 'Technology',
    count: rs[0][0].technology_count,
    averageScore: rs[0][0].technology_average,
    impactLevel: technologyImpactLevel,
    percentage:
      technologyPercentage == null
        ? 0
        : Number(technologyPercentage.toFixed(2)),
  }

  result.push(peopleData, processData, technologyData, {
    totalCICount: rs[0][0].totalCICount,
  })

  return result
}

/**
 * This function is to get the overall CI score for Graph
 * @param {*} id PROGRAM / PROJECT UID
 * @param {*} level PROGRAM/PROJECT
 * @returns It returs the overall CI score based on the filters selected
 */
const getOverallCIScoresV3 = async (params) => {
  try {
    const { ids, level } = params
    webjobAppInsightLogger.trackTrace({
      message: 'Started getOverallCIScore_v3',
      id: ids,
      level,
    })

    const categoryTabData = await getChangeImpactSummaryByCategory(params)
    const orgSummaryData = await getChangeImpactSummaryByOrganization(params)
    const personaData = await getChangeImpactSummaryByPersona(params, orgSummaryData)

    const response = {
      category: categoryTabData,
      organization: orgSummaryData,
      Personas: personaData,
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getOverallCIScore_v3',
      id: ids,
      level,
    })

    return response
  } catch (error) {
    error.message =
      '{funcname:getOverallCIScore_v3,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * This function is to get the overall CI score for Graph
 * @param {*} id PROGRAM / PROJECT UID
 * @param {*} level PROGRAM/PROJECT
 * @returns It returs the overall CI score based on the filters selected
 */
const getChangeImpactSummaryByCategory = async (params) => {
  try {
    const {
      ids,
      level,
      workstreams,
      level1,
      level2,
      level3,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
      context: ctx,
    } = params
    webjobAppInsightLogger.trackTrace({
      message: 'Started getOverallCIScore_v3',
      id: ids,
      level,
    })

    const rs = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getcisummarybycategory',
      {
        ids,
        level,
        workstreams:
          Array.isArray(workstreams) && workstreams.length > 0
            ? workstreams.join(',')
            : workstreams,
        level1:
          Array.isArray(level1) && level1.length > 0
            ? level1.join(',')
            : level1,
        level2:
          Array.isArray(level2) && level2.length > 0
            ? level2.join(',')
            : level2,
        level3:
          Array.isArray(level3) && level3.length > 0
            ? level3.join(',')
            : level3,
        stakeholders:
          Array.isArray(stakeholders) && stakeholders.length > 0
            ? stakeholders.join(',')
            : stakeholders,
        location1:
          Array.isArray(location1) && location1.length > 0
            ? location1.join(',')
            : location1,
        location2:
          Array.isArray(location2) && location2.length > 0
            ? location2.join(',')
            : location2,
        location3:
          Array.isArray(location3) && location3.length > 0
            ? location3.join(',')
            : location3,
        bph1: Array.isArray(bph1) && bph1.length > 0 ? bph1.join(',') : bph1,
        bph2: Array.isArray(bph2) && bph2.length > 0 ? bph2.join(',') : bph2,
        bph3: Array.isArray(bph3) && bph3.length > 0 ? bph3.join(',') : bph3,
      }
    )

    const response = {
      people: {
        ciList: [],
        stakeholderDetails: [],
        cultureBehaviorChange: {
          ciList: [],
          stakeholderDetails: [],
        },
        employeeExperience: {
          ciList: [],
          stakeholderDetails: [],
        },
        ide: {
          ciList: [],
          stakeholderDetails: [],
        },
        leadership: {
          ciList: [],
          stakeholderDetails: [],
        },
        learningSkilling: {
          ciList: [],
          stakeholderDetails: [],
        },
      },
      process: {
        governance: {
          ciList: [],
          stakeholderDetails: [],
        },
        opModel: {
          ciList: [],
          stakeholderDetails: [],
        },
        orgDesign: {
          ciList: [],
          stakeholderDetails: [],
        },
        processProcedure: {
          ciList: [],
          stakeholderDetails: [],
        },
        rolesResponsibilities: {
          ciList: [],
          stakeholderDetails: [],
        },
        sustainability: {
          ciList: [],
          stakeholderDetails: [],
        },
        workingWays: {
          ciList: [],
          stakeholderDetails: [],
        },
        ciList: [],
        stakeholderDetails: [],
      },
      technology: {
        dataAnalytics: {
          ciList: [],
          stakeholderDetails: [],
        },
        insightsReporting: {
          ciList: [],
          stakeholderDetails: [],
        },
        security: {
          ciList: [],
          stakeholderDetails: [],
        },
        systemPlatform: {
          ciList: [],
          stakeholderDetails: [],
        },
        toolsTemplate: {
          ciList: [],
          stakeholderDetails: [],
        },
        ciList: [],
        stakeholderDetails: [],
      },
      totalCICount: null,
    }

    const data = rs[0]
    const ciCategoryData = data[0]?.categoryDataJSON ? JSON.parse(data[0].categoryDataJSON) : null;
    const ciData = data[1]?.ciDataJSON ? JSON.parse(data[1].ciDataJSON) : null;
    const l4CategoryData = data[2]?.l4CategoryDataJSON ? JSON.parse(data[2].l4CategoryDataJSON) : null;
    const l4PerceptionData = data[3]?.l4PerceptionJSON ? JSON.parse(data[3].l4PerceptionJSON) : null;

    if (ciCategoryData != null) {
      response.totalCICount = ciCategoryData[0].totalCICount;
      await getChangeImpactSummaryCategoryData(ciCategoryData, response)
      await getChangeImpactSummarySubCategoryData(ciCategoryData, response)
    } else {
      return null;
    }

    if (ciData != null) {
      await getChangeImpactList(ciData, response)
    } else {
      return  null;
    }
    if (l4CategoryData != null)  {
      await getL4List(l4CategoryData, l4PerceptionData, response)
    } else {
      return null;
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getOverallCIScore_v3',
      id: ids,
      level,
    })

    return response
  } catch (error) {
    error.message =
      '{funcname:getOverallCIScore_v3,message:' + stringify(error) + '}'
    throw error
  }
}

const getChangeImpactSummaryCategoryData = async (dataSet, result) => {
  const data = dataSet[0]
  // ...........people..................//
  result.people.impactedCICount = data.cicountaffectedby_people
  result.people.percentage = data.people_percentage != null ? truncateToDecimalPlaces(data.people_percentage, 2) : null
  result.people.score =  data.average_people_score != null ? truncateToDecimalPlaces(data.average_people_score, 2) : null
  result.people.scale = data.average_people_scale

  // ...........process..................//
  result.process.impactedCICount = data.cicountaffectedby_process
  result.process.percentage = data.process_percentage  != null ? truncateToDecimalPlaces(data.process_percentage, 2) : null
  result.process.score = data.average_process_score != null ? truncateToDecimalPlaces(data.average_process_score, 2) : null
  result.process.scale = data.average_process_scale

  // ...........technology..................//
  result.technology.impactedCICount = data.cicountaffectedby_technology
  result.technology.percentage = data.technology_percentage != null ? truncateToDecimalPlaces(data.technology_percentage, 2) : null
  result.technology.score = data.average_technology_score != null ? truncateToDecimalPlaces(data.average_technology_score, 2) : null
  result.technology.scale = data.average_technology_scale
}

const getChangeImpactSummarySubCategoryData = async (dataSet, result) => {
  const data = dataSet[0]
  // ...........people sub category..................//
  result.people.cultureBehaviorChange.impactedCICount = data.cicountaffectedby_culturebehaviorchange;
  result.people.cultureBehaviorChange.percentage = data.culturebehaviorchange_percentage != null ? truncateToDecimalPlaces(data.culturebehaviorchange_percentage, 2) : null;
  result.people.cultureBehaviorChange.score = data.average_culturebehaviorchange_score != null ? truncateToDecimalPlaces(data.average_culturebehaviorchange_score, 2) : null;
  result.people.cultureBehaviorChange.scale = data.average_culturebehaviorchange_scale;

  result.people.employeeExperience.impactedCICount =  data.cicountaffectedby_employeeexperience;
  result.people.employeeExperience.percentage =  data.employeeexperience_percentage != null ? truncateToDecimalPlaces(data.employeeexperience_percentage, 2) : null;
  result.people.employeeExperience.score = data.average_employeeexperience_score != null ? truncateToDecimalPlaces(data.average_employeeexperience_score, 2) : null;
  result.people.employeeExperience.scale = data.average_employeeexperience_scale;

  result.people.ide.impactedCICount = data.cicountaffectedby_ide;
  result.people.ide.percentage = data.ide_percentage != null ? truncateToDecimalPlaces(data.ide_percentage, 2) : null;
  result.people.ide.score = data.average_ide_score != null ? truncateToDecimalPlaces(data.average_ide_score, 2) : null;
  result.people.ide.scale = data.average_ide_scale;

  result.people.leadership.impactedCICount = data.cicountaffectedby_leadership;
  result.people.leadership.percentage = data.leadership_percentage != null ? truncateToDecimalPlaces(data.leadership_percentage, 2) : null;
  result.people.leadership.score = data.average_leadership_score != null ? truncateToDecimalPlaces(data.average_leadership_score, 2) : null;
  result.people.leadership.scale = data.average_leadership_scale;

  result.people.learningSkilling.impactedCICount = data.cicountaffectedby_learningskilling;
  result.people.learningSkilling.percentage = data.learningskilling_percentage != null ? truncateToDecimalPlaces(data.learningskilling_percentage, 2) : null;
  result.people.learningSkilling.score = data.average_learningskilling_score != null ? truncateToDecimalPlaces(data.average_learningskilling_score, 2) : null;
  result.people.learningSkilling.scale = data.average_learningskilling_scale;

  // ...........process sub category..................//
  result.process.governance.impactedCICount = data.cicountaffectedby_governance;
  result.process.governance.percentage = data.governance_percentage != null ? truncateToDecimalPlaces(data.governance_percentage, 2) : null;
  result.process.governance.score = data.average_governance_score != null ? truncateToDecimalPlaces(data.average_governance_score, 2) : null;
  result.process.governance.scale = data.average_governance_scale;

  result.process.opModel.impactedCICount = data.cicountaffectedby_opmodel;
  result.process.opModel.percentage = data.opmodel_percentage != null ? truncateToDecimalPlaces(data.opmodel_percentage, 2) : null;
  result.process.opModel.score = data.average_opmodel_score != null ? truncateToDecimalPlaces(data.average_opmodel_score, 2) : null;
  result.process.opModel.scale = data.average_opmodel_scale;

  result.process.orgDesign.impactedCICount = data.cicountaffectedby_orgdesign;
  result.process.orgDesign.percentage = data.orgdesign_percentage != null ? truncateToDecimalPlaces(data.orgdesign_percentage, 2) : null;
  result.process.orgDesign.score = data.average_orgdesign_score != null ? truncateToDecimalPlaces(data.average_orgdesign_score, 2) : null;
  result.process.orgDesign.scale = data.average_orgdesign_scale;

  result.process.processProcedure.impactedCICount = data.cicountaffectedby_processprocedure;
  result.process.processProcedure.percentage = data.processprocedure_percentage != null ? truncateToDecimalPlaces(data.processprocedure_percentage, 2) : null;
  result.process.processProcedure.score = data.average_processprocedure_score != null ? truncateToDecimalPlaces(data.average_processprocedure_score, 2) : null;
  result.process.processProcedure.scale = data.average_processprocedure_scale;

  result.process.rolesResponsibilities.impactedCICount = data.cicountaffectedby_rolesresponsibilities;
  result.process.rolesResponsibilities.percentage = data.rolesresponsibilities_percentage != null ? truncateToDecimalPlaces(data.rolesresponsibilities_percentage, 2) : null;
  result.process.rolesResponsibilities.score = data.average_rolesresponsibilities_score != null ? truncateToDecimalPlaces(data.average_rolesresponsibilities_score, 2) : null;
  result.process.rolesResponsibilities.scale = data.average_rolesresponsibilities_scale;

  result.process.sustainability.impactedCICount = data.cicountaffectedby_sustainability;
  result.process.sustainability.percentage = data.sustainability_percentage != null ? truncateToDecimalPlaces(data.sustainability_percentage, 2) : null;
  result.process.sustainability.score = data.average_sustainability_score != null ? truncateToDecimalPlaces(data.average_sustainability_score, 2) : null;
  result.process.sustainability.scale = data.average_sustainability_scale;

  result.process.workingWays.impactedCICount = data.cicountaffectedby_workingways;
  result.process.workingWays.percentage = data.workingways_percentage != null ? truncateToDecimalPlaces(data.workingways_percentage, 2) : null;
  result.process.workingWays.score = data.average_workingways_score != null ? truncateToDecimalPlaces(data.average_workingways_score, 2) : null;
  result.process.workingWays.scale = data.average_workingways_scale;

  // ...........technology sub category..................//
  result.technology.dataAnalytics.impactedCICount =  data.cicountaffectedby_dataanalytics
  result.technology.dataAnalytics.percentage = data.dataanalytics_percentage != null ? truncateToDecimalPlaces(data.dataanalytics_percentage, 2) : null
  result.technology.dataAnalytics.score = data.average_dataanalytics_score != null ? truncateToDecimalPlaces(data.average_dataanalytics_score, 2) : null
  result.technology.dataAnalytics.scale = data.average_dataanalytics_scale

  result.technology.insightsReporting.impactedCICount = data.cicountaffectedby_insightsreporting
  result.technology.insightsReporting.percentage = data.insightsreporting_percentage != null ? truncateToDecimalPlaces(data.insightsreporting_percentage, 2) : null
  result.technology.insightsReporting.score = data.average_insightsreporting_score != null ? truncateToDecimalPlaces(data.average_insightsreporting_score, 2) : null
  result.technology.insightsReporting.scale = data.average_insightsreporting_scale

  result.technology.security.impactedCICount = data.cicountaffectedby_security
  result.technology.security.percentage = data.security_percentage != null ? truncateToDecimalPlaces(data.security_percentage, 2) : null
  result.technology.security.score = data.average_security_score != null ? truncateToDecimalPlaces(data.average_security_score, 2) : null
  result.technology.security.scale = data.average_security_scale

  result.technology.systemPlatform.impactedCICount = data.cicountaffectedby_systemplatform
  result.technology.systemPlatform.percentage = data.systemplatform_percentage != null ? truncateToDecimalPlaces(data.systemplatform_percentage, 2) : null
  result.technology.systemPlatform.score = data.average_systemplatform_score != null ? truncateToDecimalPlaces(data.average_systemplatform_score, 2) : null
  result.technology.systemPlatform.scale = data.average_systemplatform_scale

  result.technology.toolsTemplate.impactedCICount =  data.cicountaffectedby_toolstemplate
  result.technology.toolsTemplate.percentage = data.toolstemplate_percentage != null ? truncateToDecimalPlaces(data.toolstemplate_percentage, 2) : null
  result.technology.toolsTemplate.score = data.average_toolstemplate_score != null ? truncateToDecimalPlaces(data.average_toolstemplate_score, 2) : null
  result.technology.toolsTemplate.scale = data.average_toolstemplate_scale
}

const getCleanData = async (value) => {
  return value != null || value != undefined ? value : null
}

const getChangeImpactList = async (dataSet, result) => {
  // Filter the array based on cat
  result.people.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.People > 0),
    result
  )
  result.process.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Process > 0),
    result
  )
  result.technology.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Technology > 0),
    result
  )

  // Filter the array based on people subcat
  result.people.cultureBehaviorChange.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.CultureBehaviorChange > 0),
      result
    )
  result.people.employeeExperience.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.EmployeeExperience > 0),
      result
    )
  result.people.ide.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.IDE > 0),
    result
  )
  result.people.leadership.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Leadership > 0),
    result
  )
  result.people.learningSkilling.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.LearningSkilling > 0),
    result
  )

  // Filter the array based on process subcat
  result.process.governance.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Governance > 0),
    result
  )
  result.process.opModel.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.OpModel > 0),
    result
  )
  result.process.orgDesign.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.OrgDesign > 0),
    result
  )
  result.process.processProcedure.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.ProcessProcedures > 0),
      result
    )
  result.process.rolesResponsibilities.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.RolesResponsibilities > 0),
      result
    )
  result.process.sustainability.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Sustainability > 0),
    result
  )
  result.process.workingWays.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.WorkingWays > 0),
    result
  )

  // Filter the array based on technology subcat
  result.technology.dataAnalytics.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.DataAnalytics > 0),
      result
    )
  result.technology.insightsReporting.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.InsightsReporting > 0),
      result
    )
  result.technology.security.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Security > 0),
    result
  )
  result.technology.systemPlatform.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.SystemPlatform > 0),
      result
    )
  result.technology.toolsTemplate.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.ToolsTemplate > 0),
      result
    )
}

const getCategoryWiseChangeImpactList = async (filteredData, result) => {
  // Get unique ChangeImpactUId objects
  return filteredData.reduce((acc, current) => {
    if (!acc.some((item) => item.ChangeImpactUId === current.ChangeImpactUId)) {
      acc.push({
        projectId: current.ProjectUId,
        changeImpactUId: current.ChangeImpactUId,
        name: current.Title,
        changeImpactId:current.ChangeImpactId,
      }) // Add the object if it's not already in the accumulator
    }
    return acc
  }, [])
}

const getL4List = async (l4CategoryData, l4PerceptionData, result) => {
  for (const oneRecord of l4CategoryData) {
    // ........... for cat..................//
    if(oneRecord.cicountaffectedby_people>0){
    result.people.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.people_average != null ? truncateToDecimalPlaces(oneRecord.people_average, 2) : null,
      impactScoreScale: oneRecord.average_people_scale,
      ciCount: oneRecord.cicountaffectedby_people,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'People'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_process>0){
    result.process.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.process_average != null ? truncateToDecimalPlaces(oneRecord.process_average, 2) : null,
      impactScoreScale: oneRecord.average_process_scale,
      ciCount: oneRecord.cicountaffectedby_process,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'Process'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_technology>0){
    result.technology.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.technology_average != null ? truncateToDecimalPlaces(oneRecord.technology_average, 2) : null,
      impactScoreScale: oneRecord.average_technology_scale,
      ciCount: oneRecord.cicountaffectedby_technology,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'Technology'
      ) :'TBD',
    })
  }
    // ........... for sub cat..................//
    if(oneRecord.cicountaffectedby_culturebehaviorchange>0){
    result.people.cultureBehaviorChange.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.culturebehaviorchange_average != null ? truncateToDecimalPlaces(oneRecord.culturebehaviorchange_average, 2) : null,
      impactScoreScale: await getCleanData(
        oneRecord.culturebehaviorchange_average_scale
      ),
      ciCount: oneRecord.cicountaffectedby_culturebehaviorchange,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'CultureBehaviorChange'
      ) :'TBD',
    })
  }

if(oneRecord.cicountaffectedby_employeeexperience>0){
    result.people.employeeExperience.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.employeeexperience_average != null ? truncateToDecimalPlaces(oneRecord.employeeexperience_average, 2) : null,
      impactScoreScale: await getCleanData(
        oneRecord.employeeexperience_average_scale
      ),
      ciCount: oneRecord.cicountaffectedby_employeeexperience,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'EmployeeExperience'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_ide>0){
    result.people.ide.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.ide_average != null ? truncateToDecimalPlaces(oneRecord.ide_average, 2) : null,
      impactScoreScale: await getCleanData(oneRecord.ide_average_scale),
      ciCount: oneRecord.cicountaffectedby_ide,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'IDE'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_leadership>0){
    result.people.leadership.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.leadership_average != null ? truncateToDecimalPlaces(oneRecord.leadership_average, 2) : null,
      impactScoreScale: await getCleanData(oneRecord.leadership_average_scale),
      ciCount: oneRecord.cicountaffectedby_leadership,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'Leadership'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_learningskilling>0){
    result.people.learningSkilling.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.learningskilling_average != null ? truncateToDecimalPlaces(oneRecord.learningskilling_average, 2) : null,
      impactScoreScale: await getCleanData(
        oneRecord.learningskilling_average_scale
      ),
      ciCount: oneRecord.cicountaffectedby_learningskilling,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'LearningSkilling'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_governance>0){
    result.process.governance.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.governance_average != null ? truncateToDecimalPlaces(oneRecord.governance_average, 2) : null,
      impactScoreScale: await getCleanData(oneRecord.governance_average_scale),
      ciCount: oneRecord.cicountaffectedby_governance,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'Governance'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_opmodel>0){
    result.process.opModel.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.opmodel_average != null ? truncateToDecimalPlaces(oneRecord.opmodel_average, 2) : null,
      impactScoreScale: await getCleanData(oneRecord.opmodel_average_scale),
      ciCount: oneRecord.cicountaffectedby_opmodel,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'OpModel'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_orgdesign>0){
    result.process.orgDesign.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.orgdesign_average != null ? truncateToDecimalPlaces(oneRecord.orgdesign_average, 2) : null,
      impactScoreScale: await getCleanData(oneRecord.orgdesign_average_scale),
      ciCount: oneRecord.cicountaffectedby_orgdesign,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'OrgDesign'
      ) :'TBD',
    })
  }

    if(oneRecord.cicountaffectedby_processprocedure>0){
    result.process.processProcedure.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.processprocedure_average != null ? truncateToDecimalPlaces(oneRecord.processprocedure_average, 2) : null,
      impactScoreScale: await getCleanData(
        oneRecord.processprocedure_average_scale
      ),
      ciCount: oneRecord.cicountaffectedby_processprocedure,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'ProcessProcedures'
      ) :'TBD',
    })
  }

if(oneRecord.cicountaffectedby_rolesresponsibilities>0){
    result.process.rolesResponsibilities.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.rolesresponsibilities_average != null ? truncateToDecimalPlaces(oneRecord.rolesresponsibilities_average, 2) : null,
      impactScoreScale: await getCleanData(
        oneRecord.rolesresponsibilities_average_scale
      ),
      ciCount: oneRecord.cicountaffectedby_rolesresponsibilities,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'RolesResponsibilities'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_sustainability>0){
    result.process.sustainability.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.sustainability_average != null ? truncateToDecimalPlaces(oneRecord.sustainability_average, 2) : null,
      impactScoreScale: await getCleanData(
        oneRecord.sustainability_average_scale
      ),
      ciCount: oneRecord.cicountaffectedby_sustainability,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'Sustainability'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_workingways>0){
    result.process.workingWays.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.workingways_average != null ? truncateToDecimalPlaces(oneRecord.workingways_average, 2) : null,
      impactScoreScale: await getCleanData(oneRecord.workingways_average_scale),
      ciCount: oneRecord.cicountaffectedby_workingways,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'WorkingWays'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_dataanalytics>0){
    result.technology.dataAnalytics.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.dataanalytics_average != null ? truncateToDecimalPlaces(oneRecord.dataanalytics_average, 2) : null,
      impactScoreScale: await getCleanData(
        oneRecord.dataanalytics_average_scale
      ),
      ciCount: oneRecord.cicountaffectedby_dataanalytics,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'DataAnalytics'
      ) : 'TBD',
    })
  }

    if(oneRecord.cicountaffectedby_insightsreporting>0){
    result.technology.insightsReporting.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.insightsreporting_average != null ? truncateToDecimalPlaces(oneRecord.insightsreporting_average, 2) : null,
      impactScoreScale: await getCleanData(
        oneRecord.insightsreporting_average_scale
      ),
      ciCount: oneRecord.cicountaffectedby_insightsreporting,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'InsightsReporting'
      ) : 'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_security>0){
    result.technology.security.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.security_average != null ? truncateToDecimalPlaces(oneRecord.security_average, 2) : null,
      impactScoreScale: await getCleanData(oneRecord.security_average_scale),
      ciCount: oneRecord.cicountaffectedby_security,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'Security'
      ) : 'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_systemplatform>0){
    result.technology.systemPlatform.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.systemplatform_average != null ? truncateToDecimalPlaces(oneRecord.systemplatform_average, 2) : null,
      impactScoreScale: await getCleanData(
        oneRecord.systemplatform_average_scale
      ),
      ciCount: oneRecord.cicountaffectedby_systemplatform,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.stakeholderId,
        l4PerceptionData,
        'SystemPlatform'
      ) : 'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_toolstemplate>0){
    result.technology.toolsTemplate.stakeholderDetails.push({
      projectId: oneRecord.projectId,
      id: oneRecord.stakeholderId,
      name: oneRecord.stakeholderGroupName,
      impactScore: oneRecord.toolstemplate_average != null ? truncateToDecimalPlaces(oneRecord.toolstemplate_average, 2) : null,
      impactScoreScale: await getCleanData(
        oneRecord.toolstemplate_average_scale
      ),
      ciCount: oneRecord.cicountaffectedby_toolstemplate,
      perception: l4PerceptionData != null ? await getL4Perception(oneRecord.stakeholderId,l4PerceptionData,'ToolsTemplate') : 'TBD',
    })
  }
  }
}

const getL4Perception = async (
  stakeholderIdToSearch,
  l4PerceptionData,
  category
) => {
  const data = l4PerceptionData.find(
    (item) =>
      item.stakeholderId === stakeholderIdToSearch && item.category === category
  )
  if (data === undefined) {
    return null
  }
  return data.perception_scale != null ? data.perception_scale : 'TBD'
}

/**
 * This function is to get the overall CI summary for organization
 * @param {*} id PROGRAM / PROJECT UID
 * @param {*} level PROGRAM/PROJECT
 * @returns It returs the overall CI summary for organization
 */
const getChangeImpactSummaryByOrganization = async (params) => {
  try {
    const {
      ids,
      level,
      workstreams,
      level1,
      level2,
      level3,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
      context: ctx,
    } = params

    const rs = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getciorganizationSummary',
      {
        ids,
        level,
        workstreams:
          Array.isArray(workstreams) && workstreams.length > 0
            ? workstreams.join(',')
            : workstreams,
        level1:
          Array.isArray(level1) && level1.length > 0
            ? level1.join(',')
            : level1,
        level2:
          Array.isArray(level2) && level2.length > 0
            ? level2.join(',')
            : level2,
        level3:
          Array.isArray(level3) && level3.length > 0
            ? level3.join(',')
            : level3,
        stakeholders:
          Array.isArray(stakeholders) && stakeholders.length > 0
            ? stakeholders.join(',')
            : stakeholders,
        location1:
          Array.isArray(location1) && location1.length > 0
            ? location1.join(',')
            : location1,
        location2:
          Array.isArray(location2) && location2.length > 0
            ? location2.join(',')
            : location2,
        location3:
          Array.isArray(location3) && location3.length > 0
            ? location3.join(',')
            : location3,
        bph1: Array.isArray(bph1) && bph1.length > 0 ? bph1.join(',') : bph1,
        bph2: Array.isArray(bph2) && bph2.length > 0 ? bph2.join(',') : bph2,
        bph3: Array.isArray(bph3) && bph3.length > 0 ? bph3.join(',') : bph3,
      }
    )

    const data = rs.length !== 0? rs[0]:[]

   return {
      level01: await getUniqueLevelData(data, 'level1'),
      level02: await getUniqueLevelData(data, 'level2'),
      level03: await getUniqueLevelData(data, 'level3'),
      level04: await getUniqueLevelData(data, 'level4'),
   }

  } catch (error) {
    error.message =
      '{funcname:getOverallCIScore_v3,message:' + stringify(error) + '}'
    throw error
  }
}

// Function to get unique Level04 data based on Level01
async function getUniqueLevelData (dataSet, level){
  const data = dataSet?.filter((item) => item.level ==level)
  return data?.map(item => ({
      id: item.id,
      name:item.name,
      totall4ciavg: item.totalciavg != null ? truncateToDecimalPlaces(item.totalciavg, 2)   : null,
      people: item.peopleaverage != null ? truncateToDecimalPlaces(item.peopleaverage, 2)   : null,
      process: item.processaverage != null ? truncateToDecimalPlaces(item.processaverage, 2) : null,
      technology: item.technologyaverage != null ? truncateToDecimalPlaces(item.technologyaverage, 2) : null,
      ciCount:item.cicount,
      commsCount:item.commcount,
      perceptionOfChange: item.perception_of_change != null ? item.perception_of_change : 'TBD',
      employees: getEmpRange(truncateToDecimalPlaces(item.employees, 2)),

      peopleSubcategories:{
        employeeExperience:item.employeeexperience_average != null ? truncateToDecimalPlaces(item.employeeexperience_average, 2) : null,
        leadership:item.leadership_average != null ? truncateToDecimalPlaces(item.leadership_average, 2) : null,
        cultureAndBehaviorChange:item.culturebehaviorchange_average != null ? truncateToDecimalPlaces(item.culturebehaviorchange_average, 2) : null,
        learningSkilling:item.learningskilling_average != null ? truncateToDecimalPlaces(item.learningskilling_average, 2) : null,
        IDE:item.ide_average != null ? truncateToDecimalPlaces(item.ide_average, 2) : null,
      },
      processSubcategories:{
        opModel:item.opmodel_average != null ? truncateToDecimalPlaces(item.opmodel_average, 2) : null,
        processProcedures: item.processprocedure_average != null ? truncateToDecimalPlaces(item.processprocedure_average, 2) : null,	
        orgDesign: item.orgdesign_average != null ? truncateToDecimalPlaces(item.orgdesign_average, 2) : null,	
        rolesResponsibilities: item.rolesresponsibilities_average != null ? truncateToDecimalPlaces(item.rolesresponsibilities_average, 2) : null,	
        waysOfWorking: item.workingways_average != null ? truncateToDecimalPlaces(item.workingways_average, 2) : null,	
        governance: item.governance_average != null ? truncateToDecimalPlaces(item.governance_average, 2) : null,
        sustainability:item.sustainability_average != null ? truncateToDecimalPlaces(item.sustainability_average, 2) : null
      },
      technologySubcategories:{
        dataAnalytics:item.dataanalytics_average != null ? truncateToDecimalPlaces(item.dataanalytics_average, 2) : null,
        insightsReporting: item.insightsreporting_average != null ? truncateToDecimalPlaces(item.insightsreporting_average, 2) : null,	
        security: item.security_average != null ? truncateToDecimalPlaces(item.security_average, 2) : null,	
        systemsPlatforms: item.systemplatform_average != null ? truncateToDecimalPlaces(item.systemplatform_average, 2) : null,	
        toolsTemplates: item.toolstemplate_average != null ? truncateToDecimalPlaces(item.toolstemplate_average, 2) : null
      }
  }));
 
  
}

function getEmpRange (value){
 
  if(value == null){
    return 'TBD';
  }

  if(value >= 0 && value <11){
    return '[1-10]';
  }
  if(value >= 11 && value < 51){
    return '[11-50]';
  }
  if(value >= 51 && value < 101){
    return '[51-100]';
  }
  if(value >= 101 && value < 501){
    return '[101-500]';
  }
  if(value >= 501 && value < 2001){
    return '[501-2000]';
  }
  if(value >= 2001 && value < 5001){
    return '[2001-5000]';
  }
  if(value >= 5001){
    return '5001+';
  }
  
}

const getl4CiCount = (orgData, Level04UId) => {
  const orgObj = orgData.level04.find((item) => item.id === Level04UId)
  return orgObj ? orgObj.ciCount : null
}

const getl4Impact = (orgData, Level04UId) => {
  const orgObj = orgData.level04.find((item) => item.id === Level04UId)
  return orgObj ? orgObj.totall4ciavg : null
}

const getChangeImpactSummaryByPersona = async (params, orgData) => {
  try {
    const {
      ids,
      level,
      workstreams,
      level1,
      level2,
      level3,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
      context: ctx,
    } = params
    webjobAppInsightLogger.trackTrace({
      message: 'Started getOverallCIScore_v3',
      id: ids,
      level,
    })

    const rs = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getcipersonasummary',
      {
        ids,
        level,
        workstreams:
          Array.isArray(workstreams) && workstreams.length > 0
            ? workstreams.join(',')
            : workstreams,
        level1:
          Array.isArray(level1) && level1.length > 0
            ? level1.join(',')
            : level1,
        level2:
          Array.isArray(level2) && level2.length > 0
            ? level2.join(',')
            : level2,
        level3:
          Array.isArray(level3) && level3.length > 0
            ? level3.join(',')
            : level3,
        stakeholders:
          Array.isArray(stakeholders) && stakeholders.length > 0
            ? stakeholders.join(',')
            : stakeholders,
        location1:
          Array.isArray(location1) && location1.length > 0
            ? location1.join(',')
            : location1,
        location2:
          Array.isArray(location2) && location2.length > 0
            ? location2.join(',')
            : location2,
        location3:
          Array.isArray(location3) && location3.length > 0
            ? location3.join(',')
            : location3,
        bph1: Array.isArray(bph1) && bph1.length > 0 ? bph1.join(',') : bph1,
        bph2: Array.isArray(bph2) && bph2.length > 0 ? bph2.join(',') : bph2,
        bph3: Array.isArray(bph3) && bph3.length > 0 ? bph3.join(',') : bph3,
      }
    )
   let personaCategories=JSON.parse(rs[0][0]?.personaCategories)
   let stakeholderDetails=JSON.parse(rs[0][1]?.stakeholderDetails)
    if(personaCategories?.length>0 && stakeholderDetails?.length>0)
    {
      return ciSummaryByPersonaResponse(personaCategories,stakeholderDetails, orgData);
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getOverallCIScore_v3',
      id: ids,
      level,
    })

    return null;
  } catch (error) {
    error.message =
      '{funcname:getOverallCIScore_v3,message:' + stringify(error) + '}'
    throw error
  }
}

const ciSummaryByPersonaResponse = async (personaCategories,sgData, orgData) => {
  const result = []
  personaCategories.forEach((item) => {
    const stakeholders = sgData.filter(
      (obj) => obj.personaName === item.personaName
    )
    const sgdetails = [];

    stakeholders.forEach((item)=>{
        sgdetails.push({
          projectId: item.projectUId,
          GUID: item.level04UId,
          SGname: item.name,
          impact: getl4Impact(orgData, item.level04UId),
          perception: item.perception_of_change,
          cicount: getl4CiCount(orgData, item.level04UId),
        })
      })
    
    result.push({
        personaID: stakeholders[0].personaMapUId,
        personaName: item.personaName,
        cicount: item.personacicount,
        totalavg: item.totalpersonaciavg != null ? truncateToDecimalPlaces(item.totalpersonaciavg,2) : null,
        peopleavg: item.peopleAvg != null ? truncateToDecimalPlaces(item.peopleAvg,2)   : null,
        processavg: item.processAvg != null ? truncateToDecimalPlaces(item.processAvg,2)  : null,
        technologyavg: item.technologyAvg != null ? truncateToDecimalPlaces(item.technologyAvg,2)  : null,

        sgdetails:sgdetails,

        peoplesubcategories: {
          EmployeeExperience: item.employeeExperienceAvg != null ? truncateToDecimalPlaces(item.employeeExperienceAvg,2) : null,
          Leadership: item.leadershipAvg != null ? truncateToDecimalPlaces(item.leadershipAvg,2) : null,
          CultureAndBehaviorChange: item.cultureBehaviorChangeAvg != null ? truncateToDecimalPlaces(item.cultureBehaviorChangeAvg,2) : null,
          LearningSkilling: item.learningSkillingAvg != null ? truncateToDecimalPlaces(item.learningSkillingAvg,2) : null,
          IDE: item.ideAvg != null ? truncateToDecimalPlaces(item.ideAvg,2) : null,
        },
        processsubcategories: {
          OpModel: item.opModelAvg != null ? truncateToDecimalPlaces(item.opModelAvg,2) : null,
          ProcessAndProcedures: item.processProceduresAvg != null ? truncateToDecimalPlaces(item.processProceduresAvg,2) : null,
          OrgDesign: item.orgDesignAvg != null ? truncateToDecimalPlaces(item.orgDesignAvg,2) : null,
          RolesAndResponsibilities: item.rolesResponsibilitiesAvg != null ? truncateToDecimalPlaces(item.rolesResponsibilitiesAvg,2) : null,
          WaysOfWorking: item.workingWaysAvg != null ? truncateToDecimalPlaces(item.workingWaysAvg,2) : null,
          Governance: item.governanceAvg != null ? truncateToDecimalPlaces(item.governanceAvg,2) : null,
          Sustainability: item.sustainabilityAvg != null ? truncateToDecimalPlaces(item.sustainabilityAvg,2) : null,
        },
        technologysubcategories: {
          DataAndAnalytics: item.dataAnalyticsAvg != null ? truncateToDecimalPlaces(item.dataAnalyticsAvg,2) : null,
          InsightsAndReporting: item.insightsReportingAvg != null ? truncateToDecimalPlaces(item.insightsReportingAvg,2) : null,
          Security: item.securityAvg != null ? truncateToDecimalPlaces(item.securityAvg,2) : null,
          SystemsAndPlatforms: item.systemPlatformAvg != null ? truncateToDecimalPlaces(item.systemPlatformAvg,2) : null,
          ToolsAndTemplates: item.toolsTemplateAvg != null ? truncateToDecimalPlaces(item.toolsTemplateAvg,2) : null,
        },
      })
    //}
  })
  return result
}

function truncateToDecimalPlaces(num, decimalPlaces) {
  //convert number till 2 decimal without rounding off 
  const factor = Math.pow(10, decimalPlaces);
  return Math.floor(num * factor) / factor;
}


module.exports = {
  createChangeImpact,
  readChangeImpact,
  updateChangeImpact,
  bulkCreateChangeImpact,
  readChangeImpactExperience,
  readChangeImpactPerception,
  getOverallCIScores,
  getOverallCIScoresV2,
  getStakeholderGroupByPerceptions,
  getStakeholderGroupByPerceptionsV2,
  getOverallCIScoresV3,
  getChangeImpactSummaryByOrganization
}
