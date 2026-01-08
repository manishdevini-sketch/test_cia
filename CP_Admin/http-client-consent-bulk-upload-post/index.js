const {
  middleware,
  InternalError,
  CustomError,
  HttpStatusCodes,
  routeGuard,
  API_ROLES,
} = require('@cp/common')
const { clientConsentBulkUploadData } = require('../controller/ClientConsentController')
const { errorMsg, joiErrMsg , ERROR_MESSAGE } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const handler = async function (context, req) {
  try {
    const { fileName,fileProcessingDetailId } = req.body
    const {
      success,
      totalRecord,
      errorFileName,
      error
        } = await clientConsentBulkUploadData(
      fileName,
      context.userInfoUId,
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
        data :{
          totalRecord,
          errorFileName,
          error,
          fileProcessingDetailId
        }
      },
    }
  } catch (error) {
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
    throw new InternalError(error)
  }
}
const schema = joi
  .object({
    fileName: joi.string().required()
      .disallow(null, '')
      // .pattern(/^[^.]+\.(csv)$/)
      .messages({
        'any.required': 'FileName' + joiErrMsg.requiredField,
        'any.invalid': 'FileName' + joiErrMsg.mandatoryField,
      }),
      fileProcessingDetailId: joi
      .string()
      .disallow(null, '')
      .guid({ version: ['uuidv4'] })
      .required()
      .messages({
        'any.required': 'FileProcessingDetailId' + joiErrMsg.requiredField,
        'any.invalid': 'FileProcessingDetailId' + joiErrMsg.mandatoryField,
        'string.guid': 'FileProcessingDetailId' + joiErrMsg.invalidUId,
      }),
  })
  .required().messages({
    'any.required': joiErrMsg.requestBody + joiErrMsg.requiredField,
  });

module.exports = middleware(
  [   
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
    ]), 
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.body,
      transformErrorMessage: (message) => {         
        if (message.includes(joiErrMsg.mandatoryField)) {
          throw new CustomError(message, 422, { success: false, error: message });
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
        throw new CustomError(message, 400, { success: false, error: message });
      },
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)