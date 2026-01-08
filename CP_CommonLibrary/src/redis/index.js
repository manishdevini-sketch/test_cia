const { isEmpty } = require('lodash')
const { createClient, commandOptions } = require('redis')

const REDIS_RETRY_ATTEMPTS = 5

class Redis {
  #REDIS_HOST
  #REDIS_PASSWORD
  #REDIS_PORT
  #REDIS_TLS
  #REDIS_TTL
  #client

  /**
   * Set cache in Redis
   * @param {string} REDIS_HOST - Redis host
   * @param {string} REDIS_PASSWORD - Redis password
   * @param {number} REDIS_PORT - Redis port
   * @param {boolean} REDIS_TLS - Enable or disable TLS, default to false
   * @param {string} REDIS_TTL - Time to live in seconds, default to 3600 seconds
   * @returns {void}
   */
  constructor({
    REDIS_HOST,
    REDIS_PASSWORD,
    REDIS_PORT,
    REDIS_TLS = false,
    REDIS_TTL = 3600,
  }) {
    this.#REDIS_HOST = REDIS_HOST
    this.#REDIS_PASSWORD = REDIS_PASSWORD
    this.#REDIS_PORT = REDIS_PORT
    this.#REDIS_TLS = REDIS_TLS
    this.#REDIS_TTL = REDIS_TTL
    this.#init()
  }

  async #init() {
    try {
      this.#client = createClient({
        password: this.#REDIS_PASSWORD,
        socket: {
          host: this.#REDIS_HOST,
          port: this.#REDIS_PORT,
          tls: this.#REDIS_TLS,
          reconnectStrategy: function (previousRetries, cause) {
            if (previousRetries + 1 > REDIS_RETRY_ATTEMPTS) {
              return false
            }
            return 2000 ^ Math.min(previousRetries, 6) // max of 64 seconds
          },
        },
      })

      await this.#client
        .on('error', (err) => {
          console.error(JSON.stringify(err))
        })
        .on('connect', () => {
          console.log('Connecting to Redis...')
        })
        .on('ready', () => {
          console.log('Connected to Redis...')
        })
        .connect()
    } catch (err) {
      console.error(
        'Redis Client connection failed with error: ',
        JSON.stringify(err)
      )
    }
  }

  /**
   * Set cache in Redis
   * @param {string} key - The key to use
   * @param {any} value - The value to store
   * @param {number} TTL - Time to live in seconds - optional
   * @returns {Promise<any>}
   */
  async set(key, value, TTL) {
    if (this.isReady() && !isEmpty(key) && !isEmpty(value)) {
      try {
        return await this.#client.set(key, value, {
          EX: TTL ?? this.#REDIS_TTL,
        })
      } catch (error) {
        console.error(
          `Error setting Redis cache with key:${key}, value:${JSON.stringify(value)}, TTL:${TTL}`,
          JSON.stringify(error)
        )
      }
    }
  }

  /**
   * Set cache in Redis
   * @param {string} key - The key to use
   * @param {RedisClient.commandOptions} options - Redis commandOptions
   * @returns {Promise<any>}
   */
  async get(key, options) {
    if (this.isReady() && !isEmpty(key)) {
      try {
        return isEmpty(options)
          ? await this.#client.get(key)
          : await this.#client.get(commandOptions(options), key)
      } catch (error) {
        console.error(
          `Error getting Redis cache with key:${key}, options:${JSON.stringify(options)}`,
          JSON.stringify(error)
        )
      }
    }
  }

  /**
   * Delete cache in Redis
   * @param {string | string[]} keys - The keys to use
   * @returns {Promise<any>}
   */
  async del(keys) {
    if (this.isReady() && !isEmpty(keys)) {
      try {
        return await this.#client.del(keys)
      } catch (error) {
        console.error(
          `Error deleting Redis cache with keys:${JSON.stringify(keys)}`,
          JSON.stringify(error)
        )
      }
    }
  }

 /**
   * Scans keys in Redis matching a pattern.
   * @param {string} pattern - The key pattern to search for
   * @param {number} count - Number of keys to return per scan (optional)
   * @returns {Promise<string[]>} - A list of keys matching the pattern
   */
 async scan(pattern = '*FilterMetaData*') {
  console.log(pattern);
  
  if (this.isReady() && !isEmpty(pattern)) {
    try {
      let cursor = '0';
      let result = [];
      do {
        const [nextCursor, keys] = await this.#client.scan(cursor, {
          MATCH: pattern,
        });

        result = result.concat(keys);
        cursor = nextCursor;
      } while (cursor !== '0');
      console.log('Redis result',result)
      return result;
    } catch (error) {
      console.error(`Error scanning Redis keys with pattern: ${pattern}`, error);
      
      return [];  // Return an empty array in case of error
    }
  } else {
    console.error("Invalid Redis client state or empty pattern");
    return [];  // Return empty if the client is not ready or the pattern is empty
  }
}


  /**
   * Returns all keys matching pattern.
   * @param {string} pattern - The key pattern to search for
   * @returns {Promise<string[]>}
   */
  async keys(pattern) {
    if (this.isReady() && !isEmpty(pattern)) {
      try {
        return await this.#client.keys(pattern)
      } catch (error) {
        console.error(
          `Error searching Redis keys with pattern:${pattern}`,
          JSON.stringify(error)
        )
        return []
      }
    }
  }

  /**
   * Flushes all keys in the Redis database.
   * 
   * This method checks if the Redis client is ready before attempting to flush all keys.
   * If the client is ready, it calls the `flushAll` method on the Redis client.
   * If an error occurs during the flush operation, it logs the error to the console.
   * 
   * @async
   * @function flushAll
   * @returns {Promise<void>} A promise that resolves when the flush operation is complete.
   */
  async flushAll() {
    if (this.isReady()) {
      try {
        // If flushAll is a valid method:
        await this.#client.flushAll();
      } catch (error) {
        console.error(`Error flushing all Redis keys: `, JSON.stringify(error));
      }
    }
  }



  /**
   * To check if the client is connected and ready to send commands.
   * @returns {boolean}
   */
  isReady() {
    return this.#client.isReady
  }

  /**
   * Returns the Redis client
   * @returns {RedisClientType}
   */
  getClient() {
    return this.#client
  }
}

module.exports = {
  Redis,
}
