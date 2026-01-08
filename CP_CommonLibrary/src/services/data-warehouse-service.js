const { InternalError } = require('../errors')
const { default: axios } = require('axios')
const { logger, trackEvent, trackException } = require('../logger/index.js')

const config = require('../../config.js')
const constant = require('../enum/constant.js')

let BEARER_TOKEN = null

axios.interceptors.request.use(
  function (config) {
    const sessionId = logger.defaultClient.context.tags['ai.session.id']
    const userId = logger.defaultClient.context.tags['ai.user.id']

    const prop = {
      req: { ...config },
    }

    prop.req.headers['session-id'] = sessionId
    prop.req.headers['user-info-id'] = userId

    trackEvent('request-initiated-to-dwh', prop)

    return config
  },
  function (error) {
    return Promise.reject(error)
  }
)

axios.interceptors.response.use(
  function (response) {
    const sessionId = logger.defaultClient.context.tags['ai.session.id']
    const userId = logger.defaultClient.context.tags['ai.user.id']

    const prop = {
      req: { headers: {} },
      res: config,
    }

    prop.req.headers['session-id'] = sessionId
    prop.req.headers['user-info-id'] = userId

    trackEvent('response-completed-by-dwh', prop)
    return response
  },
  function (error) {
    return Promise.reject(error)
  }
)

const getBearerToken = async (context) => {
  const tokenApi = config.CPDWHURL + 'oidc/v1/token'

  const requestData = {
    grant_type: constant.DWH_VALUE1,
    scope: constant.DWH_VALUE2,
  }

  const encodedData = new URLSearchParams(requestData).toString()

  const username = config.CPDWHUSERNAME
  const password = config.CPDWHPASSWORD

  try {
    const response = await axios.post(tokenApi, encodedData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      auth: {
        username,
        password,
      },
    })

    BEARER_TOKEN = response.data.access_token
    return BEARER_TOKEN
  } catch (error) {
    context.log.error('axios error.. ', error.message)
  }
}

const getTGPSOrISSSurveyData = async (token, query, context) => {
  const tokenApi = config.CPDWHURL + 'api/2.0/sql/statements/'

  const headers = {
    authorization: `Bearer ${token}`,
  }

  const createJson = JSON.stringify({
    warehouse_id: config.CPDWHWAREHOUSEID,
    statement: query,
  })

  const jsonBody = JSON.parse(createJson)

  return axios
    .post(tokenApi, jsonBody, {
      headers,
    })
    .then((response) => {
      return response
    })
    .catch((error) => {
      context.log('axios error.. ', error.message)
    })
}

/**
 * Send DWH query by HTTP request
 * @param {string} sql - The SQL statement to execute
 * @param {InvocationContext} context - Azure context
 * @param {number} retryAttempts - Number of retry attempts (default: 3)
 * @returns {Promise<any>}
 */
async function query(sql, context, retryAttempts = 3) {
  if (!sql) {
    throw new InternalError('Missing SQL statement.')
  }

  if (!context) {
    throw new InternalError('Missing context object.')
  }
  // don't modify below line
  const token = await getBearerToken(context)

  if (!token) {
    throw new InternalError('Missing bearer token.')
  }

  const tokenApi = config.CPDWHURL + 'api/2.0/sql/statements/'
  const headers = {
    authorization: `Bearer ${token}`,
  }
  const jsonBody = {
    warehouse_id: config.CPDWHWAREHOUSEID,
    statement: sql,
  }

  let attempts = 0

  while (attempts < retryAttempts) {
    try {
      const response = await axios.post(tokenApi, jsonBody, {
        headers,
        timeout: 60 * 1000,
      })

      if (response.data.status.state !== 'PENDING') {
        const resultManifest = response.data?.manifest;      

          if (resultManifest){
              
                    const totalChunks = resultManifest.total_chunk_count;
              
                    if (totalChunks > 1) {
                      let data = response.data.result?.data_array;
                      const statementId = response.data.statement_id
                        
                      const baseUrl = config.CPDWHURL + 'api/2.0/sql/statements/'
              
                      // Fetch all chunks
                      for (let i = 1; i < totalChunks; i++) {
                        const chunkUrl = `${baseUrl}/${statementId}/result/chunks/${i}`
                        const chunkResponse = await axios.get(chunkUrl, { headers })
                        const chunkData = chunkResponse.data.data_array // Each chunk is a JSON_ARRAY
                        data.push(...chunkData)
                      }

                      if(response.data?.result)
                        response.data.result.data_array = data;
                      else if(response.data?.data_array)
                        response.data.data_array = data;


                    }
        
                    return response
             }else{

              return response

             }
        
            
        
        }
      

      attempts++
      context.log.warn(`DWH query attempt ${attempts}. Retrying...`, { sql })
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempts))
    } catch (error) {
      context.log.error('DWH Axios error: ', error.message)
      throw error
    }
  }

  throw new InternalError(
    `DWH Axios request failed after ${retryAttempts} attempts.`
  )
}

module.exports = {
  DWH: {
    query,
    getBearerToken,
  },
  getBearerToken,
  getTGPSOrISSSurveyData,
}
