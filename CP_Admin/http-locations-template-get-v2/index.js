const {
    getLocationsDownloadData,
    templateExportv2,
  } = require('../controller/LocationsController')
  const {
    middleware,
    InternalError,
    BadRequestError,
    DataNotFound,
    InvalidParamError,
    API_ROLES,
    clientRecordGuard,
    routeGuard,
  } = require('@cp/common')
  const { requestValidation } = require('@senacor/azure-function-middleware')
  const joi = require('joi')
  const Constant = require('../config/constant')
  const sequelize = require('../config/database')
  const { redis } = require('../redis')
  const { ForbiddenError } = require('@cp/common/src/errors')
  
   const contentTypeFile = async (context, res) => {
    const { queryType, clientId } = context.req.query
    if ( Buffer.isBuffer(context.res.body)) {
      const clientName =
        await sequelize.query(`select name from client where clientuid='${clientId}' 
      and rowstatusuid='00100000-0000-0000-0000-000000000000'`)
      const filename = `${Constant.LocationsTemplateNameDownload.split('.')[0]}_${clientName[0][0].name?.replace(
        / /g,
        ''
      )}.xlsm`
      if (queryType === Constant.TEMPLATE_QUERY_TYPE.EXCEL) {
        context.res.headers = {
          'Content-Type': 'application/vnd.ms-excel',
          'Content-Disposition': `attachment; filename=${filename}`,
        }
      }
    }
  }
  
  const handler = async function (context, req) {
    try {
      const userInfoUId = context.userInfoUId
      const { queryType, clientId } = context.req.query
  
      if (queryType === Constant.TEMPLATE_QUERY_TYPE.EXCEL) {
        const response = await templateExportv2({ clientId, userInfoUId })
        context.res.body = response.fileBuffer
      } else {
        const response = await getLocationsDownloadData(clientId, userInfoUId)
        context.res.body = {
          success: true,
          data: response,
        }
      }
    } catch (error) {
      if (error.status == 404) {
        throw new DataNotFound('Id does not exist in DB')
      }
      if (error.status == 403) {
        throw new ForbiddenError('Client does not exist')
      }
      throw new InternalError(error.message)
    }
  }
  
  const querySchemas = joi.object().keys({
    queryType: joi
      .string()
      .optional()
      .valid(...Object.values(Constant.TEMPLATE_QUERY_TYPE))
      .default(Constant.TEMPLATE_QUERY_TYPE.RAW),
    clientId: joi
      .string()
      .guid({ version: 'uuidv4' })
      .optional()
      .when('queryType', {
        is: joi.equal(Constant.TEMPLATE_QUERY_TYPE.EXCEL),
        then: joi.required(),
      }),
  })
  
  module.exports = middleware(
    [
      routeGuard([
        API_ROLES.EnterpriseAdminEditor,
        API_ROLES.EnterpriseAdminViewer,
      ]),
      requestValidation(querySchemas, {
        extractValidationContentFromRequest: (context, req) => {
          return req.query
        },
        transformErrorMessage: (message) => {
          if (
            typeof message === 'string' &&
            (message.includes(Constant.ERROR_MESSAGE.NOT_ALLOWED) ||
              message.includes(Constant.ERROR_MESSAGE.IS_REQUIRED))
          ) {
            throw new BadRequestError(message)
          } else {
            throw new InvalidParamError(message)
          }
        },
      }),
      clientRecordGuard(async (ctx, req) => {
        return Promise.resolve(req.query.clientId)
      }),
    ],
    handler,
    [contentTypeFile],
    sequelize,
    redis
  )
  
  // Export contentTypeFile for testing
  module.exports.contentTypeFile = contentTypeFile;
  