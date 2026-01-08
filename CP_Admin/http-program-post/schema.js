const { customJoi } = require('@cp/common')
const moment = require('moment')
const { ProgramType, joiErrMsg } = require('../config/constant')
const constant = require('../config/constant')
const { validateNotEmptyOrWhitespace } = require('../utils/utils')
const { customDateValidation } = require('../utils/joi-validation')
// Note: .pattern(/^\s+$/, { invert: true }) validation for empty string with white spaces

const schema = customJoi.object().keys({
  title: customJoi
    .string()
    .restrictedCharacter()
    .pattern(/^\s+$/, { invert: true })
    .disallow(null, '')
    .max(constant.Char240)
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

  description: customJoi
    .string()
    .restrictedCharacter()
    .disallow(null, '')
    .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATERN)
    .max(2000)
    .when('status', {
      is: 'Draft',
      then: customJoi
        .optional()
        .allow(null, '')
        .messages({
          'string.max': 'Description' + joiErrMsg.exceed2000Char,
          'any.required': 'Description' + joiErrMsg.requiredField,
          'any.invalid': 'Description' + joiErrMsg.mandatoryField,
          'string.pattern.base':
            'Description :' + joiErrMsg.InvalidSpacesAlphaNumericInputMessage,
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
            'Description :' + joiErrMsg.InvalidSpacesAlphaNumericInputMessage,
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
    .when('status', {
      is: 'Draft',
      then: customJoi.optional().messages({
        'string.max': 'Sponsor' + joiErrMsg.exceed256Char,
        'any.required': 'Sponsor' + joiErrMsg.requiredField,
        'any.invalid': 'Sponsor' + joiErrMsg.mandatoryField,
        'string.pattern.base':
          'Sponsor :' + joiErrMsg.InvalidAlphaNumericInputMessage,
        'string.pattern.invert.base': 'Sponsor' + joiErrMsg.mandatoryField,
      }),
      otherwise: customJoi.required().messages({
        'string.max': 'Sponsor' + joiErrMsg.exceed256Char,
        'any.required': 'Sponsor' + joiErrMsg.requiredField,
        'any.invalid': 'Sponsor' + joiErrMsg.mandatoryField,
        'string.pattern.base':
          'Sponsor :' + joiErrMsg.InvalidAlphaNumericInputMessage,
        'string.pattern.invert.base': 'Sponsor' + joiErrMsg.mandatoryField,
      }),
    }),
  leads: customJoi
    .string()
    .restrictedCharacter()
    .disallow(null, '')
    .max(256)
    .pattern(/^\s+$/, { invert: true })
    .pattern(constant.ALPHA_NUMERIC_PATTERN)
    .when('status', {
      is: 'Draft',
      then: customJoi.optional().messages({
        'string.max': 'Leads' + joiErrMsg.exceed256Char,
        'any.required': 'Leads' + joiErrMsg.requiredField,
        'any.invalid': 'Leads' + joiErrMsg.mandatoryField,
        'string.pattern.base':
          'Leads :' + joiErrMsg.InvalidAlphaNumericInputMessage,
        'string.pattern.invert.base': 'Leads' + joiErrMsg.mandatoryField,
      }),
      otherwise: customJoi.required().messages({
        'string.max': 'Leads' + joiErrMsg.exceed256Char,
        'any.required': 'Leads' + joiErrMsg.requiredField,
        'any.invalid': 'Leads' + joiErrMsg.mandatoryField,
        'string.pattern.base':
          'Leads :' + joiErrMsg.InvalidAlphaNumericInputMessage,
        'string.pattern.invert.base': 'Leads' + joiErrMsg.mandatoryField,
      }),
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
    .when('status', {
      is: 'Draft',
      then: customJoi.optional().messages({
        'any.only': joiErrMsg.dropdownRequired + 'ProgramType',
        'any.required': 'programType' + joiErrMsg.requiredField,
      }),
      otherwise: customJoi.required().messages({
        'any.only': joiErrMsg.dropdownRequired + 'ProgramType',
        'any.required': 'programType' + joiErrMsg.requiredField,
      }),
    }),

  status: customJoi.string().valid('Draft', null).optional().messages({
    'any.only': joiErrMsg.status,
  }),

  phases: customJoi
    .array()
    .disallow(null, '')
    .unique('name')
    .items(
      customJoi.object().keys({
        name: customJoi
          .string()
          .restrictedCharacter()
          .disallow(null, '')
          .max(256)
          .pattern(/^\s+$/, { invert: true })
          .when('/status', {
            is: 'Draft',
            then: customJoi.optional(),
            otherwise: customJoi.required().messages({
              'string.max': 'PhaseName' + joiErrMsg.exceed256Char,
              'any.required': 'PhaseName' + joiErrMsg.requiredField,
              'any.invalid': 'PhaseName' + joiErrMsg.mandatoryField,
              'string.pattern.invert.base':
                'PhaseName' + joiErrMsg.mandatoryField,
            }),
          }),

        startDate: customJoi
          .string()
          .disallow(null, '')
          .custom(customDateValidation)
          .when('/status', {
            is: 'Draft',
            then: customJoi.optional(),
            otherwise: customJoi.required(),
          })
          .messages({
            'any.required': 'StartDate' + joiErrMsg.requiredField,
            'any.invalid': 'StartDate' + joiErrMsg.mandatoryField,
            'any.invalidDate': 'StartDate' + joiErrMsg.validDate,
          }),

        endDate: customJoi
          .string()
          .disallow(null, '')
          .when('/status', {
            is: 'Draft',
            then: customJoi.optional(),
            otherwise: customJoi.required(),
          })
          .messages({
            'any.required': 'EndDate' + joiErrMsg.requiredField,
            'any.invalid': 'EndDate' + joiErrMsg.mandatoryField,
            'any.invalidDate': 'EndDate' + joiErrMsg.validDate,
          })
          .custom(customDateValidation),

        milestones: customJoi
          .array()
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
              name: customJoi
                .string()
                .restrictedCharacter()
                .disallow(null, '')
                .pattern(/^\s+$/, { invert: true })
                .max(256)
                .when('/status', {
                  is: 'Draft',
                  then: customJoi.optional(),
                  otherwise: customJoi.required().messages({
                    'string.max': 'MilestoneName' + joiErrMsg.exceed256Char,
                    'any.required': 'MilestoneName' + joiErrMsg.requiredField,
                    'any.invalid': 'MilestoneName' + joiErrMsg.mandatoryField,
                    'string.pattern.invert.base':
                      'MilestoneName' + joiErrMsg.mandatoryField,
                  }),
                }),

              eventDate: customJoi
                .string()
                .disallow(null, '')
                .when('/status', {
                  is: 'Draft',
                  then: customJoi.optional(),
                  otherwise: customJoi.required(),
                })
                .messages({
                  'any.required': 'EventDate' + joiErrMsg.requiredField,
                  'any.invalid': 'EventDate' + joiErrMsg.mandatoryField,
                  'any.invalidDate': 'EventDate' + joiErrMsg.validDate,
                })
                .custom(customDateValidation),
            })
          )
          .optional(),
      })
    )
    .when('status', {
      is: 'Draft',
      then: customJoi.optional(),
      otherwise: customJoi.array().min(1).required().messages({
        'any.required': 'Phase' + joiErrMsg.requiredField,
        'array.min': 'Phase' + joiErrMsg.mandatoryField,
        'any.invalid': 'Phase' + joiErrMsg.mandatoryField,
      }),
    }),
})

module.exports = schema
