const { default: axios } = require('axios')
const config = require('../config')
const { ISS_END_POINT } = require('../config/constant')

const createAxiosInstance = () => {
  return axios.create({
    baseURL: config.ISS_API,
    headers: { Authorization: `Bearer ${config.ISS_TOKEN}` },
  })
}

const parseAndStringifyJson = (jsonString, clientId) => {
  return JSON.stringify({
    clientUuid: clientId,
    stakeholderGroups: JSON.parse(jsonString),
  })
}

const sendAnalyticsData = async (instance, data, method) => {
  try {
    if (method === 'post') {
      await instance.post(ISS_END_POINT, JSON.parse(data))
    } else if (method === 'patch') {
      await instance.patch(ISS_END_POINT, JSON.parse(data))
    }
  } catch (error) {
    console.error('axios error', error.message.includes('ETIMEDOUT')? error.message : error.response.status)
  }
}

const logFablePlusAnalytics = async (result, clientId) => {
  try {
    const instance = createAxiosInstance()

    const createJson = result[0][1]?.Create_JSON
    const updateJson = result[0][2]?.Update_JSON

    if (createJson && JSON.parse(createJson).length > 0) {
      const createData = parseAndStringifyJson(createJson, clientId)
      await sendAnalyticsData(instance, createData, 'post')
    } else if (updateJson && JSON.parse(updateJson).length > 0) {
      const updateData = parseAndStringifyJson(updateJson, clientId)
      await sendAnalyticsData(instance, updateData, 'patch')
    }
  } catch (e) {
    console.error(e)
  }
}

module.exports = {
  logFablePlusAnalytics,
}
