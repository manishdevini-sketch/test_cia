const { ForbiddenError, InternalError } = require("@cp/common");
const { getUserRole } = require("../controller/CommonUtilsController");
const { roles } = require("../config/constant");

async function auth(ctx) {
  if (ctx.email === undefined) {
    throw new ForbiddenError();
  }

  let roles;

  try {
    roles = await getUserRole(ctx.email);
  } catch (error) {
    throw new InternalError(error);
  }

  if (roles.length === 0) {
    throw new ForbiddenError();
  }

  ctx.roles = roles;
  ctx.userInfoUId = roles[0].UserInfoUId;
}

/* function to authenticate user role
 * @param {*} context obj
 * @returns user roles
 */
async function clientAdminAuthenticator(ctx) {
  if (ctx.email === undefined) {
    throw new ForbiddenError();
  }

  let userRoles;
  try {
    userRoles = await getUserRole(ctx.email);
  } catch (error) {
    throw new InternalError(error);
  }

  if (
    !(
      userRoles.length > 0 &&
      userRoles[0].MasterListItemId === roles.CLIENT_ADMIN
    )
  ) {
    throw new ForbiddenError();
  }

  ctx.roles = userRoles;
}

module.exports = {
  auth,
  clientAdminAuthenticator,
};
