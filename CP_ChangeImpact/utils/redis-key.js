const hash = require('object-hash')

const changeImpactTemplateRedisKey = (clientUId, projectUId) =>
  `ChangeImpactDownloadController:templateExport:clientUId:${clientUId}:projectUId:${projectUId}`

const allStakeholderTableV1RedisKeys = (level, id) =>
  `${level}:${id}:stakeholder-table-v1:*`

const allStakeholderTableV2RedisKeys = (level, id) =>
  `${level}:${id}:stakeholder-table-v2:*`

const allStakeholderTableV4RedisKey = (level, id) =>
  `${level}:${id}:stakeholder-table-v3:*`

const errorMsg = 'Invalid level provided to change impact redis table key'
const changeImpactTablePrefixV1 = (level, id) => {
  level = level.toLowerCase()
  if (level !== 'program' && level !== 'project') {
    throw new Error(errorMsg);
  }

  return `${level}:${id}:change-impact:table:v1`
}

const changeImpactTableV1RedisKey = (level, id, object) => {
  const prefix = changeImpactTablePrefixV1(level, id)

  const objectHash = object
    ? hash(object, {
      algorithm: 'md5',
      unorderedArrays: true,
    })
    : '_'

  return `${prefix}:${objectHash}`
}

const changeImpactTableV1RedisPattern = (level, id) => {
  const prefix = changeImpactTablePrefixV1(level, id)
  return `${prefix}:*`
}

const changeImpactTablePrefixV2 = (level, id) => {
  level = level.toLowerCase()
  if (level !== 'program' && level !== 'project') {
    throw new Error(errorMsg)
  }

  return `${level}:${id}:change-impact:table:v2`
}

const changeImpactTablePrefixV3 = (level, id) => {
  level = level.toLowerCase()
  if (level !== 'program' && level !== 'project') {
    throw new Error(errorMsg)
  }

  return `${level}:${id}:change-impact:table:v3`
}

const changeImpactTablePrefixV4 = (level, id) => {
  level = level.toLowerCase()
  if (level !== 'program' && level !== 'project') {
    throw new Error(errorMsg)
  }

  return `${level}:${id}:change-impact:table:v4`
}

const changeImpactTableV2RedisKey = (level, id, object) => {
  const prefix = changeImpactTablePrefixV2(level, id)

  const objectHash = object
    ? hash(object, {
      algorithm: 'md5',
      unorderedArrays: true,
    })
    : '_'

  return `${prefix}:${objectHash}`
}

const changeImpactTableV2RedisPattern = (level, id) => {
  const prefix = changeImpactTablePrefixV2(level, id)
  return `${prefix}:*`
}

const changeImpactTableV3RedisPattern = (level, id) => {
  const prefix = changeImpactTablePrefixV3(level, id)
  return `${prefix}:*`
}

const changeImpactTableV3RedisKey = (level, id, object) => {
  const prefix = changeImpactTablePrefixV3(level, id)

  const objectHash = object
    ? hash(object, {
      algorithm: 'md5',
      unorderedArrays: true,
    })
    : '_'

  return `${prefix}:${objectHash}`
}

const changeImpactTableV4RedisPattern = (level, id) => {
  const prefix = changeImpactTablePrefixV4(level, id)
  return `${prefix}:*`
}

const changeImpactTableV4RedisKey = (level, id, object) => {
  const prefix = changeImpactTablePrefixV4(level, id)
  const objectHash = object
    ? hash(object, {
      algorithm: 'md5',
      unorderedArrays: true,
    })
    : '_'
  return `${prefix}:${objectHash}`
}

const communicationTemplateRedisKey = (clientUId, projectUId) =>
  `CommunicationDownloadController:templateExport:clientUId:${clientUId}:projectUId:${projectUId}`;


module.exports = {
  changeImpactTemplateRedisKey,
  allStakeholderTableV1RedisKeys,
  allStakeholderTableV2RedisKeys,
  changeImpactTableV1RedisKey,
  changeImpactTableV1RedisPattern,
  changeImpactTableV2RedisKey,
  changeImpactTableV2RedisPattern,
  changeImpactTableV3RedisKey,
  changeImpactTableV3RedisPattern,
  changeImpactTableV4RedisKey,
  changeImpactTableV4RedisPattern,
  communicationTemplateRedisKey,
  allStakeholderTableV4RedisKey
}
