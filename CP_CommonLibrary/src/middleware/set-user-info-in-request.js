const getUserRoles = require('./get-user-roles');
const ForbiddenError = require('../errors/forbidden');

/**
 * Middleware to set clientUId and userInfoUId in the request context and params
 * @param {object} params
 * @param {Sequelize} params.sequelize Sequelize instance
 * @param {RedisClientType} params.redis Redis client instance
 * @return {AzureFunction}
 */
module.exports = function setUserInfoInRequest({ sequelize, redis }) {
  return async (ctx, req) => {
    const { email } = ctx;
    const roles = await getUserRoles({ email, sequelize, redis });

    if (!roles || roles.length === 0) {
      throw new ForbiddenError('User has no roles assigned');
    }

    ctx.userInfoUId = roles[0].UserInfoUId;
    ctx.clientUId = roles[0].ClientUId;
  };
};

