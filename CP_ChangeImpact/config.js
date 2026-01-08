'use-strict'

const process = require('process')
const appSettings = require('./appsettings.json')

module.exports = {
  DB_SERVER: process.env.DB_SERVER || appSettings.Values.DB_SERVER,
  DB_PORT: process.env.DB_PORT
    ? parseInt(process.env.DB_PORT)
    : appSettings.Values.DB_PORT,
  DB_NAME: process.env.DB_NAME || appSettings.Values.DB_NAME,
  DB_USERNAME: process.env.DB_USERNAME,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_MIN: parseInt(process.env.DB_MIN) || parseInt(appSettings.Values.DB_MIN),
  DB_MAX: parseInt(process.env.DB_MAX) || parseInt(appSettings.Values.DB_MAX),
  DB_AQUIRE: parseInt(process.env.DB_AQUIRE) || parseInt(appSettings.Values.DB_AQUIRE),
  DB_IDLE: parseInt(process.env.DB_IDLE) || parseInt(appSettings.Values.DB_IDLE),

  JWT_SECRET_KEY:
    process.env.JWT_SECRET_KEY || appSettings.Values.JWT_SECRET_KEY,

  REDIS_HOST: process.env.REDIS_HOST || appSettings.Values.REDIS_HOST,
  REDIS_PORT: process.env.REDIS_PORT
    ? parseInt(process.env.REDIS_PORT)
    : appSettings.Values.REDIS_PORT,
  REDIS_PASSWORD:
    process.env.REDIS_PASSWORD || appSettings.Values.REDIS_PASSWORD,
  REDIS_TLS: process.env.REDIS_TLS
    ? !(process.env.REDIS_TLS === 'false')
    : appSettings.Values.REDIS_TLS ?? true,

  ISS_TOKEN: process.env.ISSTOKEN,
  ISS_API: process.env.ISS_COMMON_API || appSettings.Values.ISS_COMMON_API,
  API_URL: process.env.BASEURL || appSettings.Values.BASEURL,
  CLIENT_ID : process.env.CLIENTID ,
  CLIENT_SECRET : process.env.CLIENTSECRET, 
  TENANT_ID : process.env.TENANTID, 
  BASEURL : process.env.BASEURL,
  APPID : process.env.APPID,
  AIBATCHSIZE : process.env.AIBATCHSIZE,
  TIMER_SCHEDULE : process.env.TIMERSCHEDULE || 'false',
  FILE_SIZE: appSettings.Values.FILE_SIZE,
}
