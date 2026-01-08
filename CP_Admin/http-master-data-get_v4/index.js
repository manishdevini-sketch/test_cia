const {  getReferenceDataV4 } = require('../controller/ReferenceDataController')
const {
  middleware,
  CustomError,
  InternalError,
  BadRequestError,
  InvalidParamError,
  API_ROLES,
  clientRecordGuard,
  readGuard,
  routeGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const schema = require('./schema')
const { ERROR_MESSAGE,levels } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const handler = async function (context, req) {
  context.log.info(
    'Getting referenced data for selected HTTP trigger function processed a request.'
  )
  try {
    const { id, clientId, level } = req.query
    const response = await getReferenceDataV4(id, clientId, level, context)
    context.res.body = {
      success: true,
      data: response,
    }
  } catch (error) {
    if (error.status)
      throw new CustomError(error.message, error.code, {
        success: false,
        error: error.message,
      })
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
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => {
        return { ...req.query }
      },
      transformErrorMessage: (message) => {
        if (message.includes(ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),

    clientRecordGuard(async (ctx, req) => req.query.clientId),
    clientRecordGuard(async (_ctx, req) => {
      const { level, id } = req.query
      if (level === levels.PROGRAM) {
        return retrieveClientUIdFromProgramUId(sequelize, id)
      } else if (level === levels.PROJECT) {
        return retrieveClientUIdFromProjectUId(sequelize, id)
      }
    }),
    
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.id],
      getLevel: (ctx, req) => req.query.level,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
