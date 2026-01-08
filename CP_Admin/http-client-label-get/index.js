const { getClientLabelDetails } = require('../controller/AdminController')
const { requestValidation } = require('@senacor/azure-function-middleware')
const { redis } = require('../redis')

const joi = require('joi')
const Constant = require('../config/constant')
const sequelize = require('../config/database')

const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  routeGuard,
  API_ROLES,
  clientRecordGuard,
} = require('@cp/common')

const handler = async function (context, req) {
  try {
    const { clientId } = req.query

    const response = await getClientLabelDetails(clientId)

    context.res.body = {
      success: true,
      data: response != Constant.No_Client ? response : null,
    }
  } catch (error) {
    throw new InternalError(error.message)
  }
}

const schema = joi.object().keys({
  clientId: joi.string().guid({ version: 'uuidv4' }).required(),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.Developer,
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
      extractValidationContentFromRequest: (context, req) => req.query,
      transformErrorMessage: (message) => {
        if (message.includes(Constant.ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),

    // TODO: Note - readGuard not needed

    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(req.query.clientId)
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
