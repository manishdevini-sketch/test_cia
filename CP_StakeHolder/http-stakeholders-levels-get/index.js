const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  API_ROLES,
  clientRecordGuard,
  routeGuard,
} = require('@cp/common')
const joi = require('joi')
const { requestValidation } = require('@senacor/azure-function-middleware')
const { asyncAwaitHandler } = require('../utils/async-await-handler')
const { ERROR_MESSAGE } = require('../config/constant')
const { getStakeholdersLevelsAndProjectDetails } = require('../services/stakeholder.service')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const handler = async function (context, req) {
  const { clientId } = req.query

  const { response, error } = await asyncAwaitHandler(
    getStakeholdersLevelsAndProjectDetails(context, clientId)
  )

  if (error) {
    throw new InternalError(JSON.stringify(error))
  }

  context.res.body = {
    success: true,
    data: response,
  }
}

const schema = joi.object().keys({
  clientId: joi
    .string()
    .guid({ version: ['uuidv4'] })
    .required(),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
      API_ROLES.OrganizationEditor,
      API_ROLES.OrganizationViewer,
    ]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.query,
      transformErrorMessage: (message) => {
        if (message.includes(ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),
    clientRecordGuard(async (ctx, req) => req.query.clientId),
  ],
  handler,
  [],
  sequelize,
  redis
)
