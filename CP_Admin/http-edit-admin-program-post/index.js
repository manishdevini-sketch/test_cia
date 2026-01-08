const { updateProgram } = require('../controller/ProgramController')
const {
  API_ROLES,
  BadRequestError,
  clientRecordGuard,
  CustomError,
  IDS_LEVEL,
  InternalError,
  InvalidParamError,
  middleware,
  retrieveClientUIdFromProgramUId,
  routeGuard,
  writeGuard,
  customJoi,
} = require('@cp/common')
const { redis } = require('../redis')
const sequelize = require('../config/database')

const { requestValidation } = require('@senacor/azure-function-middleware')
const {
  dateValidation,
  validateNotEmptyOrWhitespace,
} = require('../utils/utils')
const {
  ProgramErrorCode,
  ERROR_MESSAGE,
  ProgramType,
  joiErrMsg,
} = require('../config/constant')
const moment = require('moment')
const constant = require('../config/constant')
const {
  validateProgramReqBody,
} = require('../middleware/programSchemaValidation')
const { customDateValidation } = require('../utils/joi-validation')

const handler = async function (context, req) {
  try {
    let data = req.body
    const programId = req.query.programId
    const clientId = req.query.clientId
    data.clientId = clientId
    data.programId = programId
    data.modifiedBy = context.userInfoUId
    data = JSON.stringify(data)

    const result = await updateProgram(data)

    if (result[0].OutputCode === 1) {
      context.res = {
        ...context.res,
        status: 200,
        body: {
          success: true,
        },
      }
    }
  } catch (error) {
    if (error.status === 422) {
      throw error
    } else if (error.status === 409) {
      throw error
    } else if (error.status !== 500) {
      throw new CustomError(error.message, error.status, error.body)
    } else {
      throw new InternalError(error.message)
    }
  }
}

