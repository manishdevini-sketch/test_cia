const {
  API_ROLES,
  BadRequestError,
  clientRecordGuard,
  CustomError,
  HttpStatusCodes,
  InternalError,
  middleware,
  routeGuard,
  writeGuard,
  retrieveClientUIdFromProjectUId
} = require('@cp/common')
const {
  bulkUploadDataV2,
} = require('../controller/StakeholderUploadController')
const { errorMsg, ERROR_MESSAGE } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const constant = require('../config/constant')
const joi = require('joi')
const { requestValidation } = require('@senacor/azure-function-middleware')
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
      context
    )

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

    invalidateCITableCache(context, projectId)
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

    throw new InternalError(error)
  }
}

const schema = joi
  .object({
    fileName: joi
      .string()
      .pattern(/^[^.]+\.(csv)$/)
      .required().messages({
        'any.required': 'fileName' + constant.joiErrMsg.requiredField,
        'string.base': 'fileName' + constant.joiErrMsg.mustBeString
      }),
    clientId: joi.string().guid({ version: 'uuidv4' }).required()
    .messages({
      'any.required': 'clientId' + constant.joiErrMsg.requiredField,
      'string.guid': 'clientId' + constant.joiErrMsg.validGuid,
      'string.empty': 'clientId' + constant.joiErrMsg.empty
    }),
    projectId: joi.string().guid({ version: 'uuidv4' }).required().messages({
      'any.required': 'projectId' + constant.joiErrMsg.requiredField,
      'string.guid': 'projectId' + constant.joiErrMsg.validGuid,
      'string.empty': 'projectId' + constant.joiErrMsg.empty
      }),
  })
  .required()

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
        if (message?.includes?.(ERROR_MESSAGE.MUST_MATCH_PATTERN) || message?.includes?.('security risk')  ) {
          throw new CustomError(
            errorMsg.FORMAT,
            HttpStatusCodes.UNPROCESSABLE_ENTITY,
            {
              success: false,
              error: errorMsg.FORMAT,
            }
          )
        } else if (message?.includes?.(ERROR_MESSAGE.MUST_BE_VALID) ||
        message?.includes?.('cannot') ) {
          throw new CustomError(
            message,
            HttpStatusCodes.UNPROCESSABLE_ENTITY,
            {
              success: false,
              error: message,
            }
          )
        } else if(message?.includes?.('required'))
          {
            throw new CustomError(message,400,{
              sucess:false,
              error:message
            })
          }

        throw new BadRequestError(message)
      },
    }),
    clientRecordGuard(async (_ctx, req) => req.body.clientId),
    clientRecordGuard(async (_ctx, req) => {
      return retrieveClientUIdFromProjectUId(
          sequelize,
          req.body.projectId
      )
  }),
    writeGuard({
      sequelize,
      redis,
      getIds: (_ctx, req) => [req.body.projectId],
      getLevel: (_ctx, _req) => constant.Ids_Level_Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
