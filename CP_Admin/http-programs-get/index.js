const { getProgramsByOrg } = require('../controller/ProgramProjectController')
const { requestValidation } = require('@senacor/azure-function-middleware')
const { redis } = require('../redis')

const {
  getProgramDetails,
} = require('../controller/GetProgramDetailsController')
const {
  middleware,
  InternalError,
  InvalidParamError,
  routeGuard,
  API_ROLES,
  readGuard,
  clientRecordGuard,
  retrieveClientUIdFromProgramUId,
  IDS_LEVEL,
  DataNotFound
} = require('@cp/common')

const sequelize = require('../config/database')
const joi = require('joi')
const { validateGetProgramReq } = require('../middleware/programSchemaValidation')

const handler = async function (context, req) {
  const { userInfoUId, clientUId } = context

  try {
    const { programId } = req.query
    const response = programId
      ? await getProgramDetails(programId, clientUId, userInfoUId, context)
      : await getProgramsByOrg(clientUId, context)

    context.res.body = {
      success: true,
      data: response,
    }
  } catch (error) {
    if (error.code == 404) {
      throw new DataNotFound('Program Id does not exist in DB')
    }
    throw new InternalError(error.message)
  }
}

const schema = joi.object().keys({
  clientId: joi
    .string()
    .guid({
      version: ['uuidv4'],
    })
    .required(),
  programId: joi.string().guid({ version: 'uuidv4' }),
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
    validateGetProgramReq,
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.query,
      transformErrorMessage: (message) => {
        throw new InvalidParamError(message)
      },
    }),
    clientRecordGuard(async (_, req) => {
      if (req.query.programId) {
        return Promise.resolve(
          retrieveClientUIdFromProgramUId(sequelize, req.query.programId)
        )
      }

      return Promise.resolve(req.query.clientId)
    }),
    async (ctx, req) => {
      if (req.query.programId) {
        await readGuard({
          sequelize,
          redis,
          getIds: (_, req) => [req.query.programId],
          getLevel: () => IDS_LEVEL.Program,
        })(ctx, req)
      }
    },
  ],
  handler,
  [],
  sequelize,
  redis
)
