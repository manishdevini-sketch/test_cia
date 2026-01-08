const { redis } = require('../redis')
const {
  stakeholderTemplateRedisKeyAccessPattern,
  changeImpactTemplateRedisKeyAccessPattern,
  communicationTemplateRedisKeyAccessPattern,
} = require('./redis-key')

async function invalidateSgCommCiTemplateCache(clientId) {

  const [
    stakeholderTemplateRedisKey,
    changeImpactTemplateRedisKey,
    communicationTemplateRedisKey,
  ] = await Promise.all([
    redis.keys(stakeholderTemplateRedisKeyAccessPattern(clientId)),
    redis.keys(changeImpactTemplateRedisKeyAccessPattern(clientId)),
    redis.keys(communicationTemplateRedisKeyAccessPattern(clientId)),
  ])

  if (stakeholderTemplateRedisKey?.length) {
    redis.del(stakeholderTemplateRedisKey)
  }
  if (changeImpactTemplateRedisKey?.length) {
    redis.del(changeImpactTemplateRedisKey)
  }
  if (communicationTemplateRedisKey?.length) {
    redis.del(communicationTemplateRedisKey)
  }
}

async function invalidateCiTemplateCache(clientId) {

  const [
    changeImpactTemplateRedisKey,
  ] = await Promise.all([
    redis.keys(changeImpactTemplateRedisKeyAccessPattern(clientId)),
  ])

  if (changeImpactTemplateRedisKey?.length) {
    redis.del(changeImpactTemplateRedisKey)
  }
}

module.exports = { 
  invalidateSgCommCiTemplateCache, 
  invalidateCiTemplateCache,
}
