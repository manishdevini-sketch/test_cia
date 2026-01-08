const {
  API_ROLES,
  BadRequestError,
  clientRecordGuard,
  CustomError,
  HttpStatusCodes,
  InternalError,
  middleware,
  routeGuard,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common')
const { updateCiCommSgNotificationStatus } = require('../controller/FileDownloadController')
const { ERROR_MESSAGE } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const schema = require('./schema')
const { requestValidation } = require('@senacor/azure-function-middleware')

const handler = async function (context, req) {
  try {
    const { projectId, fileProcessingDetailId, topic } = req.body
    const data = await updateCiCommSgNotificationStatus(projectId, fileProcessingDetailId, topic)
    context.res = {
      status: HttpStatusCodes.OK,
      body: {
        success:true,
        data,
      } 
    }
  } catch (error) {
    if (error?.status) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      })
    }else{
      throw new InternalError(error.message)
    }   
  }
}

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,
      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
    ]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.body,
      transformErrorMessage: (message) => {
        if (message?.includes?.('required')) {
          throw new CustomError(message, 400, {
            success: false,
            error: message,
          })
        } else if (
          message?.includes?.(ERROR_MESSAGE.MUST_BE_VALID) ||
          message?.includes?.('cannot') ||
          message?.includes?.('dropdown') ||
          message?.includes?.(ERROR_MESSAGE.MUST_MATCH_PATTERN)
        ) {
          throw new CustomError(message, HttpStatusCodes.UNPROCESSABLE_ENTITY, {
            success: false,
            error: message,
          })
        }

        throw new BadRequestError(message)
      },
    }),
    clientRecordGuard(async (_ctx, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.body.projectId)
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
