const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  API_ROLES,
  clientRecordGuard,
  readGuard,
  retrieveClientUIdFromProjectUId,
  retrieveClientUIdFromProgramUId,
  routeGuard,
  customJoi,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const {
  getStakeholderGroupByPerceptionV2,
} = require('../controller/StakeholderPerceptionController')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { IDS_LEVEL } = require('@cp/common/src/enum')

/**
 * This function helps to get the stakeholder perception details and count
 * @param {*} context
 * @param {*} req - it contains the input for the filter
 */

const validateInput = (req) => {
  if (
    req === undefined ||
    req === null ||
    req === '' ||
    (Array.isArray(req) && req.length === 0)
  ) {
    return ''
  }
  return req
}
const handler = async function (context, req) {
  try {
    const { ids, level } = req.body
    const workstreamIds = validateInput(req.body.workstreamIds)
    const level01Ids = validateInput(req.body.level01Ids)
    const level02Ids = validateInput(req.body.level02Ids)
    const level03Ids = validateInput(req.body.level03Ids)
    const level04Ids = validateInput(req.body.level04Ids)
    const location1Ids = validateInput(req.body.location1Ids)
    const location2Ids = validateInput(req.body.location2Ids)
    const location3Ids = validateInput(req.body.location3Ids)
    const businessProcessLevel1Ids = validateInput(
      req.body.businessProcessLevel1Ids
    )
    const businessProcessLevel2Ids = validateInput(
      req.body.businessProcessLevel2Ids
    )
    const businessProcessLevel3Ids = validateInput(
      req.body.businessProcessLevel3Ids
    )

    const filtersObject = {
      workstreamIds,
      level01Ids,
      level02Ids,
      level03Ids,
      level04Ids,
      location1Ids,
      location2Ids,
      location3Ids,
      businessProcessLevel1Ids,
      businessProcessLevel2Ids,
      businessProcessLevel3Ids,
    }
    const result = await getStakeholderGroupByPerceptionV2(
      ids,
      level,
      filtersObject,
      sequelize,
      context
    )

    context.res.body = {
      success: true,
      data: result === Constant.No_Records ? null : result,
    }
  } catch (error) {
    throw new InternalError(error.message)
  }
}

// custom customJoi validation for multiple ids
const customStringArrayValidator = (value, helpers) => {
  if (typeof value !== 'string') {
    throw new BadRequestError()
  }

  if (!/^[A-Za-z0-9,-]+$/.test(value)) {
    throw new BadRequestError()
  }

  const array = value.split(',')

  // Validate each item in the array
  for (const item of array) {
    const { error } = customJoi
      .string()
      .guid({ version: 'uuidv4' })
      .validate(item)
    if (error) {
      throw new BadRequestError()
    }
  }

  return array
}

const schema = customJoi.object().keys({
  ids: customJoi.custom(customStringArrayValidator).required(),
  level: customJoi
    .string()
    .restrictedCharacter()
    .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
    .required(),
  workstreamIds: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  level01Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  level02Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  level03Ids: customJoi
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
      const ids = req.body.ids.split(',')
      if (ids.length === 1) {
        return req.body.level === IDS_LEVEL.Program
          ? retrieveClientUIdFromProgramUId(sequelize, ids[0])
          : retrieveClientUIdFromProjectUId(sequelize, ids[0])
      }
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => req.body.ids.split(','),
      getLevel: (ctx, req) => req.body.level,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
