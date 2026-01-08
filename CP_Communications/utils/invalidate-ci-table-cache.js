const { redis } = require('../redis');
const { IDS_LEVEL } = require('@cp/common');
const {
  changeImpactTableV1RedisPattern,
  changeImpactTableV2RedisPattern,
} = require('./redis-key');
const { asyncAwaitHandler } = require('./async-await-handler');
const { ProjectModel } = require('../model/Project.model');

async function invalidateCITableCache(context, projectId) {
  if (!!redis && redis.isReady()) {
    // get program id from project id
    const { error: retrieveProjectError, response: project } =
      await asyncAwaitHandler(ProjectModel.findByPk(projectId));
    if (retrieveProjectError || !project) {
      context.log.error(
        'Error while attempting to retrieve assigned program from project',
        JSON.stringify(retrieveProjectError),
      );
      return;
    }

    const programId = project?.programUId;
    const projectPatternV1 = changeImpactTableV1RedisPattern(
      IDS_LEVEL.Project,
      projectId,
    );
    const programPatternV1 = changeImpactTableV1RedisPattern(
      IDS_LEVEL.Program,
      programId,
    );
    const projectPatternV2 = changeImpactTableV2RedisPattern(
      IDS_LEVEL.Project,
      projectId,
    );
    const programPatternV2 = changeImpactTableV2RedisPattern(
      IDS_LEVEL.Program,
      programId,
    );

    const { error: redisKeysError, response: redisKeysResponse } =
      await asyncAwaitHandler(
        Promise.all([
          redis.keys(projectPatternV1),
          redis.keys(programPatternV1),
          redis.keys(projectPatternV2),
          redis.keys(programPatternV2),
        ]),
      );
    if (redisKeysError) {
      context.log.error(
        'Error while attempting to delete cached data',
        JSON.stringify(redisKeysError),
      );
      return;
    }
    const [projectKeysV1, programKeysV1, projectKeysV2, programKeysv2] =
      redisKeysResponse;
    const { error: delError } = await asyncAwaitHandler(
      redis.del([
        ...projectKeysV1,
        ...programKeysV1,
        ...projectKeysV2,
        ...programKeysv2,
      ]),
    );

    if (delError) {
      context.log.error(
        'Error while attempting to delete cached data',
        JSON.stringify(delError),
      );
    }
  }
}

module.exports = { invalidateCITableCache };
