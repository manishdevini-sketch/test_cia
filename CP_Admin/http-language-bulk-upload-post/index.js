const { validatePayload } = require('../middleware/languageSchema')
const {
  middleware,
  InternalError,
  CustomError,
  routeGuard,
  clientRecordGuard,
  API_ROLES,
} = require('@cp/common')
const { bulkUploadData } = require('../controller/LanguageController')
const { errorMsg } = require('../config/constant')
const { redis } = require('../redis')
const sequelize = require('../config/database')

const handler = async function (context, req) {
  try {
    const { fileName, clientId } = req.body
    const responseObj = await bulkUploadData(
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
      throw new CustomError(errorMsg.FILENOTFOUND, 200, {
        success: false,
        data: null,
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

    validatePayload,

    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(req.body.clientId)
    }),
    // TODO: we are not having program or project ID from request
  ],
  handler,
  [],
  sequelize,
  redis
)
