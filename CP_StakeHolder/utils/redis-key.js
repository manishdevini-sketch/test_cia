const crypto = require('crypto');

const errorMsg = 'Invalid level provided to change impact redis table key'

const stakeholderTemplateRedisKey = (clientUId, projectUId) =>
  `StakeholderDownloadController:templateExport:clientUId:${clientUId}:projectUId:${projectUId}`

const stakeholderTableV1RedisKey = (level, id, value) =>
  `${level}:${id}:stakeholder-table-v1:${sha256Hash(value)}`

const stakeholderTableV2RedisKey = (level, id, value) =>
  `${level}:${id}:stakeholder-table-v2:${sha256Hash(value)}`

const stakeholderTableV3RedisKey = (level, id, value) =>
  `${level}:${id}:stakeholder-table-v3:${sha256Hash(value)}`

const stakeholderTableV4RedisKey = (level, id, value) =>
  `${level}:${id}:stakeholder-table-v3:${sha256Hash(value)}`

const allStakeholderTableV1RedisKeys = (level, id) =>
  `${level}:${id}:stakeholder-table-v1:*`

const allStakeholderTableV2RedisKeys = (level, id) =>
  `${level}:${id}:stakeholder-table-v2:*`

const allStakeholderTableV3RedisKeys = (level, id) =>
  `${level}:${id}:stakeholder-table-v3:*`

const sha256Hash = (value) => {
  const stringValue = typeof value === 'object' ? JSON.stringify(value) : value;
  return crypto.createHash('sha256').update(stringValue).digest('hex');
};

const communicationTemplateRedisKey = (clientUId, projectUId) =>
  `CommunicationDownloadController:templateExport:clientUId:${clientUId}:projectUId:${projectUId}`

const changeImpactTemplateRedisKey = (clientUId, projectUId) =>
  `ChangeImpactDownloadController:templateExport:clientUId:${clientUId}:projectUId:${projectUId}`

const changeImpactTablePrefixV1 = (level, id) => {
  level = level.toLowerCase()
  if (level !== 'program' && level !== 'project') {
    throw new Error(errorMsg)
  }

  return `${level}:${id}:change-impact:table:v1`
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

const changeImpactTableV2RedisPattern = (level, id) => {
  const prefix = changeImpactTablePrefixV2(level, id)
  return `${prefix}:*`
}

const changeImpactTablePrefixV3 = (level, id) => {
  level = level.toLowerCase()
  if (level !== 'program' && level !== 'project') {
    throw new Error(errorMsg)
  }

  return `${level}:${id}:change-impact:table:v3`
}

const changeImpactTableV3RedisPattern = (level, id) => {
  const prefix = changeImpactTablePrefixV3(level, id)
  return `${prefix}:*`
}

const  changeImpactFiltermetadataRedisKey= (id) => 
  `ChangeImpactFilterMetadata:id:${id.toUpperCase()}`

const  stakeHolderFiltermetadataRedisKey= (id) => 
  `StakeHolderFilterMetadata:id:${id.toUpperCase()}`

const  communicationFiltermetadataRedisKey= (id) => 
  `CommunicationFilterMetadata:${id.toUpperCase()}`

const  filtermetadataV5RedisKey= (id) =>
  `FilterMetadataV5:${id.toUpperCase()}`

module.exports = {
  stakeholderTemplateRedisKey,
  stakeholderTableV1RedisKey,
  stakeholderTableV2RedisKey,
  stakeholderTableV3RedisKey,
  stakeholderTableV4RedisKey,
  allStakeholderTableV1RedisKeys,
  allStakeholderTableV2RedisKeys,
  allStakeholderTableV3RedisKeys,
  communicationTemplateRedisKey,
  changeImpactTemplateRedisKey,
  changeImpactTableV1RedisPattern,
  changeImpactTableV2RedisPattern,
  changeImpactTableV3RedisPattern,
  changeImpactFiltermetadataRedisKey,
  stakeHolderFiltermetadataRedisKey,
  communicationFiltermetadataRedisKey,
  filtermetadataV5RedisKey
}
