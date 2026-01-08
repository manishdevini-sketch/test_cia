const { tgpsTemplateExportV2, insertTgpsBulkDownloadHistory } = require('../controller/TGPSController')
const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  routeGuard,
  API_ROLES,
  clientRecordGuard
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const Joi = require('joi')
const { ERROR_MESSAGE,  
  BulkHistoryType,
  TransactionType,
 } = require('../config/constant')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { DataNotFound } = require('@cp/common/src/errors')

const contentTypeFile = (context, res) => {
  const templateName = Constant.TGPSTemplateName.split('.')[0]
  const fileName = `${templateName}.xlsm`

  context.res.headers = {
    'Content-Type': 'application/vnd.ms-excel',
    'Content-Disposition': `attachment; filename=${fileName}`,
  }
}

const handler = async function (context, req) {
  try {
    const { clientId } = context.req.query
    const userInfoUId = context.userInfoUId
    const response = await tgpsTemplateExportV2({ clientId })
    await insertTgpsBulkDownloadHistory(clientId, BulkHistoryType.TGPS, TransactionType.Download, userInfoUId) 

    context.res.body = response.fileBuffer
  } catch (error) {
    if (error.status == 404) {
      throw new DataNotFound('Id does not exist in DB')
    }
    throw new InternalError(error.message)
  }
}

const schema = Joi.object().keys({
  clientId: Joi.string().guid({ version: 'uuidv4' }).required(),
})
module.exports = middleware(
  [
    routeGuard([
      API_ROLES.Developer,
      API_ROLES.OrganizationEditor,
      API_ROLES.ProgramEditor,  
      API_ROLES.ProjectEditor
    ]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.query,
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
    })

  ],
  handler,
  [contentTypeFile],
  sequelize,
  redis
)
