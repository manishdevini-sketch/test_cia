const { ForbiddenError, InternalError } = require('../errors');
const { API_ROLES, IDS_LEVEL } = require('../enum');
const isSubsetOf = require('../auth-utils/is-subset-of');
const rolesToCheck = [
  API_ROLES.ProgramEditor,
  API_ROLES.ProgramViewer,
  API_ROLES.ProjectEditor,
  API_ROLES.ProjectViewer,
];

async function programAccessWithRead(sequelize, redis, userInfoUId) {
  let programIds;
  let cacheResults;

  if (redis) {
    cacheResults = await redis.get(`user:program:read:${userInfoUId}`);
  }

  if (cacheResults) {
    programIds = JSON.parse(cacheResults);
  } else {
    try {
      [programIds] = await sequelize.query(
        'Select * FROM fn_programAccessWithRead(:userInfoUId)',
        {
          replacements: {
            userInfoUId,
          },
          type: sequelize.QueryTypes.RAW,
        }
      );

      if (redis) {
        redis.set(
          `user:program:read:${userInfoUId}`,
          JSON.stringify(programIds)
        );
      }
    } catch (error) {
      throw new InternalError(error);
    }
  }

  return programIds.map((row) => row.id);
}

async function projectAccessWithRead(sequelize, redis, userInfoUId) {
  let projectIds;
  let cacheResults;

  if (redis) {
    cacheResults = await redis.get(`user:project:read:${userInfoUId}`);
  }

  if (cacheResults) {
    projectIds = JSON.parse(cacheResults);
  } else {
    try {
      [projectIds] = await sequelize.query(
        'Select * FROM fn_projectAccessWithRead(:userInfoUId)',
        {
          replacements: {
            userInfoUId,
          },
          type: sequelize.QueryTypes.RAW,
        }
      );

      if (redis) {
        redis.set(
          `user:project:read:${userInfoUId}`,
          JSON.stringify(projectIds)
        );
      }
    } catch (error) {
      throw new InternalError(error);
    }
  }

  return projectIds.map((row) => row.id);
}

/**
 * Middleware to check user authorization to an GET endpoint when roles are: ProgramEditor, ProgramViewer,ProjectEditor, or ProjectViewer.
 * @param {object} params
 * @param {Sequelize} params.sequelize Sequelize instance
 * @param {RedisClientType} params.redis Redis client instance
 * @param {function} params.getIds Function to return array of project or program ids
 * @param {function} params.getLevel Function to return level: "PROGRAM" or "PROJECT"
 * @return {AzureFunction}
 */
module.exports = function readGuard({
  sequelize,
  redis,
  getIds = () => [],
  getLevel = () => null,
}) {
  return async (ctx, req) => {
    const { userInfoUId, roles } = ctx;

    const programAndProjectRoles = roles.filter((r) =>
      rolesToCheck.find((role) => role.toLowerCase() === r.toLowerCase())
    );

    if (programAndProjectRoles.length === 0) {
      return;
    }

    const ids = getIds(ctx, req) ?? [];
    const level = getLevel(ctx, req);
    const idsToCheck = ids.filter((id) => !!id);

    if (!userInfoUId || !idsToCheck.length || !level) {
      throw new ForbiddenError('No resource provided');
    }

    let result = [];

    try {
      if (level === IDS_LEVEL.Program) {
        result = await programAccessWithRead(sequelize, redis, userInfoUId);
      } else {
        result = await projectAccessWithRead(sequelize, redis, userInfoUId);
      }
    } catch (error) {
      throw new InternalError(error);
    }

    const resultToCheck = result.filter((id) => !!id);

    if (!resultToCheck || !resultToCheck.length) {
      throw new ForbiddenError(
        'User does not have access to any records of this type.'
      );
    }

    const userCanViewAllIds = isSubsetOf(
      idsToCheck.map((id) => id.toLowerCase()),
      resultToCheck.map((r) => r.toLowerCase())
    );

    if (!userCanViewAllIds) {
      throw new ForbiddenError('User does not have access to all records.');
    }
  };
};

