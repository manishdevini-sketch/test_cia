  const {
    middleware,
    InternalError,
    BadRequestError,
    CustomError,
    DataNotFound,
    InvalidParamError,
    API_ROLES,
    readGuard,
    routeGuard,
    ForbiddenError,
  } = require('@cp/common')
  const { requestValidation } = require('@senacor/azure-function-middleware')
  const joi = require('joi')
  const constant = require('../config/constant')
  const sequelize = require('../config/database')
  const { redis } = require('../redis')
  const mssqlDB = require('../config/mssqldatabase');
  
  const handler = async function (context, req) {
    try {
      const { fileProcessingDetailUId } = context.req.query
  
      const query = `select * from ChangeImpactBulkUploadError where FileProcessingDetailUId='${fileProcessingDetailUId}'`
      const dataErrorResponse = await mssqlDB.executeQuery(query); 
        if (dataErrorResponse[0]?.ErrorResponse){
      context.res.body =  {
        success: true,
        data: {
            fileProcessingDetailId: dataErrorResponse[0]?.FileProcessingDetailUId,
            errorFileName: dataErrorResponse[0]?.ErrorFileName,
            error : JSON.parse(dataErrorResponse[0]?.ErrorResponse)
        },
      }
    }
    else {
        throw new CustomError('No Record Found for this FileProcessingdetailId', 422, {
            success: false,
            error: 'No Record Found for this FileProcessingdetailId',
          })
    }
    } catch (error) {
        if (error.status) {
            throw new CustomError(error.message, error.status, error.body)
          }
          throw new InternalError(error)
    }
  }
  
  const querySchemas = joi.object().keys({
    fileProcessingDetailUId: joi.string().guid({ version: 'uuidv4' }).required(),
  })
  
  module.exports = middleware(
    [
      routeGuard([
        API_ROLES.EnterpriseAdminEditor,
        API_ROLES.OrganizationEditor,
        API_ROLES.ProgramEditor,
        API_ROLES.ProjectEditor,
      ]),
      requestValidation(querySchemas, {
        extractValidationContentFromRequest: (context, req) => {
          return req.query
        },
        transformErrorMessage: (message) => {
          if (
            typeof message === 'string' &&
            (message.includes(constant.ERROR_MESSAGE.NOT_ALLOWED) ||
              message.includes(constant.ERROR_MESSAGE.IS_REQUIRED))
          ) {
            throw new BadRequestError(message)
          } else {
            throw new InvalidParamError(message)
          }
        },
      }),
      readGuard({
        sequelize,
        redis,
        getIds: (ctx, req) => [req.query.fileProcessingDetailUId],
      }),
    ],
    handler,
    [],
    sequelize,
    redis
  )
  
  