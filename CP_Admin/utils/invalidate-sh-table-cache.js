const { redis } = require('../redis')
const { IDS_LEVEL } = require('@cp/common')
const {
  allStakeholderTableV1RedisKeys,
  allStakeholderTableV2RedisKeys,
  allStakeholderTableV3RedisKeys,
} = require('./redis-key')
const sequelize = require('../config/database')
const { asyncAwaitHandler } = require('./async-await-handler')

async function invalidateSHTableCache(clientId, projectId) {
  const { error: dbError, response: dbResponse } = await asyncAwaitHandler(
    sequelize.query(
      `SELECT Program.ProgramUId FROM Project
             LEFT JOIN Program ON Program.ProgramUId = Project.ProgramUId AND Program.ClientUId = :clientId
             WHERE Project.ProjectUId = :projectId`,
      {
        replacements: { clientId, projectId },
        type: sequelize.QueryTypes.RAW,
      }
    )
  )

  if (dbError) {
    console.error(
      'Error while attempting to retrieve assigned program from project',
      JSON.stringify(dbError)
    )
  }

  const programId = dbResponse[0][0].ProgramUId

  const [
    stakeholderTableV1ProgramKeys,
    stakeholderTableV2ProgramKeys,
    stakeholderTableV3ProgramKeys,
    stakeholderTableV1ProjectKeys,
    stakeholderTableV2ProjectKeys,
    stakeholderTableV3ProjectKeys,
  ] = await Promise.all([
    redis.keys(allStakeholderTableV1RedisKeys(IDS_LEVEL.Program, programId)),
    redis.keys(allStakeholderTableV2RedisKeys(IDS_LEVEL.Program, programId)),
    redis.keys(allStakeholderTableV3RedisKeys(IDS_LEVEL.Program, programId)),
    redis.keys(allStakeholderTableV1RedisKeys(IDS_LEVEL.Project, projectId)),
    redis.keys(allStakeholderTableV2RedisKeys(IDS_LEVEL.Project, projectId)),
    redis.keys(allStakeholderTableV3RedisKeys(IDS_LEVEL.Project, projectId)),
  ])

  if (stakeholderTableV1ProgramKeys?.length) {
    redis.del(stakeholderTableV1ProgramKeys)
  }
  if (stakeholderTableV2ProgramKeys?.length) {
    redis.del(stakeholderTableV2ProgramKeys)
  }
  if (stakeholderTableV3ProgramKeys?.length) {
    redis.del(stakeholderTableV3ProgramKeys)
  }
  if (stakeholderTableV1ProjectKeys?.length) {
    redis.del(stakeholderTableV1ProjectKeys)
  }
  if (stakeholderTableV2ProjectKeys?.length) {
    redis.del(stakeholderTableV2ProjectKeys)
  }
  if (stakeholderTableV3ProjectKeys?.length) {
    redis.del(stakeholderTableV3ProjectKeys)
  }
}

module.exports = { invalidateSHTableCache }
