const sequelize = require('../config/database');

// Function to get last upload list
const getLastUploadList = async (procedureName, params) => {
  try {
    // Constructing parameter string for the SQL query
    const paramString = params.map(param => `@${param.key}=:${param.key}`).join(', ');

    // Creating the SQL query
    const sqlQuery = `EXEC ${procedureName} ${paramString}`;

    // Executing the query with replacements
    const result = await sequelize.query(sqlQuery, {
      replacements: params.reduce((acc, param) => {
        acc[param.key] = param.value;
        return acc;
      }, {}),
      type: sequelize.QueryTypes.RAW,
    });

    // Returning result if available
    return result[0].length === 0 ? null : result[0];
  } catch (error) {
    // Throwing error if something goes wrong
    throw error;
  }
};

// Function to get previous uploads
const previousUpload = async (type, projectId) => {
  // Ensuring 'ProjectId' is passed as parameter
  return getLastUploadList('usp_getpreviousuploads', [
    { key: 'Type', value: type },
    { key: 'ProjectId', value: projectId }  // Adding 'ProjectId' to parameters
  ]);
};

module.exports = {
  previousUpload,
};
