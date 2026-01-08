const { userTemplateExport, insertUserinfoTemplateBulkDownloadHistory, getUserInfoData } = require('../controller/UserController')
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
const { ERROR_MESSAGE, UserInfoTemplateDownload, TEMPLATE_QUERY_TYPE, BulkHistoryType, TransactionType } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const moment = require('moment')

const contentTypeFile = async (context, res) => {
  const { queryType, clientId } = context.req.query

  if(Buffer.isBuffer(context.res.body)) {
    const clientName = await sequelize.query(`select name from client where clientuid='${clientId}' 
    and rowstatusuid='00100000-0000-0000-0000-000000000000'`)
    const timestamp = moment().format('DD-MMM-YYYY_HH-mm-ss')
    const filename = `${UserInfoTemplateDownload}_${clientName[0][0]?.name}_${timestamp}.xlsm`
    if (queryType === TEMPLATE_QUERY_TYPE.EXCEL) {
      context.res.headers = {
        'Content-Type': 'application/vnd.ms-excel',
        'Content-Disposition': `attachment; filename=${filename}`,
      }
    }
  }
}

const handler = async function (context, req) {
  try {
    const userInfoUId  = context.userInfoUId

    const { queryType, clientId } = context.req.query

    if (queryType === TEMPLATE_QUERY_TYPE.EXCEL) {
      const response = await userTemplateExport({ clientId, userInfoUId})
      await insertUserinfoTemplateBulkDownloadHistory(clientId, BulkHistoryType.User, TransactionType.Download, userInfoUId) 
      context.res.body = response.fileBuffer
    } else {
      const response = await getUserInfoData(clientId, userInfoUId)
      context.res.body = {
        success: true,
        data: response,
      }
    }
  } catch (error) {
    if (error.status == 404) {
      throw new DataNotFound('Id does not exist in DB')
    }
    throw new InternalError()
  }
}

const querySchemas = joi.object().keys({
  queryType: joi.string().optional().valid(...Object.values(TEMPLATE_QUERY_TYPE)).default(TEMPLATE_QUERY_TYPE.EXCEL),
  clientId: joi.string().guid({ version: 'uuidv4' }).required(),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer
    ]),
    requestValidation(querySchemas, {
      extractValidationContentFromRequest: (context, req) => context.req.query,
      transformErrorMessage: (message) => {
        if (message.includes(ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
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

module.exports.contentTypeFile = contentTypeFile
