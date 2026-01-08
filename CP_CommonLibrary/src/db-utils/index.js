const initDbClient = require('./init-db-client');
const initMSSQLDBClient = require('./init-mssql-db-client');

module.exports = {
  ...require('./call-stored-procedure'),
  initDbClient,
  initMSSQLDBClient
};

