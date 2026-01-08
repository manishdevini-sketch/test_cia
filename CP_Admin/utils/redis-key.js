const bphTemplateRedisKey = (clientUId) =>
  `BPHController:templateExport:clientUId:${clientUId}`

const languageTemplateRedisKey = (clientUId) =>
  `LanguageController:templateExport:clientUId:${clientUId}`

const userinfoTemplateRedisKey = (clientUId) =>
  `UserController:userTemplateExport:clientUId:${clientUId}`

const locationTemplateRedisKey = (clientUId) =>
  `LocationsController:templateExport:clientUId:${clientUId}`

const organizationTemplateRedisKey = (clientUId) =>
  `OrganizationController:templateExport:clientUId:${clientUId}`

const tgpsTemplateRedisKey = (clientUId) =>
  `TGPSController:tgpsTemplateExport:clientUId:${clientUId}`

const userProjectReadAccessPattern = () => 'user:project:read:*'

const userProjectWriteAccessPattern = () => 'user:project:write:*'

const userProgramReadAccessPattern = () => 'user:program:read:*'

const userProgramWriteAccessPattern = () => 'user:program:write:*'

const allCIAndSHGTableRedisKeys = (level, id) => `${level}:${id}:*`

const stakeholderTemplateRedisKeyAccessPattern = (clientUId) =>
  `StakeholderDownloadController:templateExport:clientUId:${clientUId}:projectUId:*`

const changeImpactTemplateRedisKeyAccessPattern = (clientUId) =>
  `ChangeImpactDownloadController:templateExport:clientUId:${clientUId}:projectUId:*`

const communicationTemplateRedisKeyAccessPattern = (clientUId) =>
  `CommunicationDownloadController:templateExport:clientUId:${clientUId.toUpperCase()}:projectUId:*`

const allStakeholderTableV1RedisKeys = (level, id) =>
  `${level}:${id}:stakeholder-table-v1:*`

const allStakeholderTableV2RedisKeys = (level, id) =>
  `${level}:${id}:stakeholder-table-v2:*`

const allStakeholderTableV3RedisKeys = (level, id) =>
  `${level}:${id}:stakeholder-table-v3:*`

const filtermetadataV5RedisKey = (id) =>
  `FilterMetadataV5:${id.toUpperCase()}`

const filtermetadataV6RedisKey = async (id, pageType) =>
  `FilterMetadataV6:${pageType.toUpperCase()}:${id.toUpperCase()}`


module.exports = {
  bphTemplateRedisKey,
  languageTemplateRedisKey,
  locationTemplateRedisKey,
  organizationTemplateRedisKey,
  tgpsTemplateRedisKey,
  userProjectReadAccessPattern,
  userProjectWriteAccessPattern,
  userProgramReadAccessPattern,
  userProgramWriteAccessPattern,
  allCIAndSHGTableRedisKeys,
  userinfoTemplateRedisKey,
  stakeholderTemplateRedisKeyAccessPattern,
  changeImpactTemplateRedisKeyAccessPattern,
  communicationTemplateRedisKeyAccessPattern,
  allStakeholderTableV1RedisKeys,
  allStakeholderTableV2RedisKeys,
  allStakeholderTableV3RedisKeys,
  filtermetadataV5RedisKey,
  filtermetadataV6RedisKey
}
