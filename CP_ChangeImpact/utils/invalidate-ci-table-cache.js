const { redis } = require('../redis')
const { IDS_LEVEL } = require('@cp/common')
const {
  changeImpactTableV1RedisPattern,
  changeImpactTableV2RedisPattern,
  changeImpactTableV3RedisPattern,
  changeImpactTableV4RedisPattern,
  changeImpactTemplateRedisKey
} = require('./redis-key')
const { asyncAwaitHandler } = require('./async-await-handler')
const { ProjectModel } = require('../models/Project.model')

async function invalidateCITableCache(context, projectId) {
  if (!!redis && redis.isReady()) {
    // get program id from project id
    const { error: retrieveProjectError, response: project } =
      await asyncAwaitHandler(ProjectModel.findByPk(projectId))
    if (retrieveProjectError || !project) {
      context.log.error(
        'Error while attempting to retrieve assigned program from project',
        JSON.stringify(retrieveProjectError)
      )
      return
    }

    const programId = project?.programUId
    const projectPatternV1 = changeImpactTableV1RedisPattern(
      IDS_LEVEL.Project,
      projectId
    )
    const programPatternV1 = changeImpactTableV1RedisPattern(
      IDS_LEVEL.Program,
      programId
    )
    const projectPatternV2 = changeImpactTableV2RedisPattern(
      IDS_LEVEL.Project,
      projectId
    )
    const programPatternV2 = changeImpactTableV2RedisPattern(
      IDS_LEVEL.Program,
      programId
    )
    const projectPatternV3 = changeImpactTableV3RedisPattern(
      IDS_LEVEL.Project,
      projectId
    )
    const programPatternV3 = changeImpactTableV3RedisPattern(
      IDS_LEVEL.Program,
      programId
    )
    const projectPatternV4 = changeImpactTableV4RedisPattern(
      IDS_LEVEL.Project,
      projectId
    )
    const programPatternV4 = changeImpactTableV4RedisPattern(
      IDS_LEVEL.Program,
      programId
    )


    const { error: redisKeysError, response: redisKeysResponse } =
      await asyncAwaitHandler(
        Promise.all([
          redis.keys(projectPatternV1),
          redis.keys(programPatternV1),
          redis.keys(projectPatternV2),
          redis.keys(programPatternV2),
          redis.keys(projectPatternV3),
          redis.keys(programPatternV3),
          redis.keys(projectPatternV4),
          redis.keys(programPatternV4),
        ])
      )
    if (redisKeysError) {
      context.log.error(
        'Error while attempting to delete cached data',
        JSON.stringify(redisKeysError)
      )
      return
    }
    const [projectKeysV1, programKeysV1, projectKeysV2, programKeysv2, projectKeysV3, programKeysv3, projectKeysV4, programKeysV4] =
      redisKeysResponse
    const { error: delError } = await asyncAwaitHandler(
      redis.del([
        ...projectKeysV1,
        ...programKeysV1,
        ...projectKeysV2,
        ...programKeysv2,
        ...projectKeysV3,
        ...programKeysv3,
        ...projectKeysV4,
        ...programKeysV4,
      ])
    )

    await redis.del(changeImpactTemplateRedisKey(context.clientUId, projectId))
    if (delError) {
      context.log.error(
        'Error while attempting to delete cached data',
        JSON.stringify(delError)
      )
    }
  }
}

module.exports = { invalidateCITableCache }
