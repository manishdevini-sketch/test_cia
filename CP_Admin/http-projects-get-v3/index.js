const {
  getProjectsByProgramV3,
} = require('../controller/ProgramProjectController')
const { getProjectRiskProfileV2 } = require('../controller/ProjectRiskController')
const { requestValidation } = require('@senacor/azure-function-middleware')
const { redis } = require('../redis')
const Constant = require('../config/constant')

const {
  middleware,
  InternalError,
  InvalidParamError,
  routeGuard,
  API_ROLES,
  readGuard,
  CustomError,
  IDS_LEVEL,
  clientRecordGuard,
  retrieveClientUIdFromProgramUId,
} = require('@cp/common')
const sequelize = require('../config/database')
const joi = require('joi')
const { BadRequestError } = require('@cp/common/src/errors')

const handler = async function (context, req) {
  try {
    const { programId } = req.query
    const { userInfoUId, roles } = context
    const programprojectroles = [
      'Program_Editor_Access',
      'Program_Viewer_Access',
      'Project_Editor_Access',
      'Project_Viewer_Access',
    ]
    const hasprogramprojectroles = roles.some((role) =>
      programprojectroles.includes(role)
    )

    const response = hasprogramprojectroles
      ? await getProjectRiskProfileV2(programId, userInfoUId, context)
      : await getProjectsByProgramV3(programId, context)
    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      body: { success: true, data: response },
    }
  } catch (error) {
    if (error.status)
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      })
    throw new InternalError(error.message)
  }
}

const schema = joi.object().keys({
  programId: joi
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
      extractValidationContentFromRequest: (_, req) => req.query,
      transformErrorMessage: (message) => {
        if (message.includes(Constant.ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),
    clientRecordGuard(async (_, req) =>
      retrieveClientUIdFromProgramUId(sequelize, req.query.programId)
    ),
    readGuard({
      sequelize,
      redis,
      getIds: (_, req) => [req.query.programId],
      getLevel: () => IDS_LEVEL.Program,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
