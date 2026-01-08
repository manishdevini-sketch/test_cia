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
const {
  bulkUploadDataV3,
} = require('../controller/BusinessProcessHierarchyController')
const { errorMsg, ERROR_MESSAGE, joiErrMsg } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const handler = async function (context, req) {
  try {
    const { fileName, clientId, fileProcessingDetailId } = req.body


    const {
      success,
      totalRecord,
      errorFileName,
      error
        } = await bulkUploadDataV3(
      fileName,
      clientId,
      context,
      fileProcessingDetailId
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
          totalRecord,
          errorFileName,
          error,
          fileProcessingDetailId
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
    if (error.status === HttpStatusCodes.INTERNAL_SERVER_ERROR) {
      throw new CustomError(error.body, error.status, {
        success: false,
        error: error.body.error || 'An error occurred.',
      })
    }
    throw new InternalError(error)
  }
}

const schema = Joi.object({
  fileName: Joi.string().disallow(null, '')
    .required()
    .messages({
      'any.required': 'FileName' + joiErrMsg.requiredField,
      'any.invalid': 'FileName' + joiErrMsg.mandatoryField,
    }),
  clientId: Joi.string().disallow(null, '')
  .guid({ version: 'uuidv4' }).required()
  .messages({
    'any.required': 'ClientId' + joiErrMsg.requiredField,
    'any.invalid': 'ClientId' + joiErrMsg.mandatoryField,
    'string.guid': 'ClientId' +joiErrMsg.invalidUId,
  }),
  fileProcessingDetailId: Joi
  .string()
  .disallow(null, '')
  .guid({ version: ['uuidv4'] })
  .required()
  .messages({
    'any.required': 'FileProcessingDetailId' + joiErrMsg.requiredField,
    'any.invalid': 'FileProcessingDetailId' + joiErrMsg.mandatoryField,
    'string.guid': 'FileProcessingDetailId' + joiErrMsg.invalidUId,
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
        } 
        else if (
          message.includes(ERROR_MESSAGE.MUST_BE_VALID) ||
          message.includes(ERROR_MESSAGE.NOT_ALLOWED_EMPTY) ||
          message.includes(ERROR_MESSAGE.INVERTED_PATTERN) ||
          message.includes(ERROR_MESSAGE.NOT_VALID) || 
          message.includes('characters')||
          message.includes(joiErrMsg.mandatoryField)||
          message.includes(joiErrMsg.duplicateValue)||
          message.includes(joiErrMsg.dropdownRequired)||
          message.includes(joiErrMsg.invalidUId)||
          message.includes(ERROR_MESSAGE.MATCH_FAILS)
        ) {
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