const {
  middleware,
  CustomError,
  InternalError,
  routeGuard,
  writeGuard,
  API_ROLES,
  retrieveClientUIdFromProjectUId,
  webjobAppInsightLogger,
  customJoi
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const Constant = require('../config/constant')
const { createStakeholderV2 } = require('../services/stakeholder.service')
const { default: axios } = require('axios')
const config = require('../config')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { clientRecordGuard } = require('@cp/common/src/middleware')
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache')
const {invalidateFilterMetadataCache} = require('../utils/invalidate-filter-meta-data-cache')

const handler = async (context, req) => {
  try {
    const inputdata = req.body
    const projectId = req.params.projectId
    inputdata.createdBy = context.userInfoUId

    const result = await createStakeholderV2(projectId, inputdata)
    const lastElement = result[0].length - 1
    if (result[0][lastElement].error) {
      const err = JSON.parse(result[0][lastElement].error)
      const errcode = err[0].status
      const errmessage = err[0].message

      if (errcode === 422 || errcode === 409) {
        throw new CustomError(errmessage, errcode, {
          success: false,
          error: errmessage,
        })
      } else {
        throw new CustomError(errmessage, errcode, {
          success: false,
          error: Constant.errorMsg.MSG500,
        })
      }
    } else {
      const res = JSON.parse(result[0][lastElement].Output_JSON)
      const instance = axios.create({
        baseURL: config.ISS_API,
        headers: { Authorization: `Bearer ${config.ISS_TOKEN}` },
      })
      const response = {
        clientId: res[0].clientUuid,
        stakeholderGroups: [
          {
            stakeholderGroupName: res[0].stakeholderGroupName,
            stakeholderId: res[0].stakeholderId,
          },
        ],
      }

      if (response.clientId && projectId) {
        invalidateSHTableCache(response.clientId, projectId)
        await invalidateFilterMetadataCache(projectId);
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
            level04Id: res[0].stakeholderId,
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
  projectId: customJoi.string()
    .guid({ version: 'uuidv4' })
    .required()
    .messages({
      'any.required': 'projectId' + Constant.joiErrMsg.requiredField,
      'string.guid': 'projectId' + Constant.joiErrMsg.validGuid,
      'string.empty': 'projectId' + Constant.joiErrMsg.empty,
    }),
  level04Group: customJoi.string().restrictedCharacter()
    .max(200)
    .pattern(/^\s+$/, { invert: true })
    .required()
    .pattern(Constant.ALPHA_NUMERIC_PATTERN)
    .invalid(null, '')
    .messages({
      'string.max': 'level04Group' + Constant.joiErrMsg.max200,
      'any.required': 'level04Group' + Constant.joiErrMsg.requiredField,
      'any.invalid': 'level04Group' + Constant.joiErrMsg.empty,
      'string.base': 'level04Group' + Constant.joiErrMsg.mustBeString,
      'string.pattern.base':
        'level04Group ' +
        Constant.errorMsg.InvalidWithoutSpaceAlphaNumericInputMessage,
      'string.pattern.invert.base': 'level04Group' + Constant.joiErrMsg.empty,
    }),
  level03Ids: customJoi.array()
    .items(
      customJoi.string()
        .guid()
        .invalid(null, '')
        .message({
          'string.guid': 'level03Ids' + Constant.joiErrMsg.validGuid,
        })
    )
    .min(1)
    .invalid(null, '')
    .messages({
      'any.invalid': 'level03Ids' + Constant.joiErrMsg.null,
      'array.base': 'level03Ids' + Constant.joiErrMsg.array,
      'array.min': 'level03Ids' + Constant.joiErrMsg.empty,
      'any.required': 'level03Ids' + Constant.joiErrMsg.requiredField,
    })
    .required(),
  personaGroup: customJoi.array()
    .items(
      customJoi.string().restrictedCharacter()
        .pattern(/^\s+$/, { invert: true })
        .max(50)
        .invalid(null, '')
        .optional()
        .pattern(Constant.ALPHA_NUMERIC_PATTERN)
        .messages({
          'string.base': 'personaGroup' + Constant.joiErrMsg.mustBeString,
        })
    )
    .custom((value, helpers) => {
      if (value.length === 0) {
        return helpers.message('personaGroup' + Constant.joiErrMsg.empty)
      }
      const lengthsSum = value.reduce((acc, val) => acc + (val?.length ?? 0), 0)
      if (lengthsSum > 255) {
        return helpers.message(
          'The overall length of Persona must be less than or equal to 255 characters.'
        )
      }
      return value
    })
    .invalid(null, '')
    .messages({
      'string.max': 'personaGroup' + Constant.joiErrMsg.max255,
      'any.required': 'personaGroup' + Constant.joiErrMsg.requiredField,
      'any.invalid': 'personaGroup' + Constant.joiErrMsg.empty,
      'array.min': 'personaGroup' + Constant.joiErrMsg.empty,
      'array.base': 'personaGroup' + Constant.joiErrMsg.empty,
      'string.min': 'personaGroup' + Constant.joiErrMsg.empty,
      'string.pattern.base':
        'personaGroup ' +
        Constant.errorMsg.InvalidWithoutSpaceAlphaNumericInputMessage,
      'string.pattern.invert.base': 'personaGroup' + Constant.joiErrMsg.empty,
    }),
  description: customJoi.string().restrictedCharacter()
    .max(2000)
    .required()
    .pattern(/^\s+$/, { invert: true })
    .pattern(Constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
    .invalid(null, '')
    .messages({
      'string.max': 'description' + Constant.joiErrMsg.max2000,
      'any.required': 'description' + Constant.joiErrMsg.requiredField,
      'any.invalid': 'description' + Constant.joiErrMsg.empty,
      'string.base': 'description' + Constant.joiErrMsg.mustBeString,
      'string.pattern.base':
        'description ' + Constant.errorMsg.InvalidAlphaNumericInputMessage,
      'string.pattern.invert.base': 'description' + Constant.joiErrMsg.empty,
    }),
  motivations: customJoi.string().restrictedCharacter()
    .max(2000)
    .required()
    .pattern(Constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .invalid(null, '')
    .messages({
      'string.max': 'motivations' + Constant.joiErrMsg.max2000,
      'any.required': 'motivations' + Constant.joiErrMsg.requiredField,
      'any.invalid': 'motivations' + Constant.joiErrMsg.empty,
      'string.base': 'motivations' + Constant.joiErrMsg.mustBeString,
      'string.pattern.base':
        'motivations ' + Constant.errorMsg.InvalidAlphaNumericInputMessage,
      'string.pattern.invert.base': 'motivations' + Constant.joiErrMsg.empty,
    }),
  barriers: customJoi.string().restrictedCharacter()
    .max(2000)
    .required()
    .pattern(Constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .invalid(null, '')
    .messages({
      'string.max': 'barriers' + Constant.joiErrMsg.max2000,
      'any.required': 'barriers' + Constant.joiErrMsg.requiredField,
      'any.invalid': 'barriers' + Constant.joiErrMsg.empty,
      'string.base': 'barriers' + Constant.joiErrMsg.mustBeString,
      'string.pattern.base':
        'barriers ' + Constant.errorMsg.InvalidAlphaNumericInputMessage,
      'string.pattern.invert.base': 'barriers' + Constant.joiErrMsg.empty,
    }),
  noOfEmployees: customJoi.string().restrictedCharacter()
    .max(50)
    .trim()
    .required()
    .valid(...Object.values(Constant.OptionsEnum.EstnoOfEmployee))
    .messages({
      'any.only': Constant.joiErrMsg.dropdown + 'noOfEmployees',
      'any.invalid': 'noOfEmployees' + Constant.joiErrMsg.empty,
      'string.max': 'noOfEmployees' + Constant.joiErrMsg.max50CR,
      'any.required': 'noOfEmployees' + Constant.joiErrMsg.requiredField,
    }),
  locations: customJoi.object({
    level1Ids: customJoi.array()
      .items(
        customJoi.string()
          .guid()
          .invalid(null, '')
          .messages({
            'string.guid': 'level1Ids' + Constant.joiErrMsg.validGuid,
          })
      )
      .custom((value, helpers) => {
        if (value.length === 0) {
          return helpers.message('level1Ids' + Constant.joiErrMsg.empty)
        }
        return value
      })
      .invalid(null, '')
      .messages({
        'any.invalid': 'level1Ids' + Constant.joiErrMsg.empty,
        'array.base': 'level1Ids' + Constant.joiErrMsg.array,
        'any.required': 'level1Ids' + Constant.joiErrMsg.requiredField,
      })
      .required(),
    level2Ids: customJoi.array()
      .items(
        customJoi.string()
          .guid()
          .invalid(null, '')
          .message({
            'string.guid': 'level2Ids' + Constant.joiErrMsg.validGuid,
          })
      )
      .custom((value, helpers) => {
        if (value.length === 0) {
          return helpers.message('level2Ids' + Constant.joiErrMsg.empty)
        }
        return value
      })
      .allow(null)
      .messages({
        'any.invalid': 'level2Ids' + Constant.joiErrMsg.empty,
        'array.base': 'level2Ids' + Constant.joiErrMsg.array,
      }),
    level3Ids: customJoi.array()
      .items(
        customJoi.string()
          .guid()
          .invalid(null, '')
          .message({
            'string.guid': 'level3Ids' + Constant.joiErrMsg.validGuid,
          })
      )
      .custom((value, helpers) => {
        if (value.length === 0) {
          return helpers.message('level3Ids' + Constant.joiErrMsg.empty)
        }
        return value
      })
      .allow(null)
      .messages({
        'any.invalid': 'level3Ids' + Constant.joiErrMsg.empty,
        'array.base': 'level3Ids' + Constant.joiErrMsg.array,
      }),
  })
    .custom((value, helpers) => {
      if (
        value.level3Ids &&
        value.level3Ids.length > 0 &&
        (!value.level2Ids || value.level2Ids.length === 0)
      ) {
        return helpers.message('level2Ids' + Constant.joiErrMsg.requiredField)
      }
      return value
    })
    .messages({
      'object.base': 'locations' + Constant.joiErrMsg.object,
      'any.required': 'locations' + Constant.joiErrMsg.requiredField,
    })
    .required(),
  influence: customJoi.string().restrictedCharacter()
    .valid(...Object.values(Constant.OptionsEnum.Influence))
    .required()
    .invalid(null, '')
    .messages({
      'any.required': 'influence' + Constant.joiErrMsg.requiredField,
      'any.only': Constant.joiErrMsg.dropdown + 'influence',
      'any.invalid': 'influence' + Constant.joiErrMsg.empty,
      'string.base': 'influence' + Constant.joiErrMsg.mustBeString,
    })
    .required(),
  involvement: customJoi.string().restrictedCharacter()
    .valid(...Object.values(Constant.OptionsEnum.Involvement))
    .required()
    .invalid(null, '')
    .messages({
      'any.required': 'involvement' + Constant.joiErrMsg.requiredField,
      'any.only': Constant.joiErrMsg.dropdown + 'involvement',
      'any.invalid': 'involvement' + Constant.joiErrMsg.empty,
      'string.base': 'involvement' + Constant.joiErrMsg.mustBeString,
    })
    .required(),
}

const createStakeholderSchema = customJoi.object(schema, {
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
        if (
          message.includes('must be') ||
          message.includes('not allowed') ||
          message.includes('required pattern') ||
          message.includes(Constant.errorMsg.InvalidAlphaNumericInputMessage) ||
          message.includes('null') ||
          message.includes('dropdown') ||
          message.includes('security risk') ||
          message.includes(
            Constant.errorMsg.InvalidWithoutSpaceAlphaNumericInputMessage
          )
        )
          throw new CustomError(message, 422, {
            success: false,
            error: message,
          })
        else
          throw new CustomError(message, 400, {
            success: false,
            error: message,
          })
      },
    }),
    clientRecordGuard(async (ctx, req) =>
      retrieveClientUIdFromProjectUId(sequelize, req.params.projectId)
    ),
    writeGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.params.projectId],
      getLevel: (ctx, req) => Constant.Ids_Level_Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
