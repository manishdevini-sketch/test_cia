const { createFeedback } = require('../controller/UserFeedbackController')
const {
  middleware,
  InternalError,
  CustomError,
  API_ROLES,
  routeGuard,
  clientRecordGuard,
} = require('@cp/common')
const { redis } = require('../redis')
const sequelize = require('../config/database')
const { requestValidation } = require('@senacor/azure-function-middleware')
const schema = require('./schema')
const { errorMsg } = require('../config/constant')

const handler = async function (context, req) {
  try {
    const data = req.body
    const userInfoUId = context.userInfoUId
    await createFeedback({ ...data, UserInfoUId: userInfoUId })
    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      body: {
        success: true,
        error: null,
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
      API_ROLES.Developer,
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
      API_ROLES.OrganizationEditor,
      API_ROLES.OrganizationViewer,
      API_ROLES.ProgramEditor,
      API_ROLES.ProgramViewer,
      API_ROLES.ProjectEditor,
      API_ROLES.ProjectViewer
    ]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.body,
      transformErrorMessage: (message) => {
        throw new CustomError(message, 400, { success: false, error: message })
      },
    }),
    clientRecordGuard(async (ctx, req) => req.body.clientId),
  ],
  handler,
  [],
  sequelize,
  redis
)
