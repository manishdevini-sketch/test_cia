const { ForbiddenError, InternalError } = require('../errors');
const { API_ROLES, IDS_LEVEL } = require('../enum');
const isSubsetOf = require('../auth-utils/is-subset-of');
const rolesToCheck = [
  API_ROLES.ProgramEditor,
  API_ROLES.ProgramViewer,
  API_ROLES.ProjectEditor,
  API_ROLES.ProjectViewer,
];

async function programAccessWithWrite(sequelize, redis, userInfoUId) {
  let programIds;
  let cacheResults;

  if (redis) {
    cacheResults = await redis.get(`user:program:write:${userInfoUId}`);
  }

  if (cacheResults) {
    programIds = JSON.parse(cacheResults);
  } else {
    try {
      [programIds] = await sequelize.query(
        'Select * FROM fn_programAccessWithWrite(:userInfoUId)',
        {
          replacements: {
            userInfoUId,
          },
          type: sequelize.QueryTypes.RAW,
        }
      );

      if (redis) {
        redis.set(
          `user:program:write:${userInfoUId}`,
          JSON.stringify(programIds)
        );
      }
    } catch (error) {
      throw new InternalError(error);
    }
  }

  return programIds.map((row) => row.id);
}

async function projectAccessWithWrite(sequelize, redis, userInfoUId) {
  let projectIds;
  let cacheResults;

  if (redis) {
    cacheResults = await redis.get(`user:project:write:${userInfoUId}`);
  }

  if (cacheResults) {
    projectIds = JSON.parse(cacheResults);
  } else {
    try {
      [projectIds] = await sequelize.query(
        'Select * FROM fn_projectAccessWithWrite(:userInfoUId)',
        {
          replacements: {
            userInfoUId,
          },
          type: sequelize.QueryTypes.RAW,
        }
      );

      if (redis) {
        redis.set(
          `user:project:write:${userInfoUId}`,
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
 * Middleware to check user authorization to POST/PATCH/DELETE endpoints when roles are: ProgramEditor, ProgramViewer,ProjectEditor, or ProjectViewer.
 * @param {object} params
 * @param {Sequelize} params.sequelize Sequelize instance
 * @param {RedisClientType} params.redis Redis client instance
 * @param {function} params.getIds Function to return array of project or program ids
 * @param {function} params.getLevel Function to return level: "PROGRAM" or "PROJECT"
 * @return {AzureFunction}
 */
module.exports = function writeGuard({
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
    let level = getLevel(ctx, req);
    let idsToCheck = ids.filter((id) => !!id);
    const programRoles = [API_ROLES.ProgramEditor, API_ROLES.ProgramViewer];
    const projectRoles = [API_ROLES.ProjectEditor, API_ROLES.ProjectViewer];
    const role = roles.find(r => programRoles.includes(r) || projectRoles.includes(r));

 
    if (role && ids.length == 0) {
    const isProgram = programRoles.includes(role);
 
 
      const query = isProgram
        ? `select distinct programuid from userinfo as us
    join userrolemap as up
    on us.userinfouid=up.userinfouid
    join userprogrammap as upp
    on up.userrolemapuid = upp.userrolemapuid
    where us.UserInfoUId='${userInfoUId}'
    and us.rowstatusuid='00100000-0000-0000-0000-000000000000'
    and up.rowstatusuid='00100000-0000-0000-0000-000000000000'
    and upp.rowstatusuid='00100000-0000-0000-0000-000000000000'`  
        : `select distinct projectuid from userinfo as us
    join userrolemap as up
    on us.userinfouid=up.userinfouid
    join userprojectmap as upp
    on up.userrolemapuid = upp.userrolemapuid
    where us.UserInfoUId='${userInfoUId}'
    and us.rowstatusuid='00100000-0000-0000-0000-000000000000'
    and up.rowstatusuid='00100000-0000-0000-0000-000000000000'
    and upp.rowstatusuid='00100000-0000-0000-0000-000000000000'`;
      
      [idsToCheck] = await sequelize.query(query);
      idsToCheck = idsToCheck.map(id => isProgram ? id.programuid : id.projectuid);

      level = isProgram ? IDS_LEVEL.Program : IDS_LEVEL.Project;
    }
 
 
    if (!userInfoUId || !idsToCheck.length || !level) {
      throw new ForbiddenError('No resource data provided');
    }

    let result = [];

    try {
      if (level === IDS_LEVEL.Program) {
        result = await programAccessWithWrite(sequelize, redis, userInfoUId);
      } else {
        result = await projectAccessWithWrite(sequelize, redis, userInfoUId);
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

    const userCanWriteAllIds = isSubsetOf(
      idsToCheck.map((id) => id.toLowerCase()),
      resultToCheck.map((r) => r.toLowerCase())
    );

    if (!userCanWriteAllIds) {
      throw new ForbiddenError('User does not have access to all records.');
    }
  };
};
