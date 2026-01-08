const { Sequelize } = require('sequelize')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const logger = require('../logger/logger')
const { redis } = require('../redis')
const {
  stakeholderTableV1RedisKey,
  stakeholderTableV2RedisKey,
  stakeholderTableV3RedisKey,
  stakeholderTableV4RedisKey,
} = require('../utils/redis-key')

const { callStoredProcedure } = require('@cp/common')
const {
  removeBackslashes,
  formatNumberWithLeadingZeros,
} = require('../utils/utlis')

const {
  getISSAndTGPSResults,
  getISSAndTGPSResultsV2,
} = require('./StakeholderController')
const { InvalidParamError } = require('@cp/common/src/errors')
const { convertToNewLine } = require('@cp/common/src/services/utils/utils')
const sql = require("mssql");
const mssqlDB = require('../config/mssqldatabase');


const findAll = async (
  context,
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
  token,
  page = 1,
  size = 15
) => {
  try {
    logger.info('find All level04 details v1')

    workstreams = joinArrayOrReturnOriginal(workstreams)
    stakeholders = joinArrayOrReturnOriginal(stakeholders)
    location1 = joinArrayOrReturnOriginal(location1)
    location2 = joinArrayOrReturnOriginal(location2)
    location3 = joinArrayOrReturnOriginal(location3)
    bph1 = joinArrayOrReturnOriginal(bph1)
    bph2 = joinArrayOrReturnOriginal(bph2)
    bph3 = joinArrayOrReturnOriginal(bph3)

    const redisKey = stakeholderTableV1RedisKey(level, id, {
      id,
      level,
      page,
      size,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
    })

    let table = await redis.get(redisKey)

    if (table) {
      return JSON.parse(table)
    }

    const result = await callStoredProcedure(
      context,
      sequelize,
      'usp_getstakeholderdetailsanalysis',
      {
        id,
        level,
        page,
        size,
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

    const [shgMap, tgpsMap] = await getISSAndTGPSResults(token, result, context)
    // sonarignore:start
/* istanbul ignore next */
    table = result[0].map((item) => transformResultItem(item, tgpsMap, shgMap))
/* istanbul ignore next */
    redis.set(redisKey, JSON.stringify(table), Constant.TABLE_CACHE_TTL)
/* istanbul ignore next */
    return table
// sonarignore:end
  } catch (error) {
    context.log(`Error at Get StakeholderTable: ${error}`)
    throw error
  }
}

const joinArrayOrReturnOriginal = (array) =>
  Array.isArray(array) && array.length > 0 ? array.join(',') : array

// Function to transform the result item into the desired format
const transformResultItem = (item, tgpsMap, shgMap) => ({
  orgLevel4: {
    stakeholder: item.stakeholderGroupName,
    stakeholderUid: item.stakeholderGroups,
  },
  id: 'SG-' + formatNumberWithLeadingZeros(item.Level04Id),
  numEmployees: item.numEmployees,
  influence: item.influence,
  involvement: item.involvement,
  ciPeople: item.ciScorePeople,
  ciProcess: item.ciScoreProcess,
  ciTechnology: item.ciScoreTech,
  orgLevel1: JSON.parse(item.organization),
  orgLevel2: JSON.parse(item.businessArea),
  orgLevel3: JSON.parse(item.subBusinessArea),
  persona: JSON.parse(item.persona),
  description: removeBackslashes(item.groupDesc),
  motValueDrivers: removeBackslashes(item.motivationsDesc),
  barriers: removeBackslashes(item.concernsDesc),
  locationLvl1: JSON.parse(item.location1),
  locationLvl2: JSON.parse(item.location2),
  locationLvl3: JSON.parse(item.location3),
  link: tgpsMap.get(item.stakeholderGroups)
    ? tgpsMap.get(item.stakeholderGroups)[1]
    : null,
  zoneMap: tgpsMap.get(item.stakeholderGroups)
    ? tgpsMap.get(item.stakeholderGroups)[0]
    : null,
  numLinkedCI: item.noOfCILinked,
  numLinkedComms: item.stakeholderGroupsNoComms,
  workstream: JSON.parse(item.workstream),
  teamPerformance: shgMap.get(item.stakeholderGroupName) || null,
})

const transformResultItemV2 = (item, tgpsMap, shgMap) => ({
  level04: {
    name: item.stakeholderGroupName,
    id: item.stakeholderGroups,
  },
  id: 'SG-' + formatNumberWithLeadingZerosV2(item.Level04Id),
  noOfEmployees: item.numEmployees,
  influence: item.influence,
  involvement: item.involvement,
  ciPeople: item.ciScorePeople,
  ciProcess: item.ciScoreProcess,
  ciTechnology: item.ciScoreTech,
  orgLevel1: item.organizations ? JSON.parse(item.organizations) : null,
  orgLevel2: item.businessAreas ? JSON.parse(item.businessAreas) : null,
  orgLevel3: item.subBusinessAreas ? JSON.parse(item.subBusinessAreas) : null,
  personas: item.personas ? JSON.parse(item.personas) : null,
  description: removeBackslashes(item.groupDesc),
  motValueDrivers: removeBackslashes(item.motivationsDesc),
  barriers: removeBackslashes(item.concernsDesc),
  location1: item.location1 ? JSON.parse(item.location1) : null,
  location2: item.location2 ? JSON.parse(item.location2) : null,
  location3: item.location3 ? JSON.parse(item.location3) : null,
  link:
    tgpsMap.get(item.stakeholderGroups) !== undefined
      ? tgpsMap.get(item.stakeholderGroups)[1]
      : null,
  zoneMap:
    tgpsMap.get(item.stakeholderGroups) !== undefined
      ? tgpsMap.get(item.stakeholderGroups)[0]
      : null,
  noOfLinkedCI: item.noOfCILinked,
  noOfLinkedComms: item.stakeholderGroupsNoComms,
  workstreams: item.workstreams ? JSON.parse(item.workstreams) : null,
  teamPerformance: shgMap.get(item.stakeholderGroupName)
    ? shgMap.get(item.stakeholderGroupName)
    : null,
})

/**
 *   Added/updated level01,level02,level03,project id and project name to the response
 */
const transformResultItemV3 = (item, tgpsMap, shgMap) => ({
  level04: {
    name: item.stakeholderGroupName,
    id: item.stakeholderGroups,
  },
  id: 'SG-' + formatNumberWithLeadingZerosV2(item.Level04Id),
  noOfEmployees: item.numEmployees,
  influence: item.influence,
  involvement: item.involvement,
  ciPeople: item.ciScorePeople,
  ciProcess: item.ciScoreProcess,
  ciTechnology: item.ciScoreTech,
  level01: item.organizations ? JSON.parse(item.organizations) : null,
  level02: item.businessAreas ? JSON.parse(item.businessAreas) : null,
  level03: item.subBusinessAreas ? JSON.parse(item.subBusinessAreas) : null,
  personas: item.personas ? JSON.parse(item.personas) : null,
  description: convertToNewLine(item.groupDesc),
  motValueDrivers: convertToNewLine(item.motivationsDesc),
  barriers: convertToNewLine(item.concernsDesc),
  location1: item.location1 ? JSON.parse(item.location1) : null,
  location2: item.location2 ? JSON.parse(item.location2) : null,
  location3: item.location3 ? JSON.parse(item.location3) : null,
  link:
    tgpsMap.get(item.stakeholderGroups) !== undefined
      ? tgpsMap.get(item.stakeholderGroups)[1]
      : null,
  zoneMap:
    tgpsMap.get(item.stakeholderGroups) !== undefined
      ? tgpsMap.get(item.stakeholderGroups)[0]
      : null,
  noOfLinkedCI: item.noOfCILinked,
  noOfLinkedComms: item.stakeholderGroupsNoComms,
  workstreams: item.workstreams ? JSON.parse(item.workstreams) : null,
  teamPerformance: shgMap.get(item.stakeholderGroupName)
    ? shgMap.get(item.stakeholderGroupName)
    : null,
  projectId: item.projectUId,
  projectName: item.projectName,
})

const transformResultItemV4 = (item, tgpsMap, shgMap) => ({
  level04: {
    name: item.stakeholderGroupName,
    id: item.stakeholderGroups,
  },
  id: 'SG-' + formatNumberWithLeadingZerosV2(item.Level04Id),
  noOfEmployees: item.numEmployees,
  influence: item.influence,
  involvement: item.involvement,
  ciPeople: item.peopleCategory,
  ciProcess: item.processCategory,
  ciTechnology: item.technolgyCategory,
  level01: item.organizations ? JSON.parse(item.organizations) : null,
  level02: item.businessAreas ? JSON.parse(item.businessAreas) : null,
  level03: item.subBusinessAreas ? JSON.parse(item.subBusinessAreas) : null,
  personas: item.personas ? JSON.parse(item.personas) : null,
  description: convertToNewLine(item.groupDesc),
  motValueDrivers: convertToNewLine(item.motivationsDesc),
  barriers: convertToNewLine(item.concernsDesc),
  location1: item.location1
  ? deduplicateObjectsById(JSON.parse(item.location1))
  : null,
  location2: item.location2
  ? deduplicateObjectsById(JSON.parse(item.location2))
  : null,
  location3: item.location3
  ? deduplicateObjectsById(JSON.parse(item.location3))
  : null,
  link:
    tgpsMap.get(item.stakeholderGroups) !== undefined
      ? tgpsMap.get(item.stakeholderGroups)[1]
      : null,
  zoneMap:
    tgpsMap.get(item.stakeholderGroups) !== undefined
      ? tgpsMap.get(item.stakeholderGroups)[0]
      : null,
  noOfLinkedCI: item.noOfCILinked,
  noOfLinkedComms: item.stakeholderGroupsNoComms,
  workstreams: item.workstreams ? JSON.parse(item.workstreams) : null,
  teamPerformance: shgMap.get(item.stakeholderGroupName)
    ? shgMap.get(item.stakeholderGroupName)
    : null,
  projectId: item.projectUId,
  projectName: item.projectName,
});

const deduplicateObjectsById = (array) => {
  const unique = new Map();
  array.forEach((item) => {
    unique.set(item.id, item);
  });
  return Array.from(unique.values());
};

const findAllV2 = async (
  context,
  id,
  level,
  workstreamIds,
  stakeholderIds,
  location1Ids,
  location2Ids,
  location3Ids,
  bph1Ids,
  bph2Ids,
  bph3Ids,
  token,
  page = 1,
  size = 15
) => {
  try {
    logger.info('find All level04 details v2 ')

    workstreamIds = joinArrayOrReturnOriginal(workstreamIds)
    stakeholderIds = joinArrayOrReturnOriginal(stakeholderIds)
    location1Ids = joinArrayOrReturnOriginal(location1Ids)
    location2Ids = joinArrayOrReturnOriginal(location2Ids)
    location3Ids = joinArrayOrReturnOriginal(location3Ids)
    bph1Ids = joinArrayOrReturnOriginal(bph1Ids)
    bph2Ids = joinArrayOrReturnOriginal(bph2Ids)
    bph3Ids = joinArrayOrReturnOriginal(bph3Ids)

    const redisKey = stakeholderTableV2RedisKey(level, id, {
      id,
      level,
      page,
      size,
      workstreamIds,
      stakeholderIds,
      location1Ids,
      location2Ids,
      location3Ids,
      bph1Ids,
      bph2Ids,
      bph3Ids,
    })
    let table = await redis.get(redisKey)

    if (table) {
        // sonarignore:start
/* istanbul ignore next */
return JSON.parse(table)
// sonarignore:end
    }

    const result = await callStoredProcedure(
      context,
      sequelize,
      'usp_getstakeholderdetailsanalysis_v2',
      {
        id,
        level,
        page,
        size,
        workstreamIds,
        stakeholderIds,
        location1Ids,
        location2Ids,
        location3Ids,
        bph1Ids,
        bph2Ids,
        bph3Ids,
      }
    )

    const [shgMap, tgpsMap] = await getISSAndTGPSResultsV2(
      token,
      result,
      context
    )

    table = result[0].map((item) =>
      transformResultItemV2(item, tgpsMap, shgMap)
    )
  // sonarignore:start
           /* istanbul ignore next */
    redis.set(redisKey, JSON.stringify(table), Constant.TABLE_CACHE_TTL)
           /* istanbul ignore next */
    return table
         // sonarignore:end
  } catch (error) {
    context.log(`Error at Get StakeholderTable: ${error}`)
    throw error
  }
}
// sonarignore:start
           /* istanbul ignore next */
const formatNumberWithLeadingZerosV2 = (number) => {
  let numberString = number.toString()
  while (numberString.length < 4) {
    numberString = '0' + numberString
  }
  return numberString
}
// sonarignore:end
const findAllV3 = async ({
  context,
  id,
  level,
  workstreamIds,
  stakeholderIds,
  location1Ids,
  location2Ids,
  location3Ids,
  bph1Ids,
  bph2Ids,
  bph3Ids,
  token,
  page = 1,
  size = 15,
}) => {
  try {
    logger.info('find All level04 details v3 ')

    workstreamIds = joinArrayOrReturnOriginal(workstreamIds)
    stakeholderIds = joinArrayOrReturnOriginal(stakeholderIds)
    location1Ids = joinArrayOrReturnOriginal(location1Ids)
    location2Ids = joinArrayOrReturnOriginal(location2Ids)
    location3Ids = joinArrayOrReturnOriginal(location3Ids)
    bph1Ids = joinArrayOrReturnOriginal(bph1Ids)
    bph2Ids = joinArrayOrReturnOriginal(bph2Ids)
    bph3Ids = joinArrayOrReturnOriginal(bph3Ids)

    const redisKey = stakeholderTableV3RedisKey(level, id, {
      id,
      level,
      page,
      size,
      workstreamIds,
      stakeholderIds,
      location1Ids,
      location2Ids,
      location3Ids,
      bph1Ids,
      bph2Ids,
      bph3Ids,
    })
    let table = await redis.get(redisKey)

    if (table) {
    // sonarignore:start
           /* istanbul ignore next */
           return JSON.parse(table)
           // sonarignore:end
               }

    const result = await callStoredProcedure(
      context,
      sequelize,
      'usp_getstakeholderdetailsanalysis_v3',
      {
        id,
        level,
        page,
        size,
        workstreamIds,
        stakeholderIds,
        location1Ids,
        location2Ids,
        location3Ids,
        bph1Ids,
        bph2Ids,
        bph3Ids,
      }
    )

    const [shgMap, tgpsMap] = await getISSAndTGPSResultsV2(
      token,
      result,
      context
    )

    table = result[0].map((item) =>
      transformResultItemV3(item, tgpsMap, shgMap)
    )
   // sonarignore:start
      /* istanbul ignore next */
    redis.set(redisKey, JSON.stringify(table), Constant.TABLE_CACHE_TTL)
      /* istanbul ignore next */
    return table
       // sonarignore:end 
  } catch (error) {
    context.log(`Error at Get StakeholderTable: ${error}`)
    throw error
  }
}

const findAllV4 = async ({
  context,
  id,
  level,
  workstreamIds,
  stakeholderIds,
  location1Ids,
  location2Ids,
  location3Ids,
  bph1Ids,
  bph2Ids,
  bph3Ids,
  token,
}) => {
  try {
    logger.info('find All level04 details v4 ')

    workstreamIds = joinArrayOrReturnOriginal(workstreamIds)
    stakeholderIds = joinArrayOrReturnOriginal(stakeholderIds)
    location1Ids = joinArrayOrReturnOriginal(location1Ids)
    location2Ids = joinArrayOrReturnOriginal(location2Ids)
    location3Ids = joinArrayOrReturnOriginal(location3Ids)
    bph1Ids = joinArrayOrReturnOriginal(bph1Ids)
    bph2Ids = joinArrayOrReturnOriginal(bph2Ids)
    bph3Ids = joinArrayOrReturnOriginal(bph3Ids)

    const redisKey = stakeholderTableV4RedisKey(level, id, {
      id,
      level,
      workstreamIds,
      stakeholderIds,
      location1Ids,
      location2Ids,
      location3Ids,
      bph1Ids,
      bph2Ids,
      bph3Ids,
    })
    let table = await redis.get(redisKey)

    if (table) {
      return JSON.parse(table)
    }

    const location1IdsFlag = location1Ids.length > 0 ? 1 : 0;
    const location2IdsFlag = location2Ids.length > 0 ? 1 : 0;
    const location3IdsFlag = location3Ids.length > 0 ? 1 : 0;

    const spResult = await mssqlDB.executeQuery(
      'EXEC [usp_getstakeholderdetailsanalysisTable] @id = @id, @level = @level, @workstreamIds = @workstreamIds, @stakeholderIds = @stakeholderIds, @location1Ids = @location1Ids, @location2Ids = @location2Ids, @location3Ids = @location3Ids, @bph1Ids = @bph1Ids, @bph2Ids = @bph2Ids, @bph3Ids = @bph3Ids, @location1IdsFlag = @location1IdsFlag,@location2IdsFlag=@location2IdsFlag,@location3IdsFlag=@location3IdsFlag,@bphFlag = @bphFlag,@bphQuery = @bphQuery,@stakeholderIdsFlag = @stakeholderIdsFlag',
      [
        {
          name: 'id', type: sql.UniqueIdentifier, value: id
        },
        {
          name: 'level', type: sql.NVarChar(sql.MAX), value: level
        },
        {
          name: 'workstreamIds', type: sql.NVarChar(sql.MAX), value: workstreamIds
        },
        {
          name: 'stakeholderIds', type: sql.NVarChar(sql.MAX), value: stakeholderIds
        },
        {
          name: 'location1Ids', type: sql.NVarChar(sql.MAX), value: location1Ids
        },
        {
          name: 'location2Ids', type: sql.NVarChar(sql.MAX), value: location2Ids
        },
        { 
          name: 'location3Ids', type: sql.NVarChar(sql.MAX), value: location3Ids
        },
        {
          name: 'bph1Ids', type: sql.NVarChar(sql.MAX), value: bph1Ids
        },
        {
          name: 'bph2Ids', type: sql.NVarChar(sql.MAX), value: bph2Ids
        },
        {
          name: 'bph3Ids', type: sql.NVarChar(sql.MAX), value: bph3Ids
        },
        {
          name: 'location1IdsFlag', type: sql.Bit(sql.MAX), value: location1IdsFlag
        },
        {
          name: 'location2IdsFlag', type: sql.Bit(sql.MAX), value: location2IdsFlag
        },
        {
          name: 'location3IdsFlag', type: sql.Bit(sql.MAX), value: location3IdsFlag
        },
        {
          name: 'bphFlag', type: sql.Bit(sql.MAX), value: 0
        },
        {
          name: 'bphQuery', type: sql.NVarChar(sql.MAX), value: ""
        },
        {
          name: 'stakeholderIdsFlag', type: sql.Bit(sql.MAX), value: 0
        }
      ]
    )
    const result = [spResult]
    const ciPeopleValues = result[0]
      .map((record) => record.ciScorePeople)
      .filter((record) => record !== null)
    const ciProcessValues = result[0]
      .map((record) => record.ciScoreProcess)
      .filter((record) => record !== null)
    const ciTechnologyValues = result[0]
      .map((record) => record.ciScoreTech)
      .filter((record) => record !== null)

    const ciPeopleMin = Math.min(...ciPeopleValues)
    const ciPeopleMax = Math.max(...ciPeopleValues)

    const ciProcessMin = Math.min(...ciProcessValues)
    const ciProcessMax = Math.max(...ciProcessValues)

    const ciTechnologyMin = Math.min(...ciTechnologyValues)
    const ciTechnologyMax = Math.max(...ciTechnologyValues)

    result[0].forEach((record) => {
      record.peopleCategory = normalizeScores(
        record.ciScorePeople,
        ciPeopleMin,
        ciPeopleMax
      )

      record.processCategory = normalizeScores(
        record.ciScoreProcess,
        ciProcessMin,
        ciProcessMax
      )
      record.technolgyCategory = normalizeScores(
        record.ciScoreTech,
        ciTechnologyMin,
        ciTechnologyMax
      )
    })
    

    const [shgMap, tgpsMap] = await getISSAndTGPSResultsV2(
      token,
      result,
      context
    )

    table = result[0].map((item) =>
      transformResultItemV4(item, tgpsMap, shgMap)
    )
    // if (table.length === 1) table[0].involvement = 'Medium'

    redis.set(redisKey, JSON.stringify(table), Constant.TABLE_CACHE_TTL)

    return table
  } catch (error) {
    context.log(`Error at Get StakeholderTable: ${error}`)
    throw error
  }
}

const normalizeScores = (score, min, max) => {
  let category
  if (score === null) return null
  if (min === max) return 'Medium'

  let normalizeScores = Number.parseFloat((score - min) / (max - min))
  normalizeScores = truncateToDecimalPlaces(normalizeScores * 5,2)

  if (normalizeScores >= 4.01 ) {
    category = 'Very High'
  } else if (normalizeScores >= 3.01 ) {
    category = 'High'
  } else if (normalizeScores >= 2.01 ) {
    category = 'Medium'
  } else if (normalizeScores >= 1.01) {
    category = 'Low'
  } else if (normalizeScores >= 0.01) {
    category = 'Very Low'
  } else {
    category = 'No Impact'
  }
  return category
}

function truncateToDecimalPlaces(num, decimalPlaces) {
  const factor = Math.pow(10, decimalPlaces);
  return Math.floor(num * factor) / factor;
  }

/**
 *
 * @param {*} data Updated columns for Stakeholdergroup
 * @returns
 */
const updateStakeholderGroup = async (data) => {
  logger.info('Update StakeholderGroup')
  try {
    const shgData = await sequelize.query(
      `SELECT * FROM Level04 WHERE Level04UId = '${data.level04UId}'`,
      { type: sequelize.QueryTypes.SELECT }
    )
    if (shgData == null) {
      const customError = new Error(Constant.Level04_Not_Exist)
      customError.status = 500
      customError.message = Constant.Level04_Not_Exist
      throw customError
    }

    if (shgData) {
      const obj = {}
      Object.keys(data).forEach((key) => {
        obj[Constant.stakeholder[key]] =
          key == 'influenceLevel' || key == 'involvement'
            ? Constant.getScoreValue[data[key]] || null
            : data[key]
      })
      const name = obj.Name
      const groupDesc = obj.GroupDesc
      const motivationsDesc = obj.MotivationsDesc
      const concernsDesc = obj.ConcernsDesc
      const tgpsLink = obj.TGPSLink
      const tgpsMapZone = obj.TGPSMapZone
      const estimatenumberofemployees = obj.Estimatenumberofemployees
      const influenceLevel = obj.InfluenceLevel
      const involvement = obj.Involvement
      const stakeholderID = obj.Level04UId
      const modifiedBy = obj.ModifiedBy
      const projectId = obj.ProjectUId

      const result = await sequelize.query(
        'exec usp_updatestakeholdertable @StakeholderGroupName =:name, @GroupDesc =:groupDesc, @MotivationsDesc =:motivationsDesc, @ConcernsDesc =:concernsDesc , @TGPSLink =:tgpsLink, @TGPSMapZone  =:tgpsMapZone, @EstimateNumberOfEmployees =:estimatenumberofemployees, @InfluenceLevel =:influenceLevel, @Involvement =:involvement, @stakeholderId  =:stakeholderID,@ModifiedBy =:modifiedBy, @ProjectUId =:projectId',
        {
          replacements: {
            name,
            groupDesc,
            motivationsDesc,
            concernsDesc,
            tgpsLink,
            tgpsMapZone,
            estimatenumberofemployees,
            influenceLevel,
            involvement,
            stakeholderID,
            modifiedBy,
            projectId,
          },
          type: Sequelize.QueryTypes.RAW,
        }
      )
      const lastElement = result[0].length - 1

      const res = JSON.parse(result[0][lastElement].Output_JSON)
      if (res[0].OutputCode == 500) {
        const customError = new Error(res[0].OutputMessage)
        customError.status = 500
        customError.message = res[0].OutputMessage
        throw customError
      } else return res[0].OutputMessage
    } else {
      throw new InvalidParamError()
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

module.exports = {
  findAll,
  updateStakeholderGroup,
  findAllV2,
  findAllV3,
  findAllV4,
  normalizeScores,
}
