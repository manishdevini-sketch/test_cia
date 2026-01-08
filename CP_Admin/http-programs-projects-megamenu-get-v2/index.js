const { redis } = require('../redis')
const sequelize = require('../config/database')
const {
  getProgramProjectListForMegaMenuV2,
} = require('../controller/ProgramProjectListForMegaMenu')
const {
  middleware,
  InternalError,
  routeGuard,
  API_ROLES,
} = require('@cp/common')

const handler = async function (context, req) {
  try {
    const { userInfoUId } = context
    const result = await getProgramProjectListForMegaMenuV2(userInfoUId)
    context.res.body = {
      success: true,
      data: result,
    }
  } catch (err) {
    throw new InternalError(err.message)
  }
}

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.Developer,
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
      API_ROLES.OrganizationEditor,
      API_ROLES.OrganizationViewer
    ]),
  ],
  handler,
  [],
  sequelize,
  redis
)
