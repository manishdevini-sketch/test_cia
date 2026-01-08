const { validatePayloadOrg } = require('../middleware/OrganizationSchema')
const {
  middleware,
  InternalError,
  CustomError,
  API_ROLES,
  clientRecordGuard,
  routeGuard,
} = require('@cp/common')
const {
  organizationBulkUploadData,
} = require('../controller/OrganizationController')
const { errorMsg } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
// TODO: This function is not using middleware
const handler = async function (context, req) {
  try {
    context.log('JavaScript HTTP trigger function processed a request.')

    const { fileName, clientId } = req.body

    const responseObj = await organizationBulkUploadData(
      fileName,
      clientId,
      context.userInfoUId
    )

    if (responseObj?.message == 'Failed') {
      throw new CustomError(responseObj?.message, 422, {
        error: responseObj?.errorFileName,
      })
    }
    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      body: {
        success: true,
        error: null,
      },
    }
  } catch (error) {
    if (error.statusCode === 404) {
      throw new CustomError(errorMsg.FILENOTFOUND, error.statusCode, {
        success: false,
        error: errorMsg.FILENOTFOUND,
      })
    }
    if (error.status === 422) {
      throw new CustomError(error.body, error.status, {
        success: false,
        error: error.body.error,
      })
    }
    throw new InternalError(error)
  }
}

module.exports = middleware(
  [
    routeGuard([API_ROLES.EnterpriseAdminEditor]),
    validatePayloadOrg,
    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(req.body.clientId)
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