// Note: .pattern(/^\s+$/, { invert: true }) validation for empty string with white spaces
const schema = customJoi.object({
  query: customJoi.object({
    programId: customJoi.string().guid().required().messages({
      'any.required': joiErrMsg.programRequired,
    }),
    clientId: customJoi
      .string()
      .disallow(null, '')
      .guid({ version: 'uuidv4' })
      .required()
      .messages({
        'any.required': joiErrMsg.clientIdRequired,
      }),
  }),
  body: customJoi
    .object({
      title: customJoi
        .string()
        .restrictedCharacter()
        .disallow(null, '')
        .max(constant.Char240)
        .pattern(/^\s+$/, { invert: true })
        .pattern(constant.ALPHA_NUMERIC_PATTERN)
        .required()
        .custom((value, helpers) => {
          if(!constant.NO_PIPE_PATTERN.test(value))
          {
            return helpers.message(constant.joiErrMsg.PipeCharacter)
          }
          return value
        })
        .messages({
          'string.max': 'Title' + joiErrMsg.exceed240Char,
          'any.required': 'Title' + joiErrMsg.requiredField,
          'any.invalid': 'Title' + joiErrMsg.mandatoryField,
          'string.pattern.base':
            'Title :' + joiErrMsg.InvalidAlphaNumericInputMessage,
          'string.pattern.invert.base': 'Title' + joiErrMsg.mandatoryField,
        }),

      description: customJoi
        .string()
        .restrictedCharacter()
        .disallow(null, '')
        .max(2000)
        .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATERN)
        .when('status', {
          is: 'Draft',
          then: customJoi
            .optional()
            .allow(null, '')
            .messages({
              'string.max': 'Description' + joiErrMsg.exceed2000Char,
              'any.invalid': 'Description' + joiErrMsg.mandatoryField,
              'string.pattern.base':
                'Description :' +
                joiErrMsg.InvalidSpacesAlphaNumericInputMessage,
              'string.empty': 'Description' + joiErrMsg.mandatoryField,
            }),
          otherwise: customJoi
            .required()
            .disallow(null, '')
            .messages({
              'string.max': 'Description' + joiErrMsg.exceed2000Char,
              'any.required': 'Description' + joiErrMsg.requiredField,
              'any.invalid': 'Description' + joiErrMsg.mandatoryField,
              'string.pattern.base':
                'Description :' +
                joiErrMsg.InvalidSpacesAlphaNumericInputMessage,
              'string.empty': 'Description' + joiErrMsg.mandatoryField,
            }),
        })
        .custom(validateNotEmptyOrWhitespace),

      sponsor: customJoi
        .string()
        .restrictedCharacter()
        .disallow(null, '')
        .max(256)
        .pattern(/^\s+$/, { invert: true })
        .pattern(constant.ALPHA_NUMERIC_PATTERN)
        .required()
        .messages({
          'string.max': 'Sponsor' + joiErrMsg.exceed256Char,
          'any.required': 'Sponsor' + joiErrMsg.requiredField,
          'any.invalid': 'Sponsor' + joiErrMsg.mandatoryField,
          'string.pattern.base':
            'Sponsor :' + joiErrMsg.InvalidAlphaNumericInputMessage,
          'string.pattern.invert.base': 'Sponsor' + joiErrMsg.mandatoryField,
        }),

      leads: customJoi
        .string()
        .restrictedCharacter()
        .disallow(null, '')
        .max(256)
        .pattern(/^\s+$/, { invert: true })
        .pattern(constant.ALPHA_NUMERIC_PATTERN)
        .required()
        .messages({
          'string.max': 'Leads' + joiErrMsg.exceed256Char,
          'any.required': 'Leads' + joiErrMsg.requiredField,
          'any.invalid': 'Leads' + joiErrMsg.mandatoryField,
          'string.pattern.base':
            'Leads :' + joiErrMsg.InvalidAlphaNumericInputMessage,
          'string.pattern.invert.base': 'Leads' + joiErrMsg.mandatoryField,
        }),

      programType: customJoi
        .string()
        .valid(
          ProgramType.SAP,
          ProgramType.WORKDAY,
          ProgramType.ORACLE,
          ProgramType.SALESFORCE,
          ProgramType.MICROSOFT,
          ProgramType.ADOBE,
          ProgramType.OTHERS,
          ProgramType.MERGERACQUISITION,
          ProgramType.MANAGEDSERVICES,
          ProgramType.BUSINESSTRANSFORMATION,
          ProgramType.TALENTTRANSFORMATION,
          ProgramType.ERPIMPLEMENTATION,
          ProgramType.CLOUDMIGRATION,
          ProgramType.ESGTRANSFORMATION,
          ProgramType.OTHER
        )
        .required()
        .messages({
          'any.only': joiErrMsg.dropdownRequired + 'ProgramType',
          'any.required': 'programType' + joiErrMsg.requiredField,
        }),

      status: customJoi.string().valid('Draft', null).optional().messages({
        'any.only': joiErrMsg.status,
      }),

      phases: customJoi
        .array()
        .items(
          customJoi.object({
            id: customJoi
              .string()
              .guid({ version: 'uuidv4' })
              .messages({
                'string.guid': 'PhaseId' + joiErrMsg.invalidUId,
              }),
            name: customJoi
              .string()
              .restrictedCharacter()
              .disallow(null, '')
              .pattern(/^\s+$/, { invert: true })
              .pattern(constant.ALPHA_NUMERIC_PATTERN)
              .max(256)
              .required()
              .messages({
                'string.max': 'PhaseName' + joiErrMsg.exceed256Char,
                'any.required': 'PhaseName' + joiErrMsg.requiredField,
                'any.invalid': 'PhaseName' + joiErrMsg.mandatoryField,
                'string.pattern.invert.base':
                  'PhaseName' + joiErrMsg.mandatoryField,
              }),
            startDate: customJoi
              .string()
              .disallow(null, '')
              .custom(customDateValidation)
              .required()
              .messages({
                'any.required': 'StartDate' + joiErrMsg.requiredField,
                'any.invalid': 'StartDate' + joiErrMsg.mandatoryField,
                'any.invalidDate': 'StartDate' + joiErrMsg.validDate,
              }),
            endDate: customJoi
              .string()
              .disallow(null, '')
              .custom(customDateValidation)
              .required()
              .messages({
                'any.required': 'EndDate' + joiErrMsg.requiredField,
                'any.invalid': 'EndDate' + joiErrMsg.mandatoryField,
                'any.invalidDate': 'EndDate' + joiErrMsg.validDate,
              }),
            milestones: customJoi
              .array()
              .allow(null, '')
              .items(
                customJoi.object({
                  id: customJoi
                    .string()
                    .guid({ version: 'uuidv4' })
                    .messages({
                      'string.guid': 'MilestoneId' + joiErrMsg.invalidUId,
                    }),
                  name: customJoi
                    .string()
                    .restrictedCharacter()
                    .disallow(null, '')
                    .pattern(/^\s+$/, { invert: true })
                    .pattern(constant.ALPHA_NUMERIC_PATTERN)
                    .max(256)
                    .required()
                    .messages({
                      'string.max': 'MilestoneName' + joiErrMsg.exceed256Char,
                      'any.required': 'MilestoneName' + joiErrMsg.requiredField,
                      'any.invalid': 'MilestoneName' + joiErrMsg.mandatoryField,
                      'string.pattern.invert.base':
                        'MilestoneName' + joiErrMsg.mandatoryField,
                    }),
                  eventDate: customJoi
                    .string()
                    .disallow(null, '')
                    .custom(customDateValidation)
                    .required()
                    .messages({
                      'any.required': 'EventDate' + joiErrMsg.requiredField,
                      'any.invalid': 'EventDate' + joiErrMsg.mandatoryField,
                      'any.invalidDate': 'EventDate' + joiErrMsg.validDate,
                    }),
                })
              )
              .unique((a, b) => {
                // Milestone name or event date must be unique
                return (
                  a.name === b.name &&
                  moment(a.eventDate).format('YYYY-MM-DDTHH:mm:ss.sssZ') ===
                    moment(b.eventDate).format('YYYY-MM-DDTHH:mm:ss.sssZ')
                )
              })
              .optional(),
          })
        )
        .min(1)
        .disallow(null, '')
        .unique('name')
        .required()
        .messages({
          'any.required': 'Phase' + joiErrMsg.requiredField,
          'array.min': 'Phase' + joiErrMsg.mandatoryField,
          'any.invalid': 'Phase' + joiErrMsg.mandatoryField,
        }),
    })
    .required()
    .messages({
      'any.required': 'Request body' + joiErrMsg.requiredField,
    }),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,
      API_ROLES.ProgramEditor,
    ]),
    validateProgramReqBody,
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => {
        return {
          query: req.query,
          body: req.body,
        }
      },
      transformErrorMessage: (message) => {
        const notMessageKeywords =
          !message.includes(ERROR_MESSAGE.CANNOT_BE) &&
          !message.includes(ERROR_MESSAGE.NOT_ALLOWED) &&
          !message.includes(ERROR_MESSAGE.INVERTED_PATTERN) &&
          !message.includes(ERROR_MESSAGE.IS_REQUIRED) &&
          !message.includes(ERROR_MESSAGE.NOT_VALID) &&
          !message.includes(ERROR_MESSAGE.MUST_BE_VALID) &&
          !message.includes(ERROR_MESSAGE.RESTRICTED_PATTERN)

        const entityType = message.includes('milestones')
          ? 'Milestone'
          : 'Phase'
        const allowedFields = ['name', 'startDate', 'endDate', 'eventDate']
        const errorField = allowedFields.find((field) =>
          message.includes(field)
        )
        const isDuplicateValue = message.includes('contains a duplicate value')

        switch (true) {
          case message.includes('milestones') && isDuplicateValue:
            throw new CustomError(
              message,
              409,
              { success: false, error: 'Milestone' + joiErrMsg.alreadyExists },
              ProgramErrorCode.DUPLICATE_MILESTONE
            )

          case message.includes('phases') && isDuplicateValue:
            throw new CustomError(
              message,
              409,
              { success: false, error: 'Phase' + joiErrMsg.duplicateValue },
              ProgramErrorCode.DUPLICATE_PHASE
            )

          case message.includes('phases') &&
            !message.includes('milestones') &&
            notMessageKeywords:
            throw new InvalidParamError(
              message,
              ProgramErrorCode.DUPLICATE_PHASE
            )
          case message.includes('milestones') && notMessageKeywords:
            throw new InvalidParamError(
              message,
              ProgramErrorCode.DUPLICATE_MILESTONE
            )

          case (message.includes('phases') || message.includes('milestones')) &&
            message.includes('must be in iso format'):
            throw new CustomError(message, 422, {
              success: false,
              error: `${entityType} ${errorField} must be in iso format`,
            })

          case errorField:
            throw new CustomError(message, 422, {
              success: false,
              error: `${entityType} ${errorField} cannot be empty/null.`,
            })
          default:
            if (
              message.includes(ERROR_MESSAGE.MUST_BE_VALID) ||
              message.includes(ERROR_MESSAGE.NOT_ALLOWED_EMPTY) ||
              message.includes(ERROR_MESSAGE.INVERTED_PATTERN) ||
              message.includes(ERROR_MESSAGE.NOT_VALID) ||
              message.includes('characters') ||
              message.includes(joiErrMsg.mandatoryField) ||
              message.includes(joiErrMsg.duplicateValue) ||
              message.includes(joiErrMsg.dropdownRequired) ||
              message.includes(joiErrMsg.invalidUId) ||
              message.includes(ERROR_MESSAGE.MATCH_FAILS) ||
              message.includes(joiErrMsg.InvalidAlphaNumericInputMessage)
            ) {
              throw new CustomError(message, 422, {
                success: false,
                error: message,
              })
            } else {
              throw new BadRequestError(message)
            }
        }
      },
    }),
    (_, req) => dateValidation(req.body.phases),
    clientRecordGuard(async (_, req) => {
      return Promise.resolve(req.query.clientId)
    }),
    clientRecordGuard(async (_, req) =>
      retrieveClientUIdFromProgramUId(sequelize, req.query.programId)
    ),
    writeGuard({
      sequelize,
      redis,
      getIds: (_, req) => [req.query.programId],
      getLevel: () => IDS_LEVEL.Program,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
