const Joi = require('joi')
const { requestValidation } = require('@senacor/azure-function-middleware')
const {
  API_ROLES,
  BadRequestError,
  clientRecordGuard,
  CustomError,
  HttpStatusCodes,
  IDS_LEVEL,
  InternalError,
  InvalidParamError,
  middleware,
  routeGuard,
  writeGuard,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common')
const {
  bulkUploadDataV2,
} = require('../controller/ChangeImpactUploadController')
const { errorMsg, ERROR_MESSAGE, joiErrMsg } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { invalidateCITableCache } = require('../utils/invalidate-ci-table-cache')

const handler = async function (context, req) {
  try {
    const { fileName, clientId, projectId } = req.body

    const {
      success,
      totalRecordToBeInserted,
      totalRecordInserted,
      totalFailedInserted,
      errorFileName,
    } = await bulkUploadDataV2(
      fileName,
      clientId,
      projectId,
      context.userInfoUId,
      context
    )

    invalidateCITableCache(context, projectId)

    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      status: success
        ? HttpStatusCodes.OK
        : HttpStatusCodes.UNPROCESSABLE_ENTITY,
      body: {
        success,
        data: {
          totalRecordToBeInserted,
          totalRecordInserted,
          totalFailedInserted,
          errorFileName,
        },
      },
    }
  } catch (error) {
    if (error.statusCode === HttpStatusCodes.NOT_FOUND) {
      throw new CustomError(errorMsg.FILENOTFOUND, error.statusCode, {
        success: false,
        error: errorMsg.FILENOTFOUND,
      })
    }

    if (error.status === HttpStatusCodes.UNPROCESSABLE_ENTITY) {
      throw new CustomError(error.body, error.status, {
        success: false,
        error: error.body.error,
      })
    }

    throw new InternalError(error.message)
  }
}

const schema = Joi.object({
  fileName: Joi.string()
    .pattern(/^[^.]+(?:\.[^.]+)*\.csv$/)
    .required()
    .messages({
      'any.required': 'fileName' + joiErrMsg.requiredField,
    }),
  clientId: Joi.string()
    .guid({ version: 'uuidv4' })
    .required()
    .messages({
      'any.required': 'clientId' + joiErrMsg.requiredField,
      'string.guid': 'clientId' + joiErrMsg.validGuid,
      'string.base': 'clientId' + joiErrMsg.stringBase,
    }),
  projectId: Joi.string()
    .guid({ version: 'uuidv4' })
    .required()
    .messages({
      'any.required': 'projectId' + joiErrMsg.requiredField,
      'string.guid': 'projectId' + joiErrMsg.validGuid,
      'string.empty': 'projectId' + joiErrMsg.empty,
      'string.base': 'projectId' + joiErrMsg.stringBase,
    }),
}).required()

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
        if (message?.includes?.(ERROR_MESSAGE.MUST_MATCH_PATTERN)) {
          throw new CustomError(
            errorMsg.FORMAT,
            HttpStatusCodes.UNPROCESSABLE_ENTITY,
            {
              success: false,
              error: errorMsg.FORMAT,
            }
          )
        } else if (message?.includes?.(ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        }

        throw new BadRequestError(message)
      },
    }),
    clientRecordGuard(async (_, req) => req.body.clientId),
    clientRecordGuard(async (ctx, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.body.projectId)
    }),
    writeGuard({
      sequelize,
      redis,
      getIds: (_, req) => [req.body.projectId],
      getLevel: () => IDS_LEVEL.Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
