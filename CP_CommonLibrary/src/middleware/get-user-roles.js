const ForbiddenError = require('../errors/forbidden');
const InternalError = require('../errors/internal');

/**
 * Middleware to get user roles and client id from the database by email
 * @param {object} params
 * @param {InvocationContext} params.email User email
 * @param {Sequelize} params.sequelize Sequelize instance
 * @param {RedisClientType} params.redis Redis client instance
 * @param {number} params.ttlSeconds Cache TTL in seconds
 * @return {Promise<object[]>} Array of user roles
 */
module.exports = async function getUserRoles({ email, sequelize, redis }) {
  if (!email) {
    throw new ForbiddenError('Invalid email provided');
  }

  if (!sequelize) {
    throw new InternalError('Invalid sequelize instance provided');
  }

  let roles;

  if (redis) {
    roles = await redis.get(`user:email:${email}`);
  }

  if (roles) {
    roles = JSON.parse(roles);
  } else {
    try {
      roles = await getUserRolesByEmail(sequelize, email);

      if (redis) {
        redis.set(`user:email:${email}`, JSON.stringify(roles));
      }
    } catch (error) {
      throw new InternalError(error);
    }
  }

  return roles;
};

const getUserRolesByEmail = async (sequelize, email) => {
  const [result] = await sequelize.query(
    'EXEC [usp_getrolesbyemailId] @EmailId=:email',
    {
      replacements: {
        email,
      },
      type: sequelize.QueryTypes.RAW,
    }
  );

  return result;
};

