const {
    getChangeImpactDetailsV4,
} = require('../controller/ChangeImpactDetailsController')
const { requestValidation } = require('@senacor/azure-function-middleware')
const { ERROR_MESSAGE } = require('../config/constant')
const { redis } = require('../redis')
const joi = require('joi')
const sequelize = require('../config/database')
const {
  routeGuard,
  BadRequestError,
  CustomError,
  API_ROLES,
  middleware,
  InvalidParamError,
  clientRecordGuard,
} = require('@cp/common')

const handler = async function (context, req) {
  try {
    const { id } = req.params

    const response = await getChangeImpactDetailsV4(id, context.clientUId, context)

    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      body: { success: true, data: response },
    }
  } catch (error) {
    if (error.status) {
      throw new CustomError(error.message, error.status, error.body)
    }
  }
}

const schema = joi.object().keys({
  id: joi
    .string()
    .guid({
      version: ['uuidv4'],
    })
    .required(),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
      API_ROLES.OrganizationEditor,

      API_ROLES.OrganizationViewer,
      API_ROLES.ProgramEditor,
      API_ROLES.ProgramViewer,
      API_ROLES.ProjectEditor,
      API_ROLES.ProjectViewer,
    ]),

    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.params,
      transformErrorMessage: (message) => {
        if (message.includes(ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),

    // need to enable client guard
    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(ctx.clientUId)
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
