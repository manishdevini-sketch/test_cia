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
  retrieveClientUIdFromProjectUId,
} = require('@cp/common')
const {
  fileUploadStatus,
} = require('../controller/ChangeImpactFileUploadController')

const handler = async function (context, req) {
  try {
    const { projectId } = req.query

    const response = await fileUploadStatus(projectId, context)

    context.res = {
      status: response.status === 'Failed' ? 422 : 200,
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      body: {
        success: response.status !== 'Failed',
        data: response,
      },
    }
  } catch (error) {
    if (error.status) {
      throw new CustomError(error.message, error.status, error.body)
    }
  }
}

const schema = joi.object().keys({
  projectId: joi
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
      API_ROLES.OrganizationEditor,

      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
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

    // need to enable client guard
    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(ctx.clientUId)
    }),
    clientRecordGuard(async (ctx, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.query.projectId)
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
