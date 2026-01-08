/**
 *
 * @param {string} clientUId
 * @param {string} projectUId
 * @returns {string}
 */
const communicationTemplateRedisKey = (clientUId, projectUId) =>
  `CommunicationDownloadController:templateExport:clientUId:${clientUId.toUpperCase()}:projectUId:${projectUId.toUpperCase()}`;

const changeImpactTablePrefixV1 = (level, id) => {
  level = level.toLowerCase();
  if (level !== 'program' && level !== 'project') {
    throw new Error('Invalid level provided to change impact redis table key');
  }

  return `${level}:${id}:change-impact:table:v1`;
};

const changeImpactTableV1RedisPattern = (level, id) => {
  const prefix = changeImpactTablePrefixV1(level, id);
  return `${prefix}:*`;
};

const changeImpactTablePrefixV2 = (level, id) => {
  level = level.toLowerCase();
  if (level !== 'program' && level !== 'project') {
    throw new Error('Invalid level provided to change impact redis table key');
  }

  return `${level}:${id}:change-impact:table:v2`;
};

const changeImpactTableV2RedisPattern = (level, id) => {
  const prefix = changeImpactTablePrefixV2(level, id);
  return `${prefix}:*`;
};

const allStakeholderTableV1RedisKeys = (level, id) =>
  `${level}:${id}:stakeholder-table-v1:*`;

const allStakeholderTableV2RedisKeys = (level, id) =>
  `${level}:${id}:stakeholder-table-v2:*`;

const allStakeholderTableV4RedisKey = (level, id) => 
  `${level}:${id}:stakeholder-table-v3:*`;

const communicationTableV5RedisKey = (level, id) =>
  `${level}:${id}:communication-table-v2:*}`;

const communicationTableV6RedisKey = (level, id) =>
  `${level}:${id}:communication-table-v3:*}`;

const communicationTableV7RedisPattern = (level, id) => {
  const prefix = commsTablePrefixV4(level, id)
  return `${prefix}:*`
}

const communicationTableV7RedisKey = (level, id, object) => {
  const prefix = commsTablePrefixV4(level, id)
  return `${prefix}:${object}`
}

const commsTablePrefixV4 = (level, id) => {
  level = level.toLowerCase()
  if (level !== 'program' && level !== 'project') {
    throw new Error('Invalid level provided to comms redis table key')
  }

  return `${level}:${id}:communication-table-v3`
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
  communicationTemplateRedisKey,
  allStakeholderTableV1RedisKeys,
  allStakeholderTableV2RedisKeys,
  allStakeholderTableV4RedisKey,
  changeImpactTableV1RedisPattern,
  changeImpactTableV2RedisPattern,
  communicationTableV5RedisKey,
  changeImpactFiltermetadataRedisKey,
  stakeHolderFiltermetadataRedisKey,
  communicationFiltermetadataRedisKey,
  filtermetadataV5RedisKey,
  communicationTableV6RedisKey,
  communicationTableV7RedisKey,
  communicationTableV7RedisPattern
};
