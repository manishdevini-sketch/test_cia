const moment = require('moment')
const { joiErrMsg } = require('../config/constant')
const constant = require('../config/constant')
const { validateNotEmptyOrWhitespace } = require('../utils/utils')
const { customDateValidation } = require('../utils/joi-validation')
const { customJoi } = require('@cp/common')
const schema = customJoi
  .object()
  .keys({
    programId: customJoi
      .string()
      .guid({ version: ['uuidv4'] })
      .required()
      .messages({
        'any.required': joiErrMsg.programRequired,
        'string.guid': 'ProgramId' + joiErrMsg.invalidUId,
      }),
    status: customJoi.string().valid('Draft', null).optional().messages({
      'any.only': joiErrMsg.status,
    }),

    title: customJoi
      .string().restrictedCharacter()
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

    leads: customJoi
      .string().restrictedCharacter()
      .replace(/;/g, '')
      .max(256)
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .disallow(null, '')
      .when('status', {
        is: 'Draft',
        then: customJoi
          .optional()
          .allow(null, '')
          .messages({
            'string.pattern.base':
              'Leads :' + joiErrMsg.InvalidAlphaNumericInputMessage,
            'string.pattern.invert.base': 'Leads' + joiErrMsg.mandatoryField,
            'string.max': 'Leads' + joiErrMsg.exceed256Char,
            'any.invalid': 'Leads' + joiErrMsg.mandatoryField,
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

    description: customJoi
      .string().restrictedCharacter()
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
            'string.pattern.invert.base':
              'Description' + joiErrMsg.mandatoryField,
            'string.empty': 'Description' + joiErrMsg.mandatoryField,
          }),
      })
      .custom(validateNotEmptyOrWhitespace),

    workstreams: customJoi
      .array()
      .unique('name')
      .items(
        customJoi.object().keys({
          name: customJoi
            .string().restrictedCharacter()
            .disallow(null, '')
            .max(constant.Char240)
            .custom((value, helpers) => {
              if(!constant.NO_PIPE_PATTERN.test(value))
              {
                return helpers.message(constant.joiErrMsg.PipeCharacter + 'Workstream')
              }
              return value
            })
            .when('status', {
              is: 'Draft',
              then: customJoi.optional(),
              otherwise: customJoi.required().messages({
                'string.max': 'workstreamName' + joiErrMsg.exceed240Char,
                'any.required': 'workstreamName' + joiErrMsg.requiredField,
                'any.invalid': 'workstreamName' + joiErrMsg.mandatoryField,
              }),
            }),
          identityLead: customJoi
            .string().restrictedCharacter()
            .allow(null, '')
            .max(256)
            .when('status', {
              is: 'Draft',
              then: customJoi.optional(),
              otherwise: customJoi.required().messages({
                'string.max': 'IdentityLead' + joiErrMsg.exceed256Char,
              }),
            }),
        })
      )
      .allow(null, ''),

    phases: customJoi
      .array()
      .disallow(null, '')
      .unique('name')
      .items(
        customJoi.object().keys({
          name: customJoi
            .string().restrictedCharacter()
            .max(256)
            .disallow(null, '')
            .when('/status', {
              is: 'Draft',
              then: customJoi.optional(),
              otherwise: customJoi.required().messages({
                'string.max': 'PhaseName' + joiErrMsg.exceed256Char,
                'any.required': 'PhaseName' + joiErrMsg.requiredField,
                'any.invalid': 'PhaseName' + joiErrMsg.mandatoryField,
              }),
            }),
          startDate: customJoi
            .string()
            .disallow(null, '')
            .required()
            .custom(customDateValidation)
            .messages({
              'any.required': 'StartDate' + joiErrMsg.requiredField,
              'any.invalid': 'StartDate' + joiErrMsg.mandatoryField,
              'any.invalidDate': 'StartDate' + joiErrMsg.validDate,
            }),

          endDate: customJoi
            .string()
            .disallow(null, '')
            .required()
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
                  .string().restrictedCharacter()
                  .disallow(null, '')
                  .required()
                  .max(256)
                  .messages({
                    'string.max': 'MilestoneName' + joiErrMsg.exceed256Char,
                    'any.required': 'MilestoneName' + joiErrMsg.requiredField,
                    'any.invalid': 'MilestoneName' + joiErrMsg.mandatoryField,
                  }),

                eventDate: customJoi
                  .string()
                  .disallow(null, '')
                  .required()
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
  .required()

module.exports = schema
