const {
  middleware,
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
const { updateStakeholderV2 } = require('../services/stakeholder.service')
const { default: axios } = require('axios')
const config = require('../config')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache')
const {invalidateFilterMetadataCache} = require('../utils/invalidate-filter-meta-data-cache')

const handler = async (context, req) => {
  const { userInfoUId } = context
  try {
    const inputdata = req.body
    const projectId = req.params.projectId
    const level04Id = req.params.level04Id
    inputdata.modifiedBy = userInfoUId

    const result = await updateStakeholderV2(projectId, level04Id, inputdata)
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
            name: res[0].stakeholderGroupName,
            id: res[0].stakeholderId,
          },
        ],
      }

      if (response.clientId && projectId) {
        invalidateSHTableCache(response.clientId, projectId)
        await invalidateFilterMetadataCache(projectId);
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
  projectId: customJoi
    .string()
    .guid({ version: 'uuidv4' })
    .required()
    .messages({
      'any.required': 'projectId' + Constant.joiErrMsg.requiredField,
      'string.guid': 'projectId' + Constant.joiErrMsg.validGuid,
      'string.empty': 'projectId' + Constant.joiErrMsg.empty,
    }),
  level04Id: customJoi
    .string()
    .guid({ version: 'uuidv4' })
    .required()
    .messages({
      'any.required': 'level04Id' + Constant.joiErrMsg.requiredField,
      'string.guid': 'level04Id' + Constant.joiErrMsg.validGuid,
      'string.empty': 'level04Id' + Constant.joiErrMsg.empty,
    }),
  body: customJoi
    .object({
      level04Group: customJoi
        .string().restrictedCharacter()
        .max(200)
        .required()
        .pattern(/^\s+$/, { invert: true })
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
          'string.pattern.invert.base':
            'level04Group' + Constant.joiErrMsg.empty,
        }),
      level03Ids: customJoi
        .array()
        .items(
          customJoi
            .string()
            .guid({ version: 'uuidv4' })
            .invalid(null, '')
            .messages({
              'string.guid': 'level03Ids' + Constant.joiErrMsg.validGuid,
            })
        )
        .min(1)
        .invalid(null, '')
        .messages({
          'any.invalid': 'level03Ids' + Constant.joiErrMsg.empty,
          'array.base': 'level03Ids' + Constant.joiErrMsg.array,
          'array.min': 'level03Ids' + Constant.joiErrMsg.empty,
          'any.required': 'level03Ids' + Constant.joiErrMsg.requiredField,
        })
        .required(),
      personaGroup: customJoi
        .array()
        .items(
          customJoi
            .string().restrictedCharacter()
            .max(50)
            .optional()
            .invalid(null, '')
            .pattern(/^\s+$/, { invert: true })
            .pattern(Constant.ALPHA_NUMERIC_PATTERN)

            .messages({
              'string.max': 'personaGroup' + Constant.joiErrMsg.max255,
              'string.base': 'personaGroup' + Constant.joiErrMsg.mustBeString,
            })
        )
        .custom((value, helpers) => {
          if (value.length === 0) {
            return helpers.message('personaGroup' + Constant.joiErrMsg.empty)
          }
          const lengthsSum = value.reduce(
            (acc, val) => acc + (val?.length ?? 0),
            0
          )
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
          'array.base': 'personaGroup' + Constant.joiErrMsg.array,
          'string.min': 'personaGroup' + Constant.joiErrMsg.empty,
          'string.pattern.base':
            'personaGroup ' +
            Constant.errorMsg.InvalidWithoutSpaceAlphaNumericInputMessage,
          'string.pattern.invert.base':
            'personaGroup' + Constant.joiErrMsg.empty,
        }),
      description: customJoi
        .string().restrictedCharacter()
        .max(2000)
        .trim()
        .required()
        .pattern(Constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
        .pattern(/^\s+$/, { invert: true })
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
      motivations: customJoi
        .string().restrictedCharacter()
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
      barriers: customJoi
        .string().restrictedCharacter()
        .max(2000)
        .trim()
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
      noOfEmployees: customJoi
        .string().restrictedCharacter()
        .max(50)
        .trim()
        .invalid(null, '')
        .valid(...Object.values(Constant.OptionsEnum.EstnoOfEmployee))
        .messages({
          'any.only': Constant.joiErrMsg.dropdown + 'noOfEmployees',
          'any.invalid': 'noOfEmployees' + Constant.joiErrMsg.empty,
          'any.required': 'noOfEmployees' + Constant.joiErrMsg.requiredField,
        })
        .required(),
      locations: customJoi
        .object({
          level1Ids: customJoi
            .array()
            .invalid(null, '')
            .items(customJoi.string().guid({ version: 'uuidv4' }).invalid(null, ''))
            .messages({
              'string.guid': 'level1Ids' + Constant.joiErrMsg.validGuid,
              'any.invalid': 'level1Ids' + Constant.joiErrMsg.empty,
              'array.base': 'level1Ids' + Constant.joiErrMsg.array,
              'any.required': 'level1Ids' + Constant.joiErrMsg.requiredField,
            })
            .custom((value, helpers) => {
              if (value.length === 0) {
                return helpers.message('level1Ids' + Constant.joiErrMsg.empty)
              }
              return value
            })
            .required(),
          level2Ids: customJoi
            .array()
            .items(customJoi.string().guid({ version: 'uuidv4' }).invalid(null, ''))
            .allow(null, '')
            .custom((value, helpers) => {
              if (value.length === 0) {
                return helpers.message('level2Ids' + Constant.joiErrMsg.empty)
              }
              return value
            })
            .optional()
            .messages({
              'string.guid': 'level2Ids' + Constant.joiErrMsg.validGuid,
              'array.base': 'level2Ids' + Constant.joiErrMsg.array,
              'any.invalid': 'level2Ids' + Constant.joiErrMsg.empty,
            }),
          level3Ids: customJoi
            .array()
            .items(customJoi.string().guid({ version: 'uuidv4' }).invalid(null, ''))
            .allow(null, '')
            .custom((value, helpers) => {
              if (value.length === 0) {
                return helpers.message('level3Ids' + Constant.joiErrMsg.empty)
              }
              return value
            })
            .optional()
            .messages({
              'string.guid': 'level3Ids' + Constant.joiErrMsg.validGuid,
              'array.base': 'level3Ids' + Constant.joiErrMsg.array,
              'any.invalid': 'level3Ids' + Constant.joiErrMsg.empty,
            }),
        })
        .custom((value, helpers) => {
          if (
            value.level3Ids &&
            value.level3Ids.length > 0 &&
            (!value.level2Ids || value.level2Ids.length === 0)
          ) {
            return helpers.message(
              'level2Ids' + Constant.joiErrMsg.requiredField
            )
          }
          return value
        })
        .messages({
          'object.base': 'locations' + Constant.joiErrMsg.object,
          'any.required': 'locations' + Constant.joiErrMsg.requiredField,
        })
        .required(),
      influence: customJoi
        .string().restrictedCharacter()
        .valid(...Object.values(Constant.OptionsEnum.Influence))
        .messages({
          'any.required': 'influence' + Constant.joiErrMsg.requiredField,
          'any.only': Constant.joiErrMsg.dropdown + 'influence',
          'any.invalid': 'influence' + Constant.joiErrMsg.empty,
        })
        .required(),
      involvement: customJoi
        .string().restrictedCharacter()
        .valid(...Object.values(Constant.OptionsEnum.Involvement))
        .messages({
          'any.required': 'involvement' + Constant.joiErrMsg.requiredField,
          'any.only': Constant.joiErrMsg.dropdown + 'involvement',
          'any.invalid': 'involvement' + Constant.joiErrMsg.empty,
        })
        .required(),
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
        if (
          message.includes('must be') ||
          message.includes('not allowed') ||
          message.includes('required pattern') ||
          message.includes('null') ||
          message.includes('dropdown') ||
          message.includes('security risk') ||
          message.includes(Constant.errorMsg.InvalidAlphaNumericInputMessage) ||
          message.includes(
            Constant.errorMsg.InvalidWithoutSpaceAlphaNumericInputMessage
          )
        ) {
          throw new CustomError(message, 422, {
            success: false,
            error: message,
          })
        } else
          throw new CustomError(message, 400, {
            success: false,
            error: message,
          })
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      const projectId = req.params.projectId
      return retrieveClientUIdFromProjectUId(sequelize, projectId)
    }),
    writeGuard({
      sequelize,
      redis,
      getIds: (_ctx, req) => [req.params.projectId],
      getLevel: (_ctx, req) => Constant.Ids_Level_Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
