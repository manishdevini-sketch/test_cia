const { redis } = require('../redis')
const { IDS_LEVEL } = require('@cp/common')
const {
  changeImpactTableV1RedisPattern,
  changeImpactTableV2RedisPattern,
  changeImpactTableV3RedisPattern,
} = require('./redis-key')
const { asyncAwaitHandler } = require('./async-await-handler')
const sequelize = require('../config/database')

async function invalidateCITableCache(context, projectId) {
  if (!!redis && redis.isReady()) {
    // get program id from project id
    const { error: retrieveProjectError, response: dbResponse } = await asyncAwaitHandler(
      sequelize.query(
        `SELECT Program.ProgramUId FROM Project
               LEFT JOIN Program ON Program.ProgramUId = Project.ProgramUId AND Program.ClientUId = :clientId
               WHERE Project.ProjectUId = :projectId`,
        {
          replacements: { clientId: context.clientUId, projectId },
          type: sequelize.QueryTypes.RAW,
        }
      )
    )
    if (retrieveProjectError || !dbResponse) {
      context.log.error(
        'Error while attempting to retrieve assigned program from project',
        JSON.stringify(retrieveProjectError)
      )
      return
    }

    const programId = dbResponse[0][0].ProgramUId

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

    const { error: redisKeysError, response: redisKeysResponse } =
      await asyncAwaitHandler(
        Promise.all([
          redis.keys(projectPatternV1),
          redis.keys(programPatternV1),
          redis.keys(projectPatternV2),
          redis.keys(programPatternV2),
          redis.keys(projectPatternV3),
          redis.keys(programPatternV3),
        ])
      )
    if (redisKeysError) {
      context.log.error(
        'Error while attempting to delete cached data',
        JSON.stringify(redisKeysError)
      )
      return
    }
    const [projectKeysV1, programKeysV1, projectKeysV2, programKeysv2, projectKeysV3, programKeysv3] =
      redisKeysResponse
    const { error: delError } = await asyncAwaitHandler(
      redis.del([
        ...projectKeysV1,
        ...programKeysV1,
        ...projectKeysV2,
        ...programKeysv2,
        ...projectKeysV3,
        ...programKeysv3,
      ])
    )

    if (delError) {
      context.log.error(
        'Error while attempting to delete cached data',
        JSON.stringify(delError)
      )
    }
  }
}

module.exports = { invalidateCITableCache }
