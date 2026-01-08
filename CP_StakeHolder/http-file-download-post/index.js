const {
  API_ROLES,
  BadRequestError,
  CustomError,
  HttpStatusCodes,
  middleware,
  routeGuard,
  InternalError
} = require('@cp/common')
const {
  fileDownload,
  resMiddlewareToHandleFile,
} = require('../controller/FileDownloadController')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const schema = require('./schema')
const { requestValidation } = require('@senacor/azure-function-middleware')

const handler = async function (context, req) {
  try {
    const { fileName } = req.query
    const file = await fileDownload(fileName, context)
    context.res = {
      status: HttpStatusCodes.OK,
      body: file,
    }
    
  } catch (error) {
    if (error.status) {
      throw new CustomError(error.message, error.status, error.body)
    } else {
      throw new InternalError(error)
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
      extractValidationContentFromRequest: (_, req) => req.query,
      transformErrorMessage: (message) => {
        if(message?.includes?.('must be')) {
          throw new CustomError(message, 422, {
            success: false,
            error: message,
          })
        }

        throw new BadRequestError(message)
      },
    }),
  ],
  handler,
  [resMiddlewareToHandleFile],
  sequelize,
  redis
)
