const {
  getCITableDetailsV2,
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
const { changeImpactTableV2RedisKey } = require('../utils/redis-key')
const { asyncAwaitHandler } = require('../utils/async-await-handler')
const { getRestrictedUserId } = require('../utils/get-restricted-user-id')
const { getNotesValue } = require('../utils/utlis')

const handler = async function (context, req) {
  try {
    const { id, level, page, size } = req.body
    const workstreamIds = req.body.workstreamIds || ''
    const level04Ids = req.body.level04Ids || ''
    const location1Ids = req.body.location1Ids || ''
    const location2Ids = req.body.location2Ids || ''
    const location3Ids = req.body.location3Ids || ''
    const businessProcessLevel1Ids = req.body.businessProcessLevel1Ids || ''
    const businessProcessLevel2Ids = req.body.businessProcessLevel2Ids || ''
    const businessProcessLevel3Ids = req.body.businessProcessLevel3Ids || ''

    const redisKey = changeImpactTableV2RedisKey(level.toLowerCase(), id, {
      id,
      level,
      page,
      size,
      workstreamIds,
      level04Ids,
      location1Ids,
      location2Ids,
      location3Ids,
      businessProcessLevel1Ids,
      businessProcessLevel2Ids,
      businessProcessLevel3Ids,
      userInfoUId: getRestrictedUserId(context),
    })
    const { error, response } = await asyncAwaitHandler(redis.get(redisKey))
    if (error) {
      context.log.error(
        'Error retrieving data from cache',
        JSON.stringify(error)
      )
    }

    let result
    if (!error && response) {
      result = JSON.parse(response)
    } else {
      const filterObj = {
        workstreamIds,
        level04Ids,
        location1Ids,
        location2Ids,
        location3Ids,
        businessProcessLevel1Ids,
        businessProcessLevel2Ids,
        businessProcessLevel3Ids,
      }
      result = await getCITableDetailsV2(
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

            newObj.businessProcessLevel1 = newObj.processLevel1
            newObj.businessProcessLevel2 = newObj.processLevel2
            newObj.businessProcessLevel3 = newObj.processLevel3
            delete newObj.processLevel1
            delete newObj.processLevel2
            delete newObj.processLevel3
            return newObj
          }),
        }
      : null

    context.res.body = {
      success: true,
      data: finalResult != undefined ? finalResult : null,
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
  size: joi.number().integer().default(15).min(1).optional().max(999),
  workstreamIds: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  level04Ids: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location1Ids: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location2Ids: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location3Ids: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel1Ids: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel2Ids: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel3Ids: joi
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
