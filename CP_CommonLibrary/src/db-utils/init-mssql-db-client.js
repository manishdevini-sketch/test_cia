const { DefaultAzureCredential } = require('@azure/identity')
const { logger, trackDependency } = require('../logger')
const sql = require('mssql')

function sequelizeLogger(message, benchmark) {
  const now = performance.now()
  const start = new Date(now + performance.timeOrigin - benchmark)

  const sessionId = logger.defaultClient.context.tags['ai.session.id']
  const userId = logger.defaultClient.context.tags['ai.user.id']

  const dep = {
    dependencyTypeName: 'RNDB',
    name: 'Query',
    time: start,
    duration: benchmark,
    success: true,
  }

  const properties = {
    message,
    req: { headers: { 'session-id': sessionId, 'user-info-id': userId } },
  }

  trackDependency(dep, properties)
}

/**
 * Initializes the database client and establishes a connection to the database.
 * @param {string} dbName - The name of the database.
 * @param {string} dbUserName - The username for the database authentication.
 * @param {string} dbPassword - The password for the database authentication.
 * @param {string} dbServer - The server address of the database.
 * @param {number} dbPort - The port number of the database.
 * @returns {Sequelize} A promise that resolves to the Sequelize instance representing the database connection.
 */
function initMSSQLDBClient(
  dbName,
  dbUserName,
  dbPassword,
  dbServer,
  dbPort,
  dbPool
) {
  let poolSQL

  if (!dbUserName && !dbPassword) {
    // If no username and password are provided, use Azure AD authentication
    try {
      /* eslint-disable no-new */
      new DefaultAzureCredential()
      poolSQL = new sql.ConnectionPool({
        server: dbServer,
        database: dbName,
        port: dbPort,
        options: {
          encrypt: true, // Required for Azure SQL Database
          trustServerCertificate: true, // Set to true for local testing
          requestTimeout: 900000,
        },
        authentication: {
          type: 'azure-active-directory-default', // Automatic Azure AD authentication
        },
        logging: sequelizeLogger,

        pool: dbPool, // Connection pool configuration
      }).connect()

      console.log('Connected to the database using ADA.')
    } catch (error) {
      console.error('Error connecting to the database using Azure AD:', error)
      throw error
    }
  } else {
    // If username and password are provided, use SQL authentication
    try {
      poolSQL = new sql.ConnectionPool({
        user: dbUserName,
        password: dbPassword,
        database: dbName,
        server: dbServer,
        port: dbPort,
        options: {
          encrypt: true, // Required for Azure SQL Database
          trustServerCertificate: true, // Set to true for local testing
          requestTimeout: 900000,
        },
        pool: dbPool, // Connection pool configuration
      }).connect()

      console.log('Connected to the database using SQL authentication.')
    } catch (error) {
      console.error(
        'Error connecting to the database using SQL authentication:',
        error
      )
      throw error
    }
  }

  return poolSQL
}

module.exports = initMSSQLDBClient
