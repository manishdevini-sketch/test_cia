const {
  API_ROLES,
  clientRecordGuard,
  CustomError,
  HttpStatusCodes,
  InternalError,
  middleware,
  routeGuard,
} = require('@cp/common')
const Joi = require('joi')
const { requestValidation } = require('@senacor/azure-function-middleware')
const { bulkUploadDataV2 } = require('../controller/LanguageController')
const { errorMsg, ERROR_MESSAGE, joiErrMsg } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const handler = async function (context, req) {
  try {
    const { fileName, clientId } = req.body

    const {
      success,
      totalRecordToBeInserted,
      totalRecordInserted,
      totalFailedInserted,
      errorFileName,
    } = await bulkUploadDataV2(fileName, clientId, context.userInfoUId)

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
    throw new InternalError(error)
  }
}

const schema = Joi.object({
  fileName: Joi.string().disallow(null, '')
    .pattern(/^[^.]+\.(csv)$/)
    .required()
    .messages({
      'any.required': 'fileName' + joiErrMsg.requiredField,
      'any.invalid': 'fileName' + joiErrMsg.mandatoryField,
    }),
  clientId: Joi.string().disallow(null, '').guid({ version: 'uuidv4' }).required()
  .messages({
    'any.required': 'clientId' + joiErrMsg.requiredField,
    'any.invalid': 'clientId' + joiErrMsg.mandatoryField,
    'string.guid': 'clientId' +joiErrMsg.invalidUId,
  }),
}).required().messages({
  'any.required': joiErrMsg.requestBody + joiErrMsg.requiredField,
});

module.exports = middleware(
  [
    routeGuard([API_ROLES.EnterpriseAdminEditor]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.body,
      transformErrorMessage: (message) => {
        if (message?.includes('pattern')) {
          throw new CustomError(
            'File is not in CSV format!',
            HttpStatusCodes.UNPROCESSABLE_ENTITY,
            {
              success: false,
              error: errorMsg.FORMAT,
            }
          )
        } else if (
        message.includes(ERROR_MESSAGE.INVERTED_PATTERN) ||
        message.includes(joiErrMsg.mandatoryField)||
        message.includes(joiErrMsg.invalidUId)||
        message.includes(ERROR_MESSAGE.MATCH_FAILS)) {
          throw new CustomError(message, 422, { success: false, error: message });
        }

        throw new CustomError(message, 400, { success: false, error: message });
      },
    }),
    clientRecordGuard(async (_, req) => req.body.clientId),
  ],
  handler,
  [],
  sequelize,
  redis
)
