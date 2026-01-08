const {
    getClientsByUserIdV3,
} = require('../controller/GetClientsDetailController')
const {
  middleware,
  InternalError,
  API_ROLES,
  routeGuard,
} = require('@cp/common')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const handler = async function (context, req) {
  try {
    const result = await getClientsByUserIdV3(context.userInfoUId)
    context.res.body = {
      success: true,
      data: result,
    }
  } catch (error) {
    throw new InternalError(error.message)
  }
}

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
      API_ROLES.OrganizationEditor,
      API_ROLES.OrganizationViewer,
      API_ROLES.ProgramEditor,
      API_ROLES.ProgramViewer,
      API_ROLES.ProjectEditor,
      API_ROLES.ProjectViewer,
    ]),
  ],
  handler,
  [],
  sequelize,
  redis
)
