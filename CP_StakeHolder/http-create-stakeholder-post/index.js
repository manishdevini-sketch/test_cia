const {
  middleware,
  InvalidParamError,
  BadRequestError,
  CustomError,
  InternalError,
  routeGuard,
  writeGuard,
  API_ROLES,
  retrieveClientUIdFromProjectUId,
  webjobAppInsightLogger,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const Joi = require('joi')
const Constant = require('../config/constant')
const { createStakeholder } = require('../services/stakeholder.service')
const { default: axios } = require('axios')
const config = require('../config')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { clientRecordGuard } = require('@cp/common/src/middleware')
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache')

const handler = async (context, req) => {
  try {
    const inputdata = req.body
    const projectUId = req.params.projectUId
    inputdata.createdBy = context.userInfoUId

    const result = await createStakeholder(projectUId, inputdata)
    const lastElement = result[0].length - 1
    const res = JSON.parse(result[0][lastElement].Output_JSON)

    if (res[0].OutputCode == 0 || res[0].OutputCode == 2) {
      if (
        res[0].OutputMessage.includes('not valid') ||
        res[0].OutputMessage.includes('already exists')
      ) {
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
        context.res = {
          status: 400,
          body: {
            success: false,
            data: {
              message: res[0].OutputMessage,
            },
          },
        }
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

      instance.post(Constant.ISS_END_POINT, response).catch((error) => {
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
            stakeholderId: res[0].stakeholderUuid,
          },
        },
      }
    }
  } catch (error) {
    console.log(error)
    if (error.status) {
      throw new CustomError(error.message, error.status, error.body)
    } else {
      throw new InternalError(error)
    }
  }
}

const schema = {
  projectUId: Joi.string().guid({ version: 'uuidv4' }).required(),
  level04: Joi.string().max(200).required(),
  level03: Joi.array().items(
    Joi.string().guid({ version: 'uuidv4' }).required()
  ),
  persona: Joi.array().items(Joi.string().trim().min(1).max(255).optional()),
  description: Joi.string().max(2000).trim().required(),
  motivations: Joi.string().max(2000).trim().required(),
  barriers: Joi.string().max(2000).trim().required(),
  noOfEmployees: Joi.string().max(50).trim().required(),
  locations: Joi.object({
    level1: Joi.array().items(
      Joi.string().guid({ version: 'uuidv4' }).required()
    ),
    level2: Joi.array()
      .items(Joi.string().guid({ version: 'uuidv4' }))
      .allow(null, '')
      .optional(),
    level3: Joi.array()
      .items(Joi.string().guid({ version: 'uuidv4' }))
      .allow(null, '')
      .optional(),
  }),
  influence: Joi.string()
    .valid(...Object.values(Constant.OptionsEnum.Influence))
    .required(),
  involvement: Joi.string()
    .valid(...Object.values(Constant.OptionsEnum.Involvement))
    .required(),
}

const createStakeholderSchema = Joi.object(schema, {
  abortEarly: true,
  allowUnknown: false,
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,
      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
    ]),
    requestValidation(createStakeholderSchema, {
      extractValidationContentFromRequest: (context, req) => {
        return { ...req.params, ...req.body }
      },
      transformErrorMessage: (message) => {
        if (message.includes('must be')) throw new InvalidParamError(message)
        else throw new BadRequestError(message)
      },
    }),
    clientRecordGuard(async (ctx, req) =>
      retrieveClientUIdFromProjectUId(sequelize, req.params.projectUId)
    ),
    writeGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.params.projectUId],
      getLevel: (ctx, req) => Constant.Ids_Level_Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
