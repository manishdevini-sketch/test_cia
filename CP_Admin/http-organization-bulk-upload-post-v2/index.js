const { validatePayloadOrg } = require('../middleware/OrganizationSchema')
const {
  middleware,
  InternalError,
  CustomError,
  API_ROLES,
  clientRecordGuard,
  routeGuard,
  HttpStatusCodes,
} = require('@cp/common')
const {
  organizationBulkUploadData,
} = require('../controller/OrganizationController_v2')
const { errorMsg, joiErrMsg , ERROR_MESSAGE} = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const handler = async function (context, req) {
  try {
    const { fileName, clientId } = req.body

    const {
      success,
      totalRecordToBeInserted,
      totalRecordInserted,
      totalFailedInserted,
      errorFileName,
    } = await organizationBulkUploadData(
      fileName,
      clientId,
      context.userInfoUId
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
  fileName: joi.string().required()
  .pattern(/^[^.]+\.(csv)$/)
  .disallow(null, '')
  .messages({
    'any.required': 'FileName' + joiErrMsg.requiredField,
    'any.invalid': 'FileName' + joiErrMsg.mandatoryField,
  }),
  clientId: joi
    .string().disallow(null, '')
    .guid({ version: ['uuidv4'] })
    .required()
    .messages({
      'any.required': 'ClientId' + joiErrMsg.requiredField,
      'any.invalid': 'ClientId' + joiErrMsg.mandatoryField,
      'string.guid': 'ClientId' +joiErrMsg.invalidUId,
    }),
})
.required().messages({
  'any.required': joiErrMsg.requestBody+ joiErrMsg.requiredField,
});


module.exports = middleware(
  [
    routeGuard([API_ROLES.EnterpriseAdminEditor]),    
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.body,
      transformErrorMessage: (message) => {
        if (
          message.includes(joiErrMsg.mandatoryField)||
          message.includes(joiErrMsg.invalidUId)
        ) {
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
    validatePayloadOrg,   
    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(req.body.clientId)
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
