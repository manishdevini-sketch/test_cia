const { API_ROLES } = require('../enum');
const ForbiddenError = require('../errors/forbidden');

/**
 * Middleware to validate a set of user roles (input) against user roles in the JWT
 * @param {string[]} userRoles Array of valid roles, as set in the constant named API_ROLES.
 * @return {AzureFunction}
 */
module.exports = function routeGuard(userRoles) {
  return async (ctx) => {
    const { roles } = ctx;

    if (!roles || roles.length === 0) {
      throw new ForbiddenError('No Roles assinged to user');
    }

    if (roles.includes(API_ROLES.Developer)) {
      return;
    }

    const validRoles = roles.filter((r) =>
      userRoles.find((role) => role.toLowerCase() === r.toLowerCase())
    );

    if (validRoles.length === 0) {
      throw new ForbiddenError('User role is not in the list of allowed roles');
    }
  };
};
