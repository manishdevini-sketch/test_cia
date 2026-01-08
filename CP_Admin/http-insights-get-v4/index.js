const {
  getProgramProjectInsightsV4,
} = require('../controller/ProgramProjectInsightController')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const joi = require('joi')
const {
  middleware,
  CustomError,
  InternalError,
  BadRequestError,
  InvalidParamError,
  routeGuard,
  API_ROLES,
  readGuard,
  clientRecordGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const { redis } = require('../redis')

const handler = async function (context, req) {
  try {
    const { id, level, type, period, category } = req.query
    const result = await getProgramProjectInsightsV4(
      id,
      level,
      type,
      period,
      category,
      context
    )
    context.res.body = {
      success: true,
      data: result,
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
  id: joi.string().guid({ version: 'uuidv4' }).required(),
  level: joi
    .string()
    .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
    .required(),
  type: joi
    .string()
    .valid(
      Constant.pageType.PROJECT,
      Constant.pageType.PROGRAM,
      Constant.pageType.CHANGEIMPACTV3,
      Constant.pageType.COMMUNICATION,
      Constant.pageType.STAKEHOLDER
    )
    .required(),
  period: joi
    .string()
    .valid('This month', 'Next month', 'Previous month', 'Overall')
    .optional(),
  category: joi
    .string()
    .valid('upcoming', 'delayed', 'mostImpacted', 'completed', 'highestCI', 'needsAttention')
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
      extractValidationContentFromRequest: (context, req) => req.query,
      transformErrorMessage: (message) => {
        if (message.includes(Constant.ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),

    clientRecordGuard(async (_ctx, req) => {
      const { level, id } = req.query
      if (level === Constant.Ids_Level_Program) {
        return retrieveClientUIdFromProgramUId(sequelize, id)
      } else if (level === Constant.Ids_Level_Project) {
        return retrieveClientUIdFromProjectUId(sequelize, id)
      }
    }),

    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.id],
      getLevel: (ctx, req) => req.query.level,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
