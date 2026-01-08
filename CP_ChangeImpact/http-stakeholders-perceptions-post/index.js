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
} = require('@cp/common')
const {
  getStakeholderGroupByPerceptions,
} = require('../services/change-impact.service')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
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
    const workstreams = validateInput(req.body.workstreams)
    const stakeholders = validateInput(req.body.stakeholders)
    const location1 = validateInput(req.body.location1)
    const location2 = validateInput(req.body.location2)
    const location3 = validateInput(req.body.location3)
    const bph1 = validateInput(req.body.bph1)
    const bph2 = validateInput(req.body.bph2)
    const bph3 = validateInput(req.body.bph3)
    const details = {
      ids,
      level,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
    }
    const result = await getStakeholderGroupByPerceptions(details, context)
    context.res.body = {
      success: true,
      data: result,
    }
  } catch (error) {
    throw new InternalError(error.message)
  }
}

// custom joi validation for multiple ids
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
    const { error } = joi.string().guid({ version: 'uuidv4' }).validate(item)
    if (error) {
      throw new BadRequestError()
    }
  }

  return array
}

const schema = joi.object().keys({
  ids: joi.custom(customStringArrayValidator).required(),
  level: joi
    .string()
    .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
    .required(),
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
        if (
          message.includes(Constant.ERROR_MESSAGE.NOT_ALLOWED) ||
          message.includes(Constant.ERROR_MESSAGE.IS_REQUIRED)
        ) {
          throw new BadRequestError(message)
        } else {
          throw new InvalidParamError(message)
        }
      },
    }),
    // TODO: this will fail for multiple ids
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
