const { redis } = require('../redis');
const { communicationTemplateRedisKey } = require('./redis-key');
const { asyncAwaitHandler } = require('./async-await-handler');

/**
 *
 * @param {import('@azure/functions').Context} context
 * @param {string} clientId
 * @param {string} projectId
 * @returns {Promise<void>}
 */
async function invalidateCommTemplateDownloadCache(
  context,
  clientId,
  projectId,
) {
  if (!!redis && redis.isReady()) {
    const redisKey = communicationTemplateRedisKey(clientId, projectId);

    const { error: delError } = await asyncAwaitHandler(redis.del([redisKey]));

    if (delError) {
      context.log.error(
        'Error while attempting to delete cached data',
        JSON.stringify(delError),
      );
    }
  }
}

module.exports = { invalidateCommTemplateDownloadCache };
