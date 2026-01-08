const {
  getChangeImpactsData,
  templateExport,
  insertBulkDownloadHistory,
} = require('../controller/ChangeImpactDownloadController')
const {
  middleware,
  InternalError,
  BadRequestError,
  CustomError,
  DataNotFound,
  InvalidParamError,
  API_ROLES,
  clientRecordGuard,
  IDS_LEVEL,
  readGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
  routeGuard,
  ForbiddenError,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const { level } = require('../config/constant')
const constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const contentTypeFile = (ctx, res) => {
  const { queryType, projectName } = ctx.req.query
  if (queryType === constant.TEMPLATE_QUERY_TYPE.EXCEL) {
    ctx.res.headers = {
      'Content-Type': 'application/vnd.ms-excel',
      'Content-Disposition': `attachment; filename=ChangeImpacts_${projectName}.xlsm`,
    }
  }
}
const handler = async function (context, req) {
  context.log.info('Getting Change Impact template data request.')

  try {
    const { queryType, id, projectName } = context.req.query
    const userInfoUid = context.userInfoUId
    if (queryType === constant.TEMPLATE_QUERY_TYPE.EXCEL) {
      const { clientId } = context.req.query
      const response = await templateExport(
        {
          clientId,
          id,
          userInfoUid,
          projectName,
        },
        context
      )
      await insertBulkDownloadHistory(context, sequelize, id, userInfoUid)
      context.res.body = response.fileBuffer
    } else {
      const { level } = context.req.query
      const response = await getChangeImpactsData(
        level,
        id,
        userInfoUid,
        context
      )
      context.res.body = {
        success: true,
        data: response,
      }
    }
  } catch (error) {
    if (error.status == 404) {
      throw new DataNotFound('ProgramId does not exist in DB')
    }
    if (error.status == 403) {
      throw new ForbiddenError('Client is different')
    }
    if (error.status === 422) {
      throw new CustomError(error.body, error.status, {
        success: false,
        error: error.body.error,
      })
    }
    throw new InternalError(error.message)
  }
}

const querySchemas = joi.object().keys({
  id: joi.string().guid({ version: 'uuidv4' }).required(),
  level: joi
    .string()
    .valid(...Object.values(level))
    .required()
    .when('queryType', {
      is: joi.equal(constant.TEMPLATE_QUERY_TYPE.EXCEL),
      then: joi.optional(),
    })
    .default(level.PROJECT),
  queryType: joi
    .string()
    .optional()
    .valid(...Object.values(constant.TEMPLATE_QUERY_TYPE))
    .default(constant.TEMPLATE_QUERY_TYPE.RAW),
  clientId: joi
    .string()
    .guid({ version: 'uuidv4' })
    .when('queryType', {
      is: joi.equal(constant.TEMPLATE_QUERY_TYPE.EXCEL),
      then: joi.required(),
      otherwise: joi.forbidden(),
    }),
  projectName: joi.string().when('queryType', {
    is: joi.equal(constant.TEMPLATE_QUERY_TYPE.EXCEL),
    then: joi.required(),
    otherwise: joi.forbidden(),
  }),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,

      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
    ]),
    requestValidation(querySchemas, {
      extractValidationContentFromRequest: (context, req) => {
        return context.req.query
      },
      transformErrorMessage: (message) => {
        if (message.includes(constant.ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      return ctx.req.query.level === IDS_LEVEL.Program
        ? retrieveClientUIdFromProgramUId(sequelize, ctx.req.query.id)
        : retrieveClientUIdFromProjectUId(sequelize, ctx.req.query.id)
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.id],
      getLevel: (ctx, req) =>
        req.query.level ? req.query.level : IDS_LEVEL.Project,
    }),
  ],
  handler,
  [contentTypeFile],
  sequelize,
  redis
)
