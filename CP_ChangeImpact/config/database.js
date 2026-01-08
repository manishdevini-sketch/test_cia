const config = require('../config')
const { initDbClient } = require('@cp/common')

let sequelize
const initDb = async () => {
  console.info('Connecting to RNDB...')
  sequelize = initDbClient(
    config.DB_NAME,
    config.DB_USERNAME,
    config.DB_PASSWORD,
    config.DB_SERVER,
    config.DB_PORT,
    {
      min: config.DB_MIN,
      max: config.DB_MAX,
      acquire: config.DB_AQUIRE,
      idle: config.DB_IDLE,
      dialectOptions: {
        connectTimeout: 30000,   // Increase connection timeout to 30 seconds (30000ms)
      },
    }
  )

  console.log(sequelize.connectionManager.pool);
}

if (!sequelize) {
  initDb()
  try {
    sequelize.authenticate()
  } catch (error) {
    console.error('Database Connection Failed! Bad Config: ', error)
  } finally {
    console.info('Connected to RNDB...')
  }
}

module.exports = sequelize