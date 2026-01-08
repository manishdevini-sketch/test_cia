const sequelize = require('../config/database')
const {
  callStoredProcedureMsSQL
} = require('@cp/common');
const constant = require('../config/constant')
const {
  getOverallPerceptionForCI,
  getOverallPerceptionForCIV2,
} = require('../controller/OverallPerceptionForCIController')
const omit = require('lodash/omit')
const keyBy = require('lodash/keyBy')
const groupBy = require('lodash/groupBy')
const each = require('lodash/each')
const {
  InternalError,
  CustomError,
  callStoredProcedure,
  replaceSpaces,
  convertToNewLine,
} = require('@cp/common')
const axios = require('axios')
const config = require('../config')
const mssqlDB = require('../config/mssqldatabase');
const sql = require("mssql");
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache')
const ROW_STATUS_UID = '00100000-0000-0000-0000-000000000000';
const { Sequelize } = require('sequelize')
const joinArray = (arr) =>
  Array.isArray(arr) && arr.length > 0 ? arr.join(',') : ''

const parseJSON = (json) => (json != null ? JSON.parse(json) : [])

const processModifications = (modifications) => {
  if (modifications?.length) {
    modifications.forEach((element) => {
      element.parentId = element.parentId === 1 ? null : element.parentId
    })
  }
  return notesModMapping(modifications, 'ModificationHistory')
}


const impactMapping = {
  0: 'No Impact',
  1: 'Very Low',
  2: 'Low',
  3: 'Medium',
  4: 'High',
  5: 'Very High'
};

const enrichData = (
  data,
  { ciResultSet, notesMap, modMap, getCIPerceptionOfChange }
) => {
  const getCILocations = ciResultSet.find(
    (el) => el.changeImpactUId == data.changeImpactUId
  )
  data.location1 = formatLocation(getCILocations.location1)
  data.location2 = formatLocation(getCILocations.location2)
  data.location3 = formatLocation(getCILocations.location3)
  data.notes = notesMap.get(data.changeImpactUId) || null
  data.modificationHistory = modMap.get(data.changeImpactUId) || null
  data.perceptionChange =
    getCIPerceptionOfChange[data.changeImpactUId]?.[0]?.PerceptionOfChange || ''
  return data
}

const enrichDataV2 = (
  data,
  { ciResultSet, notesMap, modMap, getCIPerceptionOfChange }
) => {
  const getCILocations = ciResultSet.find((el) => el.id == data.id)
  data.location1 = formatLocation(getCILocations.location1)
  data.location2 = formatLocation(getCILocations.location2)
  data.location3 = formatLocation(getCILocations.location3)
  data.notes = notesMap.get(data.id) || null
  data.modificationHistory = modMap.get(data.id) || null
  data.perceptionChange =
    getCIPerceptionOfChange[data.id]?.[0]?.PerceptionOfChange || ''
  return data
}

const enrichDataV3 = (
  data,
  { ciResultSet, notesMap, modMap, getCIPerceptionOfChange }
) => {
  data.notes = notesMap.get(data.id) || null
  data.level04Groups = data.level04Groups.map((el) => el.name)
  data.perceptionOfChangeNegative = data.perceptionOfChangeNegative
    ? data.perceptionOfChangeNegative.map((el) => el.name)
    : null
  data.perceptionOfChangePositive = data.perceptionOfChangePositive
    ? data.perceptionOfChangePositive.map((el) => el.name)
    : null
  data.perceptionOfChangeNeutral = data.perceptionOfChangeNeutral
    ? data.perceptionOfChangeNeutral.map((el) => el.name)
    : null
  data.perceptionOfChangeTbd = data.perceptionOfChangeTbd
    ? data.perceptionOfChangeTbd.map((el) => el.name)
    : null
  data.modificationHistory = modMap.get(data.id) || null
  data.perceptionChange =
    getCIPerceptionOfChange[data.id]?.[0]?.PerceptionOfChange || ''
  return data
}

const enrichDataV4 = (
  data,
  { ciResultSet, modMap, getCIPerceptionOfChange }
) => {
  data.level04Groups = data.level04Groups.map((el) => el.name)
  data.perceptionOfChangeNegative = data.perceptionOfChangeNegative
    ? data.perceptionOfChangeNegative.map((el) => el.name)
    : null
  data.perceptionOfChangePositive = data.perceptionOfChangePositive
    ? data.perceptionOfChangePositive.map((el) => el.name)
    : null
  data.perceptionOfChangeNeutral = data.perceptionOfChangeNeutral
    ? data.perceptionOfChangeNeutral.map((el) => el.name)
    : null
  data.perceptionOfChangeTbd = data.perceptionOfChangeTbd
    ? data.perceptionOfChangeTbd.map((el) => el.name)
    : null
  data.modificationHistory = modMap.get(data.id) || null
  data.perceptionChange =
    getCIPerceptionOfChange[data.id]?.[0]?.PerceptionOfChange || ''
  return data
}

