// Mocked version of the original db.js file

const { initMSSQLDBClient } = require('@cp/common');
const sql = require('mssql');

let poolSQL; // Simulating global poolSQL

// Mock the initMSSQLDBClient function from '@cp/common'
jest.mock('@cp/common', () => ({
  initMSSQLDBClient: jest.fn(),
}));

// Mock the mssql module
jest.mock('mssql', () => ({
  Request: jest.fn(),
  connect: jest.fn(),
  Pool: jest.fn().mockImplementation(() => ({
    request: jest.fn().mockReturnThis(),
    input: jest.fn().mockReturnThis(),
    query: jest.fn().mockResolvedValue({ recordset: [] }),
  })),
}));

const config = {
  DB_MIN: 1,
  DB_MAX: 10,
  DB_IDLE: 30000,
  DB_NAME: 'test_db',
  DB_SERVER: 'localhost',
  DB_PORT: 1433,
};

// Simulate the pool object initialization
const pool = {
  min: config.DB_MIN,
  max: config.DB_MAX,
  idleTimeoutMillis: config.DB_IDLE,
};

// Mocking the database initialization method
const initDb = async () => {
  if (!poolSQL) {
    try {
      console.info('Connecting to mock MSSQL database...');

      // Simulate the database connection pool initialization
      poolSQL = new sql.Pool(pool); // Using mocked sql.Pool

      console.info('Mocked MSSQL database connected.');
    } catch (error) {
      console.error('Error connecting to mock MSSQL database:', error);
      throw error;
    }
  }

  return poolSQL; // Return the mocked pool if already connected
};

// Export mock request and query execution
const getRequest = async () => {
  const pool = await initDb(); // Ensure the pool is initialized
  return pool.request(); // Return the mocked request object
};

const executeQuery = async (query, parameters = []) => {
  try {
    const request = await getRequest(); // Get the mocked request object

    // Add parameters to the request mock
    parameters.forEach((param) => {
      request.input(param.name, param.type, param.value);
    });

    // Simulate the query execution and return mocked result
    const result = await request.query(query);
    return result.recordset; // Return mocked query result
  } catch (error) {
    console.error('Error executing mock query:', error);
    throw error;
  }
};

// To simulate initialization of the database connection when the file loads
if (!poolSQL) {
  try {
    initDb();
  } catch (error) {
    console.error('MSSQL Mock Database Connection Failed!', error);
  } finally {
    console.info('Mock MSSQL Database connected...');
  }
}

module.exports = {
  getRequest,
  executeQuery,
};
