const {
    API_ROLES,
    BadRequestError,
    clientRecordGuard,
    CustomError,
    HttpStatusCodes,
    InternalError,
    middleware,
    routeGuard,
    retrieveClientUIdFromProjectUId,
    customJoi
  } = require('@cp/common')
  const { fileStatus } = require('../controller/FileDownloadController')
  const {  ERROR_MESSAGE } = require('../config/constant')
  const constant = require('../config/constant')
  const sequelize = require('../config/database')
  const { redis } = require('../redis')
  const { requestValidation } = require('@senacor/azure-function-middleware')
  
  const handler = async function (context, req) {
    try {
        const {projectId} = req.query
      const file = await fileStatus(projectId, context.userInfoUId)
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
      projectId: customJoi.string().guid({ version: 'uuidv4' }).required().messages({
              'any.required': 'projectId' + constant.joiErrMsg.requiredField,
              'string.guid': 'projectId' + constant.joiErrMsg.validGuid,
              'string.empty': 'projectId' + constant.joiErrMsg.empty,
            }),
      topic: customJoi.string()
       .valid('STAKEHOLDER')
      .required().messages({
        'any.required': 'topic' + constant.joiErrMsg.requiredField,
        'string.empty': 'topic' + constant.joiErrMsg.empty,
         'any.only': 'topic should be STAKEHOLDER',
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
      clientRecordGuard(async (_ctx, req) => {
        return retrieveClientUIdFromProjectUId(sequelize, req.query.projectId)
      }),
    ],
    handler,
    [],
    sequelize,
    redis
  )
  