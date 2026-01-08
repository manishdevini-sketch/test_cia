const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')
const { CustomError, callStoredProcedureMsSQL, convertToNewLine, ForbiddenError } = require('@cp/common')
const constant = require('../config/constant')
const sql = require("mssql");
const { executeQuery, getRequest } = require('../config/mssqldatabase')
const ROW_STATUS_UID = '00100000-0000-0000-0000-000000000000';

const getChangeImpactDetails = async (id, clientUId) => {
  const validateChangeImpactId = await sequelize.query(
    'select ChangeImpactUid from ChangeImpact where changeimpactUId=:id and rowstatusuid =:RowStatusUId',
    {
      replacements: {
        id,
        RowStatusUId: ROW_STATUS_UID,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  if (validateChangeImpactId[0].length == 0) {
    throw new ForbiddenError()
  }

  const results = await sequelize.query(
    'EXEC [usp_getchangeimpactdetails]  @changeimpactId=:id , @clientuid=:clientUId',
    {
      replacements: { id, clientUId },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  if (results[0][0].error) {
    const [error] = JSON.parse(results[0][0].error)
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    })
  }
  const ciResultSet = results[0]

  if (!ciResultSet[0].id) {
    return null
  }

  return {
    id: ciResultSet[0].id,
    changeimpactId: ciResultSet[0].changeimpactId,
    title: ciResultSet[0].title,
    summary: convertToNewLine(ciResultSet[0].summary),
    currentState: convertToNewLine(ciResultSet[0].currentState),
    futureState: convertToNewLine(ciResultSet[0].futureState),
    creator: ciResultSet[0].creator,
    owner: ciResultSet[0].owner,
    startDate: ciResultSet[0].startDate,
    endDate: ciResultSet[0].endDate,
    degreeOfImpactPeople: ciResultSet[0].degreeOfImpactPeople,
    degreeOfImpactProcess: ciResultSet[0].degreeOfImpactProcess,
    degreeOfImpactTechnology: ciResultSet[0].degreeOfImpactTechnology,
    riskLevel: ciResultSet[0].riskLevel,
    riskLikelihood: ciResultSet[0].riskLikelihood,
    projectDependencies: ciResultSet[0].projectDependenciesIds,
    level04: JSON.parse(ciResultSet[1].level04)
      ? JSON.parse(ciResultSet[1].level04)
      : null,
    workstreamIds: JSON.parse(ciResultSet[2].workstreamIds)
      ? JSON.parse(ciResultSet[2].workstreamIds)
      : null,
    location1Ids: JSON.parse(ciResultSet[3].location1Ids)
      ? JSON.parse(ciResultSet[3].location1Ids)
      : null,
    location2Ids: JSON.parse(ciResultSet[4].location2Ids)
      ? JSON.parse(ciResultSet[4].location2Ids)
      : null,
    location3Ids: JSON.parse(ciResultSet[5].location3Ids)
      ? JSON.parse(ciResultSet[5].location3Ids)
      : null,
    businessProcessLevel1Ids: JSON.parse(
      ciResultSet[6].businessProcessLevel1Ids
    )
      ? JSON.parse(ciResultSet[6].businessProcessLevel1Ids)
      : null,
    businessProcessLevel2Ids: JSON.parse(
      ciResultSet[7].businessProcessLevel2Ids
    )
      ? JSON.parse(ciResultSet[7].businessProcessLevel2Ids)
      : null,
    businessProcessLevel3Ids: JSON.parse(
      ciResultSet[8].businessProcessLevel3Ids
    )
      ? JSON.parse(ciResultSet[8].businessProcessLevel3Ids)
      : null,
    notes: getNotesValue(ciResultSet[9].notes),
  }
}

const getNotesValue = (data) =>
  (data)
    ? (() => {
        const notesObject = (data)
        Object.keys(notesObject).forEach((key) => {
          if (typeof notesObject[key] === 'string') {
            notesObject[key] = convertToNewLine(notesObject[key])
          }
        })
        return notesObject
      })()
    : null

/**
 * --------------------------------------------------
 * Creating getChangeImpactDetailsV2 functions for supporting mulitple owners
 * --------------------------------------------------
 */

const getChangeImpactDetailsV2 = async (id, clientUId) => {
  const validateChangeImpactId = await sequelize.query(
    'select ChangeImpactUid from ChangeImpact where changeimpactUId=:id and rowstatusuid =:RowStatusUId',
    {
      replacements: {
        id,
        RowStatusUId: ROW_STATUS_UID,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  if (validateChangeImpactId[0].length == 0) {
    throw new ForbiddenError()
  }

  const results = await sequelize.query(
    'EXEC [usp_getchangeimpactdetails]  @changeimpactId=:id , @clientuid=:clientUId',
    {
      replacements: { id, clientUId },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  if (results[0][0].error) {
    const [error] = JSON.parse(results[0][0].error)
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    })
  }
  const ciResultSet = results[0]

  if (!ciResultSet[0].id) {
    return null
  }

  return {
    id: ciResultSet[0].id,
    changeimpactId: ciResultSet[0].changeimpactId,
    title: ciResultSet[0].title,
    summary: convertToNewLine(ciResultSet[0].summary),
    currentState: convertToNewLine(ciResultSet[0].currentState),
    futureState: convertToNewLine(ciResultSet[0].futureState),
    creator: ciResultSet[0].creator,
    owner: getOwner(ciResultSet[0].owner),
    startDate: ciResultSet[0].startDate,
    endDate: ciResultSet[0].endDate,
    degreeOfImpactPeople: ciResultSet[0].degreeOfImpactPeople,
    degreeOfImpactProcess: ciResultSet[0].degreeOfImpactProcess,
    degreeOfImpactTechnology: ciResultSet[0].degreeOfImpactTechnology,
    riskLevel: ciResultSet[0].riskLevel,
    riskLikelihood: ciResultSet[0].riskLikelihood,
    projectDependencies: ciResultSet[0].projectDependenciesIds,
    level04: JSON.parse(ciResultSet[1].level04)
      ? JSON.parse(ciResultSet[1].level04)
      : null,
    workstreamIds: JSON.parse(ciResultSet[2].workstreamIds)
      ? JSON.parse(ciResultSet[2].workstreamIds)
      : null,
    location1Ids: JSON.parse(ciResultSet[3].location1Ids)
      ? JSON.parse(ciResultSet[3].location1Ids)
      : null,
    location2Ids: JSON.parse(ciResultSet[4].location2Ids)
      ? JSON.parse(ciResultSet[4].location2Ids)
      : null,
    location3Ids: JSON.parse(ciResultSet[5].location3Ids)
      ? JSON.parse(ciResultSet[5].location3Ids)
      : null,
    businessProcessLevel1Ids: JSON.parse(
      ciResultSet[6].businessProcessLevel1Ids
    )
      ? JSON.parse(ciResultSet[6].businessProcessLevel1Ids)
      : null,
    businessProcessLevel2Ids: JSON.parse(
      ciResultSet[7].businessProcessLevel2Ids
    )
      ? JSON.parse(ciResultSet[7].businessProcessLevel2Ids)
      : null,
    businessProcessLevel3Ids: JSON.parse(
      ciResultSet[8].businessProcessLevel3Ids
    )
      ? JSON.parse(ciResultSet[8].businessProcessLevel3Ids)
      : null,
    notes: getNotesValue(ciResultSet[9].notes),
  }
}

const parsePeople = (ciResultSet) => {
  if (ciResultSet[10][0].employeeExperience && ciResultSet[10][0].leadership && ciResultSet[10][0].cultureAndBehaviour && ciResultSet[10][0].learningOrSkilling && ciResultSet[10][0].IDE) {
    return {
      employeeExperience: ciResultSet[10][0].employeeExperience,
      leadership: ciResultSet[10][0].leadership,
      cultureAndBehavior: ciResultSet[10][0].cultureAndBehaviour,
      learningOrSkilling: ciResultSet[10][0].learningOrSkilling,
      IDE: ciResultSet[10][0].IDE,
    };
  }
  return null;
};

const parseProcess = (ciResultSet) => {
  if (ciResultSet[10][0].governance && ciResultSet[10][0].opModel && ciResultSet[10][0].orgDesign && ciResultSet[10][0].processAndProcedures && ciResultSet[10][0].sustainability && ciResultSet[10][0].rolesAndResponsibilities && ciResultSet[10][0].waysOfWorking) {
    return {
      governance: ciResultSet[10][0].governance,
      opModel: ciResultSet[10][0].opModel,
      orgDesign: ciResultSet[10][0].orgDesign,
      processAndProcedures: ciResultSet[10][0].processAndProcedures,
      sustainability: ciResultSet[10][0].sustainability,
      rolesAndResponsibilities: ciResultSet[10][0].rolesAndResponsibilities,
      waysOfWorking: ciResultSet[10][0].waysOfWorking,
    };
  }
  return null;
};

const parseTechnology = (ciResultSet) => {
  if (ciResultSet[10][0].dataAndAnalytics && ciResultSet[10][0].insightsAndReporting && ciResultSet[10][0].security && ciResultSet[10][0].systemsAndPlatforms && ciResultSet[10][0].toolsAndTemplates) {
    return {
      dataAndAnalytics: ciResultSet[10][0].dataAndAnalytics,
      insightsAndReporting: ciResultSet[10][0].insightsAndReporting,
      security: ciResultSet[10][0].security,
      systemsAndPlatforms: ciResultSet[10][0].systemsAndPlatforms,
      toolsAndTemplates: ciResultSet[10][0].toolsAndTemplates,
    };
  }
  return null;
};

const getChangeImpactDetailsV3 = async (id, clientUId, context) => {
  const validateChangeImpactId = await executeQuery(
    'select ChangeImpactUid from ChangeImpact where changeimpactUId=@id and rowstatusuid =@RowStatusUId',
    [
      { name: 'id', type: sql.NVarChar, value: id },
      { name: 'RowStatusUId', type: sql.NVarChar, value: ROW_STATUS_UID }
    ]
  )

  if (validateChangeImpactId[0].length == 0) {
    throw new ForbiddenError()
  }

  const request = await getRequest();
  const results = await callStoredProcedureMsSQL(
    context,
    request,
    'usp_getchangeimpactdetails_v2',
    {
      changeimpactId: id,
      clientuid: clientUId,
    },
  );


  if (results?.recordsets?.[0]?.[0]?.error) {
    const [error] = JSON.parse(results?.recordsets[0][0].error)
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    })
  }
  const ciResultSet = results.recordsets
  if (!ciResultSet[0][0].id) {
    return null
  }

  const people = parsePeople(ciResultSet);
  const process = parseProcess(ciResultSet);
  const technology = parseTechnology(ciResultSet);

  return {
    id: ciResultSet[0][0].id,
    changeimpactId: ciResultSet[0][0].changeimpactId,
    title: ciResultSet[0][0].title,
    summary: convertToNewLine(ciResultSet[0][0].summary),
    currentState: convertToNewLine(ciResultSet[0][0].currentState),
    futureState: convertToNewLine(ciResultSet[0][0].futureState),
    creator: ciResultSet[0][0].creator,
    owner: getOwner(ciResultSet[0][0].owner),
    startDate: ciResultSet[0][0].startDate,
    endDate: ciResultSet[0][0].endDate,
    degreeOfImpactPeople: ciResultSet[0][0].degreeOfImpactPeople,
    degreeOfImpactProcess: ciResultSet[0][0].degreeOfImpactProcess,
    degreeOfImpactTechnology: ciResultSet[0][0].degreeOfImpactTechnology,
    riskLevel: ciResultSet[0][0].riskLevel,
    riskLikelihood: ciResultSet[0][0].riskLikelihood,
    projectDependencies: ciResultSet[0][0].projectDependenciesIds,
    level04: (ciResultSet[1][0])
      ? ([ciResultSet[1]][0])
      : null,
    workstreamIds:(ciResultSet[2][0].workstreamIds)
      ? JSON.parse(ciResultSet[2][0].workstreamIds)
      : null,
    location1Ids: (ciResultSet[3][0].location1Ids)
      ? (ciResultSet[3][0].location1Ids)
      : null,
    location2Ids: (ciResultSet[4][0].location2Ids)
      ? (ciResultSet[4][0].location2Ids)
      : null,
    location3Ids: (ciResultSet[5][0].location3Ids)
      ? (ciResultSet[5][0].location3Ids)
      : null,
    businessProcessLevel1Ids: (
      ciResultSet[6][0].businessProcessLevel1Ids
    )
      ? (ciResultSet[6][0].businessProcessLevel1Ids)
      : null,
    businessProcessLevel2Ids: (
      ciResultSet[7][0].businessProcessLevel2Ids
    )
      ? (ciResultSet[7][0].businessProcessLevel2Ids)
      : null,
    businessProcessLevel3Ids: (
      ciResultSet[8][0].businessProcessLevel3Ids
    )
      ? (ciResultSet[8][0].businessProcessLevel3Ids)
      : null,
    notes: getNotesValue(ciResultSet[9][0]),
    people: people
      ? getNotesValue(people)
      : {
          employeeExperience: null,
          leadership: null,
          cultureAndBehaviour: null,
          learningOrSkilling: null,
          IDE: null,
        },
    process: process
      ? getNotesValue(process)
      : {
          governance: null,
          opModel: null,
          orgDesign: null,
          processAndProcedures: null,
          sustainability: null,
          rolesAndResponsibilities: null,
          waysOfWorking: null,
        },
    technology: technology
      ? getNotesValue(technology)
      : {
          dataAndAnalytics: null,
          insightsAndReporting: null,
          security: null,
          systemsAndPlatforms: null,
          toolsAndTemplates: null,
        },
  }
}

const getChangeImpactDetailsV4 = async (id, clientUId, context) => {
  const validateChangeImpactId = await executeQuery(
    'select ChangeImpactUid from ChangeImpact where changeimpactUId=@id and rowstatusuid =@RowStatusUId',
    [
      { name: 'id', type: sql.NVarChar, value: id },
      { name: 'RowStatusUId', type: sql.NVarChar, value: ROW_STATUS_UID },
    ]
  )

  if (validateChangeImpactId[0].length == 0) {
    throw new ForbiddenError()
  }

  const request = await getRequest()
  const results = await callStoredProcedureMsSQL(
    context,
    request,
    'usp_ci_getdetailsdata',
    {
      changeimpactId: id,
      clientuid: clientUId,
    }
  )

  if (results?.recordsets?.[0]?.[0]?.error) {
    const [error] = JSON.parse(results?.recordsets[0][0].error)
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    })
  }
  const ciResultSet = results.recordsets
  if (!ciResultSet[0][0].id) {
    return null
  }

  const people = parsePeople(ciResultSet)
  const process = parseProcess(ciResultSet)
  const technology = parseTechnology(ciResultSet)

  const formattedLevel04 =(level04)=>{ 
    return level04?.map(item => ({
    ...item,
    personaIds: JSON.parse(item.personaIds) 
}))}
let AIGenField =null;
if(ciResultSet[10][0].AIGeneratedFields != null){
  AIGenField = ciResultSet[10][0].AIGeneratedFields.split(" | ").map(item =>  item);
  AIGenField =(AIGenField == '') ? null :AIGenField;
}
  return {
    id: ciResultSet[0][0].id,
    changeimpactId: ciResultSet[0][0].changeimpactId,
    title: ciResultSet[0][0].title,
    summary: convertToNewLine(ciResultSet[0][0].summary),
    currentState: convertToNewLine(ciResultSet[0][0].currentState),
    futureState: convertToNewLine(ciResultSet[0][0].futureState),
    creator: ciResultSet[0][0].creator,
    owner: getOwner(ciResultSet[0][0].owner),
    startDate: ciResultSet[0][0].startDate,
    endDate: ciResultSet[0][0].endDate,
    degreeOfImpactPeople: ciResultSet[0][0].degreeOfImpactPeople,
    degreeOfImpactProcess: ciResultSet[0][0].degreeOfImpactProcess,
    degreeOfImpactTechnology: ciResultSet[0][0].degreeOfImpactTechnology,
    riskLevel: ciResultSet[0][0].riskLevel,
    riskLikelihood: ciResultSet[0][0].riskLikelihood,
    changeImpactState: ciResultSet[0][0].changeImpactState,
    changeImpactStatus: ciResultSet[0][0].changeImpactStatus,
    projectDependencies: ciResultSet[0][0].projectDependenciesIds,
    level04: ciResultSet[1][0] ? formattedLevel04(ciResultSet[1]) : null,
    workstreamIds: ciResultSet[2][0].workstreamIds
      ? JSON.parse(ciResultSet[2][0].workstreamIds)
      : null,
    location1Ids: ciResultSet[3][0].location1Ids
      ? JSON.parse(ciResultSet[3][0].location1Ids)
      : null,
    location2Ids: ciResultSet[4][0].location2Ids
      ? JSON.parse(ciResultSet[4][0].location2Ids)
      : null,
    location3Ids: ciResultSet[5][0].location3Ids
      ? JSON.parse(ciResultSet[5][0].location3Ids)
      : null,
    businessProcessLevel1Ids: ciResultSet[6][0].businessProcessLevel1Ids
      ? JSON.parse(ciResultSet[6][0].businessProcessLevel1Ids)
      : null,
    businessProcessLevel2Ids: ciResultSet[7][0].businessProcessLevel2Ids
      ? JSON.parse(ciResultSet[7][0].businessProcessLevel2Ids)
      : null,
    businessProcessLevel3Ids: ciResultSet[8][0].businessProcessLevel3Ids
      ? JSON.parse(ciResultSet[8][0].businessProcessLevel3Ids)
      : null,
    notes: getNotesValue(ciResultSet[9][0]),
    people: people
      ? getNotesValue(people)
      : {
          employeeExperience: null,
          leadership: null,
          cultureAndBehavior: null,
          learningOrSkilling: null,
          IDE: null,
        },
    process: process
      ? getNotesValue(process)
      : {
          governance: null,
          opModel: null,
          orgDesign: null,
          processAndProcedures: null,
          sustainability: null,
          rolesAndResponsibilities: null,
          waysOfWorking: null,
        },
    technology: technology
      ? getNotesValue(technology)
      : {
          dataAndAnalytics: null,
          insightsAndReporting: null,
          security: null,
          systemsAndPlatforms: null,
          toolsAndTemplates: null,
        },
    assignedIntervention: ciResultSet[11],
    AIGeneratedFields : AIGenField
  }
}

const getOwner = (owner) => {
  const arrOwner = []
  if (owner) {
    for (const i of owner.split(constant.Delimiter)) {
      arrOwner.push(i)
    }
  }
  return arrOwner
}

module.exports = {
  getChangeImpactDetails,
  getChangeImpactDetailsV2,
  getChangeImpactDetailsV3,
  getChangeImpactDetailsV4
}
