const { initDbClient } = require('../src/db-utils')

let sequelize

const initDb = async () => {
  console.info('Connecting to RNDB...')
  sequelize = initDbClient(
    process.env.DB_NAME,
    process.env.DB_USERNAME,
    process.env.DB_PASSWORD,
    process.env.DB_SERVER,
    process.env.DB_PORT,
    {
      min: parseInt(process.env.DB_MIN),
      max: parseInt(process.env.DB_MAX),
      acquire: parseInt(process.env.DB_AQUIRE),
      idle: parseInt(process.env.DB_IDLE),
    }
  )

  console.log(sequelize.connectionManager.pool)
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
