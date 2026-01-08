const { getFeedbacks } = require('../controller/UserFeedbackController')
const {
  middleware,
  InternalError,
  CustomError,
  API_ROLES,
  routeGuard,
} = require('@cp/common')
const { redis } = require('../redis')
const sequelize = require('../config/database')
const { errorMsg } = require('../config/constant')

const handler = async function (context, req) {
  const userInfoUId = context.userInfoUId
  const body = { userInfoUId }
  try {
    const data = await getFeedbacks(body)
    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      body: {
        success: true,
        data: data.length > 0 ? data : null,
      },
    }
  } catch (error) {
    if (
      error.name === 'SequelizeDatabaseError' ||
      error.name === 'RequestError'
    ) {
      throw new CustomError(errorMsg.MSG500, 500, {
        success: false,
        error: error.message,
      })
    }
    throw new InternalError(error)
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
      API_ROLES.ProjectViewer
    ]),
  ],
  handler,
  [],
  sequelize,
  redis
)
