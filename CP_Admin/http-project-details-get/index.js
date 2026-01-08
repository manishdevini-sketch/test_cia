const { getProjectDetails } = require('../controller/ProgramProjectController')
const { requestValidation } = require('@senacor/azure-function-middleware')
const { redis } = require('../redis')
const joi = require('joi')
const sequelize = require('../config/database')
const {
  routeGuard,
  readGuard,
  InternalError,
  API_ROLES,
  IDS_LEVEL,
  middleware,
  DataNotFound,
  InvalidParamError,
  clientRecordGuard,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common')

const handler = async function (context, req) {
  try {
    const { projectId } = req.params

    const response = await getProjectDetails(projectId)

    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      body: { success: true, data: response },
    }
  } catch (error) {
    if (error.status == 404) {
      throw new DataNotFound('Project Id does not exist in DB')
    }

    throw new InternalError(error.message)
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
      extractValidationContentFromRequest: (_, req) => req.params,
      transformErrorMessage: (message) => {
        throw new InvalidParamError(message)
      },
    }),
    clientRecordGuard(async (_ctx, req) => {
      return await retrieveClientUIdFromProjectUId(
        sequelize,
        req.params.projectId
      )
    }),
    readGuard({
      getIds: (_ctx, req) => [req.params.projectId],
      getLevel: () => IDS_LEVEL.Project,
      redis,
      sequelize,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
