const sequelize = require('../config/database');
const { Sequelize } = require('sequelize');
const { CustomError, convertToNewLine, callStoredProcedureMsSQL } = require('@cp/common');
const { parseJSON } = require('../utils/utlis');



const mssqlDB = require('../config/mssqldatabase')


const getCommunicationDetails = async (id, clientId) => {
  const response = await sequelize.query(
    'EXEC [usp_getcommunicationdetails] @communicationId=:id, @clientUId=:clientId',
    {
      replacements: { id, clientId },
      type: Sequelize.QueryTypes.RAW,
    },
  );
  const res = response[0][0].error
    ? JSON.parse(response[0][0].error)
    : response[0];
  if (res[0].status && res[0].status > 0) {
    throw new CustomError(res[0].message, res[0].status, {
      success: false,
      error: res[0].message,
    });
  }

  return res[0]?.id ? processCommsData(res) : null;
};

const processCommsData = (res) => {
  const ciResultSet = res;
  return {
    ...ciResultSet[0],
    description:convertToNewLine(ciResultSet[0].description),
    contentSources:convertToNewLine(ciResultSet[0].contentSources),
    content: parseJSON(ciResultSet[0].content),
    stakeholders: parseJSON(ciResultSet[1].stakeholders),
    workstreamIds: parseJSON(ciResultSet[2].workstreamIds),
    languageIds: parseJSON(ciResultSet[3].languageIds),
    location1Ids: parseJSON(ciResultSet[4].location1Ids),
    location2Ids: parseJSON(ciResultSet[5].location2Ids),
    location3Ids: parseJSON(ciResultSet[6].location3Ids),
    changeImpactIds: parseJSON(ciResultSet[7].changeImpactIds),
  };
};


const getCommunicationDetailsV2 = async (id, clientId) => {
  const response = await sequelize.query(
    'EXEC [usp_getcommunicationdetails_v2] @communicationId=:id, @clientUId=:clientId',
    {
      replacements: { id, clientId },
      type: Sequelize.QueryTypes.RAW,
    }
  )
  const res = response[0][0].error ? JSON.parse(response[0][0].error) : response[0]
  if (res[0].status && res[0].status > 0) {
    throw new CustomError(res[0].message, res[0].status, {
      success: false,
      error: res[0].message
    })
  }

  return res[0]?.id ? processCommsDataV2(res) : null

}

const processCommsDataV2 = (res) => {
  const ciResultSet = res
  return {
    ...ciResultSet[0],
    description:convertToNewLine(ciResultSet[0].description),
    contentSources:convertToNewLine(ciResultSet[0].contentSources),
    content: parseJSON(ciResultSet[0].content),
    level04: parseJSON(ciResultSet[1].level04),
    workstreamIds: parseJSON(ciResultSet[2].workstreamIds),
    languageIds: parseJSON(ciResultSet[3].languageIds),
    location1Ids: parseJSON(ciResultSet[4].location1Ids),
    location2Ids: parseJSON(ciResultSet[5].location2Ids),
    location3Ids: parseJSON(ciResultSet[6].location3Ids),
    changeImpactIds: parseJSON(ciResultSet[7].changeImpactIds)
  }
}

const getCommunicationDetailsV3 = async (id, clientId) => {
  const response = await sequelize.query(
    'EXEC [usp_getcommunicationdetails_v2] @communicationId=:id, @clientUId=:clientId',
    {
      replacements: { id, clientId },
      type: Sequelize.QueryTypes.RAW,
    }
  )
  const res = response[0][0].error ? JSON.parse(response[0][0].error) : response[0]
  if (res[0].status && res[0].status > 0) {
    throw new CustomError(res[0].message, res[0].status, {
      success: false,
      error: res[0].message
    })
  }

  return res[0]?.id ? processCommsDataV3(res) : null

}

const processCommsDataV3 = (res) => {
  const ciResultSet = res
  return {
    ...ciResultSet[0],
    description:convertToNewLine(ciResultSet[0].description),
    contentSources:convertToNewLine(ciResultSet[0].contentSources),
    content: parseJSON(ciResultSet[0].content),
    owner: getStringToArray(ciResultSet[0].owner),
    approver: getStringToArray(ciResultSet[0].approver),
    level04: parseJSON(ciResultSet[1].level04),
    workstreamIds: parseJSON(ciResultSet[2].workstreamIds),
    languageIds: parseJSON(ciResultSet[3].languageIds),
    location1Ids: parseJSON(ciResultSet[4].location1Ids),
    location2Ids: parseJSON(ciResultSet[5].location2Ids),
    location3Ids: parseJSON(ciResultSet[6].location3Ids),
    changeImpactIds: parseJSON(ciResultSet[7].changeImpactIds)
  }
}

const getCommunicationDetailsV4 = async (communicationId, context) => {
  try{

  
  const request = await mssqlDB.getRequest();
    const result = await callStoredProcedureMsSQL(
      context,
      request,
      'usp_getcommunicationdetail',
      {
        
        communicationId,
        clientUId: context.clientUId,
      },
    );
    if (result.recordsets && result.recordsets[0] && result.recordsets[0][0] && result.recordsets[0][0].status > 0) {
      throw new CustomError(result.recordsets[0][0].message, result.recordsets[0][0].status, {
        success: false,
        error: result.recordsets[0][0].message,
      });
    }
   
      return result?.recordsets ? await processCommsDataV4(result) : [];    
  }catch (err) {
      
      throw err;
    } 
}



const processCommsDataV4 = (result) => {
  const ciResultSet = result.recordsets[0]

if(result?.recordsets[1] && result.recordsets[1].length > 0){
  result.recordsets[1].forEach(item => {
    item.personaIds = JSON.parse(item.personaIds);  // Convert string to array
  });
}

  return {
    ...ciResultSet[0],
    description:convertToNewLine(ciResultSet[0].description),
    contentSources:convertToNewLine(ciResultSet[0].contentSources),
    content: ciResultSet[0].content ? JSON.parse(ciResultSet[0].content) : null,
    owner: getStringToArray(ciResultSet[0].owner),
    approver: getStringToArray(ciResultSet[0].approver),
    level04: result?.recordsets[1].length > 0 ? result.recordsets[1] : null,
    workstreamIds: result?.recordsets[2] ? JSON.parse(result.recordsets[2][0].workstreamIds) : null,
    languageIds:result?.recordsets[3] ? JSON.parse(result.recordsets[3][0].languageIds) : null,
    location1Ids: result?.recordsets[4] ? JSON.parse(result.recordsets[4][0].location1Ids) : null,
    location2Ids: result?.recordsets[5] ? JSON.parse(result.recordsets[5][0].location2Ids) : null,
    location3Ids: result?.recordsets[6] ? JSON.parse(result.recordsets[6][0].location3Ids) : null,
    changeImpactIds: result?.recordsets[7] ? JSON.parse(result.recordsets[7][0].changeImpactIds) : null,

  }
}

const getStringToArray = (stringData) => {
  const arrData = []
  if (stringData) {
    for (const i of stringData.split('|')){
      arrData.push(i)
    }    
  }
  return arrData 
}

module.exports = {
  getCommunicationDetails,
  getCommunicationDetailsV2,
  getCommunicationDetailsV3,
  getCommunicationDetailsV4
}
