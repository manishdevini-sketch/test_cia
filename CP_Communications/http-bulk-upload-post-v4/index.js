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
    bulkUploadDataV4,
  } = require('../controller/CommunicationUploadController')
  const { errorMsg, ERROR_MESSAGE } = require('../config/constant')
  const sequelize = require('../config/database')
  const { redis } = require('../redis')
  const constant = require('../config/constant')
  const joi = require('joi')
  const { requestValidation } = require('@senacor/azure-function-middleware')
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache');
const { invalidateFilterMetadataCache } = require('../utils/invalidate-filter-meta-data-cache')
const { invalidateCommTemplateDownloadCache } = require('../utils/invalidate-comm-template-download-cache')
const {invalidateCommsTableCache} = require('../utils/invalidate-comms-table-cache')
  
  const handler = async function (context, req) {
    const { fileName, clientId, projectId,fileProcessingDetailId } = req.body
    try {  
  const result  = await bulkUploadDataV4(
      fileName,
      clientId,
      projectId,
      fileProcessingDetailId,
      context
    )

    
    await invalidateSHTableCache(clientId, projectId)
    await invalidateFilterMetadataCache(projectId)
    await invalidateCommTemplateDownloadCache(context, clientId, projectId)
    await invalidateCommsTableCache(context, projectId)

    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      status: result?.success
        ? HttpStatusCodes.OK
        : HttpStatusCodes.UNPROCESSABLE_ENTITY,
      body: {
        success: result?.success,
        data: {
          totalRecord: result?.totalRecord,
          errorFileName: result?.errorFileName,
          fileProcessingDetailId,
          clientId, projectId,
          error : result.error
        },
      },
    }
  } catch (error) {
    if (error.statusCode === HttpStatusCodes.NOT_FOUND) {
      throw new CustomError(errorMsg.FILENOTFOUND, error.statusCode, {
        success: false,
        error: {
          error: errorMsg.FILENOTFOUND,
          fileProcessingDetailId,
          clientId, projectId
        },
        })
      }
  
      if (error.status === HttpStatusCodes.UNPROCESSABLE_ENTITY && error?.body?.msg=="Communication does not exist in the project.") {
        throw new CustomError(error.body, error.status, {
          success: false,
          error: error.body.msg,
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
        // .pattern(/^[^.]+(?:\.[^.]+)*\.csv$/)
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
        fileProcessingDetailId: joi.string().guid({ version: 'uuidv4' }).required().messages({
          'any.required': 'fileProcessingDetailId' + constant.joiErrMsg.requiredField,
          'string.guid': 'fileProcessingDetailId' + constant.joiErrMsg.validGuid,
          'string.empty': 'fileProcessingDetailId' + constant.joiErrMsg.empty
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
  