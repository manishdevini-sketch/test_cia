const {
  getCITableDetailsV6,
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
  customJoi,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { changeImpactTableV4RedisKey } = require('../utils/redis-key')
const { asyncAwaitHandler } = require('../utils/async-await-handler')
const { getRestrictedUserId } = require('../utils/get-restricted-user-id')
const { getNotesValueV3 } = require('../utils/utlis')
const { getUserTablePreferences } = require('../controller/UserTablePreferencesController')

const { promisify } = require('util');
const zlib = require('zlib');

const gzip = promisify(zlib.gzip);

const handler = async function (context, req) {
  try {
    const { userInfoUId } = context
    const { id, level } = req.body
    const workstreamIds = req.body.workstreamIds || ''
    const level04Ids = req.body.level04Ids || ''
    const location1Ids = req.body.location1Ids || ''
    const location2Ids = req.body.location2Ids || ''
    const location3Ids = req.body.location3Ids || ''
    const businessProcessLevel1Ids = req.body.businessProcessLevel1Ids || ''
    const businessProcessLevel2Ids = req.body.businessProcessLevel2Ids || ''
    const businessProcessLevel3Ids = req.body.businessProcessLevel3Ids || ''
    const tableConfig = await getUserTablePreferences(userInfoUId, level)

    const redisKey = changeImpactTableV4RedisKey(level.toLowerCase(), id, {
      id,
      level,
      workstreamIds,
      level04Ids,
      location1Ids,
      location2Ids,
      location3Ids,
      businessProcessLevel1Ids,
      businessProcessLevel2Ids,
      businessProcessLevel3Ids,
      // if request is for project level, do not differentiate key by user
      userInfoUId:
        level === Constant.Ids_Level_Project
          ? undefined
          : getRestrictedUserId(context),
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
      result = await getCITableDetailsV6(id, level, filterObj, context)
      redis.set(redisKey, JSON.stringify(result), Constant.TABLE_CACHE_TTL)
    }

    const finalResult = result?.changeImpactData?.map((item) => {
      const newObj = { ...item }

      /** Handling multi line and tab */
      newObj.summary = convertToNewLine(newObj.summary)
      newObj.currentState = convertToNewLine(newObj.currentState)
      newObj.futureState = convertToNewLine(newObj.futureState)
      newObj.notes = getNotesValueV3(newObj.notes)

      newObj.businessProcessLevel1 = newObj.processLevel1
      newObj.businessProcessLevel2 = newObj.processLevel2
      newObj.businessProcessLevel3 = newObj.processLevel3
      delete newObj.processLevel1
      delete newObj.processLevel2
      delete newObj.processLevel3
      return newObj
    })

    const data = {
      success: true,
      data: finalResult != undefined ? finalResult : null,
      tableConfig
    }
    const compressed = await gzip(Buffer.from(JSON.stringify(data)));
    context.res = {
      body: compressed,
      isRaw: true // required to send the raw compressed buffer
    };
  } catch (error) {
    throw new InternalError(error.message)
  }
}

const customHeaderMiddleware = async (context, req, next) => {
  context.res = context.res || {};
  context.res.headers = {
    ...context.res.headers, // Preserve existing headers
    'Content-Encoding': 'gzip', // Add your custom headers
  };
};

const schema = customJoi.object().keys({
  id: customJoi.string().guid({ version: 'uuidv4' }).required(),
  level: customJoi
    .string()
    .restrictedCharacter()
    .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
    .required(),
  workstreamIds: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  level04Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location1Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location2Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location3Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel1Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel2Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel3Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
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
    customHeaderMiddleware,
  ],
  handler,
  [],
  sequelize,
  redis
)