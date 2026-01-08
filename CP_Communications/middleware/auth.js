const { ForbiddenError, InternalError } = require('@cp/common');
const { getUserRole } = require('../controller/CommonUtilsController');
const { checkUserRoleAccess } = require('../controller/AccessController');
const { roles } = require('../config/constant');

async function auth(ctx) {
  try {
    const roles = await getUserRole(ctx.email);
    if (roles.length === 0) {
      throw new ForbiddenError();
    }
    ctx.roles = roles;
  } catch (error) {
    if (error.status == 403) {
      throw new ForbiddenError();
    } else {
      throw new InternalError(error);
    }
  }
}
async function checkUsersRoleAccess(ctx) {
  const checkRoleExists = await checkUserRoleAccess(ctx, '', '');
  return { checkRoleExists };
}
async function clientAdminAuthenticator(ctx) {
  try {
    const userRoles = await getUserRole(ctx.email);

    if (
      !(
        userRoles.length > 0 &&
        userRoles[0].MasterListItemId === roles.CLIENT_ADMIN
      ) ||
      userRoles.length == 0
    ) {
      throw new ForbiddenError();
    }
    ctx.roles = userRoles;
  } catch (error) {
    if (error.status == 403) {
      throw new ForbiddenError();
    } else {
      throw new InternalError(error);
    }
  }
}
module.exports = { auth, checkUsersRoleAccess, clientAdminAuthenticator };
