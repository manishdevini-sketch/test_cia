const {
  getChangeImpactCategoryPerStakeholder,
} = require('../controller/ChangeImpactController')
const {
  middleware,
  InternalError,
  BadRequestError,
  API_ROLES,
  clientRecordGuard,
  IDS_LEVEL,
  readGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
  routeGuard,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const handler = async function (context, req) {
  try {
    const { id, level } = context.req.params
    const result = await getChangeImpactCategoryPerStakeholder(
      id,
      level,
      context
    )

    context.res.body = {
      success: true,
      data:
        Object.keys(result).length === 0 && result.constructor === Object
          ? null
          : result,
    }
  } catch (error) {
    throw new InternalError(error.message)
  }
}

const schema = joi.object().keys({
  id: joi.string().guid({ version: 'uuidv4' }).required(),
  level: joi
    .string()
    .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
    .required(),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.OrganizationEditor,

      API_ROLES.OrganizationViewer,
      API_ROLES.ProgramEditor,
      API_ROLES.ProgramViewer,
      API_ROLES.ProjectEditor,
      API_ROLES.ProjectViewer,
    ]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => context.req.params,
      transformErrorMessage: (message) => {
        throw new BadRequestError()
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      return ctx.req.params.level === IDS_LEVEL.Program
        ? retrieveClientUIdFromProgramUId(sequelize, ctx.req.params.id)
        : retrieveClientUIdFromProjectUId(sequelize, ctx.req.params.id)
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [ctx.req.params.id],
      getLevel: (ctx, req) => ctx.req.params.level,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
