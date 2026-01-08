const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  routeGuard,
  API_ROLES,
  clientRecordGuard,
} = require('@cp/common')

const { requestValidation } = require('@senacor/azure-function-middleware')
const { ERROR_MESSAGE } = require('../config/constant')
const joi = require('joi')
const { redis } = require('../redis')
const sequelize = require('../config/database')
const {
  getProgramsProjects,
} = require('../controller/GetProgramsProjectsController')

const handler = async function (context, req) {
  try {
    const { clientId } = req.query
    const response = await getProgramsProjects(clientId, context)
    context.res.body = {
      success: true,
      data: response,
    }
  } catch (error) {
    throw new InternalError(error.message)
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
      extractValidationContentFromRequest: (context, req) => {
        return { ...req.query }
      },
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
