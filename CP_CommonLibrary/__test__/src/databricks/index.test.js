const { DBSQLClient } = require('@databricks/sql')
jest.mock('@databricks/sql', () => {
  return {
    ...jest.requireActual('@databricks/sql'),
    DBSQLClient: jest.fn(),
  }
})
const {
  DatabricksClientError,
} = require('../../../src/errors/databricks-client')
const { DatabricksSQLClient } = require('../../../src/databricks')

describe('DatabricksSQLClient', () => {
  const silentLogger = {
    log: jest.fn(),
  }

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('constructor function should create new instance of sql client and trigger connection process', async () => {
    const queryReturnValue = [
      {
        id: 1,
        foo: 'bar',
      },
    ]
    const mockSessionInstance = {
      executeStatement: jest.fn().mockResolvedValue({
        fetchAll: () => Promise.resolve(queryReturnValue),
        close: jest.fn(),
      }),
    }
    const mockClientInstance = {
      connect: jest.fn().mockReturnThis(),
      openSession: jest.fn().mockReturnValue(mockSessionInstance),
    }
    DBSQLClient.mockImplementation(() => mockClientInstance)
    const connectSpy = jest.spyOn(mockClientInstance, 'connect')
    const openSessionSpy = jest.spyOn(mockClientInstance, 'openSession')

    const client = new DatabricksSQLClient(
      'host',
      'path',
      'id',
      'secret',
      silentLogger
    )
    const connectionPromise = new Promise((resolve) =>
      client.createOnConnectionListener(resolve)
    )
    const openSessionPromise = new Promise((resolve) =>
      client.createOnOpenSessionListener(resolve)
    )

    await connectionPromise
    await openSessionPromise
    expect(DBSQLClient).toHaveBeenCalled()
    await expect(client.query('select blah')).resolves.toEqual(queryReturnValue)
    expect(connectSpy).toHaveBeenCalled()
    expect(openSessionSpy).toHaveBeenCalled()
  })

  it('constructor function process will handle a failed connection attempt and retry to successfully connect', async () => {
    const mockSessionInstance = {
      executeStatement: jest.fn(),
    }
    const mockClientInstance = {
      connect: jest.fn().mockReturnThis(),
      openSession: jest.fn().mockReturnValue(mockSessionInstance),
    }
    DBSQLClient.mockImplementation(() => mockClientInstance)
    const connectSpy = jest
      .spyOn(mockClientInstance, 'connect')
      .mockRejectedValueOnce(
        new Error('some error from the databricks client library')
      )
      .mockReturnThis()
    const openSessionSpy = jest.spyOn(mockClientInstance, 'openSession')

    const client = new DatabricksSQLClient(
      'host',
      'path',
      'id',
      'secret',
      silentLogger
    )
    const connectionPromise = new Promise((resolve) =>
      client.createOnConnectionListener(resolve)
    )
    const openSessionPromise = new Promise((resolve) =>
      client.createOnOpenSessionListener(resolve)
    )

    await connectionPromise
    await openSessionPromise
    expect(DBSQLClient).toHaveBeenCalled()
    expect(connectSpy).toHaveBeenCalledTimes(2)
    expect(openSessionSpy).toHaveBeenCalled()
  })

  it('constructor function process will handle a failed attempt to open a session and retry to successfully connect', async () => {
    const queryReturnValue = [
      {
        id: 1,
        foo: 'bar',
      },
    ]
    const mockSessionInstance = {
      executeStatement: jest.fn().mockResolvedValue({
        fetchAll: () => Promise.resolve(queryReturnValue),
        close: jest.fn(),
      }),
    }
    const mockClientInstance = {
      connect: jest.fn().mockReturnThis(),
      openSession: jest.fn().mockReturnValue(mockSessionInstance),
    }
    DBSQLClient.mockImplementation(() => mockClientInstance)
    const connectSpy = jest
      .spyOn(mockClientInstance, 'connect')
      .mockReturnThis()
    const openSessionSpy = jest
      .spyOn(mockClientInstance, 'openSession')
      .mockRejectedValueOnce(
        new Error('some error from the databricks client library')
      )
      .mockResolvedValue(mockSessionInstance)

    const client = new DatabricksSQLClient(
      'host',
      'path',
      'id',
      'secret',
      silentLogger
    )
    const connectionPromise = new Promise((resolve) =>
      client.createOnConnectionListener(resolve)
    )
    const openSessionPromise = new Promise((resolve) =>
      client.createOnOpenSessionListener(resolve)
    )

    await connectionPromise
    await openSessionPromise
    await expect(client.query('select blah')).resolves.toEqual(queryReturnValue)
    expect(DBSQLClient).toHaveBeenCalled()
    expect(connectSpy).toHaveBeenCalledTimes(1)
    expect(openSessionSpy).toHaveBeenCalledTimes(2)
  }, 10000)
})

