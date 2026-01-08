const EventEmitter = require('node:events')
const { DBSQLClient, DBSQLLogger, LogLevel } = require('@databricks/sql')
const { webjobAppInsightLogger } = require('../webjobAppInsightLogger')
const { DatabricksClientError } = require('../errors')

/**
 *
 * @param {LogLevel} logLevel
 * @returns {{log: (level: LogLevel, message: string) => Promise<void>}}
 */
function createDefaultDatabricksSqlClientLogger(logLevel) {
  const defaultLogger = new DBSQLLogger({
    level: logLevel,
  })
  return {
    log: async (level, message) => {
      await defaultLogger.log(level, message)
      if (level === LogLevel.error) {
        webjobAppInsightLogger.trackException({
          exception: new DatabricksClientError(message),
          properties: { message },
        })
      }
    },
  }
}

class DatabricksSQLClient {
  /**
   * @type {import('@databricks/sql').DBSQLSession}
   */
  #session
  /**
   * @type {DBSQLClient}
   */
  #instance
  /**
   * @type {EventEmitter}
   */
  #emitter

  /**
   *
   * @param {string} serverHostname
   * @param {string} httpPath
   * @param {string} clientId
   * @param {string} clientSecret
   * @param {{log: (level: LogLevel, message: string) => Promise<void>}} logger
   */
  constructor(
    serverHostname,
    httpPath,
    clientId,
    clientSecret,
    logger = createDefaultDatabricksSqlClientLogger(
      process.env.NODE_ENV === 'development' ? LogLevel.debug : LogLevel.info
    )
  ) {
    this.logger = logger
    this.#instance = new DBSQLClient({ logger: this.logger })
    this.serverHostname = serverHostname
    this.httpPath = httpPath
    this.clientId = clientId
    this.clientSecret = clientSecret

    // #region event listeners
    this.#emitter = new EventEmitter()
    this.#emitter.on('error', (error) => {
      this.logger.log(LogLevel.error, JSON.stringify(error))
    })

    this.#emitter.on('postConnect', (connectedClient) => {
      this.#instance = connectedClient
      this.logger.log(LogLevel.info, 'Connected to Databricks SQL')
      this.logger.log(LogLevel.info, `Server Hostname: ${this.serverHostname}`)
      this.logger.log(LogLevel.info, `Http Path: ${this.httpPath}`)
      this.logger.log(LogLevel.info, `Client ID: ${this.clientId}`)
      this.#openSession()
    })

    this.#emitter.on('postOpenSession', (openSession) => {
      this.#session = openSession
    })
    // #endregion

    // kick off connection process
    this.#connect()
  }

  #createDatabricksSqlClient() {
    return new DBSQLClient({ logger: this.logger })
  }

  async #connect() {
    const maxRetries = 5
    const delayFactor = 2
    let attempt = 0
    let delay = 1000

    while (attempt < maxRetries) {
      try {
        const connectedClient = await this.#instance.connect({
          authType: 'databricks-oauth',
          useDatabricksOAuthInAzure: true,
          host: this.serverHostname,
          path: this.httpPath,
          oauthClientId: this.clientId,
          oauthClientSecret: this.clientSecret,
        })
        this.#emitter.emit('postConnect', connectedClient)
        return connectedClient
      } catch (error) {
        attempt++
        this.#emitter.emit('error', error)
        this.logger.log(
          LogLevel.debug,
          `Failed to connect client. Retrying in ${delay}ms`
        )
        await new Promise((resolve) => setTimeout(resolve, delay))
        delay *= delayFactor
      }
    }
  }

  async #createConnectedDatabricksSqlClient() {
    this.#instance = this.#createDatabricksSqlClient()
    return await this.#connect()
  }

  async #openSession() {
    const maxRetries = 5
    const delayFactor = 2
    let attempt = 0
    let delay = 1000

    while (attempt < maxRetries) {
      try {
        const connectedInstance = await this.getConnectedDatabricksSqlClient()
        const openSession = await connectedInstance.openSession()

        // this is a method on an open session that is called internally within the SDK
        // it is a bit risky since this is not something explicitly supported by
        const currentOnClose = openSession.onClose
        openSession.onClose = () => {
          this.#session = null
          if (currentOnClose && typeof currentOnClose === 'function') {
            currentOnClose()
          }
        }

        this.#emitter.emit('postOpenSession', openSession)
        return openSession
      } catch (error) {
        attempt++
        this.#emitter.emit('error', error)
        this.logger.log(
          LogLevel.debug,
          `Failed to open session. Retrying in ${delay}ms`
        )
        await new Promise((resolve) => setTimeout(resolve, delay))
        delay *= delayFactor
      }
    }
    return null
  }

  /**
   * Get the current session or open a new one if it doesn't exist.
   * @returns {Promise<import('@databricks/sql').DBSQLSession> | null}
   */
  async getSession() {
    if (!this.#session) {
      return await this.#openSession()
    }
    return Promise.resolve(this.#session)
  }

  /**
   * Get the underlying databricks sql client instance.
   * @returns {Promise<import('@databricks/sql').DBSQLClient>}
   */
  async getConnectedDatabricksSqlClient() {
    if (!this.#instance) {
      const connectedInstance = await this.#createConnectedDatabricksSqlClient()

      if (!connectedInstance) {
        throw new DatabricksClientError(
          'Failed to create connected databricks sql client'
        )
      }

      return connectedInstance
    }

    return Promise.resolve(this.#instance)
  }

  /**
   * Send DWH query by way of sql driver in databricks sdk
   * @param {string} queryString - The SQL statement to execute.
   * @param {object} namedParameters - Parameters to be replaced within the query string. Parameters are indicated with the syntax :parameterName.
   *
   * @example
   * const result = await query(databricksClient, "select * from myTable where myId = :param", { param: 1 })
   *
   * @returns {Promise<Array>}
   */
  async query(queryString, namedParameters) {
    const start = performance.now()
    const session = await this.getSession()

    if (!session) {
      throw new DatabricksClientError('Failed to open session.')
    }

    const request = await session.executeStatement(queryString, {
      maxRows: 1000,
      namedParameters,
    })
    const result = await request.fetchAll()
    const end = performance.now()
    webjobAppInsightLogger.trackDependency({
      dependencyTypeName: 'DWH',
      name: 'Query',
      time: new Date(start + performance.timeOrigin),
      duration: end - start,
      success: true,
      properties: {
        queryString,
        namedParameters,
      },
    })
    request.close()
    return result
  }

  /**
   *
   * @param {(connectedEvent: DBSQLClient) => Promise<void>} callback
   */
  createOnConnectionListener(callback) {
    this.#emitter.on('postConnect', callback)
  }

  /**
   *
   * @param {(connectedEvent: DBSQLClient) => Promise<void>} callback
   */
  createOnOpenSessionListener(callback) {
    this.#emitter.on('postOpenSession', callback)
  }
}

module.exports = {
  DatabricksSQLClient,
  createDefaultDatabricksSqlClientLogger,
}

