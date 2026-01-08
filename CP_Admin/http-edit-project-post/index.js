const moment = require('moment')
const { updateProject } = require('../controller/UpdateProjectController')
const { redis } = require('../redis')
const sequelize = require('../config/database')
const { asyncAwaitHandler } = require('../utils/async-await-handler')
const {
  API_ROLES,
  clientRecordGuard,
  CustomError,
  IDS_LEVEL,
  InternalError,
  InvalidParamError,
  middleware,
  readGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
  routeGuard,
  writeGuard,
  customJoi
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const {
  ProjectErrorCode,
  ERROR_MESSAGE,
  joiErrMsg,
} = require('../config/constant')
const {
  validateUpdateProjectReqBody,
  projectSchemaValidation,
} = require('../middleware/projectSchemaValidation')
const constant = require('../config/constant')
const { validateNotEmptyOrWhitespace } = require('../utils/utils')
const { customDateValidation } = require('../utils/joi-validation')
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache')

const parseResponse = (response) => {
  const lastElement = response[0].length - 1
  const res = response[0][lastElement].Error
    ? JSON.parse(response[0][lastElement].Error)
    : JSON.parse(response[0][lastElement].Output_JSON)
  return { res, error: !!response[0][lastElement].Error }
}

const parseErrorCode = (errorMsg) => {
  const notMessageKeywords =
    !errorMsg.includes(ERROR_MESSAGE.NOT_ALLOWED) &&
    !errorMsg.includes(ERROR_MESSAGE.NOT_ALLOWED_EMPTY) &&
    !errorMsg.includes(ERROR_MESSAGE.IS_REQUIRED) &&
    !errorMsg.includes(ERROR_MESSAGE.NOT_VALID) &&
    !errorMsg.includes(ERROR_MESSAGE.MUST_BE_VALID)

  if (errorMsg.includes('title') && notMessageKeywords) {
    return ProjectErrorCode.DUPLICATE_TITLE
  } else if (errorMsg.includes('Phase') && notMessageKeywords) {
    return ProjectErrorCode.DUPLICATE_PHASE
  } else if (errorMsg.includes('Milestone') && notMessageKeywords) {
    return ProjectErrorCode.DUPLICATE_MILESTONE
  } else if (errorMsg.includes('Workstream') && notMessageKeywords) {
    return ProjectErrorCode.DUPLICATE_WORKSTREAM
  }
}

const handler = async function (context, req) {
  const { programId, projectId } = req.query
  const data = req.body
  data.modifiedBy = context.userInfoUId

  const { error: updateError, response } = await asyncAwaitHandler(
    updateProject(data, context, programId, projectId)
  )

  if (updateError?.status === 409) {
    const errorCode = parseErrorCode(updateError.message)
    throw new CustomError(
      updateError.message,
      updateError.status,
      {
        success: false,
        error: updateError.body.message,
      },
      errorCode
    )
  } else if (updateError?.status === 422) {
    throw new CustomError(updateError.message, updateError.status, {
      success: false,
      error: updateError.body.message,
    })
  } else if (updateError?.status && updateError?.status !== 500) {
    throw new CustomError(updateError.body.message, updateError.status, {
      success: false,
      error: updateError.body.message,
    })
  } else if (updateError) {
    throw new InternalError(updateError.message)
  }

  const { res, error } = parseResponse(response)

  if (error) {
    const errorMsg = res[0].message
    const errorCode = parseErrorCode(errorMsg)
    throw new InvalidParamError(errorMsg, errorCode)
  }

  await invalidateSHTableCache(context.clientUId, projectId)

  context.res = {
    headers: {
      ...context.res.headers,
      'Content-Type': 'application/json',
    },
    status: 200,
    body: {
      success: true,
    },
  }
}

const schema = customJoi.object()
  .keys({
    programId: customJoi.string()
      .guid({ version: ['uuidv4'] })
      .required()
      .messages({
        'any.required': 'programId' + joiErrMsg.requiredField,
        'string.guid': 'programId' + joiErrMsg.invalidUId,
      }),
    projectId: customJoi.string()
      .guid({ version: ['uuidv4'] })
      .required()
      .messages({
        'any.required': 'projectId' + joiErrMsg.requiredField,
        'string.guid': 'projectId' + joiErrMsg.invalidUId,
      }),

    status: customJoi.string().optional().valid('Draft', null).messages({
      'any.only': joiErrMsg.status,
    }),

    title: customJoi.string().restrictedCharacter()
      .max(constant.Char240)
      .pattern(/^\s+$/, { invert: true })
      .disallow(null, '')
      .required()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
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

    leads: customJoi.string().restrictedCharacter()
      .max(256)
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .when('status', {
        is: 'Draft',
        then: customJoi.optional()
          .allow(null, '')
          .messages({
            'string.max': 'leads' + joiErrMsg.exceed256Char,
            'string.empty': 'leads' + joiErrMsg.mandatoryField,
            'string.pattern.base':
              'leads :' + joiErrMsg.InvalidAlphaNumericInputMessage,
            'string.pattern.invert.base': 'leads' + joiErrMsg.mandatoryField,
          }),
        otherwise: customJoi.required().messages({
          'string.max': 'leads' + joiErrMsg.exceed256Char,
          'any.required': 'leads' + joiErrMsg.requiredField,
          'any.invalid': 'leads' + joiErrMsg.mandatoryField,
          'string.pattern.base':
            'leads :' + joiErrMsg.InvalidAlphaNumericInputMessage,
          'string.pattern.invert.base': 'leads' + joiErrMsg.mandatoryField,
          'string.empty': 'leads' + joiErrMsg.mandatoryField,
        }),
      }),

    description: customJoi.string().restrictedCharacter()
      .max(2000)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATERN)
      .when('status', {
        is: 'Draft',
        then: customJoi.optional()
          .allow(null, '')
          .messages({
            'string.max': 'description' + joiErrMsg.exceed2000Char,
            'any.required': 'description' + joiErrMsg.requiredField,
            'any.invalid': 'description' + joiErrMsg.mandatoryField,
            'string.pattern.base':
              'description :' + joiErrMsg.InvalidSpacesAlphaNumericInputMessage,
            'string.pattern.invert.base':
              'description' + joiErrMsg.mandatoryField,
            'string.empty': 'description' + joiErrMsg.mandatoryField,
          }),
        otherwise: customJoi.required()
          .disallow(null, '')
          .messages({
            'string.max': 'description' + joiErrMsg.exceed2000Char,
            'any.required': 'description' + joiErrMsg.requiredField,
            'any.invalid': 'description' + joiErrMsg.mandatoryField,
            'string.pattern.base':
              'description :' + joiErrMsg.InvalidSpacesAlphaNumericInputMessage,
            'string.pattern.invert.base':
              'description' + joiErrMsg.mandatoryField,
            'string.empty': 'description' + joiErrMsg.mandatoryField,
          }),
      })
      .custom(validateNotEmptyOrWhitespace),

    workstreams: customJoi.array()
      .unique('name')
      .items(
        customJoi.object().keys({
          id: customJoi.string()
            .guid({ version: ['uuidv4'] })
            .messages({
              'string.guid': 'workstreams' + joiErrMsg.invalidUId,
            }),

          name: customJoi.string().restrictedCharacter()
            .disallow(null, '')
            .max(constant.Char240)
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
              'string.max': 'workstreams' + joiErrMsg.exceed240Char,
              'any.required': 'workstreams' + joiErrMsg.requiredField,
              'any.invalid': 'workstreams' + joiErrMsg.mandatoryField,
              'string.pattern.base':
                'workstreams :' + joiErrMsg.InvalidAlphaNumericInputMessage,
            }),

          identityLead: customJoi.string().restrictedCharacter()
            .allow(null, '')
            .max(256)
            .pattern(constant.ALPHA_NUMERIC_PATTERN)
            .required()
            .messages({
              'string.max': 'identityLead' + joiErrMsg.exceed256Char,
              'string.pattern.base':
                'identityLead :' + joiErrMsg.InvalidAlphaNumericInputMessage,
            }),
        })
      )
      .allow(null, ''),

    phases: customJoi.array()
      .min(1)
      .disallow(null, '')
      .unique('name')
      .items(
        customJoi.object().keys({
          id: customJoi.string()
            .guid({ version: ['uuidv4'] })
            .messages({
              'string.guid': 'phasesId' + joiErrMsg.invalidUId,
            }),

          name: customJoi.string().restrictedCharacter()
            .max(256)
            .disallow(null, '')
            .pattern(constant.ALPHA_NUMERIC_PATTERN)
            .required()
            .messages({
              'string.max': 'phasesName' + joiErrMsg.exceed256Char,
              'any.required': 'phasesName' + joiErrMsg.requiredField,
              'any.invalid': 'phasesName' + joiErrMsg.mandatoryField,
              'string.pattern.base':
                'phasesName :' + joiErrMsg.InvalidAlphaNumericInputMessage,
            }),

          startDate: customJoi.string()
            .disallow(null, '')
            .required()
            .messages({
              'any.required': 'StartDate' + joiErrMsg.requiredField,
              'any.invalid': 'StartDate' + joiErrMsg.mandatoryField,
              'any.invalidDate': 'StartDate' + joiErrMsg.validDate,
            })
            .custom(customDateValidation),

          endDate: customJoi.string()
            .disallow(null, '')
            .required()
            .messages({
              'any.required': 'EndDate' + joiErrMsg.requiredField,
              'any.invalid': 'EndDate' + joiErrMsg.mandatoryField,
              'any.invalidDate': 'EndDate' + joiErrMsg.validDate,
            })
            .custom(customDateValidation),

          milestones: customJoi.array()
            .allow(null, '')
            .unique((a, b) => {
              // Milestone name or event date must be unique
              return (
                a.name === b.name &&
                moment(a.eventDate).format('YYYY-MM-DDTHH:mm:ss.sssZ') ===
                  moment(b.eventDate).format('YYYY-MM-DDTHH:mm:ss.sssZ')
              )
            })
            .items(
              customJoi.object().keys({
                id: customJoi.string()
                  .guid({
                    version: ['uuidv4'],
                  })
                  .messages({
                    'string.guid': 'milestoneId' + joiErrMsg.invalidUId,
                  }),

                name: customJoi.string().restrictedCharacter()
                  .disallow(null, '')
                  .max(256)
                  .pattern(constant.ALPHA_NUMERIC_PATTERN)
                  .required()
                  .messages({
                    'string.max': 'milestoneName' + joiErrMsg.exceed256Char,
                    'any.required': 'milestoneName' + joiErrMsg.requiredField,
                    'any.invalid': 'milestoneName' + joiErrMsg.mandatoryField,
                    'string.pattern.base':
                      'milestoneName :' +
                      joiErrMsg.InvalidAlphaNumericInputMessage,
                  }),

                eventDate: customJoi.string()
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
            .optional(),
        })
      )
      .when('status', {
        is: 'Draft',
        then: customJoi.optional(),
        otherwise: customJoi.required().messages({
          'any.required': 'Phase' + joiErrMsg.requiredField,
          'array.min': 'Phase' + joiErrMsg.mandatoryField,
          'any.invalid': 'Phase' + joiErrMsg.mandatoryField,
        }),
      })
  })
  .required()
  .messages({
    'any.required': 'Request body' + joiErrMsg.requiredField,
  })

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,
      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
    ]),
    validateUpdateProjectReqBody,
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => {
        return {
          ...req.query,
          ...req.body,
        }
      },
      // TODO: refactor this to address cognitive complexity linting: https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/21110
      transformErrorMessage: (message) => {
        const notMessageKeywords =
          !message.includes(ERROR_MESSAGE.NOT_ALLOWED) &&
          !message.includes(ERROR_MESSAGE.NOT_ALLOWED_EMPTY) &&
          !message.includes(ERROR_MESSAGE.IS_REQUIRED) &&
          !message.includes(ERROR_MESSAGE.NOT_VALID) &&
          !message.includes(ERROR_MESSAGE.MUST_BE_VALID)&&
          !message.includes(ERROR_MESSAGE.RESTRICTED_PATTERN)

        const entityType = message.includes('milestones')
          ? 'Milestone'
          : 'Phase'
        const allowedFields = ['name', 'startDate', 'endDate', 'eventDate']
        const errorField = allowedFields.find((field) =>
          message.includes(field)
        )
        const isDuplicateValue = message.includes('contains a duplicate value')
        const invalidAlphaNumeric = message.includes(
          joiErrMsg.InvalidAlphaNumericInputMessage
        )

        switch (true) {
          case message.includes('milestones') &&
            isDuplicateValue &&
            !invalidAlphaNumeric:
            throw new CustomError(
              message,
              409,
              { success: false, error: 'Milestone' + joiErrMsg.alreadyExists },
              ProjectErrorCode.DUPLICATE_MILESTONE
            )

          case message.includes('phases') && isDuplicateValue:
            throw new CustomError(
              message,
              409,
              { success: false, error: 'Phase' + joiErrMsg.duplicateValue },
              ProjectErrorCode.DUPLICATE_PHASE
            )

          case message.includes('phases') &&
            !message.includes('milestones') &&
            notMessageKeywords:
            throw new CustomError(message, 422, {
              success: false,
              error: message,
            })

          case message.includes('milestones') && notMessageKeywords:
            throw new InvalidParamError(
              message,
              ProjectErrorCode.DUPLICATE_MILESTONE
            )

          case message.includes('workstreams') &&
            notMessageKeywords &&
            !invalidAlphaNumeric:
            throw new CustomError(
              message,
              409,
              {
                success: false,
                error: 'Workstreams' + joiErrMsg.duplicateValue,
              },
              ProjectErrorCode.DUPLICATE_WORKSTREAM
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
              error: `${entityType} ${errorField} is not allowed to be empty`,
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
              throw new CustomError(message, 400, {
                success: false,
                error: message,
              })
            }
        }
      },
    }),
    projectSchemaValidation,
    clientRecordGuard(async (_, req) =>
      retrieveClientUIdFromProjectUId(sequelize, req.query.projectId)
    ),
    clientRecordGuard(async (_, req) =>
      retrieveClientUIdFromProgramUId(sequelize, req.query.programId)
    ),
    readGuard({
      sequelize,
      redis,
      getIds: (_, req) => [req.query.programId],
      getLevel: () => IDS_LEVEL.Program,
    }),
    writeGuard({
      sequelize,
      redis,
      getIds: (_, req) => [req.query.projectId],
      getLevel: () => IDS_LEVEL.Project,
    }),
  ],

  handler,
  [],
  sequelize,
  redis
)