const enrichDataV5 = (
  data,
  { ciResultSet, modMap, getCIPerceptionOfChange }
) => {
  data.level04Groups = data.level04Groups !== null ? JSON.parse(data.level04Groups).map((el) => el.Name) : null;
  data.perceptionOfChangeNegative = data.perceptionOfChangeNegative != null
    ? data.perceptionOfChangeNegative.split(',')
    : null;
  data.perceptionOfChangePositive = data.perceptionOfChangePositive != null
    ? data.perceptionOfChangePositive.split(',')
    : null;
  data.perceptionOfChangeNeutral = data.perceptionOfChangeNeutral != null
    ? data.perceptionOfChangeNeutral.split(',')
    : null;
  data.perceptionOfChangeTbd = data.perceptionOfChangeTbd != null
    ? data.perceptionOfChangeTbd.split(',')
    : null;
  data.modificationHistory = modMap.get(data.id) || null;
  data.perceptionChange =
    getCIPerceptionOfChange[data.id]?.[0]?.PerceptionOfChange || '';

  data.level01 = Array.from(new Set(data.level01?.split('",').map(item => {
    let [id, name] = item.split('| "');
    return { id: id.trim(), name: name.replace(/"/g, '').trim() };
  })))
  .filter((value, index, self) => 
    index === self.findIndex((t) => (
      t.id === value.id && t.name === value.name
    ))
  );

  data.level02 = Array.from(new Set(data.level02?.split('",').map(item => {
    let [id, name] = item.split('| "');
    return { id: id.trim(), name: name.replace(/"/g, '').trim() };
  })))
  .filter((value, index, self) => 
    index === self.findIndex((t) => (
      t.id === value.id && t.name === value.name
    ))
  );

  data.level03 = Array.from(new Set(data.level03?.split('",').map(item => {
    let [id, name] = item.split('| "');
    return { id: id.trim(), name: name.replace(/"/g, '').trim() };
  })))
  .filter((value, index, self) => 
    index === self.findIndex((t) => (
      t.id === value.id && t.name === value.name
    ))
  );

  return data;
};


const formatLocation = (location) => {
  if (location == undefined) {
    return null
  } else if (location.length > 1) {
    return removeDuplicatesFromString(location)
  } else {
    return location
  }
}

/**
 * This function is to get the change impact table details
 * @param {*} id it can be program id or project id
 * @param {*} level level can be PROGRAM or PROJECTs
 * @returns
 */
const getCITableDetails = async (
  id,
  level,
  filterObj,
  ctx,
  page = 1,
  size = 15
) => {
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
  const [ciResult] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getchangeimpact',
    {
      id,
      level,
      page,
      size,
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

  const ciResultSet = parseJSON(ciResult[0].changeImpactTableJSON)
  const ciNotesResultSet = parseJSON(ciResult[1].changeImpactNotesJSON)
  const ciModResultSet = parseJSON(ciResult[2].changeImpactModificationsJSON)
  const ciPagination = parseJSON(ciResult[3].pagination)

  if (!ciResultSet.length) {
    return null
  }

  const notesMap = notesModMapping(ciNotesResultSet, 'Notes')
  const modMap = processModifications(ciModResultSet)
  const ciPOC = await getOverallPerceptionForCI(id, level, ctx)
  const getCIPerceptionOfChange = groupBy(ciPOC, 'ChangeImpactId')

  const changeImpactData = ciResultSet.map((data) =>
    enrichData(data, {
      ciResultSet,
      notesMap,
      modMap,
      getCIPerceptionOfChange,
    })
  )

  return {
    pagination: ciPagination[0],
    changeImpactData,
  }
}

const getCITableDetailsV2 = async (
  id,
  level,
  filterObj,
  ctx,
  page = 1,
  size = 15
) => {
  const {
    workstreamIds,
    level04Ids,
    location1Ids,
    location2Ids,
    location3Ids,
    businessProcessLevel1Ids,
    businessProcessLevel2Ids,
    businessProcessLevel3Ids,
  } = filterObj
  const [ciResult] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getchangeimpact_v2',
    {
      id,
      level,
      page,
      size,
      workstreamIds: joinArray(workstreamIds),
      level04Ids: joinArray(level04Ids),
      location1Ids: joinArray(location1Ids),
      location2Ids: joinArray(location2Ids),
      location3Ids: joinArray(location3Ids),
      businessProcessLevel1Ids: joinArray(businessProcessLevel1Ids),
      businessProcessLevel2Ids: joinArray(businessProcessLevel2Ids),
      businessProcessLevel3Ids: joinArray(businessProcessLevel3Ids),
    }
  )

  const ciResultSet = parseJSON(ciResult[0].changeImpactTableJSON)
  const ciNotesResultSet = parseJSON(ciResult[1].changeImpactNotesJSON)
  const ciModResultSet = parseJSON(ciResult[2].changeImpactModificationsJSON)
  const cipagination = parseJSON(ciResult[3].pagination)

  if (!ciResultSet.length) {
    return null
  }

  const notesMap = notesModMapping(ciNotesResultSet, 'Notes')
  const modMap = processModifications(ciModResultSet)
  const ciPOC = await getOverallPerceptionForCI(id, level, ctx)
  const getCIPerceptionOfChange = groupBy(ciPOC, 'ChangeImpactId')

  const changeImpactData = ciResultSet.map((data) =>
    enrichDataV2(data, {
      ciResultSet,
      notesMap,
      modMap,
      getCIPerceptionOfChange,
    })
  )

  return {
    pagination: cipagination[0],
    changeImpactData,
  }
}

const getCITableDetailsV3 = async (
  id,
  level,
  filterObj,
  ctx,
  page = 1,
  size = 15
) => {
  const {
    workstreamIds,
    level04Ids,
    location1Ids,
    location2Ids,
    location3Ids,
    businessProcessLevel1Ids,
    businessProcessLevel2Ids,
    businessProcessLevel3Ids,
  } = filterObj
  const [ciResult] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getchangeimpact_v4',
    {
      id,
      level,
      page,
      size,
      workstreamIds: joinArray(workstreamIds),
      level04Ids: joinArray(level04Ids),
      location1Ids: joinArray(location1Ids),
      location2Ids: joinArray(location2Ids),
      location3Ids: joinArray(location3Ids),
      businessProcessLevel1Ids: joinArray(businessProcessLevel1Ids),
      businessProcessLevel2Ids: joinArray(businessProcessLevel2Ids),
      businessProcessLevel3Ids: joinArray(businessProcessLevel3Ids),
    }
  )

  const ciResultSet = parseJSON(ciResult[0].changeImpactTableJSON)
  const ciNotesResultSet = parseJSON(ciResult[1].changeImpactNotesJSON)
  const ciModResultSet = parseJSON(ciResult[2].changeImpactModificationsJSON)
  const cipagination = parseJSON(ciResult[3].pagination)

  if (!ciResultSet.length) {
    return null
  }

  const notesMap = notesModMapping(ciNotesResultSet, 'Notes')
  const modMap = processModifications(ciModResultSet)
  const ciPOC = await getOverallPerceptionForCI(id, level, ctx)
  const getCIPerceptionOfChange = groupBy(ciPOC, 'ChangeImpactId')

  const changeImpactData = ciResultSet.map((data) =>
    enrichDataV3(data, {
      ciResultSet,
      notesMap,
      modMap,
      getCIPerceptionOfChange,
    })
  )

  return {
    pagination: cipagination[0],
    changeImpactData,
  }
}

const getCITableDetailsV4 = async (
  id,
  level,
  filterObj,
  ctx,
  page = 1,
  size = 15
) => {
  const {
    workstreamIds,
    level04Ids,
    location1Ids,
    location2Ids,
    location3Ids,
    businessProcessLevel1Ids,
    businessProcessLevel2Ids,
    businessProcessLevel3Ids,
  } = filterObj
  const [ciResult] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getchangeimpact_v5',
    {
      id,
      level,
      page,
      size,
      workstreamIds: joinArray(workstreamIds),
      level04Ids: joinArray(level04Ids),
      location1Ids: joinArray(location1Ids),
      location2Ids: joinArray(location2Ids),
      location3Ids: joinArray(location3Ids),
      businessProcessLevel1Ids: joinArray(businessProcessLevel1Ids),
      businessProcessLevel2Ids: joinArray(businessProcessLevel2Ids),
      businessProcessLevel3Ids: joinArray(businessProcessLevel3Ids),
    }
  )

  const ciResultSet = parseJSON(ciResult[0].changeImpactTableJSON)
  const ciModResultSet = parseJSON(ciResult[1].changeImpactModificationsJSON)
  const cipagination = parseJSON(ciResult[2].pagination)

  if (!ciResultSet.length) {
    return null
  }

  const modMap = processModifications(ciModResultSet)
  const ciPOC = await getOverallPerceptionForCIV2(id, level, ctx)
  const getCIPerceptionOfChange = groupBy(ciPOC, 'ChangeImpactId')

  const changeImpactData = ciResultSet.map((data) =>
    enrichDataV4(data, { ciResultSet, modMap, getCIPerceptionOfChange })
  )

  return {
    pagination: cipagination[0],
    changeImpactData,
  }
}

const getCITableDetailsV5 = async (id, level, filterObj, ctx) => {
  const {
      workstreamIds,
      level04Ids,
      location1Ids,
      location2Ids,
      location3Ids,
      businessProcessLevel1Ids,
      businessProcessLevel2Ids,
      businessProcessLevel3Ids,
  } = filterObj;

  console.log("sp started");

  const request = await mssqlDB.getRequest();
  const ciResult = await callStoredProcedureMsSQL(
      ctx,
      request,
      'usp_getchangeimpact_v6',
      {
          id,
          level,
          workstreamIds: joinArray(workstreamIds),
          level04Ids: joinArray(level04Ids),
          location1Ids: joinArray(location1Ids),
          location2Ids: joinArray(location2Ids),
          location3Ids: joinArray(location3Ids),
          businessProcessLevel1Ids: joinArray(businessProcessLevel1Ids),
          businessProcessLevel2Ids: joinArray(businessProcessLevel2Ids),
          businessProcessLevel3Ids: joinArray(businessProcessLevel3Ids),
      }
  );

  const ciResultSet = ciResult.recordsets[0];
  const ciModResultSet = ciResult.recordsets[1];

  if (!ciResultSet.length || ciResultSet === undefined || ciResultSet === null) {
      return null;
  }

  const modMap = processModifications(ciModResultSet);
  const ciPOC = await getOverallPerceptionForCIV2(id, level, ctx, request);
  const getCIPerceptionOfChange = groupBy(ciPOC, 'ChangeImpactId');

  const changeImpactData = ciResultSet.map((data) => {
      // Mapping impact fields based on data
      data.CultureBehavior = (data.CultureBehavior || data.CultureBehavior == 0) ? impactMapping[data.CultureBehavior] : null;
      data.EmployeeExperience = (data.EmployeeExperience || data.EmployeeExperience == 0) ? impactMapping[data.EmployeeExperience] : null;
      data.InclusioAndDiversity = (data.InclusioAndDiversity || data.InclusioAndDiversity == 0) ? impactMapping[data.InclusioAndDiversity] : null;
      data.Leadership = (data.Leadership || data.Leadership == 0) ? impactMapping[data.Leadership] : null;
      data.LearningSkilling = (data.LearningSkilling || data.LearningSkilling == 0) ? impactMapping[data.LearningSkilling] : null;
      data.Governance = (data.Governance || data.Governance == 0) ? impactMapping[data.Governance] : null;
      data.OperationalModel = (data.OperationalModel || data.OperationalModel == 0) ? impactMapping[data.OperationalModel] : null;
      data.OrgDesign = (data.OrgDesign || data.OrgDesign == 0) ? impactMapping[data.OrgDesign] : null;
      data.ProcessProcedures = (data.ProcessProcedures || data.ProcessProcedures == 0) ? impactMapping[data.ProcessProcedures] : null;
      data.RolesResponsibilities = (data.RolesResponsibilities || data.RolesResponsibilities == 0) ? impactMapping[data.RolesResponsibilities] : null;
      data.Sustainability = (data.Sustainability || data.Sustainability == 0) ? impactMapping[data.Sustainability] : null;
      data.WaysOfWorking = (data.WaysOfWorking || data.WaysOfWorking == 0) ? impactMapping[data.WaysOfWorking] : null;
      data.DataAnalytics = (data.DataAnalytics || data.DataAnalytics == 0) ? impactMapping[data.DataAnalytics] : null;
      data.InsightsReporting = (data.InsightsReporting || data.InsightsReporting == 0) ? impactMapping[data.InsightsReporting] : null;
      data.Security = (data.Security || data.Security == 0) ? impactMapping[data.Security] : null;
      data.SystemPlatform = (data.SystemPlatform || data.SystemPlatform == 0) ? impactMapping[data.SystemPlatform] : null;
      data.ToolsTemplate = (data.ToolsTemplate || data.ToolsTemplate == 0) ? impactMapping[data.ToolsTemplate] : null;

      // Cleaning location fields
      data.location1 = data.location1 ? cleanPipeSeparatedValues(data.location1) : null;
      data.location2 = data.location2 ? cleanPipeSeparatedValues(data.location2) : null;
      data.location3 = data.location3 ? cleanPipeSeparatedValues(data.location3) : null;

      // Removing spaces around pipes for process fields
      data.processLevel1 = data.processLevel1 ? cleanPipeSeparatedValues(data.processLevel1) : null;
      data.processLevel2 = data.processLevel2 ? cleanPipeSeparatedValues(data.processLevel2) : null;
      data.processLevel3 = data.processLevel3 ? cleanPipeSeparatedValues(data.processLevel3) : null;

      return enrichDataV5(data, { ciResultSet, modMap, getCIPerceptionOfChange });
  });
  return {
      changeImpactData,
  };
};


const getCITableDetailsV6 = async (id, level, filterObj, ctx) => {
  const {
      workstreamIds,
      level04Ids,
      location1Ids,
      location2Ids,
      location3Ids,
      businessProcessLevel1Ids,
      businessProcessLevel2Ids,
      businessProcessLevel3Ids,
  } = filterObj;

  const request = await mssqlDB.getRequest();
  const ciResult = await callStoredProcedureMsSQL(
      ctx,
      request,
      'usp_getchangeimpact_Table',
      {
          id,
          level,
          workstreamIds: joinArray(workstreamIds),
          level04Ids: joinArray(level04Ids),
          location1Ids: joinArray(location1Ids),
          location2Ids: joinArray(location2Ids),
          location3Ids: joinArray(location3Ids),
          businessProcessLevel1Ids: joinArray(businessProcessLevel1Ids),
          businessProcessLevel2Ids: joinArray(businessProcessLevel2Ids),
          businessProcessLevel3Ids: joinArray(businessProcessLevel3Ids),
      }
  );

  const ciResultSet = ciResult.recordsets[0];
  const ciModResultSet = ciResult.recordsets[1];

  if (!ciResultSet.length || ciResultSet === undefined || ciResultSet === null) {
      return null;
  }

  const modMap = processModifications(ciModResultSet);
  const ciPOC = await getOverallPerceptionForCIV2(id, level, ctx, request);
  const getCIPerceptionOfChange = groupBy(ciPOC, 'ChangeImpactId');

  const changeImpactData = ciResultSet.map((data) => {
      // Mapping impact fields based on data
      data.CultureBehavior = (data.CultureBehavior || data.CultureBehavior == 0) ? impactMapping[data.CultureBehavior] : null;
      data.EmployeeExperience = (data.EmployeeExperience || data.EmployeeExperience == 0) ? impactMapping[data.EmployeeExperience] : null;
      data.InclusioAndDiversity = (data.InclusioAndDiversity || data.InclusioAndDiversity == 0) ? impactMapping[data.InclusioAndDiversity] : null;
      data.Leadership = (data.Leadership || data.Leadership == 0) ? impactMapping[data.Leadership] : null;
      data.LearningSkilling = (data.LearningSkilling || data.LearningSkilling == 0) ? impactMapping[data.LearningSkilling] : null;
      data.Governance = (data.Governance || data.Governance == 0) ? impactMapping[data.Governance] : null;
      data.OperationalModel = (data.OperationalModel || data.OperationalModel == 0) ? impactMapping[data.OperationalModel] : null;
      data.OrgDesign = (data.OrgDesign || data.OrgDesign == 0) ? impactMapping[data.OrgDesign] : null;
      data.ProcessProcedures = (data.ProcessProcedures || data.ProcessProcedures == 0) ? impactMapping[data.ProcessProcedures] : null;
      data.RolesResponsibilities = (data.RolesResponsibilities || data.RolesResponsibilities == 0) ? impactMapping[data.RolesResponsibilities] : null;
      data.Sustainability = (data.Sustainability || data.Sustainability == 0) ? impactMapping[data.Sustainability] : null;
      data.WaysOfWorking = (data.WaysOfWorking || data.WaysOfWorking == 0) ? impactMapping[data.WaysOfWorking] : null;
      data.DataAnalytics = (data.DataAnalytics || data.DataAnalytics == 0) ? impactMapping[data.DataAnalytics] : null;
      data.InsightsReporting = (data.InsightsReporting || data.InsightsReporting == 0) ? impactMapping[data.InsightsReporting] : null;
      data.Security = (data.Security || data.Security == 0) ? impactMapping[data.Security] : null;
      data.SystemPlatform = (data.SystemPlatform || data.SystemPlatform == 0) ? impactMapping[data.SystemPlatform] : null;
      data.ToolsTemplate = (data.ToolsTemplate || data.ToolsTemplate == 0) ? impactMapping[data.ToolsTemplate] : null;

      // Cleaning location fields
      data.location1 = data.location1 ? cleanPipeSeparatedValues(data.location1) : null;
      data.location2 = data.location2 ? cleanPipeSeparatedValues(data.location2) : null;
      data.location3 = data.location3 ? cleanPipeSeparatedValues(data.location3) : null;

      // Removing spaces around pipes for process fields
      data.processLevel1 = data.processLevel1 ? cleanPipeSeparatedValues(data.processLevel1) : null;
      data.processLevel2 = data.processLevel2 ? cleanPipeSeparatedValues(data.processLevel2) : null;
      data.processLevel3 = data.processLevel3 ? cleanPipeSeparatedValues(data.processLevel3) : null;
      data.assignedInterventions= data.assignedInterventions? JSON.parse((data.assignedInterventions)).map(intervention=>intervention.interventionName):null;

      // Transform personaName from ["test"] to "test"
      if (data.PersonaName) {
        try {
            const parsedPersonaName = JSON.parse(data.PersonaName);
            if (Array.isArray(parsedPersonaName)) {
                const trimmedNames = parsedPersonaName
                    .map(name => name.trim())
                    .filter(name => name !== "");
    
                const uniqueNames = [];
                for (const name of trimmedNames) {
                    if (!uniqueNames.includes(name)) {
                        uniqueNames.push(name);
                    }
                }
    
                data.PersonaName = uniqueNames.length > 0 
                    ? uniqueNames.join(', ') 
                    : null;
            } else {
                data.PersonaName = null;
            }
        } catch (error) {
            console.error("Error parsing PersonaName:", error);
            data.PersonaName = null;
        }
    }

      return enrichDataV5(data, { ciResultSet, modMap, getCIPerceptionOfChange });
  });
  return {
      changeImpactData,
  };
};


// Utility function to clean pipe-separated values
function cleanPipeSeparatedValues(value) {
  return [...new Set(value.split('|').map(item => item.trim()).filter(item => item.length > 0))]
    .join('|'); // Join without spaces around the pipe
}


function notesModMapping(result, mapName) {
  const noteModMap = new Map()
  const groupByParent = groupBy(result, 'parentId')
  const groupAll = keyBy(result, 'id')
  each(omit(groupByParent, null), function (comments, parentId) {
    for (const child of comments) {
      const commentObj = {
        id: child.id,
        commentId: child.noteId ? child.noteId : child.modificationId,
        commentText: child.description,
        commentEmojiReaction: child.reaction,
        commentCreatedAt: child.createdOn,
        commentAuthorName: child.createdBy,
      }
      if (groupAll[parentId]?.comments !== undefined) {
        const value = groupAll[parentId].comments
        value.push(commentObj)
        groupAll[parentId].comments = value
      }
    }
  })
  each(groupByParent.null, (data) => {
    const mapObj = {}
    if (mapName === 'Notes') {
      mapObj[constant[mapName].ID] = data.id
      mapObj[constant[mapName].noteId] = data.noteId
      mapObj[constant[mapName].Description] = data.description
      mapObj[constant[mapName].DateTime] = data.createdOn
      mapObj[constant[mapName].Author] = data.createdBy
      mapObj[constant[mapName].Emoji] = data.reaction
      mapObj[constant[mapName].Comments] = groupAll[data.id].comments
        ? groupAll[data.id].comments
        : null
    } else {
      mapObj[constant[mapName].ID] = data.id
      mapObj[constant[mapName].modificationId] = data.modificationId
      mapObj[constant[mapName].Description] = data.description
      mapObj[constant[mapName].DateTime] = data.createdOn
      mapObj[constant[mapName].Author] = data.createdBy
      mapObj[constant[mapName].Emoji] = data.reaction
      mapObj[constant[mapName].Comments] = groupAll[data.id].comments
        ? groupAll[data.id].comments
        : null
    }

    if (noteModMap.get(data.changeImpactId)) {
      const value = noteModMap.get(data.changeImpactId)
      value.push(mapObj)
      noteModMap.set(data.changeImpactId, value)
    } else {
      noteModMap.set(data.changeImpactId, [mapObj])
    }
  })
  return noteModMap
}

/**
 *
 * @param {string} dataString string with , separated values
 * @returns
 */
const removeDuplicatesFromString = (dataString) => {
  const valuesArr = dataString?.split(';')
  const uniqueValues = new Set(valuesArr)
  const uniqueArr = [...uniqueValues]
  return uniqueArr.join(';')
}

/**
 * Delete Change Impact Record Function
 * @param {Array} id  : changeImpactId
 * @returns
 */
const deleteCITableRecord = async (changeImpactIds, userinfoUid) => {
  try {
    const formattedIds = Array.isArray(changeImpactIds) ? changeImpactIds.join(',') : changeImpactIds;
    if (!formattedIds || typeof formattedIds !== 'string') {
      throw new Error("Invalid 'changeImpactIds' format. Expected a string.");
    }
    const baseQuery = `EXEC usp_deletechangeimpact @QueryType,@ids,@userinfoUid`
    const selectParams = [
      { name: 'QueryType', type: sql.NVarChar, value: 'SELECT' },
      { name: 'ids', type: sql.NVarChar, value: formattedIds },
      { name: 'userinfoUid', type: sql.NVarChar, value: userinfoUid }
    ];
    const resultSet = await mssqlDB.executeQuery(baseQuery, selectParams);

    if (!resultSet.length || resultSet.some((item) => item.id === null)) {
      return null
    }
    const resArr = resultSet[0].id.split(', ')
    const deleteParams = [
      { name: 'QueryType', type: sql.NVarChar, value: 'DELETE' },
      { name: 'ids', type: sql.NVarChar, value: formattedIds },
      { name: 'userinfoUid', type: sql.NVarChar, value: userinfoUid }
    ];
    await mssqlDB.executeQuery(baseQuery, deleteParams);
    return resArr
  }
  catch (error) {
    throw new Error("Failed to delete change impact records.");
  }
}

/**
 * --------------------------------------------------
 * Below functions are added for version-2 functions
 * --------------------------------------------------
 */

const parseError = (error) => {
  const { status, message } = error
  if (status === 500) {
    throw new InternalError(message)
  } else {
    throw new CustomError(message, status, { success: false, error: message })
  }
}

const responseCreate = (res) => ({
  id: res[0].id,
  changeImpactId: res[0].changeImpactId,
  title: res[0].title,
  summary: convertToNewLine(res[0].summary),
  currentState: convertToNewLine(res[0].currentState),
  futureState: convertToNewLine(res[0].futureState),
  creator: res[0].creator,
  owner: res[0].OWNER,
  startDate: res[0].startDate,
  endDate: res[0].endDate || null,
  degreeOfImpactPeople: res[0].degreeOfImpactPeople,
  degreeOfImpactProcess: res[0].degreeOfImpactProcess,
  degreeOfImpactTechnology: res[0].degreeOfImpactTechnology,
  riskLevel: res[0].riskLevel,
  riskLikelihood: res[0].riskLikelihood,
  level04: res[0].level04 || null,
  location1: res[0].location1 || null,
  location2: res[0].location2 || null,
  location3: res[0].location3 || null,
  businessProcessHierarchyLevel1: res[0].businessHierarchyLevel1 || null,
  businessProcessHierarchyLevel2: res[0].businessHierarchyLevel2 || null,
  businessProcessHierarchyLevel3: res[0].businessHierarchyLevel3 || null,
  workstreams: res[0].workstreams || null,
  projectDependencies: parseProjectDependencies(res[0].projectDependencies),
  notes: res[0].notes
    ? {
      ...res[0].notes,
      notes: convertToNewLine(res[0].notes.notes),
    }
    : null,
})

const updateCITableV2 = async (
  inputJson,
  projectId,
  changeImpactId,
  userInfoUId
) => {
  const input = {
    ...inputJson,
    summary: replaceSpaces(inputJson.summary),
    currentState: replaceSpaces(inputJson.currentState),
    futureState: replaceSpaces(inputJson.futureState),
    notes: inputJson.notes
      ? { notes: replaceSpaces(inputJson.notes.notes) }
      : null,
  }
  const inputString = JSON.stringify(input)
  const query = `exec usp_updatechangeimpact_v2 @JsonArray=:inputString, @projectId=:projectId, @changeImpactId=:changeImpactId, @userInfoId=:userInfoUId`
  const rs = await sequelize.query(query, {
    replacements: { inputString, projectId, changeImpactId, userInfoUId },
    type: sequelize.QueryTypes.RAW,
  })

  if (rs[0][0].error) {
    const [error] = JSON.parse(rs[0][0].error)
    parseError(error)
  }

  const res = JSON.parse(rs[0][0].Output_JSON)
  return responseCreate(res)
}

const parseLocation = (location) => {
  if (!location) return null
  return location.map((item) => ({
    ...item,
    name: item.name.replace(/\r\n/g, ''),
  }))
}

const parseProjectDependencies = (dependencies) => {
  if (!dependencies) return null
  return dependencies.map((item) => ({
    ...item,
    name: item.name.replace(/\r\n/g, ''),
  }))
}

const parseResponse = (res) => ({
  id: res[0].id,
  changeImpactId: res[0].changeImpactId,
  title: res[0].title,
  summary: convertToNewLine(res[0].summary),
  currentState: convertToNewLine(res[0].currentState),
  futureState: convertToNewLine(res[0].futureState),
  creator: res[0].creator,
  owner: res[0].OWNER,
  startDate: res[0].startDate,
  endDate: res[0].endDate || null,
  degreeOfImpactPeople: res[0].degreeOfImpactPeople,
  degreeOfImpactProcess: res[0].degreeOfImpactProcess,
  degreeOfImpactTechnology: res[0].degreeOfImpactTechnology,
  riskLevel: res[0].riskLevel,
  riskLikelihood: res[0].riskLikelihood,
  createdAt: res[0].createdAt,
  updatedAt: res[0].updatedAt,
  level04: res[0].level04 || null,
  location1: res[0].location1 || null,
  location2: res[0].location2 || null,
  location3: parseLocation(res[0].location3),
  businessProcessHierarchyLevel1: res[0].businessHierarchyLevel1 || null,
  businessProcessHierarchyLevel2: res[0].businessHierarchyLevel2 || null,
  businessProcessHierarchyLevel3: res[0].businessHierarchyLevel3 || null,
  workstreams: res[0].workstreams || null,
  projectDependencies: parseProjectDependencies(res[0].projectDependencies),
  notes: res[0].notes
    ? {
      ...res[0].notes,
      notes: convertToNewLine(res[0].notes.notes),
    }
    : null,
})

const createChangeImpactV2 = async (inputJson, projectId, userInfoUId) => {
  const input = {
    ...inputJson,
    summary: replaceSpaces(inputJson.summary),
    currentState: replaceSpaces(inputJson.currentState),
    futureState: replaceSpaces(inputJson.futureState),
    notes: inputJson.notes
      ? { notes: replaceSpaces(inputJson.notes.notes) }
      : null,
    location1Ids:
      inputJson?.location1Ids?.length === 0 ? null : inputJson.location1Ids,
    location2Ids:
      inputJson?.location2Ids?.length === 0 ? null : inputJson.location2Ids,
    location3Ids:
      inputJson?.location3Ids?.length === 0 ? null : inputJson.location3Ids,
  }
  inputJson = JSON.stringify(input)
  const query = `exec usp_createchangeimpact_v2 @JsonArray=:inputJson, @projectId=:projectId, @userInfoId=:userInfoUId`
  const rs = await sequelize.query(query, {
    replacements: { inputJson, projectId, userInfoUId },
    type: sequelize.QueryTypes.RAW,
  })

  if (rs[0][0].error) {
    const [error] = JSON.parse(rs[0][0].error)
    parseError(error)
  }

  const res = JSON.parse(rs[0][0].Output_JSON)
  return parseResponse(res)
}

/**
 * --------------------------------------------------
 * Creating createChangeImpactV3 functions for supporting mulitple owners
 * --------------------------------------------------
 */

const createChangeImpactV3 = async (inputJson, projectId, userInfoUId) => {
  const input = {
    ...inputJson,
    summary: replaceSpaces(inputJson.summary),
    currentState: replaceSpaces(inputJson.currentState),
    futureState: replaceSpaces(inputJson.futureState),
    owner: inputJson.owner.join(';'),
    notes: inputJson.notes
      ? { notes: replaceSpaces(inputJson.notes.notes) }
      : null,
    location1Ids:
      inputJson?.location1Ids?.length === 0 ? null : inputJson.location1Ids,
    location2Ids:
      inputJson?.location2Ids?.length === 0 ? null : inputJson.location2Ids,
    location3Ids:
      inputJson?.location3Ids?.length === 0 ? null : inputJson.location3Ids,
  }
  inputJson = JSON.stringify(input)
  const query = `exec usp_createchangeimpact_v2 @JsonArray=:inputJson, @projectId=:projectId, @userInfoId=:userInfoUId`
  const rs = await sequelize.query(query, {
    replacements: { inputJson, projectId, userInfoUId },
    type: sequelize.QueryTypes.RAW,
  })

  if (rs[0][0].error) {
    const [error] = JSON.parse(rs[0][0].error)
    parseError(error)
  }

  const res = JSON.parse(rs[0][0].Output_JSON)
  res[0].OWNER = getOwner(res[0].OWNER)
  return parseResponse(res)
}

/**
Creating createChangeImpactV4
**/
// impact value
function getImpactValue(impact) {
  switch (impact) {
    case 'No Impact':
      return 0
    case 'Very Low':
      return 1
    case 'Low':
      return 2
    case 'Medium':
      return 3
    case 'High':
      return 4
    case 'Very High':
      return 5
    default:
      return null
  }
}

// api call

async function invokingAiApi(apiPayload, token, context) {
  try {
    context.log(new Date().toISOString(), 'AI API invocation started')
    context.log(JSON.stringify(apiPayload, null, 2), 'AI API payload')
    const apiEndpoint = `${config.API_URL}/topicextraction/scoring`
    const response = await axios.post(apiEndpoint, apiPayload, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: token,
      },
    })
    context.log({
      response: JSON.stringify(response?.data, null, 2).replace(/\n/g, ''),
      message: 'AI API response successful',
    })
    const endTime = new Date();
    context.log(endTime.toISOString(), 'AI API invocation ended');
    return response?.data
  } catch (error) {
    // Log the error details
    context.log({
      error: error.response?.data || error.message,
      status: error.response?.status || 'Unknown',
      message: 'AI API response failed',
    })
    throw new CustomError(error.response?.data || error.message, 422, {
      success: false,
      error: "Validation failed and unable to generate subcategory scores",
    })
  }
}

// construction ai api payload

async function constructAiApiPayload(inputJson, changeImpactId) {
  return [
    {
      ChangeImpactUId: changeImpactId || '00000000-0000-0000-0000-000000000000',
      ChangeSummary: inputJson.summary.replace(/['":\\ ]|\\n|\n/g, ' '),
      AIGeneratedFields: {
        Categories: {
          People: getImpactValue(inputJson?.degreeOfImpactPeople),
          Process: getImpactValue(inputJson?.degreeOfImpactProcess),
          Technology: getImpactValue(inputJson?.degreeOfImpactTechnology),
        },
        Subcategories: {
          People: {
            EmployeeExperience: getImpactValue(
              inputJson?.people?.employeeExperience
            ),
            Leadership: getImpactValue(inputJson?.people?.leadership),
            CultureAndBehavior: getImpactValue(
              inputJson?.people?.cultureAndBehavior
            ),
            LearningOrSkilling: getImpactValue(
              inputJson?.people?.learningOrSkilling
            ),
            IDE: getImpactValue(inputJson?.people?.IDE),
          },
          Process: {
            OpModel: getImpactValue(inputJson?.process?.opModel),
            ProcessAndProcedures: getImpactValue(
              inputJson?.process?.processAndProcedures
            ),
            OrgDesign: getImpactValue(inputJson?.process?.orgDesign),
            RolesAndResponsibilities: getImpactValue(
              inputJson?.process?.rolesAndResponsibilities
            ),
            WaysOfWorking: getImpactValue(inputJson?.process?.waysOfWorking),
            Governance: getImpactValue(inputJson?.process?.governance),
            Sustainability: getImpactValue(inputJson?.process?.sustainability),
          },
          Technology: {
            DataAndAnalytics: getImpactValue(
              inputJson?.technology?.dataAndAnalytics
            ),
            InsightsAndReporting: getImpactValue(
              inputJson?.technology?.insightsAndReporting
            ),
            Security: getImpactValue(inputJson?.technology?.security),
            SystemsAndPlatforms: getImpactValue(
              inputJson?.technology?.systemsAndPlatforms
            ),
            ToolsAndTemplates: getImpactValue(
              inputJson?.technology?.toolsAndTemplates
            ),
          },
        },
      },
    },
  ]
}

const createChangeImpactV4 = async (
  inputJson,
  projectId,
  userInfoUId,
  token,
  context
) => {
  const aiGeneratedFields = await getAIGeneratedFields(inputJson)
  const apiPayload = await constructAiApiPayload(inputJson)
  const subCategoriesResult = await invokingAiApi(apiPayload, token, context)

  const input = {
    ...inputJson,
    summary: replaceSpaces(inputJson.summary),
    currentState: replaceSpaces(inputJson.currentState),
    futureState: replaceSpaces(inputJson.futureState),
    owner: inputJson.owner.join(constant.Delimiter),
    notes: inputJson.notes
      ? { notes: replaceSpaces(inputJson.notes.notes) }
      : null,
    location1Ids:
      inputJson?.location1Ids?.length === 0 ? null : inputJson.location1Ids,
    location2Ids:
      inputJson?.location2Ids?.length === 0 ? null : inputJson.location2Ids,
    location3Ids:
      inputJson?.location3Ids?.length === 0 ? null : inputJson.location3Ids,

    // categories
    degreeOfImpactPeople:
      subCategoriesResult[0].AIGeneratedFields.Categories.People,
    degreeOfImpactProcess:
      subCategoriesResult[0].AIGeneratedFields.Categories.Process,
    degreeOfImpactTechnology:
      subCategoriesResult[0].AIGeneratedFields.Categories.Technology,

    // sub categories
    EmployeeExperience:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.People
        .EmployeeExperience,
    Leadership:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.People.Leadership,
    CultureBehaviourChange:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.People
        .CultureAndBehavior,
    LearningOrSkilling:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.People
        .LearningOrSkilling,
    IDE: subCategoriesResult[0].AIGeneratedFields.Subcategories.People.IDE,

    OpModel:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Process.OpModel,
    ProcessAndProcedures:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Process
        .ProcessAndProcedures,
    OrgDesign:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Process.OrgDesign,
    RolesAndResponsibilities:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Process
        .RolesAndResponsibilities,
    WaysOfWorking:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Process
        .WaysOfWorking,
    Governance:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Process.Governance,
    Sustainability:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Process
        .Sustainability,

    DataAndAnalytics:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Technology
        .DataAndAnalytics,
    InsightsAndReporting:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Technology
        .InsightsAndReporting,
    Security:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Technology
        .Security,
    SystemsAndPlatforms:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Technology
        .SystemsAndPlatforms,
    ToolsAndTemplates:
      subCategoriesResult[0].AIGeneratedFields.Subcategories.Technology
        .ToolsAndTemplates,
  }
  inputJson = JSON.stringify(input)

  const request = await mssqlDB.getRequest(); // Get the request object

  request.input('JsonArray', sql.NVarChar(sql.MAX), inputJson);
  request.input('projectId', sql.UniqueIdentifier, projectId);
  request.input('userInfoId', sql.UniqueIdentifier, userInfoUId);
  request.input('aiGeneratedFields', sql.NVarChar(sql.MAX), aiGeneratedFields);
  const rs = await request.execute('[usp_createchangeimpact_v3]'); // Execute the stored procedure

  if (rs.recordset[0]?.error) {
    const [error] = JSON.parse(rs.recordset[0]?.error)
    parseError(error)
  }
  const clientId = context.clientUId
  await invalidateSHTableCache(clientId, projectId)
  return 'Change impact has been created'
}


const getAIGeneratedFields = async (item) => {
  const { aiColumns } = constant
    item.People = item?.degreeOfImpactPeople ? item.degreeOfImpactPeople : null
    item.DegreeOfImpactProcess = item?.degreeOfImpactProcess ? item.degreeOfImpactProcess : null
    item.Technology = item?.degreeOfImpactTechnology  ? item.degreeOfImpactTechnology : null  
  const fieldnames = getMissingAIFields(item, aiColumns)
  return fieldnames.length ? fieldnames.join(constant.Delimiter) : null

}

const getMissingAIFields = (item, aiColumns) => {
  const missingFields = []
  for (const key in aiColumns) {
    if (!item[key]) {
      item[key] = null // Set missing fields to null
      missingFields.push(aiColumns[key])
    }
  }
  return missingFields
}

/**
 * --------------------------------------------------
 * Creating updateCITableV3 functions for supporting mulitple owners
 * --------------------------------------------------
 */

const updateCITableV3 = async (
  inputJson,
  projectId,
  changeImpactId,
  userInfoUId
) => {
  const input = {
    ...inputJson,
    summary: replaceSpaces(inputJson.summary),
    currentState: replaceSpaces(inputJson.currentState),
    futureState: replaceSpaces(inputJson.futureState),
    owner: inputJson.owner.join(';'),
    notes: inputJson.notes
      ? { notes: replaceSpaces(inputJson.notes.notes) }
      : null,
  }
  const inputString = JSON.stringify(input)
  const query = `exec usp_updatechangeimpact_v2 @JsonArray=:inputString, @projectId=:projectId, @changeImpactId=:changeImpactId, @userInfoId=:userInfoUId`
  const rs = await sequelize.query(query, {
    replacements: { inputString, projectId, changeImpactId, userInfoUId },
    type: sequelize.QueryTypes.RAW,
  })

  if (rs[0][0].error) {
    const [error] = JSON.parse(rs[0][0].error)
    parseError(error)
  }

  const res = JSON.parse(rs[0][0].Output_JSON)
  res[0].OWNER = getOwner(res[0].OWNER)
  return responseCreate(res)
}

/**
 * --------------------------------------------------
 * Creating updateCITableV4 functions for supporting mulitple owners
 * --------------------------------------------------
 */
const updateCITableV4 = async (
  inputJson,
  projectId,
  changeImpactId,
  userInfoUId,
  token,
  context
) => {
  const keysToValidate = [
    'people.employeeExperience',
    'people.leadership',
    'people.cultureAndBehavior',
    'people.learningOrSkilling',
    'people.IDE',
    'process.processAndProcedures',
    'process.rolesAndResponsibilities',
    'process.waysOfWorking',
    'process.sustainability',
    'process.governance',
    'process.orgDesign',
    'process.opModel',
    'technology.dataAndAnalytics',
    'technology.insightsAndReporting',
    'technology.security',
    'technology.systemsAndPlatforms',
    'technology.toolsAndTemplates',
    'degreeOfImpactPeople',
    'degreeOfImpactProcess',
    'degreeOfImpactTechnology',
  ]

  function isCategoryOrSubcategoryNull(inputJson, keysToValidate) {
    // Function to get a nested value from a string path
    function getValueByPath(obj, path) {
      return path.split('.').reduce((acc, key) => acc && acc[key], obj)
    }

    // Check each key in the list for null values
    for (let path of keysToValidate) {
      const value = getValueByPath(inputJson, path)
      if (value === null || value === undefined || value === '') {
        return true // Found a null value in the specified keys
      }
    }
    return false // No null values found in the specified keys
  }
  // Check if the condition is met
  let subCategoriesResult
  const aiGeneratedFields = await getAIGeneratedFields(inputJson)
  if (isCategoryOrSubcategoryNull(inputJson, keysToValidate)) {
    const apiPayload = await constructAiApiPayload(inputJson, changeImpactId)
    subCategoriesResult = await invokingAiApi(apiPayload, token, context)
  }

  const input = {
    ...inputJson,
    summary: replaceSpaces(inputJson.summary),
    currentState: replaceSpaces(inputJson.currentState),
    futureState: replaceSpaces(inputJson.futureState),
    owner: inputJson.owner.join(constant.Delimiter),
    notes: inputJson.notes
      ? { notes: replaceSpaces(inputJson.notes.notes) }
      : null,

    // categories
    degreeOfImpactPeople:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Categories?.People ??
      getImpactValue(inputJson.degreeOfImpactPeople),
    degreeOfImpactProcess:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Categories?.Process ??
      getImpactValue(inputJson.degreeOfImpactProcess),
    degreeOfImpactTechnology:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Categories?.Technology ??
      getImpactValue(inputJson.degreeOfImpactTechnology),

    // sub categories
    EmployeeExperience:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.EmployeeExperience ??
      getImpactValue(inputJson?.people?.employeeExperience),

    Leadership:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.Leadership ??
      getImpactValue(inputJson?.people?.leadership),

    CultureBehaviourChange:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.CultureAndBehavior ??
      getImpactValue(inputJson?.people?.cultureAndBehavior),

    LearningOrSkilling:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.LearningOrSkilling ??
      getImpactValue(inputJson?.people?.learningOrSkilling),

    IDE:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.IDE ??
      getImpactValue(inputJson?.people?.IDE),

    OpModel:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.OpModel ??
      getImpactValue(inputJson?.process?.opModel),

    ProcessAndProcedures:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.ProcessAndProcedures ??
      getImpactValue(inputJson?.process?.processAndProcedures),

    OrgDesign:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.OrgDesign ??
      getImpactValue(inputJson?.process?.orgDesign),

    RolesAndResponsibilities:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.RolesAndResponsibilities ??
      getImpactValue(inputJson?.process?.rolesAndResponsibilities),

    WaysOfWorking:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.WaysOfWorking ??
      getImpactValue(inputJson?.process?.waysOfWorking),

    Governance:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.Governance ??
      getImpactValue(inputJson?.process?.governance),

    Sustainability:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.Sustainability ??
      getImpactValue(inputJson?.process?.sustainability),

    DataAndAnalytics:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.DataAndAnalytics ??
      getImpactValue(inputJson?.technology?.dataAndAnalytics),

    InsightsAndReporting:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.InsightsAndReporting ??
      getImpactValue(inputJson?.technology?.insightsAndReporting),

    Security:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.Security ??
      getImpactValue(inputJson?.technology?.security),

    SystemsAndPlatforms:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.SystemsAndPlatforms ??
      getImpactValue(inputJson?.technology?.systemsAndPlatforms),

    ToolsAndTemplates:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.ToolsAndTemplates ??
      getImpactValue(inputJson?.technology?.toolsAndTemplates)

  }
  delete input?.people
  delete input?.process
  delete input?.technology

  const inputString = JSON.stringify(input)
  const request = await mssqlDB.getRequest();
  const results = await callStoredProcedureMsSQL(
    context,
    request,
    'usp_updatechangeimpact_v3',
    {
      JsonArray: inputString,
      projectId: projectId,
      changeImpactId: changeImpactId,
      userInfoId: userInfoUId,
      aiGeneratedFields: aiGeneratedFields,
    },
  );

  if (results.recordset && results.recordset[0]?.error) {
    const [error] = JSON.parse(results.recordset[0].error);
    parseError(error);
  }
  const clientId = context.clientUId
  await invalidateSHTableCache(clientId, projectId)
  return 'Change impact has been updated'
}

// version 5 

const updateCITableV5 = async (
  inputJson,
  projectId,
  changeImpactId,
  userInfoUId,
  token,
  context
) => {
  const keysToValidate = [
    'people.employeeExperience',
    'people.leadership',
    'people.cultureAndBehavior',
    'people.learningOrSkilling',
    'people.IDE',
    'process.processAndProcedures',
    'process.rolesAndResponsibilities',
    'process.waysOfWorking',
    'process.sustainability',
    'process.governance',
    'process.orgDesign',
    'process.opModel',
    'technology.dataAndAnalytics',
    'technology.insightsAndReporting',
    'technology.security',
    'technology.systemsAndPlatforms',
    'technology.toolsAndTemplates',
    'degreeOfImpactPeople',
    'degreeOfImpactProcess',
    'degreeOfImpactTechnology',
  ]

  function isCategoryOrSubcategoryNull(inputJson, keysToValidate) {
    // Function to get a nested value from a string path
    function getValueByPath(obj, path) {
      return path.split('.').reduce((acc, key) => acc && acc[key], obj)
    }

    // Check each key in the list for null values
    for (let path of keysToValidate) {
      const value = getValueByPath(inputJson, path)
      if (value === null || value === undefined || value === '') {
        return true 
      }
    }
    return false 
  }
  function getNullFields(inputJson, keysToValidate,calculateWithAI) {
    let ai_gen = [];
    // Function to get a nested value from a string path
    function getValueByPath(obj, path) {
        return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : null), obj);
    }
    // Iterate through the keys and check if the value is null
    for (let path of keysToValidate) {
        const value = getValueByPath(inputJson, path);
        if (value === null) {
            ai_gen.push(path);
        }
    }
    // Return the pipe-separated string of null field names
    return ai_gen.length > 0 ? ai_gen.join(' | ')+ (calculateWithAI.length>0 ? ' | ' + calculateWithAI : '') : null;
  }

  

  const fetchValuesFromSP  = await sequelize.query(
    `SELECT 
            People as 'degreeOfImpactPeople', 
            Technology as degreeOfImpactTechnology, 
            Process as 'degreeOfImpactProcess',
            EmployeeExperience as 'employeeExperience',
            Leadership as 'leadership',
            CultureBehaviorChange as 'cultureAndBehavior',
            LearningSkilling as 'learningOrSkilling',
            IDE as 'IDE',
            OpModel as 'opModel',
            ProcessProcedures as 'processAndProcedures',
            orgDesign as 'orgDesign',
            rolesResponsibilities as 'rolesAndResponsibilities',
            WorkingWays  as 'waysOfWorking',
            governance as 'governance',
            sustainability as 'sustainability',
            dataAnalytics as 'dataAndAnalytics',
            insightsReporting as 'insightsAndReporting',
            security as 'security',
            systemPlatform as 'systemsAndPlatforms',
            toolsTemplate as 'toolsAndTemplates' ,
            AIGeneratedFields
    FROM ChangeImpact ci
    JOIN ChangeImpactSubCategoriesScores csi
    ON  ci.ChangeImpactUId = csi.ChangeImpactUId 
    WHERE ci.ChangeImpactUId=:changeImpactId AND ci.rowstatusuid =:RowStatusUId AND csi.rowstatusuid =:RowStatusUId`,
    {
      replacements: {
        changeImpactId,
        RowStatusUId: ROW_STATUS_UID,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )
 // Function to compare and remove mismatches from AIGeneratedFieldsSP
 const compareAndRemoveMismatches = (inputJson, catSubcatFromSP, AIGeneratedFieldsSP) => {
  console.log("AIGeneratedFieldsSP****",AIGeneratedFieldsSP);
  const fields = AIGeneratedFieldsSP.AIGeneratedFieldsSP ? AIGeneratedFieldsSP.AIGeneratedFields.split(' | ') : [];
  const validFields = [];

  fields.forEach((field) => {
      let jsonValue;
      let spKey;

      if (field.includes('.')) {
          // Handle nested fields (e.g., 'people.employeeExperience')
          const [category, subCategory] = field.split('.');
          jsonValue = inputJson[category]?.[subCategory];
          spKey = subCategory;
      } else {
          // Handle top-level fields (e.g., 'degreeOfImpactTechnology')
          jsonValue = inputJson[field];
          spKey = field;
      }

      // Remove the field if jsonValue is null or undefined
      if (jsonValue === null || jsonValue === undefined) {
          return;
      }

      const spValue = catSubcatFromSP[spKey];
      const impactValue = getImpactValue(jsonValue);

      // Check if the impact value matches the SP value
      if (impactValue !== spValue) {
          return;
      }

      validFields.push(field);
  });

  return validFields.join(' | ');
};



  let AIGeneratedFieldsSP =fetchValuesFromSP[0][0].AIGeneratedFields;
  let catSubcatFromSP =fetchValuesFromSP[0][0];
  const calculateWithAI =compareAndRemoveMismatches(AIGeneratedFieldsSP,inputJson, catSubcatFromSP);
  let subCategoriesResult;
  let ai_gen_list = getNullFields(inputJson, keysToValidate,calculateWithAI);
  const aiGeneratedFields = await getAIGeneratedFields(inputJson); 
  if (isCategoryOrSubcategoryNull(inputJson, keysToValidate)) {
    const apiPayload = await constructAiApiPayload(inputJson, changeImpactId)
    subCategoriesResult = await invokingAiApi(apiPayload, token, context)
  }

  const input = {
    ...inputJson,
    summary: replaceSpaces(inputJson.summary),
    currentState: replaceSpaces(inputJson.currentState),
    futureState: replaceSpaces(inputJson.futureState),
    owner: inputJson.owner.join(constant.Delimiter),
    notes: inputJson.notes
      ? { notes: replaceSpaces(inputJson.notes.notes) }
      : null,

    // categories
    degreeOfImpactPeople:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Categories?.People ??
      getImpactValue(inputJson.degreeOfImpactPeople),
    degreeOfImpactProcess:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Categories?.Process ??
      getImpactValue(inputJson.degreeOfImpactProcess),
    degreeOfImpactTechnology:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Categories?.Technology ??
      getImpactValue(inputJson.degreeOfImpactTechnology),

    // sub categories
    EmployeeExperience:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.EmployeeExperience ??
      getImpactValue(inputJson?.people?.employeeExperience),

    Leadership:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.Leadership ??
      getImpactValue(inputJson?.people?.leadership),

    CultureBehaviourChange:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.CultureAndBehavior ??
      getImpactValue(inputJson?.people?.cultureAndBehavior),

    LearningOrSkilling:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.LearningOrSkilling ??
      getImpactValue(inputJson?.people?.learningOrSkilling),

    IDE:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.IDE ??
      getImpactValue(inputJson?.people?.IDE),

    OpModel:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.OpModel ??
      getImpactValue(inputJson?.process?.opModel),

    ProcessAndProcedures:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.ProcessAndProcedures ??
      getImpactValue(inputJson?.process?.processAndProcedures),

    OrgDesign:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.OrgDesign ??
      getImpactValue(inputJson?.process?.orgDesign),

    RolesAndResponsibilities:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.RolesAndResponsibilities ??
      getImpactValue(inputJson?.process?.rolesAndResponsibilities),

    WaysOfWorking:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.WaysOfWorking ??
      getImpactValue(inputJson?.process?.waysOfWorking),

    Governance:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.Governance ??
      getImpactValue(inputJson?.process?.governance),

    Sustainability:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.Sustainability ??
      getImpactValue(inputJson?.process?.sustainability),

    DataAndAnalytics:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.DataAndAnalytics ??
      getImpactValue(inputJson?.technology?.dataAndAnalytics),

    InsightsAndReporting:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.InsightsAndReporting ??
      getImpactValue(inputJson?.technology?.insightsAndReporting),

    Security:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.Security ??
      getImpactValue(inputJson?.technology?.security),

    SystemsAndPlatforms:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.SystemsAndPlatforms ??
      getImpactValue(inputJson?.technology?.systemsAndPlatforms),

    ToolsAndTemplates:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.ToolsAndTemplates ??
      getImpactValue(inputJson?.technology?.toolsAndTemplates),
    AIGenFields : ai_gen_list === '' ? null : ai_gen_list

  }
  delete input?.people
  delete input?.process
  delete input?.technology
  const inputString = JSON.stringify(input);
 
  console.log(`EXEC:usp_update_changeimpacts @JsonArray = ${inputString}, @projectId = ${projectId}, @changeImpactId = ${changeImpactId}, @userInfoId = ${userInfoUId}, @aiGeneratedFields = ${aiGeneratedFields}`);

  const request = await mssqlDB.getRequest();
  request.input('JsonArray', inputString);
request.input('projectId', projectId);
request.input('changeImpactId', changeImpactId);
request.input('userInfoId', userInfoUId);
request.input('aiGeneratedFields', aiGeneratedFields);

// Execute the stored procedure
const results = await request.execute('usp_update_changeimpacts');

  if (results.recordset && results.recordset[0]?.error) {
    const [error] = JSON.parse(results.recordset[0].error);
    parseError(error);
  }
  const clientId = context.clientUId
  await invalidateSHTableCache(clientId, projectId)
  return 'Change impact has been updated'
}

const getOwner = (owner) => {
  const arrOwner = []
  if (owner) {
    for (const i of owner.split(';')) {
      arrOwner.push(i)
    }
  }
  return arrOwner
}

function getNullFields(inputJson, keysToValidate) {
  let ai_gen = [];

  // Function to get a nested value from a string path
  function getValueByPath(obj, path) {
      return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : null), obj);
  }

  // Iterate through the keys and check if the value is null
  for (let path of keysToValidate) {
      const value = getValueByPath(inputJson, path);
      if (value === null) {
          ai_gen.push(path);
      }
  }

  // Return the pipe-separated string of null field names
  return ai_gen.length > 0 ? ai_gen.join(' | ') : '';
}
const createChangeImpactV5 = async (
  inputJson,
  projectId,
  userInfoUId,
  token,
  context
) => {
  const keysToValidate = [
    'people.employeeExperience',
    'people.leadership',
    'people.cultureAndBehavior',
    'people.learningOrSkilling',
    'people.IDE',
    'process.processAndProcedures',
    'process.rolesAndResponsibilities',
    'process.waysOfWorking',
    'process.sustainability',
    'process.governance',
    'process.orgDesign',
    'process.opModel',
    'technology.dataAndAnalytics',
    'technology.insightsAndReporting',
    'technology.security',
    'technology.systemsAndPlatforms',
    'technology.toolsAndTemplates',
    'degreeOfImpactPeople',
    'degreeOfImpactProcess',
    'degreeOfImpactTechnology',
  ]
  

  function isCategoryOrSubcategoryNull(inputJson, keysToValidate) {
    // Function to get a nested value from a string path
    function getValueByPath(obj, path) {
      return path.split('.').reduce((acc, key) => acc && acc[key], obj)
    }

    // Check each key in the list for null values
    for (let path of keysToValidate) {
      const value = getValueByPath(inputJson, path)
      if (value === null || value === undefined || value === '') {
        return true // Found a null value in the specified keys
      }
    }
    return false // No null values found in the specified keys
  }
  // Check if the condition is met
  let subCategoriesResult
  const aiGeneratedFields = await getAIGeneratedFields(inputJson);
  const ai_gen_list = getNullFields(inputJson, keysToValidate);
  
  if (isCategoryOrSubcategoryNull(inputJson, keysToValidate)) {
    const apiPayload = await constructAiApiPayload(inputJson)
    subCategoriesResult = await invokingAiApi(apiPayload, token, context)
  }

  const input = {
    ...inputJson,
    summary: replaceSpaces(inputJson.summary),
    currentState: replaceSpaces(inputJson.currentState),
    futureState: replaceSpaces(inputJson.futureState),
    owner: inputJson.owner.join(constant.Delimiter),
    notes: inputJson.notes
      ? { notes: replaceSpaces(inputJson.notes.notes) }
      : null,
    //location1Ids:
    //  inputJson?.location1Ids?.length === 0 ? null : inputJson.location1Ids,
    //location2Ids:
    //  inputJson?.location2Ids?.length === 0 ? null : inputJson.location2Ids,
    //location3Ids:
    //  inputJson?.location3Ids?.length === 0 ? null : inputJson.location3Ids,
    shgallkeys:
      inputJson?.shgallkeys?.length === 0 ? null : inputJson.shgallkeys,
    // categories
    degreeOfImpactPeople:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Categories?.People ??
      getImpactValue(inputJson.degreeOfImpactPeople),
    degreeOfImpactProcess:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Categories?.Process ??
      getImpactValue(inputJson.degreeOfImpactProcess),
    degreeOfImpactTechnology:
      subCategoriesResult?.[0]?.AIGeneratedFields?.Categories?.Technology ??
      getImpactValue(inputJson.degreeOfImpactTechnology),

    // sub categories
    EmployeeExperience:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.EmployeeExperience ??
  getImpactValue(inputJson?.people?.employeeExperience),

Leadership:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.Leadership ??
  getImpactValue(inputJson?.people?.leadership),

CultureBehaviourChange:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.CultureAndBehavior ??
  getImpactValue(inputJson?.people?.cultureAndBehavior),

LearningOrSkilling:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.LearningOrSkilling ??
  getImpactValue(inputJson?.people?.learningOrSkilling),

IDE:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.People?.IDE ??
  getImpactValue(inputJson?.people?.IDE),

OpModel:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.OpModel ??
  getImpactValue(inputJson?.process?.opModel),

ProcessAndProcedures:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.ProcessAndProcedures ??
  getImpactValue(inputJson?.process?.processAndProcedures),

OrgDesign:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.OrgDesign ??
  getImpactValue(inputJson?.process?.orgDesign),

RolesAndResponsibilities:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.RolesAndResponsibilities ??
  getImpactValue(inputJson?.process?.rolesAndResponsibilities),

WaysOfWorking:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.WaysOfWorking ??
  getImpactValue(inputJson?.process?.waysOfWorking),

Governance:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.Governance ??
  getImpactValue(inputJson?.process?.governance),

Sustainability:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Process?.Sustainability ??
  getImpactValue(inputJson?.process?.sustainability),

DataAndAnalytics:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.DataAndAnalytics ??
  getImpactValue(inputJson?.technology?.dataAndAnalytics),

InsightsAndReporting:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.InsightsAndReporting ??
  getImpactValue(inputJson?.technology?.insightsAndReporting),

Security:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.Security ??
  getImpactValue(inputJson?.technology?.security),

SystemsAndPlatforms:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.SystemsAndPlatforms ??
  getImpactValue(inputJson?.technology?.systemsAndPlatforms),

ToolsAndTemplates:
  subCategoriesResult?.[0]?.AIGeneratedFields?.Subcategories?.Technology?.ToolsAndTemplates ??
  getImpactValue(inputJson?.technology?.toolsAndTemplates),

AIGenFields : ai_gen_list
  

  }
  delete input?.people
  delete input?.process
  delete input?.technology

  const inputString = JSON.stringify(input)

   const queryString = `EXEC [usp_create_changeimpact]  @JsonArray='${inputString}',  @projectId='${projectId}',  @userInfoUId='${userInfoUId}'`;
  console.log("Executing Query:", queryString);
  const query = `exec usp_create_changeimpact @JsonArray=:inputString, @projectId=:projectId, @userInfoId=:userInfoUId, @aiGeneratedFields=:aiGeneratedFields`
  const rs = await sequelize.query(query, {
    replacements: { inputString, projectId, userInfoUId, aiGeneratedFields },
    type: sequelize.QueryTypes.RAW,
  })

  if (rs[0][0]?.error) {
    const [error] = JSON.parse(rs[0][0].error)
    parseError(error)
  }
  const clientId = context.clientUId
  await invalidateSHTableCache(clientId, projectId)
  return 'Change impact has been created'
}


module.exports = {
  getCITableDetails,
  deleteCITableRecord,
  createChangeImpactV2,
  updateCITableV2,
  getCITableDetailsV2,
  getCITableDetailsV3,
  getCITableDetailsV4,
  getCITableDetailsV5,
  getCITableDetailsV6,
  createChangeImpactV3,
  updateCITableV3,
  createChangeImpactV4,
  createChangeImpactV5,
  updateCITableV4,
  updateCITableV5
}
