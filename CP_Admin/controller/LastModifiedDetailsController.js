const sequelize = require('../config/database');

const getLastModifiedDetails = async (procedureName, params) => {
  try {
    const paramString = params.map(param => `@${param.key}=:${param.key}`).join(', ');
    const sqlQuery = `EXEC ${procedureName} ${paramString}`;

    const result = await sequelize.query(sqlQuery, {
      replacements: params.reduce((acc, param) => {
        acc[param.key] = param.value;
        return acc;
      }, {}),
      type: sequelize.QueryTypes.RAW,
    });

    if (JSON.stringify(result).indexOf('ERROR') > -1) {
      // If error object found
      throw new Error();
    } else {
      // On Success
      return result[0].length === 0 ? null : result[0];
    }
  } catch (error) {
    throw error;
  }
};

const lastModifiedDetails = async (type, transactionType) => {
  return getLastModifiedDetails('usp_getbulkhistory', [{ key: 'Type', value: type }]);
};

const lastModifiedDetailsV2 = async (type, projectId, clientId) => {
  return getLastModifiedDetails('usp_getbulkhistory_v2', [
    { key: 'Type', value: type },
    { key: 'ProjectId', value: projectId },
    { key: 'ClientId', value: clientId }
  ]);
};

const lastModifiedDetailsV3 = async (type, projectId, clientId) => {
  return getLastModifiedDetails('usp_getbulkhistory_v3', [
    { key: 'Type', value: type },
    { key: 'ProjectId', value: projectId },
    { key: 'ClientId', value: clientId }
  ]);
};

module.exports = {
  lastModifiedDetails,
  lastModifiedDetailsV2,
  lastModifiedDetailsV3,
};