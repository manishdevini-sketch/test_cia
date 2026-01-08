const {
  API_ROLES,
  BadRequestError,
  clientRecordGuard,
  CustomError,
  HttpStatusCodes,
  InternalError,
  middleware,
  routeGuard,
  customJoi
} = require('@cp/common')
const { fileUploadStatus } = require('../controller/FileDownloadController')
const {  ERROR_MESSAGE } = require('../config/constant')
const constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { requestValidation } = require('@senacor/azure-function-middleware')

const handler = async function (context, req) {
  try {
    const {clientId, topic} = req.query
    const file = await fileUploadStatus(clientId, topic, context.userInfoUId)
    if(file?.status === 'Failed')
    {
      context.res.status = 422
      context.res.body = {
          success: true,
          data: file,
      }
    }else{
     
      context.res.body = {
          success: true,
          data: file,
      }
    }

  } catch (error) {
    if (error.statusCode) {
      throw new CustomError(error.message, error.statusCode, {
        success: false,
        error: error.message,
      })
    }
    throw new InternalError(error)
  }
}

const schema = customJoi.object().keys({
    clientId: customJoi.string().guid({ version: 'uuidv4' }).required().messages({
            'any.required': 'clientId' + constant.joiErrMsg.requiredField,
            'string.guid': 'clientId' + constant.joiErrMsg.validGuid,
            'string.empty': 'clientId' + constant.joiErrMsg.empty,
          }),
    topic: customJoi.string()
     .valid(...Object.values(constant.OptionsEnum.topic))
     .required().messages({
      'any.required': 'topic' + constant.joiErrMsg.requiredField,
      'string.empty': 'topic' + constant.joiErrMsg.empty,
      'any.only': constant.joiErrMsg.dropdown + 'topic',
      'any.invalid': 'topic' + constant.joiErrMsg.empty        
    })
})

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
        if (
          message?.includes?.(ERROR_MESSAGE.MUST_BE_VALID) ||
          message?.includes?.('cannot') ||
          message?.includes?.('should') ||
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
    clientRecordGuard(async (_ctx, req) => req.query.clientId),  
  ],
  handler,
  [],
  sequelize,
  redis
)
