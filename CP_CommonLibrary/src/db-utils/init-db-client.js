const { Sequelize } = require('sequelize')
const { DefaultAzureCredential } = require('@azure/identity')
const { logger, trackDependency } = require('../logger')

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
function initDbClient(
  dbName,
  dbUserName,
  dbPassword,
  dbServer,
  dbPort,
  dbPool
) {
  let sequelize
  if (!dbUserName && !dbPassword) {
    /* eslint-disable no-new */
    new DefaultAzureCredential()
    sequelize = new Sequelize({
      host: dbServer,
      port: dbPort,
      database: dbName,
      dialect: 'mssql',
      dialectOptions: {
        options: { requestTimeout: 900000 },
        authentication: {
          type: 'azure-active-directory-default',
        },
      },
      define: {
        timestamps: false,
        freezeTableName: true,
      },
      logging: sequelizeLogger,
      benchmark: true,
      pool: dbPool,
    })
  } else {
    sequelize = new Sequelize(dbName, dbUserName, dbPassword, {
      host: dbServer,
      port: dbPort,
      dialect: 'mssql',
      define: {
        timestamps: false,
        freezeTableName: true,
      },
      logging: sequelizeLogger,
      benchmark: true,
      pool: dbPool,
      dialectOptions: {
        options: {
          requestTimeout: 900000,
          connectionTimeout: 30000,
        },
      },
    })
  }
  return sequelize
}

module.exports = initDbClient
