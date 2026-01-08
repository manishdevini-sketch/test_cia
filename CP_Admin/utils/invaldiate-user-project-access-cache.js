const { redis } = require('../redis')
const {
  userProjectReadAccessPattern,
  userProjectWriteAccessPattern,
} = require('./redis-key')
const { asyncAwaitHandler } = require('./async-await-handler')

async function invalidateUserProjectAccessCache(context) {
  if (!!redis && redis.isReady()) {
    const userProjectReadPattern = userProjectReadAccessPattern()
    const userProjectWritePattern = userProjectWriteAccessPattern()

    const { error: redisKeysError, response: redisKeysResponse } =
      await asyncAwaitHandler(
        Promise.all([
          redis.keys(userProjectReadPattern),
          redis.keys(userProjectWritePattern),
        ])
      )
    if (redisKeysError) {
      context.log.error(
        'Error while attempting to retrieve cache keys for project access',
        JSON.stringify(redisKeysError)
      )
      return
    }
    const [readKeys, writeKeys] = redisKeysResponse
    const { error: delError } = await asyncAwaitHandler(
      redis.del([...readKeys, ...writeKeys])
    )

    if (delError) {
      context.log.error(
        'Error while attempting to delete cached data',
        JSON.stringify(delError)
      )
    }
  }
}

module.exports = { invalidateUserProjectAccessCache }
