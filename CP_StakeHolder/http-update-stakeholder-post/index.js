const {
  middleware,
  InvalidParamError,
  BadRequestError,
  CustomError,
  InternalError,
  routeGuard,
  API_ROLES,
  writeGuard,
  clientRecordGuard,
  retrieveClientUIdFromProjectUId,
  webjobAppInsightLogger,
  customJoi
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const Constant = require('../config/constant')
const { updateStakeholder } = require('../services/stakeholder.service')
const { default: axios } = require('axios')
const config = require('../config')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache')

const handler = async (context, req) => {
  const { userInfoUId } = context
  try {
    const inputdata = req.body
    const projectUId = req.params.projectUId
    const level04UId = req.params.level04UId
    inputdata.modifiedBy = userInfoUId

    const result = await updateStakeholder(projectUId, level04UId, inputdata)
    const lastElement = result[0].length - 1
    const res = JSON.parse(result[0][lastElement].Output_JSON)

    if (res[0].OutputCode == 0 || res[0].OutputCode == 2) {
      context.res = {
        status: 200,
        body: {
          success: false,
          data: {
            message: res[0].OutputMessage,
          },
        },
      }
    } else {
      const instance = axios.create({
        baseURL: config.ISS_API,
        headers: { Authorization: `Bearer ${config.ISS_TOKEN}` },
      })
      const response = {
        clientUuid: res[0].clientUuid,
        stakeholderGroups: [
          {
            stakeholderGroupName: res[0].stakeholderGroupName,
            stakeholderUuid: res[0].stakeholderUuid,
          },
        ],
      }

      if (response.clientUuid && projectUId) {
        invalidateSHTableCache(response.clientUuid, projectUId)
      }

      instance.patch(Constant.ISS_END_POINT, response).catch((error) => {
        webjobAppInsightLogger.trackException({
          exception: error,
        })
        context.log.error('axios error', JSON.stringify(error))
      })

      context.res = {
        status: 200,
        body: {
          success: true,
          data: {
            message: res[0].OutputMessage,
          },
        },
      }
    }
  } catch (error) {
    // Error property does not have status property or not even being set
    if (error.status) {
      throw new CustomError(error.message, error.status, error.body)
    } else {
      throw new InternalError(error)
    }
  }
}

const stakeholderSchema = {
  projectUId: customJoi.string().guid({ version: 'uuidv4' }).required(),
  level04UId: customJoi.string().guid({ version: 'uuidv4' }).required(),
  body: customJoi
    .object({
      level04: customJoi.string().restrictedCharacter().max(200),
      level03: customJoi.array().items(customJoi.string().guid({ version: 'uuidv4' })),
      persona: customJoi
        .array()
        .items(customJoi.string().restrictedCharacter().trim().min(1).max(255).optional()),
      description: customJoi.string().restrictedCharacter().max(2000).trim(),
      motivations: customJoi.string().restrictedCharacter().max(2000).trim(),
      barriers: customJoi.string().restrictedCharacter().max(2000).trim(),
      noOfEmployees: customJoi.string().restrictedCharacter().max(50).trim(),
      locations: customJoi.object({
        level1: customJoi.array().items(customJoi.string().guid({ version: 'uuidv4' })),
        level2: customJoi
          .array()
          .items(customJoi.string().guid({ version: 'uuidv4' }))
          .allow(null, '')
          .optional(),
        level3: customJoi
          .array()
          .items(customJoi.string().guid({ version: 'uuidv4' }))
          .allow(null, '')
          .optional(),
      }),
      influence: customJoi
        .string().restrictedCharacter()
        .valid(...Object.values(Constant.OptionsEnum.Influence)),
      involvement: customJoi
        .string().restrictedCharacter()
        .valid(...Object.values(Constant.OptionsEnum.Involvement)),
    })
    .min(1),
}

const createStakeholderSchema = customJoi.object(stakeholderSchema, {
  abortEarly: true,
  allowUnknown: false,
})

const updateStakeholerSchema = createStakeholderSchema.fork(
  Object.keys(stakeholderSchema),
  (schema) => schema.optional()
)

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,
      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
    ]),
    requestValidation(updateStakeholerSchema, {
      extractValidationContentFromRequest: (context, req) => {
        return { ...req.params, body: { ...req.body } }
      },
      transformErrorMessage: (message) => {
        if (message.includes('must be')) throw new InvalidParamError(message)
        else throw new BadRequestError(message)
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      const projectUId = req.params.projectUId
      return retrieveClientUIdFromProjectUId(sequelize, projectUId)
    }),
    writeGuard({
      sequelize,
      redis,
      getIds: (_ctx, req) => [req.params.projectUId],
      getLevel: (_ctx, req) => Constant.Ids_Level_Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
