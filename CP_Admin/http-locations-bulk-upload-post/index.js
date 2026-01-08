const {
  API_ROLES,
  BadRequestError,
  clientRecordGuard,
  CustomError,
  HttpStatusCodes,
  InternalError,
  InvalidParamError,
  middleware,
  routeGuard,
} = require('@cp/common')
const Joi = require('joi')
const { requestValidation } = require('@senacor/azure-function-middleware')
const { bulkUploadData } = require('../controller/LocationsController')
const { errorMsg, ERROR_MESSAGE, joiErrMsg } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const handler = async function (context, req) {
  try {
    const { userInfoUId } = context
    const { fileName, clientId } = req.body

    const {
      success,
      totalRecordToBeInserted,
      totalRecordInserted,
      totalFailedInserted,
      errorFileName,
    } = await bulkUploadData(fileName, clientId, userInfoUId)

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
    if (error.status == 422) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      })
    }
    if (error.statusCode === HttpStatusCodes.NOT_FOUND) {
      throw new CustomError(errorMsg.FILENOTFOUND, error.statusCode, {
        success: false,
        error: errorMsg.FILENOTFOUND,
      })
    }
    throw new InternalError(error)
  }
}

const schema = Joi.object({
  fileName: Joi.string()
    .pattern(/^[^.]+\.(csv)$/)
    .required(),
  clientId: Joi.string().guid({ version: 'uuidv4' }).required(),
}).required()

module.exports = middleware(
  [
    routeGuard([API_ROLES.EnterpriseAdminEditor]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.body,
      transformErrorMessage: (message) => {
        if (
          message.includes(ERROR_MESSAGE.MUST_BE_VALID) ||
          message.includes(joiErrMsg.invalidUId) ||
          message.includes(joiErrMsg.mandatoryFieldForUpload)
        ) {
          throw new CustomError(message, HttpStatusCodes.UNPROCESSABLE_ENTITY, {
            success: false,
            error: message,
          })
        }
        if (message?.includes?.(ERROR_MESSAGE.MUST_MATCH_PATTERN)) {
          throw new CustomError(
            errorMsg.FORMAT,
            HttpStatusCodes.UNPROCESSABLE_ENTITY,
            {
              success: false,
              error: errorMsg.FORMAT,
            }
          )
        }
        if (message.includes(ERROR_MESSAGE.IS_REQUIRED)) {
          throw new BadRequestError(message)
        }
        throw new InvalidParamError(message)
      },
    }),
    clientRecordGuard(async (_, req) => req.body.clientId),
  ],
  handler,
  [],
  sequelize,
  redis
)
