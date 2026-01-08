const { redis } = require('../redis')
const { IDS_LEVEL } = require('@cp/common')
const {
  userProjectReadAccessPattern,
  userProjectWriteAccessPattern,
  userProgramReadAccessPattern,
  userProgramWriteAccessPattern,
  allCIAndSHGTableRedisKeys,
} = require('./redis-key')
const { asyncAwaitHandler } = require('./async-await-handler')

const sequelize = require('../config/database')

async function invalidateUserProjProgAccessCache(id, level) {
  if (!!redis && redis.isReady()) {
    const userProjectReadPattern = userProjectReadAccessPattern()
    const userProjectWritePattern = userProjectWriteAccessPattern()
    const userProgramReadPattern = userProgramReadAccessPattern()
    const userProgramWritePattern = userProgramWriteAccessPattern()

    const { response: redisKeysResponse } = await asyncAwaitHandler(
      Promise.all([
        redis.keys(userProjectReadPattern),
        redis.keys(userProjectWritePattern),
        redis.keys(userProgramReadPattern),
        redis.keys(userProgramWritePattern),
      ])
    )

    const [readKeys, writeKeys] = redisKeysResponse
    await asyncAwaitHandler(redis.del([...readKeys, ...writeKeys]))

    const { response: dbResponse } = await asyncAwaitHandler(
      sequelize.query(
        `SELECT Project.ProjectUId 
         FROM Project
         INNER JOIN Program ON Program.ProgramUId = Project.ProgramUId 
         WHERE ${level === IDS_LEVEL.Program ? 'Project.ProgramUId' : 'Project.ProjectUId'} = :id`,
        {
          replacements: {
            id, // Replace with the actual id value you want to filter by
          },
          type: sequelize.QueryTypes.RAW,
        }
      )
    )

    await invalidateCIAndSHTableCache(id, dbResponse[0])
  }
}

async function invalidateCIAndSHTableCache(id, projectUIds) {
  if (!!redis && redis.isReady()) {
    const promises1 = [
      redis.keys(allCIAndSHGTableRedisKeys(IDS_LEVEL.Project, id)),
      redis.keys(allCIAndSHGTableRedisKeys(IDS_LEVEL.Program, id)),
      redis.keys(
        allCIAndSHGTableRedisKeys(IDS_LEVEL.Project.toLowerCase(), id)
      ),
      redis.keys(
        allCIAndSHGTableRedisKeys(IDS_LEVEL.Program.toLowerCase(), id)
      ),
    ]

    // New promises from program to projectUIds
    const promises2 = projectUIds.map((el) =>
      redis.keys(allCIAndSHGTableRedisKeys(IDS_LEVEL.Project, el.ProjectUId))
    )
    const promises3 = projectUIds.map((el) =>
      redis.keys(
        allCIAndSHGTableRedisKeys(
          IDS_LEVEL.Project.toLowerCase(),
          el.ProjectUId
        )
      )
    )

    // Combine both arrays of promises
    const allPromises = [...promises1, ...promises2, ...promises3]

    // Execute all promises concurrently
    const res = await Promise.all(allPromises)
    const flattenedArray = res.flat(Infinity)
    if(flattenedArray.length){
      redis.del(flattenedArray)
    }
  }
}

module.exports = { invalidateUserProjProgAccessCache }
