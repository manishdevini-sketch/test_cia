const { clientConsentGetAllData, insertDataConsentBulkDownloadHistory } = require('../controller/ClientConsentController')
const {
  middleware,
  InternalError,
  routeGuard,
  API_ROLES
} = require('@cp/common')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const {
  BulkHistoryType,
  TransactionType,
} = require('../config/constant')

const contentTypeFile = (context, res) => {
  const templateName = Constant.DataConsentTemplateName.split('.')[0]
  const fileName = `${templateName}.xlsm`

  context.res.headers = {
    'Content-Type': 'application/vnd.ms-excel',
    'Content-Disposition': `attachment; filename=${fileName}`,
  }
}

const handler = async function (context, req) {
  try {
    const userInfoUId = context.userInfoUId
    const response = await clientConsentGetAllData()
    await insertDataConsentBulkDownloadHistory(BulkHistoryType.ClientConsent, TransactionType.Download, userInfoUId) 
    context.res.body = response.fileBuffer
  } catch (error) {
      throw new InternalError(error)
  }
}

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.Developer,
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
    ])
  ],
  handler,
  [contentTypeFile],
  sequelize,
  null
)
