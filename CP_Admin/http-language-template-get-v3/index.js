const {
  API_ROLES,
  BadRequestError,
  clientRecordGuard,
  DataNotFound,
  InternalError,
  InvalidParamError,
  middleware,
  routeGuard,
  ForbiddenError,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const {
  templateExport2,
  getLanguageDownloadDataV2,
  insertLanguageBulkDownloadHistory
} = require('../controller/LanguageController')
const {
  ERROR_MESSAGE,
  TEMPLATE_QUERY_TYPE,
  LanguageTemplateNameDownload,
  BulkHistoryType,
  TransactionType,
} = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const contentTypeFile = async (context, res) => {
  const { queryType, clientId } = context.req.query
  if ( Buffer.isBuffer(context.res.body)) {
  const clientName = await sequelize.query(
    `SELECT Name FROM Client WHERE clientUId=:clientId AND RowStatusUId=:rowStatusUId`,
    {
      replacements: {
        clientId,
        rowStatusUId: '00100000-0000-0000-0000-000000000000',
      },
    }
    
  )
  
  const filename = `${LanguageTemplateNameDownload}_${clientName[0][0].Name}.xlsm`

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
    const { queryType, clientId } = req.query
    const userInfoUId = context.userInfoUId

    if (queryType === TEMPLATE_QUERY_TYPE.EXCEL) {
      const response = await templateExport2(clientId)
      await insertLanguageBulkDownloadHistory(clientId, BulkHistoryType.Language, TransactionType.Download, userInfoUId) 
      context.res.body = response
    } else {
      const response = await getLanguageDownloadDataV2(clientId)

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

const schema = joi.object().keys({
  clientId: joi.string().guid({ version: 'uuidv4' }),
  queryType: joi
    .string()
    .optional()
    .valid(...Object.values(TEMPLATE_QUERY_TYPE))
    .default(TEMPLATE_QUERY_TYPE.RAW),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
    ]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.query,
      transformErrorMessage: (message) => {
        if (
          typeof message === 'string' &&
          (message.includes(ERROR_MESSAGE.NOT_ALLOWED) ||
            message.includes(ERROR_MESSAGE.IS_REQUIRED))
        ) {
          throw new BadRequestError(message)
        } else {
          throw new InvalidParamError(message)
        }
      },
    }),
    clientRecordGuard(async (_, req) => req.query.clientId),
  ],
  handler,
  [contentTypeFile],
  sequelize,
  redis
)

// Export contentTypeFile for testing
module.exports.contentTypeFile = contentTypeFile;