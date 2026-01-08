const { getOrgDataV2 } = require('../controller/OrganizationController')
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
const { ERROR_MESSAGE } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const handler = async function (context, req) {
  try {
    const { clientId } = context.req.query

    const response = await getOrgDataV2(clientId, context.userInfoUId)
    context.res.body = {
      success: true,
      data: response,
    }
  } catch (error) {
    if (error.status == 404) {
      throw new DataNotFound('Id does not exist in DB')
    }
    throw new InternalError(error.message)
  }
}

const querySchemas = joi.object().keys({
  clientId: joi.string().guid({ version: 'uuidv4' }).required(),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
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
  [],
  sequelize,
  redis
)
