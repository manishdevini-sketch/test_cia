const { customJoi } = require('@cp/common');
const constant = require('../config/constant')
const dateFormat = ['MM/DD/YYYY','M/D/YYYY']
const moment = require('moment')
const { interventionsEnum } = require('../constants/assigned-intervention')

// Function to validate csv data using  customJoi
function dataValidationSchema(labelsObj) {
  const changeSummary = 'Change Summary';
  const currentState = 'Current State';
  const futureState = 'Future State';
  return  customJoi.object({
    'ID':  customJoi
      .string()
      .guid({ version: ['uuidv4'] })
      .allow(null, '')
      .optional()
      .messages({
        'string.guid': 'projectId' + constant.joiErrMsg.validGuid,
      }),
    Title:  customJoi
      .string().restrictedCharacter()
      .max(240)
      .min(1)
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .required()
      .messages({
        'string.pattern.invert.base': 'Title' + constant.joiErrMsg.empty,
        'string.max': 'Title' + constant.joiErrMsg.max240,
        'any.required': 'Title' + constant.joiErrMsg.requiredField,
        'string.pattern.base':
          'Title ' + constant.errorMsg.InvalidAlphaNumericInputMessage,
      }),
    'Change Summary':  customJoi
      .string().restrictedCharacter()
      .max(2000)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .messages({
        'string.pattern.invert.base': changeSummary + constant.joiErrMsg.empty,
        'string.max': changeSummary + constant.joiErrMsg.max2000,
        'any.required': changeSummary + constant.joiErrMsg.requiredField,
        'string.pattern.base':
          'Change Summary ' + constant.errorMsg.InvalidSpacesAlphaNumericInputMessage,
      }),
    'Current State':  customJoi
      .string().restrictedCharacter()
      .max(2000)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .messages({
        'string.max': currentState + constant.joiErrMsg.max2000,
        'any.required': currentState + constant.joiErrMsg.requiredField,
        'string.pattern.base':
          'currentState ' + constant.errorMsg.InvalidSpacesAlphaNumericInputMessage,
        'string.pattern.invert.base': currentState + constant.joiErrMsg.empty,
      }),
    'Future State':  customJoi
      .string().restrictedCharacter()
      .max(2000)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .messages({
        'string.max': futureState + constant.joiErrMsg.max2000,
        'any.required': futureState + constant.joiErrMsg.requiredField,
        'string.pattern.base':
          'futureState ' + constant.errorMsg.InvalidSpacesAlphaNumericInputMessage,
        'string.pattern.invert.base': futureState + constant.joiErrMsg.empty,
      }),
    Owner:  customJoi
      .string().restrictedCharacter()
      .max(255)
      .min(1)
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .required()
      .messages({
        'string.pattern.invert.base': 'Title' + constant.joiErrMsg.empty,
        'string.max': 'Owner' + constant.joiErrMsg.max255,
        'any.required': 'Owner' + constant.joiErrMsg.requiredField,
        'string.pattern.base':
          'Owner ' + constant.errorMsg.InvalidAlphaNumericInputMessage,
      }),
    [labelsObj[constant.CLIENT_LABEL.Level01]]:  customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional(),
    [labelsObj[constant.CLIENT_LABEL.Level02]]:  customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional(),
    [labelsObj[constant.CLIENT_LABEL.Level03]]:  customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional(),
    [labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD]]:  customJoi
      .string().restrictedCharacter()
      .required()
      .invalid(null)
      .messages({
        'array.min': 'level04' + constant.joiErrMsg.empty,
        'any.required': 'level04' + constant.joiErrMsg.requiredField,
        'string.empty': 'level04' + constant.joiErrMsg.empty,
        'any.invalid': 'level04' + constant.joiErrMsg.empty,
      }),
    Persona:  customJoi.string().restrictedCharacter().allow(null, '').optional(),
    'Perception of Change - Positive':  customJoi.string().restrictedCharacter().allow(null, '').optional(),
    'Perception of Change - Negative':  customJoi.string().restrictedCharacter().allow(null, '').optional(),
    'Perception of Change - Neutral':  customJoi.string().restrictedCharacter().allow(null, '').optional(),
    'Degree of Impact: People':  customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .required()
      .invalid(null)
      .messages({
        'any.only': constant.joiErrMsg.dropdown + constant.keyName.people,
        'any.required':
          constant.keyName.people + constant.joiErrMsg.requiredField,
        'any.invalid': constant.keyName.people + constant.joiErrMsg.empty,
      }),
    'Degree of Impact: Technology':  customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .required()
      .invalid(null)
      .messages({
        'any.only': constant.joiErrMsg.dropdown + constant.keyName.technology,
        'any.required':
          constant.keyName.technology + constant.joiErrMsg.requiredField,
        'any.invalid': constant.keyName.technology + constant.joiErrMsg.empty,
      }),
    'Degree of Impact: Process':  customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .required()
      .invalid(null)
      .messages({
        'any.only': constant.joiErrMsg.dropdown + constant.keyName.process,
        'any.required':
          constant.keyName.process + constant.joiErrMsg.requiredField,
        'any.invalid': constant.keyName.process + constant.joiErrMsg.empty,
      }),
    'Start Date':  customJoi
      .string()
      .custom((value, helpers) => {
        const date = moment(value, dateFormat, true)
        if (!date.isValid()) {
          return helpers.error('any.invalid')
        }
        return value
      })
      .required()
      .messages({
        'any.invalid': 'Invalid start date format',
        'any.required': 'Start Date is required',
      }),

    'End Date':  customJoi
      .string()
      .allow(null, '')
      .optional()
      .custom((value, helpers) => {
        if (!value) {
          return null
        }
        const endDate =
          moment(value, dateFormat, true).isValid()
            ? moment(value,dateFormat, true)
            : null
        if (!endDate) {
          return helpers.message('Invalid end date format')
        }
        const startDateField = helpers.state.ancestors[0]['Start Date']
        const startDate = startDateField
          ? moment(startDateField, dateFormat, true)
          : null
        if (startDate && endDate.isBefore(startDate)) {
          return helpers.message(
            'End date should be greater than or equal to start date'
          )
        }
        return endDate
      }, 'custom date validation'),

    'Risk Level':  customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.RiskLevel))
      .required()
      .messages({
        'any.only': constant.joiErrMsg.dropdown + 'Risk Level',
        'any.required': 'Risk Level' + constant.joiErrMsg.requiredField,
      }),
    'Risk Likelihood':  customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.RiskLevel))
      .required()
      .messages({
        'any.only': constant.joiErrMsg.dropdown + 'Risk Likelihood',
        'any.required': 'Risk Likelihood' + constant.joiErrMsg.requiredField,
      }),
    [labelsObj[constant.LOCATION_LEVEL.Location1]]:  customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional(),
    [labelsObj[constant.LOCATION_LEVEL.Location2]]:  customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional(),
    [labelsObj[constant.LOCATION_LEVEL.Location3]]:  customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional(),
    [labelsObj[constant.BPH_LEVEL.ProcessLevel1]]:  customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional(),
    [labelsObj[constant.BPH_LEVEL.ProcessLevel2]]:  customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional(),
    [labelsObj[constant.BPH_LEVEL.ProcessLevel3]]:  customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional(),
    Workstreams:  customJoi.string().restrictedCharacter().allow(null, '').optional(),
    'Project Dependencies':  customJoi.string().restrictedCharacter().allow(null, '').optional(),
    Notes:  customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .max(4000)
      .messages({
        'string.max': constant.joiErrMsg.maxNotes,
        'string.pattern.base':
          'Notes ' + constant.errorMsg.InvalidSpacesAlphaNumericInputMessage,
        'string.pattern.invert.base': 'Notes' + constant.joiErrMsg.empty,
      }),
    'Error Description':  customJoi.string().allow(null, '').optional().max(2000),
  })
}

