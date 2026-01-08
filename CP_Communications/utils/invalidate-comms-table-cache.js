const { redis } = require('../redis');
const { IDS_LEVEL } = require('@cp/common');
const {
  communicationTableV7RedisPattern
} = require('./redis-key');
const { asyncAwaitHandler } = require('./async-await-handler');
const sequelize = require('../config/database');

async function invalidateCommsTableCache(context, projectId) {
  if (!!redis && redis.isReady()) {
    const clientId = context.clientUId;
    // get program id from project id
    const { error: retrieveProjectError, response: project } =
      await asyncAwaitHandler(sequelize.query(
            `SELECT Program.ProgramUId as programUId FROM Project
                   LEFT JOIN Program ON Program.ProgramUId = Project.ProgramUId
                   WHERE Project.ProjectUId = :projectId`,
            {
              replacements: { clientId, projectId },
              type: sequelize.QueryTypes.RAW,
            }
          ));
    if (retrieveProjectError || !project) {
      context.log.error(
        'Error while attempting to retrieve assigned program from project',
        JSON.stringify(retrieveProjectError),
      );
      return;
    }

    const programId = project[0][0]?.programUId;
    const projectPatternV1 = communicationTableV7RedisPattern(
      IDS_LEVEL.Project,
      projectId,
    );
    const programPatternV1 = communicationTableV7RedisPattern(
      IDS_LEVEL.Program,
      programId,
    );

    const { error: redisKeysError, response: redisKeysResponse } =
      await asyncAwaitHandler(
        Promise.all([
          redis.keys(projectPatternV1),
          redis.keys(programPatternV1),
        ]),
      );
    if (redisKeysError) {
      context.log.error(
        'Error while attempting to delete cached data',
        JSON.stringify(redisKeysError),
      );
      return;
    }
    const [projectKeysV1, programKeysV1] =
      redisKeysResponse;
    const { error: delError } = await asyncAwaitHandler(
      redis.del([
        ...projectKeysV1,
        ...programKeysV1,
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

module.exports = { invalidateCommsTableCache };