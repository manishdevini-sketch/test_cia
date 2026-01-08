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
const { getOverallCIScoresV5 } = require('../services/change-impact-summary.service')
const { promisify } = require('util');
const zlib = require('zlib');
const gzip = promisify(zlib.gzip);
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
    const { ids, level } = context.req.body
    const workstreams = validateInput(context.req.body.workstreamIds)
    const level1 = validateInput(context.req.body.level01Ids)
    const level2 = validateInput(context.req.body.level02Ids)
    const level3 = validateInput(context.req.body.level03Ids)
    const stakeholders = validateInput(context.req.body.level04Ids)
    const location1 = validateInput(context.req.body.location1Ids)
    const location2 = validateInput(context.req.body.location2Ids)
    const location3 = validateInput(context.req.body.location3Ids)
    const bph1 = validateInput(context.req.body.businessProcessLevel1Ids)
    const bph2 = validateInput(context.req.body.businessProcessLevel2Ids)
    const bph3 = validateInput(context.req.body.businessProcessLevel3Ids)
    const result = await getOverallCIScoresV5({
      ids,
      level,
      workstreams,
      level1,
      level2,
      level3,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
      context,
    })
    const data = {
      success: true,
      data: result,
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

const customHeaderMiddleware = async (context, req, next) => {
  context.res = context.res || {};
  context.res.headers = {
    ...context.res.headers, // Preserve existing headers
    'Content-Encoding': 'gzip', // Add custom headers
  };
};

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
    customHeaderMiddleware,
  ],
  handler,
  [],
  sequelize,
  redis
)
