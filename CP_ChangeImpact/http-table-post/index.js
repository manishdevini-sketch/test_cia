const {
  getCITableDetails,
} = require('../controller/ChangeImpactsTableController')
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
  convertToNewLine,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { changeImpactTableV1RedisKey } = require('../utils/redis-key')
const { getRestrictedUserId } = require('../utils/get-restricted-user-id')
const { getNotesValue } = require('../utils/utlis')

const handler = async function (context, req) {
  try {
    const { id, level, page, size } = req.body
    const workstreams = req.body.workstreams || ''
    const stakeholders = req.body.stakeholders || ''
    const location1 = req.body.location1 || ''
    const location2 = req.body.location2 || ''
    const location3 = req.body.location3 || ''
    const bph1 = req.body.bph1 || ''
    const bph2 = req.body.bph2 || ''
    const bph3 = req.body.bph3 || ''

    const redisKey = changeImpactTableV1RedisKey(level, id, {
      id,
      level,
      page,
      size,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      userInfoUId: getRestrictedUserId(context),
    })
    const cachedData = await redis.get(redisKey)

    let result
    if (cachedData) {
      result = JSON.parse(cachedData)
    } else {
      const filterObj = {
        workstreams,
        stakeholders,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
      }
      result = await getCITableDetails(
        id,
        level,
        filterObj,
        context,
        page,
        size
      )
      redis.set(redisKey, JSON.stringify(result), Constant.TABLE_CACHE_TTL)
    }

    const finalResult = result
      ? {
          ...result,
          changeImpactData: result?.changeImpactData?.map((item) => {
            const newObj = { ...item }

            /** Handling multi line and tab */
            newObj.summary = convertToNewLine(newObj.summary)
            newObj.currentState = convertToNewLine(newObj.currentState)
            newObj.futureState = convertToNewLine(newObj.futureState)
            newObj.notes = getNotesValue(newObj.notes)
            return newObj
          }),
        }
      : null

    context.res.body = {
      success: true,
      data: finalResult,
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
  page: joi.number().integer().default(1).min(1).optional(),
  size: joi.number().integer().default(15).min(1).optional().max(100),
  workstreams: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  stakeholders: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location1: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location2: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location3: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  bph1: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  bph2: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  bph3: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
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
        return { ...req.body }
      },
      transformErrorMessage: (message) => {
        if (message.includes(Constant.ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      return req.body.level === IDS_LEVEL.Program
        ? retrieveClientUIdFromProgramUId(sequelize, req.body.id)
        : retrieveClientUIdFromProjectUId(sequelize, req.body.id)
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.body.id],
      getLevel: (ctx, req) => req.body.level,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
