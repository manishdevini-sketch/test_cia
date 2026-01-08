const {
    fileDownload,
    insertBulkDownloadHistory,
  } = require('../controller/ChangeImpactErrorFiledownloadController.js')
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
  
  const contentTypeFile = async (ctx, res) => {
    const { projectName } = ctx.req
    if (Buffer.isBuffer(ctx.res.body)) {
      const filename = `ChangeImpacts_${projectName}.xlsm`
      ctx.res.headers = {
        'Content-Type': 'application/vnd.ms-excel',
        'Content-Disposition': `attachment; filename=${filename}`,
      }
    }
  }
  const handler = async function (context, req) {
    context.log.info('Getting Change Impact template data request.')
    try {
      const { fileProcessingDetailUId } = context.req.query
  
      const query = `select * from CIFileProcessingDetail where FileProcessingDetailUId='${fileProcessingDetailUId}'`
      const fileProcessingDetail = await mssqlDB.executeQuery(query);
  
      if (!fileProcessingDetail || fileProcessingDetail.length === 0) {
        throw new DataNotFound('ProgramId does not exist in DB')
      }
  
      const projectId = fileProcessingDetail[0]?.ProjectUId
      const clientId = fileProcessingDetail[0]?.ClientUId
  
      const query1 = `select name from project where projectuid='${projectId}' and rowstatusuid='00100000-0000-0000-0000-000000000000'`;
      let projectName = await mssqlDB.executeQuery(query1);
      const query2 = `select ErrorFileName from ChangeImpactBulkUploadError where FileProcessingDetailUId = '${fileProcessingDetailUId}'`;
      let errorFileNameQueryData = await mssqlDB.executeQuery(query2);
      const errorFileName = errorFileNameQueryData[0]?.ErrorFileName
      projectName = projectName[0]?.name
      context.req.projectName = projectName
      const userInfoUid = context.userInfoUId
      const id = projectId
      const response = await fileDownload(errorFileName,
        context
      )
      await insertBulkDownloadHistory(context, id, userInfoUid)
  
      context.res.body = response
    } catch (error) {
      if (error.status == 404) {
        throw new DataNotFound('ProgramId does not exist in DB')
      }
      if (error.status == 403) {
        throw new ForbiddenError('Client is different')
      }
      if (error.status === 422) {
        throw new CustomError(error.body, error.status, {
          success: false,
          error: error.body.error,
        })
      }
      throw new InternalError(error.message)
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
    [contentTypeFile],
    sequelize,
    redis
  )
  
  // Export contentTypeFile for unit testing
  module.exports.contentTypeFile = contentTypeFile
  