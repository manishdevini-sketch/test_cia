const config = require('../config');
const sql = require('mssql');

const { initMSSQLDBClient } = require('@cp/common');

let poolSQL; // Declare the poolSQL variable globally

const pool = {
  min: config.DB_MIN,
  max: config.DB_MAX,
  idleTimeoutMillis: config.DB_IDLE,
};
// Initialize the connection pool when the file loads
const initDb = async () => {
  if (!poolSQL) {
    // Check if poolSQL is already initialized
    try {
      console.info('Connecting to mssqlRNDB...');

      // Connect to the database and create the pool
      poolSQL = initMSSQLDBClient(
        config.DB_NAME,
        config.DB_USERNAME,
        config.DB_PASSWORD,
        config.DB_SERVER,
        config.DB_PORT,
        pool,
      );

      console.info('Connected to mssqlRNDB');
    } catch (error) {
      console.error('Error connecting to mssql database:', error);
      throw error; // Rethrow error to be handled by caller
    }
  }

  return poolSQL; // Return the existing pool if already connected
};

// Ensure connection is established when the file loads
// initDb()
//   .then(() => {
//     console.log('Database connection pool initialized and ready.');
//   })
//   .catch((error) => {
//     console.error('Error initializing the database connection pool:', error);
//   });

// Export the request method from the pool directly
const getRequest = async () => {
    const pool = await initDb(); // Ensure the pool is initialized
    return pool.request(); // Return the request object
};

// Execute a query with parameters using the request object
const executeQuery = async (query, parameters = []) => {
  try {
    const request = await getRequest(); // Get the request object

    // Add parameters to the request
    parameters.forEach((param) => {
      // param should be an object with { name, value, type }
      request.input(param.name, param.type, param.value);
    });

    // Execute the query with parameters
    const result = await request.query(query);
    return result.recordset; // Return the query result
  } catch (error) {
    console.error('Error executing query:', error);
    throw error;
  }
};

if (!poolSQL) {
  try {
    initDb();
  } catch (error) {
    console.error('MSSQL Database Connection Failed! Bad Config: ', error);
  } finally {
    console.info('Connected to RNDB MSSQL...');
  }
}

module.exports = {
  getRequest,
  executeQuery,
};
