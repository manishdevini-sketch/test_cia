const { redis } = require('../redis')
const sequelize = require('../config/database')


const {
  middleware,
  CustomError,
  routeGuard,
  API_ROLES,
} = require('@cp/common')

/**
 * Handler function to clear the Redis cache.
 *
 * @param {Object} context - The context object provided by the Azure Functions runtime.
 * @param {Object} req - The HTTP request object.
 * @returns {Promise<void>} - A promise that resolves when the Redis cache is cleared.
 * @throws {CustomError} - Throws a custom error if clearing the Redis cache fails.
 */
const handler = async function (context, req) {
  try {
    await redis.flushAll(); 
    context.res.body = {
        success: true,
        data:'Redis cache cleared successfully!'
      }
  } catch (error) {
    console.log(`Error in clearing redis ${error.message}`)
    throw new CustomError(error.message, 500, {
      success: false,
      error: 'Failed to clear redis',
    })

  }
}


module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,
    ]),
  ],
  handler,
  [],
  sequelize,
  redis
)
