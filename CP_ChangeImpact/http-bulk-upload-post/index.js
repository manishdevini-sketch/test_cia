const { validatePayload } = require('../middleware/changeImpactSchema')
const {
  middleware,
  InternalError,
  CustomError,
  API_ROLES,
  clientRecordGuard,
  IDS_LEVEL,
  writeGuard,
  routeGuard,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common')
const { bulkUploadData } = require('../controller/ChangeImpactUploadController')
const { errorMsg, supportedMimeTypes } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { invalidateCITableCache } = require('../utils/invalidate-ci-table-cache')

const handler = async function (context, req) {
  try {
    context.log('JavaScript HTTP trigger function processed a request.')
    const contentType = req.headers['content-type']

    // Check if the content type is one of the supported types
    if (supportedMimeTypes.includes(contentType)) {
      const { fileName, clientId, projectId } = req.body

      const responseObj = await bulkUploadData(
        fileName,
        clientId,
        projectId,
        context.userInfoUId,
        context
      )

      if (responseObj?.message == 'Failed') {
        throw new CustomError(responseObj?.message, 422, {
          error: responseObj?.errorFileName,
        })
      }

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

      invalidateCITableCache(context, projectId)
    } else {
      const errorMessage = `Invalid content type: ${contentType}. Supported MIME types are: ${supportedMimeTypes.join(', ')}`
      throw new CustomError(errorMessage, 400, {
        error: errorMessage,
      })
    }
  } catch (error) {
    if (error.status === 400) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      })
    }
    if (error.statusCode === 404) {
      throw new CustomError(errorMsg.FILENOTFOUND, error.statusCode, {
        success: false,
        error: errorMsg.FILENOTFOUND,
      })
    }
    if (error.status === 422) {
      throw new CustomError(error.body, error.status, {
        success: false,
        error: error.body.error,
      })
    }
    throw new InternalError(error.message)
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
    validatePayload,
    clientRecordGuard(async (ctx, req) => req.body.clientId),
    clientRecordGuard(async (ctx, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.body.projectId)
    }),
    writeGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.body.projectId],
      getLevel: () => IDS_LEVEL.Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
