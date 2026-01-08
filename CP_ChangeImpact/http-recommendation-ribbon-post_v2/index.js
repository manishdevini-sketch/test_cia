const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  API_ROLES,
  clientRecordGuard,
  IDS_LEVEL,
  readGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
  routeGuard,
  customJoi,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const {
  getCIRecommendationsV2,
} = require('../controller/RecommendationRibbonControllerV2')

const handler = async function (context, req) {
  try {
    const { id, level } = req.query
    const reqBody = req.body
    const recommendationResult = await getCIRecommendationsV2(
      reqBody,
      id,
      level
    )
    context.res.body = {
      success: true,
      data: recommendationResult,
    }
  } catch (error) {
    throw new InternalError(error.message)
  }
}

const schema = customJoi.object().keys({
  people: customJoi
    .object()
    .keys({
      cultureBehaviorChange: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      employeeExperience: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      ide: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      leadership: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      learningSkilling: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      scale: customJoi
        .string()
        .allow(null)
        .valid('No Impact', 'Very Low', 'Low', 'Medium', 'High', 'Very High')
        .required(),
    })
    .allow(null)
    .required(),
  process: customJoi
    .object()
    .keys({
      governance: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      opModel: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      orgDesign: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      processProcedure: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      rolesResponsibilities: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      sustainability: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      workingWays: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      scale: customJoi
        .string()
        .allow(null)
        .valid('No Impact', 'Very Low', 'Low', 'Medium', 'High', 'Very High')
        .required(),
    })
    .allow(null)
    .required(),
  technology: customJoi
    .object()
    .keys({
      dataAnalytics: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      insightsReporting: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      security: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      systemPlatform: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      toolsTemplate: customJoi
        .object()
        .keys({
          scale: customJoi
            .string()
            .allow(null)
            .valid(
              'No Impact',
              'Very Low',
              'Low',
              'Medium',
              'High',
              'Very High'
            )
            .required(),
        })
        .allow(null)
        .required(),
      scale: customJoi
        .string()
        .allow(null)
        .valid('No Impact', 'Very Low', 'Low', 'Medium', 'High', 'Very High')
        .required(),
    })
    .allow(null)
    .required(),
  id: customJoi
    .string()
    .guid({ version: 'uuidv4' })
    .required()
    .messages({
      'any.required': 'id' + Constant.joiErrMsg.requiredField,
      'string.guid': 'id' + Constant.joiErrMsg.validGuid,
      'string.empty': 'id' + Constant.joiErrMsg.empty,
      'string.base': 'id' + Constant.joiErrMsg.stringBase,
    }),
  level: customJoi
    .string()
    .valid(IDS_LEVEL.Program, IDS_LEVEL.Project)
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
      extractValidationContentFromRequest: (context, req) => {
        return { ...req.body, ...req.query }
      },
      transformErrorMessage: (message) => {
        if (
          message.includes(Constant.ERROR_MESSAGE.NOT_ALLOWED) ||
          message.includes(Constant.ERROR_MESSAGE.IS_REQUIRED) ||
          message.includes('security risk')
        ) {
          throw new BadRequestError(message)
        } else {
          throw new InvalidParamError(message)
        }
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      const { id } = req.query
      return req.query.level === IDS_LEVEL.Program
        ? retrieveClientUIdFromProgramUId(sequelize, id)
        : retrieveClientUIdFromProjectUId(sequelize, id)
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.id],
      getLevel: (ctx, req) => [req.query.level],
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