function dataValidationSchemaV2(labelsObj, lowestLocationLevel) {
  const stringEmpty = 'string.empty';
  const anyInvalidValue = 'any.invalidValue';
  const stringGUI = 'string.guid';
  const objBase = 'object.base';
  return customJoi.object({
    'ID': customJoi
      .string()
      .guid({ version: ['uuidv4'] })
      .allow(null, '')
      .optional()
      .messages({
        'string.guid': 'ID' + constant.invalidInputJoiValidation.notValidValue,
      }),
      'Impact ID': customJoi
      .string()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .allow(null, '')
      .messages({
        'string.base':  constant.CI_TEMPLATE_FIELD.IMPACT_ID + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.base':constant.CI_TEMPLATE_FIELD.IMPACT_ID + constant.invalidFormatValidation.alphanumericCharacter,
      })
      .optional(),
    ProjectUId: customJoi
      .string()
      .guid({ version: ['uuidv4'] })
      .required()
      .messages({
        'string.guid': 'ProjectUId' + constant.invalidInputJoiValidation.notValidValue,
        'any.required': 'ProjectUId' + constant.missingValueJoiValidation.requireField,
      }),
      fileProcessingDetailUId: customJoi
      .string()
      .guid({ version: ['uuidv4'] })
      .required()
      .messages({
        'string.guid': 'fileProcessingDetailUId' + constant.invalidInputJoiValidation.notValidValue,
        'any.required': 'fileProcessingDetailUId' + constant.missingValueJoiValidation.requireField,
      }),
    Title: customJoi
      .string().restrictedCharacter()
      .max(240)
      .min(1)
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .required()
      .custom((value, helpers) => {
        if (value.includes(constant.Delimiter)) {
          return helpers.error('any.pipe');
        }
        else
        return value;
      })
      .messages({
        'string.pattern.invert.base': constant.CI_TEMPLATE_FIELD.TITLE + constant.missingValueJoiValidation.requireField,
        'string.max': constant.CI_TEMPLATE_FIELD.TITLE + constant.exceedCharacters.limit240Char,
        'string.min': constant.CI_TEMPLATE_FIELD.TITLE + constant.missingValueJoiValidation.requireField,
        'string.empty': constant.CI_TEMPLATE_FIELD.TITLE + constant.missingValueJoiValidation.requireField,
        'any.required': constant.CI_TEMPLATE_FIELD.TITLE + constant.missingValueJoiValidation.requireField,
        'string.pattern.base': constant.CI_TEMPLATE_FIELD.TITLE + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe':  constant.CI_TEMPLATE_FIELD.TITLE + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.TITLE + constant.invalidInputJoiValidation.restrictedCharacter
      }),
    [constant.TableColumns.ChangeSummary]: customJoi
      .string().restrictedCharacter()
      .max(2000)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .required()
      .messages({
        'string.pattern.invert.base': constant.CI_TEMPLATE_FIELD.CHANGE_SUMMARY + constant.missingValueJoiValidation.requireField,
        'string.max': constant.CI_TEMPLATE_FIELD.CHANGE_SUMMARY + constant.exceedCharacters.limit2000Char,
        'any.required': constant.CI_TEMPLATE_FIELD.CHANGE_SUMMARY + constant.missingValueJoiValidation.requireField,
        'string.empty': constant.CI_TEMPLATE_FIELD.CHANGE_SUMMARY + constant.missingValueJoiValidation.requireField,
        'string.pattern.base': constant.CI_TEMPLATE_FIELD.CHANGE_SUMMARY  + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.CHANGE_SUMMARY + constant.invalidInputJoiValidation.restrictedCharacter
      }),
    'Current State': customJoi
      .string().restrictedCharacter()
      .max(2000)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .required()
      .messages({
        'string.max': constant.CI_TEMPLATE_FIELD.CURRENT_STATE + constant.exceedCharacters.limit2000Char,
        'any.required': constant.CI_TEMPLATE_FIELD.CURRENT_STATE + constant.missingValueJoiValidation.requireField,
        'string.empty': constant.CI_TEMPLATE_FIELD.CURRENT_STATE + constant.missingValueJoiValidation.requireField,
        'string.pattern.base':
          constant.CI_TEMPLATE_FIELD.CURRENT_STATE + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.CI_TEMPLATE_FIELD.CURRENT_STATE + constant.missingValueJoiValidation.requireField,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.CURRENT_STATE + constant.invalidInputJoiValidation.restrictedCharacter
      }),
    'Future State': customJoi
      .string().restrictedCharacter()
      .max(2000)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .required()
      .messages({
        'string.max': constant.CI_TEMPLATE_FIELD.FUTURE_STATE + constant.exceedCharacters.limit2000Char,
        'any.required': constant.CI_TEMPLATE_FIELD.FUTURE_STATE + constant.missingValueJoiValidation.requireField,
        'string.empty': constant.CI_TEMPLATE_FIELD.FUTURE_STATE + constant.missingValueJoiValidation.requireField,
        'string.pattern.base':
          constant.CI_TEMPLATE_FIELD.FUTURE_STATE + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.CI_TEMPLATE_FIELD.FUTURE_STATE + constant.missingValueJoiValidation.requireField,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.FUTURE_STATE + constant.invalidInputJoiValidation.restrictedCharacter
      }),
    Owner: customJoi
      .string().restrictedCharacter()
      .max(4800)
      .min(1)
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .required()
      .messages({
        'string.pattern.invert.base': constant.CI_TEMPLATE_FIELD.OWNER + constant.missingValueJoiValidation.requireField,
        'string.max': constant.CI_TEMPLATE_FIELD.OWNER + constant.exceedCharacters.limit4800Char,
        'any.required': constant.CI_TEMPLATE_FIELD.OWNER + constant.missingValueJoiValidation.requireField,
        'string.empty': constant.CI_TEMPLATE_FIELD.OWNER + constant.missingValueJoiValidation.requireField,
        'string.pattern.base':
        constant.CI_TEMPLATE_FIELD.OWNER + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': constant.CI_TEMPLATE_FIELD.OWNER + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.OWNER + constant.invalidInputJoiValidation.restrictedCharacter
      }),
    [labelsObj[constant.CLIENT_LABEL.Level01]]: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .messages({
        'string.base': labelsObj[constant.CLIENT_LABEL.Level01] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': labelsObj[constant.CLIENT_LABEL.Level01] + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [labelsObj[constant.CLIENT_LABEL.Level02]]: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .messages({
        'string.base': labelsObj[constant.CLIENT_LABEL.Level02] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': labelsObj[constant.CLIENT_LABEL.Level02] + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [labelsObj[constant.CLIENT_LABEL.Level03]]: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .messages({
        'string.base': labelsObj[constant.CLIENT_LABEL.Level03] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': labelsObj[constant.CLIENT_LABEL.Level03] + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD]]: customJoi
    .string().restrictedCharacter()
    .required()
    .custom((value, helpers) => {
      if (!constant.OnlyOnePipeAllowed.test(value)) {
        return helpers.error('any.pipe');
      }
      return value;
    })
    .invalid(null)
    .messages({
      'array.min': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.missingValueJoiValidation.dropDownListRequiredField,
      'any.required': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.missingValueJoiValidation.dropDownListRequiredField,
      'string.empty': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.missingValueJoiValidation.dropDownListRequiredField,
      'any.invalid': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.missingValueJoiValidation.dropDownListRequiredField,
      'any.pipe':  labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
    }),
    Persona:  customJoi
    .string().restrictedCharacter()
    .allow(null, '')
    .optional()
    .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base': constant.CI_TEMPLATE_FIELD.PERSONA + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe':  constant.CI_TEMPLATE_FIELD.PERSONA + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.pattern.base':
          constant.CI_TEMPLATE_FIELD.PERSONA + constant.invalidFormatValidation.alphanumericCharacter,
      }),
    'Perception of Change - Positive': customJoi.string().restrictedCharacter().allow(null, '').optional().pattern(constant.ALPHA_NUMERIC_PATTERN)
    .custom((value, helpers) => {
      if (!constant.OnlyOnePipeAllowed.test(value)) {
        return helpers.error('any.pipe');
      }
      return value;
    })
      .messages({
        'string.base': constant.CI_TEMPLATE_FIELD.POC_POSITIVE + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.base':
        constant.CI_TEMPLATE_FIELD.POC_POSITIVE + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': constant.CI_TEMPLATE_FIELD.POC_POSITIVE + constant.invalidInputJoiValidation.restrictedCharacter,

      }),
    'Perception of Change - Negative': customJoi.string().restrictedCharacter().allow(null, '').optional().pattern(constant.ALPHA_NUMERIC_PATTERN)
    .custom((value, helpers) => {
      if (!constant.OnlyOnePipeAllowed.test(value)) {
        return helpers.error('any.pipe');
      }
      return value;
    })
    .messages({
      'string.base': constant.CI_TEMPLATE_FIELD.POC_NEGATIVE + constant.invalidFormatValidation.alphanumericCharacter,
      'string.pattern.base':
      constant.CI_TEMPLATE_FIELD.POC_NEGATIVE + constant.invalidFormatValidation.alphanumericCharacter,
      'any.pipe': constant.CI_TEMPLATE_FIELD.POC_NEGATIVE + constant.invalidInputJoiValidation.restrictedCharacter,

    }),
    'Perception of Change - Neutral': customJoi.string().restrictedCharacter().allow(null, '').optional().pattern(constant.ALPHA_NUMERIC_PATTERN).custom((value, helpers) => {
      if (!constant.OnlyOnePipeAllowed.test(value)) {
        return helpers.error('any.pipe');
      }
      return value;
    })
    .messages({
      'string.base': constant.CI_TEMPLATE_FIELD.POC_NEUTRAL + constant.invalidFormatValidation.alphanumericCharacter,
      'string.pattern.base':
      constant.CI_TEMPLATE_FIELD.POC_NEUTRAL + constant.invalidFormatValidation.alphanumericCharacter,
      'any.pipe': constant.CI_TEMPLATE_FIELD.POC_NEUTRAL + constant.invalidInputJoiValidation.restrictedCharacter,
    }),
    'Degree of Impact: People': customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.CI_TEMPLATE_FIELD.PEOPLE + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.CI_TEMPLATE_FIELD.PEOPLE + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.PEOPLE + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    'Degree of Impact: Technology': customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.CI_TEMPLATE_FIELD.TECHNOLOGY + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.CI_TEMPLATE_FIELD.TECHNOLOGY + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.TECHNOLOGY + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    'Degree of Impact: Process': customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.CI_TEMPLATE_FIELD.PROCESS + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.CI_TEMPLATE_FIELD.PROCESS + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.PROCESS + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    'Start Date': customJoi
      .string()
      .required()
      .custom((value, helpers) => {
        const date = moment(value, dateFormat, true);
        if (!date.isValid()) {
          return helpers.error('any.invalidDate');
        }
        const endDateField = helpers.state.ancestors[0]['End Date'];
        const endDate = endDateField ? moment(endDateField, dateFormat, true) : null;
        if (endDate && date.isAfter(endDate)) {
          return helpers.error('any.startGreaterThanEnd')
        }
        return value;
      })
      .messages({
        'string.empty': constant.CI_TEMPLATE_FIELD.START_DATE + constant.missingValueJoiValidation.requireField,
        'string.base': constant.CI_TEMPLATE_FIELD.START_DATE + constant.invalidFormatValidation.invalidDateFormat,
        'any.invalidDate': constant.invalidFormatValidation.invalidDateFormat,
        'any.required': constant.CI_TEMPLATE_FIELD.START_DATE + constant.missingValueJoiValidation.requireField,
        'any.startGreaterThanEnd': constant.invalidFormatValidation.invalidDateRange,
      }),
    'End Date': customJoi
      .string()
      .allow(null, '')
      .optional()
      .custom((value, helpers) => {
        const startDateField = helpers.state.ancestors[0]['Start Date'];
        const startDate = moment(startDateField, dateFormat, true);
        const endDate =
          moment(value, dateFormat, true).isValid()
            ? moment(value, dateFormat, true)
            : null;
        if (!endDate) {
          return helpers.error('any.invalidDate');
        }
        if (!endDate.isSameOrAfter(startDate)){
          return helpers.error('any.greaterThan')
        }
        return endDate;
      }, 'custom date validation')
      .messages({
        'string.base': constant.CI_TEMPLATE_FIELD.END_DATE + constant.invalidFormatValidation.invalidDateFormat,
        'any.invalidDate': constant.invalidFormatValidation.invalidDateFormat,
        'any.greaterThan': constant.invalidFormatValidation.EndDateCheck
      }),
    'Change Impact Status': customJoi
      .string().restrictedCharacter()
      .required()
      .custom((value, helpers) => {
        if (value === '') {
          return helpers.error('any.required');
        } else if (!Object.values(constant.OptionsEnum.CIStatus).includes(value)) {
          return helpers.error('any.only');
        }
        return value;
      }).messages({
        'any.required': constant.CI_TEMPLATE_FIELD.CI_STATUS + constant.missingValueJoiValidation.dropDownRequiredField,
        'any.only': constant.CI_TEMPLATE_FIELD.CI_STATUS + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.CI_STATUS + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.empty': constant.CI_TEMPLATE_FIELD.CI_STATUS + constant.missingValueJoiValidation.dropDownRequiredField
      }),
      'Change Impact State': customJoi
      .string()
     // .restrictedCharacter()
      .optional()
      .allow(null , '')
      .valid(...Object.values(constant.OptionsEnum.CIState))
      .messages({
        'any.only': constant.CI_TEMPLATE_FIELD.CI_STATE + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        //'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.CI_STATE + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    'Risk Level': customJoi
      .string()
      //.restrictedCharacter()
      .custom((value, helpers) => {
        if (value === ''){
          return helpers.error('any.required');
        } else if (!Object.values(constant.OptionsEnum.RiskLevel).includes(value)){
          return helpers.error('any.only');
        }
        return value
      })
      .required()
      .messages({
        'any.only': constant.CI_TEMPLATE_FIELD.RISK_LEVEL + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'any.required': constant.CI_TEMPLATE_FIELD.RISK_LEVEL + constant.missingValueJoiValidation.dropDownRequiredField,
        //'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.RISK_LEVEL + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.empty': constant.CI_TEMPLATE_FIELD.RISK_LEVEL + constant.missingValueJoiValidation.dropDownRequiredField,
      }),
    'Risk Likelihood': customJoi
      .string().restrictedCharacter()
      .custom((value, helpers) => {
        if (value === ''){
          return helpers.error('any.required');
        } else if (!Object.values(constant.OptionsEnum.RiskLevel).includes(value)){
          return helpers.error('any.only');
        }
        return value
      })
      .required()
      .messages({
        'any.only': constant.CI_TEMPLATE_FIELD.RISK_LIKELIHOOD + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'any.required': constant.CI_TEMPLATE_FIELD.RISK_LIKELIHOOD + constant.missingValueJoiValidation.dropDownRequiredField,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.RISK_LIKELIHOOD + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.empty': constant.CI_TEMPLATE_FIELD.RISK_LIKELIHOOD + constant.missingValueJoiValidation.dropDownRequiredField,
      }),
      [labelsObj[constant.LOCATION_LEVEL.Location1]]: customJoi
      .string().restrictedCharacter()
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.empty': labelsObj[constant.LOCATION_LEVEL.Location1] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.base':
          labelsObj[constant.LOCATION_LEVEL.Location1] +
          constant.joiErrMsg.string,
        'any.pipe':  constant.errorMsg.PipeCharacter + labelsObj[constant.LOCATION_LEVEL.Location1]
      }),
    [labelsObj[constant.LOCATION_LEVEL.Location2]]: customJoi
      .string().restrictedCharacter()
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.empty': labelsObj[constant.LOCATION_LEVEL.Location2] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.base':
          labelsObj[constant.LOCATION_LEVEL.Location2] +
          constant.joiErrMsg.string,
        'any.pipe':  constant.errorMsg.PipeCharacter + labelsObj[constant.LOCATION_LEVEL.Location2]
      }),
      [labelsObj[constant.LOCATION_LEVEL.Location3]]: customJoi
      .string()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.empty': labelsObj[constant.LOCATION_LEVEL.Location3] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'any.pipe':  labelsObj[constant.LOCATION_LEVEL.Location3] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.pattern.base':
        labelsObj[constant.LOCATION_LEVEL.Location3]+ constant.invalidFormatValidation.alphanumericCharacter,
      }),
      'ShgLoc': customJoi
      .required()
      .custom((value, helpers) => {
        if( Array.isArray(value) && value.length==0 ){
          return helpers.error('any.required');
        } 
        if (typeof value === 'string' && value) {
          try {
            // Parse the stringified JSON array
            const parsedValue = JSON.parse(value);
    
            // Check if parsed value is an array of numbers
            if (Array.isArray(parsedValue)) {
              // Validate that every item in the array is a number (GUID as integer)
              for (const num of parsedValue) {
                const locationValidation = customJoi.number().integer().validate(num);
                if (locationValidation.error) {
                  // If any value is not a valid number, throw error
                  return helpers.error(stringGUI);
                }
              }
              return value; // Return the original value if it's valid
            } else {
              // If the value is not an array, return an error
              return helpers.error(objBase);
            }
          } catch (err) {
            console.error('Error parsing JSON:', err.message);
            // If parsing fails, return an error
            return helpers.error(objBase);
          }
        } else {
          // If the value is not a valid string, return an error
          return helpers.error(objBase);
        }

      })
      .messages({
        'string.empty': 'ShgLoc' + constant.invalidInputJoiValidation.notValidValue, // Empty string
        'any.required': constant.missingValueJoiValidation.invalidAdditionalLocationDetail, // Missing value
        'object.base': 'ShgLoc' + constant.invalidInputJoiValidation.notValidValue // Invalid structure (not an array)
      }),
      'Action Type': customJoi
      .string()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .custom((value, helpers) => {
        if (value === ''){
          return helpers.error(stringEmpty)
        }


        const restrictedCharacterPattern = /.*\|.*/
 
        if (restrictedCharacterPattern.test(value)){
                    return helpers.error('string.restrictedcharacter')
                  }

        const values = value.split('|').map((val) => val.trim());
        const validValues = Object.values(
          constant.OptionsEnum.actionType,
        );
        if (values.some((val) => !validValues.includes(val))) {
          return helpers.error(anyInvalidValue);
        }

       

        return value;
        
      })
      .required()
      .invalid(null)
      .messages({
        'string.empty': constant.CI_TEMPLATE_FIELD.ACTION_TYPE + constant.missingValueJoiValidation.dropDownRequiredField,
        'any.invalidValue': constant.CI_TEMPLATE_FIELD.ACTION_TYPE + constant.invalidInputJoiValidation.invalidActionType,
        'any.invalid': constant.CI_TEMPLATE_FIELD.ACTION_TYPE + constant.missingValueJoiValidation.dropDownRequiredField,
        'any.required': constant.CI_TEMPLATE_FIELD.ACTION_TYPE + constant.missingValueJoiValidation.dropDownRequiredField,
        'string.pattern.base':
        constant.CI_TEMPLATE_FIELD.ACTION_TYPE + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.ACTION_TYPE + constant.invalidInputJoiValidation.restrictedCharacter,
      }),


    [labelsObj[constant.BPH_LEVEL.ProcessLevel1]]: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .messages({
        'string.base': labelsObj[constant.BPH_LEVEL.ProcessLevel1] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': labelsObj[constant.BPH_LEVEL.ProcessLevel1] + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [labelsObj[constant.BPH_LEVEL.ProcessLevel2]]: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .messages({
        'string.base': labelsObj[constant.BPH_LEVEL.ProcessLevel2] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': labelsObj[constant.BPH_LEVEL.ProcessLevel2] + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [labelsObj[constant.BPH_LEVEL.ProcessLevel3]]: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .messages({
        'string.base': labelsObj[constant.BPH_LEVEL.ProcessLevel3] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': labelsObj[constant.BPH_LEVEL.ProcessLevel3] + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    Workstreams: customJoi.string().restrictedCharacter().allow(null, '').optional()
    .custom((value, helpers) => {
      if (!constant.OnlyOnePipeAllowed.test(value)) {
        return helpers.error('any.pipe');
      }
      return value;
    })
    .messages({
      'string.base': constant.CI_TEMPLATE_FIELD.WORKSTREAMS + constant.invalidFormatValidation.alphanumericCharacter,
      'any.pipe':  constant.CI_TEMPLATE_FIELD.WORKSTREAMS + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
      'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.WORKSTREAMS + constant.invalidInputJoiValidation.invalidCharacterInDropdown 
    }),
    'Project Dependencies': customJoi.string().restrictedCharacter().allow(null, '').optional()
      .messages({
        'string.base': constant.CI_TEMPLATE_FIELD.PROJECT_DEP + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe':  constant.CI_TEMPLATE_FIELD.PROJECT_DEP + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.PROJECT_DEP + constant.invalidInputJoiValidation.invalidCharacterInDropdown 
      }),
    Notes: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .max(4000)
      .messages({
        'string.max': constant.CI_TEMPLATE_FIELD.NOTES + constant.exceedCharacters.limit4000Char,
        'string.pattern.base':
        constant.CI_TEMPLATE_FIELD.NOTES + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.CI_TEMPLATE_FIELD.NOTES + constant.missingValueJoiValidation.requireField,
      }),
    [constant.TableColumns.EmployeeExperience]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.EmployeeExperience + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.EmployeeExperience + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.EmployeeExperience + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.Leadership]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.Leadership + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.Leadership + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.Leadership + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.Governance]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.Governance + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.Governance + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.Governance + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.IDE]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.IDE + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.IDE + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.IDE + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.CultureAndBehavior]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.CultureAndBehavior + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.CultureAndBehavior + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.CultureAndBehavior + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.DataAndAnalytics]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.DataAndAnalytics + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.DataAndAnalytics + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.DataAndAnalytics + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.InsightsAndReporting]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.InsightsAndReporting + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.InsightsAndReporting + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.InsightsAndReporting + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.LearningOrSkilling]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.LearningOrSkilling + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.LearningOrSkilling + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.LearningOrSkilling + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.OpModel]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.OpModel + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.OpModel + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.OpModel + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.OrgDesign]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.OrgDesign + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.OrgDesign + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.OrgDesign + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.ProcessAndProcedures]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.ProcessAndProcedures + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.ProcessAndProcedures + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.ProcessAndProcedures + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.ToolsAndTemplates]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.ToolsAndTemplates + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.ToolsAndTemplates + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.ToolsAndTemplates + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.SystemsAndPlatforms]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.SystemsAndPlatforms + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.SystemsAndPlatforms + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.SystemsAndPlatforms + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.Security]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.Security + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.Security + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.Security + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.RolesAndResponsibilities]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.RolesAndResponsibilities + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.RolesAndResponsibilities + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.RolesAndResponsibilities + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.WaysOfWorking]: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .messages({
        'string.base': constant.TableColumns.WaysOfWorking + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.WaysOfWorking + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.WaysOfWorking + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    [constant.TableColumns.Sustainability]: customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.DegreeofImpact))
      .allow(null, '')
      .messages({
        'string.base': constant.TableColumns.Sustainability + constant.invalidFormatValidation.alphanumericCharacter,
        'any.only': constant.TableColumns.Sustainability + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.TableColumns.Sustainability + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    'Error Description': customJoi.string().allow(null, '').optional().max(2000),
    'Assigned Interventions': customJoi
    .string().restrictedCharacter()
    .required()
    .custom((value, helpers) => {
      if (value === '' || !value) {
        return helpers.error('any.required');
      }
      if (!constant.OnlyOnePipeAllowed.test(value)) {
        return helpers.error('any.pipe');
      }
      const values = value.split('|');
      const invalidValues = values.filter(val => !interventionsEnum.includes(val));
      if (invalidValues.length > 0) {
        return helpers.error('any.invalidStatus');
      }
      return value;
        })
    .messages({
      'any.required': constant.CI_TEMPLATE_FIELD.ASSIGNED_INTERVENTIONS + constant.missingValueJoiValidation.dropDownRequiredField,
      'string.restrictedcharacter': constant.CI_TEMPLATE_FIELD.ASSIGNED_INTERVENTIONS + constant.invalidInputJoiValidation.restrictedCharacterInDropdown,
      'array.min': constant.CI_TEMPLATE_FIELD.ASSIGNED_INTERVENTIONS + constant.missingValueJoiValidation.dropDownRequiredField,
      'string.empty': constant.CI_TEMPLATE_FIELD.ASSIGNED_INTERVENTIONS + constant.missingValueJoiValidation.dropDownRequiredField,
      'any.pipe':  constant.CI_TEMPLATE_FIELD.ASSIGNED_INTERVENTIONS + constant.invalidInputJoiValidation.restrictedCharacterInDropdown,
      'any.invalidStatus':constant.CI_TEMPLATE_FIELD.ASSIGNED_INTERVENTIONS + constant.invalidInputJoiValidation.restrictedCharacterInDropdown
    })
  })
}

module.exports = {
  dataValidationSchema,
  dataValidationSchemaV2
}
