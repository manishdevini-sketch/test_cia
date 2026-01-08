const constant = require('../config/constant')
const { DataSource } = require('../config/enum')
const moment = require('moment')
const { joiErrMsg, UTC_DATE_FORMAT, invalidInputJoiValidation, missingValueJoiValidation, exceedCharacters } = require('../config/constant')
const { customJoi } = require('@cp/common')

// Function to validate csv data using customJoi for BPH
function dataValidationSchemaBph(labelsObj) {
  return customJoi.object({
    [constant.BusinessProcessHierarchy_ColumnID_CSV.Level1]: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid':
          constant.BusinessProcessHierarchy_ColumnID_CSV.Level1 +
          joiErrMsg.invalidUId,
      }),
    [labelsObj[constant.PROCESS_LEVEL.Level1]]: customJoi
      .string()
      .restrictedCharacter()
      .empty('')
      .required()
      .max(100)
      .messages({
        'string.max':
          [labelsObj[constant.PROCESS_LEVEL.Level1]] + joiErrMsg.exceed100Char,
        'any.required':
          [labelsObj[constant.PROCESS_LEVEL.Level1]] +
          joiErrMsg.mandatoryFieldForUpload,
      }),
    [constant.BusinessProcessHierarchy_ColumnID_CSV.Level2]: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid':
          constant.BusinessProcessHierarchy_ColumnID_CSV.Level2 +
          joiErrMsg.invalidUId,
      }),
    [labelsObj[constant.PROCESS_LEVEL.Level2]]: customJoi
      .string()
      .restrictedCharacter()
      .allow(null, '')
      .optional()
      .max(100)
      .messages({
        'string.max':
          [labelsObj[constant.PROCESS_LEVEL.Level2]] + joiErrMsg.exceed100Char,
      }),
    [constant.BusinessProcessHierarchy_ColumnID_CSV.Level3]: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid':
          constant.BusinessProcessHierarchy_ColumnID_CSV.Level3 +
          joiErrMsg.invalidUId,
      }),
    [labelsObj[constant.PROCESS_LEVEL.Level3]]: customJoi
      .string()
      .restrictedCharacter()
      .allow(null, '')
      .optional()
      .max(100)
      .messages({
        'string.max':
          [labelsObj[constant.PROCESS_LEVEL.Level3]] + joiErrMsg.exceed100Char,
      }),
  })
}

// Function to validate csv data using customJoi for BPH for status column
function dataValidationSchemaBphv3(labelsObj) {
  return customJoi.object({
    [constant.BusinessProcessHierarchy_ColumnID_CSV.Level1]: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid':
          constant.BusinessProcessHierarchy_ColumnID_CSV.Level1 +
          invalidInputJoiValidation.notValidValue,
      }),
    [labelsObj[constant.PROCESS_LEVEL.Level1]]: customJoi
      .string()
      .restrictedCharacter()
      .empty('')
      .required()
      .max(100)
      .pattern(constant.Pipecharactervalue)
      .messages({
        'string.max':
          [labelsObj[constant.PROCESS_LEVEL.Level1]] + exceedCharacters.limit100Char,
        'any.required':
          [labelsObj[constant.PROCESS_LEVEL.Level1]] +
          missingValueJoiValidation.requireField,
        'string.pattern.base': labelsObj[constant.PROCESS_LEVEL.Level1] + ':' + invalidInputJoiValidation.restrictedCharacter
      }),
    [constant.BusinessProcessHierarchy_ColumnID_CSV.Level2]: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid':
          constant.BusinessProcessHierarchy_ColumnID_CSV.Level2 +
          invalidInputJoiValidation.notValidValue,
      }),
    [labelsObj[constant.PROCESS_LEVEL.Level2]]: customJoi
      .string()
      .restrictedCharacter()
      .allow(null, '')
      .optional()
      .max(100)
      .pattern(constant.Pipecharactervalue)
      .messages({
        'string.max':
          [labelsObj[constant.PROCESS_LEVEL.Level2]] + exceedCharacters.limit100Char,
        'string.pattern.base': labelsObj[constant.PROCESS_LEVEL.Level2] + ':' + invalidInputJoiValidation.restrictedCharacter
      }),
    [constant.BusinessProcessHierarchy_ColumnID_CSV.Level3]: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid':
          constant.BusinessProcessHierarchy_ColumnID_CSV.Level3 +
          invalidInputJoiValidation.notValidValue,
      }),
    [labelsObj[constant.PROCESS_LEVEL.Level3]]: customJoi
      .string()
      .restrictedCharacter()
      .allow(null, '')
      .optional()
      .max(100)
      .pattern(constant.Pipecharactervalue)
      .messages({
        'string.max':
          [labelsObj[constant.PROCESS_LEVEL.Level3]] + exceedCharacters.limit100Char,
        'string.pattern.base': labelsObj[constant.PROCESS_LEVEL.Level3] + ':' + invalidInputJoiValidation.restrictedCharacter
      }),
    Status: customJoi.string().required().valid('Active', 'Deactive').messages({
      'any.only': 'Status' + invalidInputJoiValidation.invalidCharacterInDropdown,
      'any.required':
        'Status' +
        missingValueJoiValidation.requireField,
    }),
  })
}

// Function to validate csv data using customJoi for Organization
function dataValidationSchemav2(labelsObj) {
  return customJoi.object({
    OrganizationID: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'OrganizationID' + invalidInputJoiValidation.notValidValue,
      }),
    BusinessAreaID: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'BusinessAreaID' + invalidInputJoiValidation.notValidValue,
      }),
    SubBusinessAreaID: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'SubBusinessAreaID' + invalidInputJoiValidation.notValidValue,
      }),
    [labelsObj[constant.OrganizationLevel.LEVEL1]]: customJoi
      .string()
      .restrictedCharacter()
      .required()
      .max(200)
      .empty('')
      .pattern(constant.Pipecharactervalue)
      .messages({
        'string.max':
          [labelsObj[constant.OrganizationLevel.LEVEL1]] +
          exceedCharacters.limit200Char,
        'any.required':
          [labelsObj[constant.OrganizationLevel.LEVEL1]] +
          missingValueJoiValidation.requireField,
        'string.pattern.base': labelsObj[constant.OrganizationLevel.LEVEL1] + ':' + invalidInputJoiValidation.restrictedCharacter
      }),
    [labelsObj[constant.OrganizationLevel.LEVEL2]]: customJoi
      .string()
      .restrictedCharacter()
      .required()
      .max(200)
      .empty('')
      .pattern(constant.Pipecharactervalue)
      .messages({
        'string.max':
          [labelsObj[constant.OrganizationLevel.LEVEL2]] +
          exceedCharacters.limit200Char,
        'any.required':
          [labelsObj[constant.OrganizationLevel.LEVEL2]] +
          missingValueJoiValidation.requireField,
        'string.pattern.base': labelsObj[constant.OrganizationLevel.LEVEL2] + ':' + invalidInputJoiValidation.restrictedCharacter
      }),
    [labelsObj[constant.OrganizationLevel.LEVEL3]]: customJoi
      .string()
      .restrictedCharacter()
      .required()
      .max(200)
      .empty('')
      .pattern(constant.Pipecharactervalue)
      .messages({
        'string.max':
          [labelsObj[constant.OrganizationLevel.LEVEL3]] +
          exceedCharacters.limit200Char,
        'any.required':
          [labelsObj[constant.OrganizationLevel.LEVEL3]] +
          missingValueJoiValidation.requireField,
        'string.pattern.base': labelsObj[constant.OrganizationLevel.LEVEL3] + ':' + invalidInputJoiValidation.restrictedCharacter
      }),
    Status: customJoi.string().required().valid('Active').messages({
      'any.only': 'Status' + invalidInputJoiValidation.invalidCharacterInDropdown,
    }),
  })
}
// Function to validate csv data using customJoi for Organization
function dataValidationSchema(labelsObj) {
  return customJoi.object({
    OrganizationID: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'OrganizationID' + joiErrMsg.invalidUId,
      }),
    BusinessAreaID: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'BusinessAreaID' + joiErrMsg.invalidUId,
      }),
    SubBusinessAreaID: customJoi
      .string()
      .allow(null, '')
      .optional()
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'SubBusinessAreaID' + joiErrMsg.invalidUId,
      }),
    [labelsObj[constant.OrganizationLevel.LEVEL1]]: customJoi
      .string()
      .restrictedCharacter()
      .required()
      .max(200)
      .empty('')
      .messages({
        'string.max':
          [labelsObj[constant.OrganizationLevel.LEVEL1]] +
          joiErrMsg.exceed200Char,
        'any.required':
          [labelsObj[constant.OrganizationLevel.LEVEL1]] +
          joiErrMsg.mandatoryFieldForUpload,
      }),
    [labelsObj[constant.OrganizationLevel.LEVEL2]]: customJoi
      .string()
      .restrictedCharacter()
      .required()
      .max(200)
      .empty('')
      .messages({
        'string.max':
          [labelsObj[constant.OrganizationLevel.LEVEL2]] +
          joiErrMsg.exceed200Char,
        'any.required':
          [labelsObj[constant.OrganizationLevel.LEVEL2]] +
          joiErrMsg.mandatoryFieldForUpload,
      }),
    [labelsObj[constant.OrganizationLevel.LEVEL3]]: customJoi
      .string()
      .restrictedCharacter()
      .required()
      .max(200)
      .empty('')
      .messages({
        'string.max':
          [labelsObj[constant.OrganizationLevel.LEVEL3]] +
          joiErrMsg.exceed200Char,
        'any.required':
          [labelsObj[constant.OrganizationLevel.LEVEL3]] +
          joiErrMsg.mandatoryFieldForUpload,
      })
  })
}

// Function to validate csv data using customJoi for User
function dataValidationSchemaUser() {
  return customJoi.object({
    'First Name': customJoi
      .string()
      .restrictedCharacter()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(constant.Pipecharactervalue, { name: 'pipeRestriction' })
      .required()
      .max(150)
      .empty('')
      .messages({
        'string.max': 'First Name' + exceedCharacters.limit150Char,
        'any.required': 'First Name' + missingValueJoiValidation.requireField,
        'string.pattern.base': 'First Name' + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.name': 'First Name' + invalidInputJoiValidation.restrictedCharacter,  
        'string.empty': 'First Name' + missingValueJoiValidation.requireField,
      }),
    'Last Name': customJoi
      .string()
      .restrictedCharacter()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(constant.Pipecharactervalue, { name: 'pipeRestriction' })
      .required()
      .max(150)
      .empty('')
      .messages({
        'string.max': 'Last Name' + exceedCharacters.limit150Char,
        'any.required': 'Last Name' + missingValueJoiValidation.requireField,
        'string.pattern.base': 'Last Name' + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.name': 'Last Name' + invalidInputJoiValidation.restrictedCharacter,
        'string.empty': 'Last Name' + missingValueJoiValidation.requireField,
      }),
    Email: customJoi
      .string()
      .email()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(constant.Pipecharactervalue, { name: 'pipeRestriction' })
      .required()
      .max(150)
      .empty('')
      .messages({
        'string.max': 'Email' + exceedCharacters.limit150Char,
        'any.required': 'Email' + missingValueJoiValidation.requireField,
        'string.email': constant.invalidFormatValidation.invalidEmail,
        'string.pattern.base': 'Email' + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.name': 'Email' + invalidInputJoiValidation.restrictedCharacter,
        'string.empty': 'Email' + missingValueJoiValidation.requireField,

      }),
    'Program(s)': customJoi
      .string()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .restrictedCharacter()
      .allow(null, '')
      .optional()
      .messages({
        'string.pattern.base': 'Program(s)' + constant.invalidFormatValidation.alphanumericCharacter,
      }),
    'Project(s)': customJoi
      .string()
      .restrictedCharacter()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .allow(null, '')
      .optional() .messages({
        'string.pattern.base': 'Project(s)' + constant.invalidFormatValidation.alphanumericCharacter,
      }),
    Access: customJoi
      .string()
      .valid(...Object.values(constant.OptionsEnum.Access))
      .required()
      .empty('')
      .messages({
        'string.empty': 'Access' + missingValueJoiValidation.requireField,
        'any.required': 'Access' + missingValueJoiValidation.requireField,
        'any.only': 'Access' + invalidInputJoiValidation.AccessField,
      }),
    Role: customJoi
      .string()
      .valid(...Object.values(constant.OptionsEnum.Role))
      .required()
      .empty('')
      .messages({
        'string.empty': 'Role' + missingValueJoiValidation.requireField,
        'any.required': 'Role' + missingValueJoiValidation.requireField,
        'any.only': 'Role' + invalidInputJoiValidation.notValidValue,
      }),
    Status: customJoi
      .string()
      .valid(...Object.values(constant.OptionsEnum.UserStatus))
      .required()
      .messages({
        'any.required': 'Status' + missingValueJoiValidation.requireField,
        'any.only': + 'Status' + joiErrMsg.dropdownRequired,
      }),
    'Error Description': customJoi
      .string()
      .restrictedCharacter()
      .allow(null, '')
      .optional()
      .max(2000),
  })
}

// Function to validate csv data using customJoi for Client Consent
function dataValidationSchemaClientConsent() {
  return customJoi.object({
    [constant.ClientConsentFields.clientId]: customJoi
      .string()
      .guid({ version: ['uuidv4'] })
      .allow(null, '')
      .messages({
        'string.guid':
          [constant.ClientConsentFields.clientId] + invalidInputJoiValidation.notValidValue,
      }),
    [constant.ClientConsentFields.clientName]: customJoi
      .string()
      .restrictedCharacter()
      .trim()
      .min(1)
      .required()
      .max(255)
      .empty('')
      .messages({
        'string.max':
          [constant.ClientConsentFields.clientName] + exceedCharacters.limitTotal255Char,
        'any.required':
          [constant.ClientConsentFields.clientName] +
          missingValueJoiValidation.requireField,
      }),
    [constant.ClientConsentFields.industry]: customJoi
      .string()
      .restrictedCharacter()
      .trim()
      .min(1)
      .required()
      .max(255)
      .empty('')
      .messages({
        'string.max':
          [constant.ClientConsentFields.industry] + exceedCharacters.limitTotal255Char,
        'any.required':
          [constant.ClientConsentFields.industry] +
          missingValueJoiValidation.requireField,
      }),
    [constant.ClientConsentFields.dataConsent]: customJoi
      .string()
      .valid('Y', 'N')
      .required()
      .messages({
        'any.required':
          [constant.ClientConsentFields.dataConsent] +
          missingValueJoiValidation.requireField,
        'any.only': [constant.ClientConsentFields.dataConsent] +
          invalidInputJoiValidation.invalidCharacterInDropdown,
      }),
    [constant.ClientConsentFields.dateConsentGiven]: customJoi
      .string()
      .custom((value, helpers) => {
        const date = moment(value, [constant.DateFormat, 'M/D/YYYY'], true)
        if (!date.isValid()) {
          return helpers.error(
            `${constant.ClientConsentFields.dateConsentGiven}  must be in the format MM/DD/YYYY`
          )
        }
        return value
      })
      .required()
      .empty('')
      .messages({
        'any.invalid': `${constant.ClientConsentFields.dateConsentGiven} must be in the format MM/DD/YYYY`,
        'any.required':
          `${constant.ClientConsentFields.dateConsentGiven}` +
          missingValueJoiValidation.requireField,
      }),
    [constant.ClientConsentFields.timeConsentGiven]: customJoi
      .string()
      .custom((value, helpers) => {
        const startTime = moment(value, ['HH:mm:ss', 'H:mm:ss'], true).isValid()
        if (!startTime) {
          return helpers.message(
            `${constant.ClientConsentFields.timeConsentGiven} must be in the format hh:mm:ss`
          )
        }
      })
      .required()
      .empty('')
      .messages({
        'any.invalid': `${constant.ClientConsentFields.timeConsentGiven} must be in the format hh:mm:ss`,
        'any.required':
          `${constant.ClientConsentFields.timeConsentGiven}` +
          missingValueJoiValidation.requireField,
      }),
    [constant.ClientConsentFields.timeConsentValidUntil]: customJoi
      .string()
      .custom((value, helpers) => {
        const endTime = moment(value, ['HH:mm:ss', 'H:mm:ss'], true).isValid()
        if (!endTime) {
          return helpers.message(
            `${constant.ClientConsentFields.timeConsentValidUntil} must be in the format hh:mm:ss`
          )
        }
      })
      .required()
      .empty('')
      .messages({
        'any.invalid': `${constant.ClientConsentFields.timeConsentValidUntil} must be in the format hh:mm:ss`,
        'any.required':
          `${constant.ClientConsentFields.timeConsentValidUntil}` +
          missingValueJoiValidation.requireField,
      }),
    [constant.ClientConsentFields.dateConsentValidUntil]: customJoi
      .string()
      .required()
      .custom((value, helpers) => {
        const endDate =
          moment(value, constant.DateFormat, true).isValid() ||
            moment(value, 'M/D/YYYY', true).isValid()
            ? moment(value, [constant.DateFormat, 'M/D/YYYY'], true)
            : null
        if (!endDate) {
          return helpers.message(
            `${constant.ClientConsentFields.dateConsentValidUntil}  must be in the format MM/DD/YYYY`
          )
        }
        const startDateField =
          helpers.state.ancestors[0][
          constant.ClientConsentFields.dateConsentGiven
          ]
        const startDate = startDateField
          ? moment(startDateField, constant.DateFormat, true)
          : null
        if (startDate && endDate.isSameOrBefore(startDate)) {
          return helpers.message(
            `${constant.ClientConsentFields.dateConsentValidUntil} should be greater than to ${constant.ClientConsentFields.dateConsentGiven}`
          )
        }
        return endDate
      }, 'custom date validation')
      .empty('')
      .messages({
        'any.invalid': `${constant.ClientConsentFields.timeConsentValidUntil} must be in the format MM/DD/YYYY`,
        'any.required':
          `${constant.ClientConsentFields.timeConsentValidUntil}` +
          missingValueJoiValidation.requireField,
      }),
    [constant.ClientConsentFields.nameOfIndividualProvidingConsent]: customJoi
      .string()
      .restrictedCharacter()
      .trim()
      .min(1)
      .required()
      .max(255)
      .empty('')
      .messages({
        'string.max':
          [constant.ClientConsentFields.nameOfIndividualProvidingConsent] +
          exceedCharacters.limitTotal255Char,
        'any.required':
          [constant.ClientConsentFields.nameOfIndividualProvidingConsent] +
          missingValueJoiValidation.requireField,
      }),
    [constant.ClientConsentFields.dataSource]: customJoi
      .string()
      .valid(...Object.values(DataSource))
      .required()
      .max(2000)
      .empty('')
      .messages({
        'string.max':
          [constant.ClientConsentFields.dataSource] + exceedCharacters.limit2000Char,
        'any.required':
          [constant.ClientConsentFields.dataSource] +
          missingValueJoiValidation.requireField,
        'any.only':
          missingValueJoiValidation.dropDownRequiredField +
          [constant.ClientConsentFields.dataSource],
      }),
    [constant.ClientConsentFields.inputMadeBy]: customJoi
      .string()
      .restrictedCharacter()
      .trim()
      .min(1)
      .required()
      .max(255)
      .empty('')
      .messages({
        'string.max':
          [constant.ClientConsentFields.inputMadeBy] + exceedCharacters.limitTotal255Char,
        'any.required':
          [constant.ClientConsentFields.inputMadeBy] +
          missingValueJoiValidation.requireField,
      }),
    [constant.ClientConsentFields.comment]: customJoi
      .string()
      .restrictedCharacter()
      .allow(null, '')
      .optional()
      .max(2000)
      .messages({
        'string.max':
          [constant.ClientConsentFields.comment] + exceedCharacters.limit2000Char,
      }),
  })
}

function dataValidationSchemaLocation(labelsObj) {
  const { Location1Id, Location2Id, Location3Id } = constant.LocationLevel

  return customJoi.object({
    [Location1Id]: customJoi
      .string()
      .optional()
      .empty('')
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'Location1Id' + joiErrMsg.invalidUId,
      }),
    [labelsObj[constant.LocationFieldName.Location1]]: customJoi
      .string()
      .restrictedCharacter()
      .trim()
      .empty('')
      .max(100)
      .required()
      .messages({
        'string.max':
          [labelsObj[constant.LocationFieldName.Location1]] +
          joiErrMsg.exceed100Char,
        'any.required':
          [labelsObj[constant.LocationFieldName.Location1]] +
          joiErrMsg.mandatoryFieldForUpload,
      }),
    [Location2Id]: customJoi
      .string()
      .optional()
      .empty('')
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'Location2Id' + joiErrMsg.invalidUId,
      }),
    [labelsObj[constant.LocationFieldName.Location2]]: customJoi
      .string()
      .restrictedCharacter()
      .trim()
      .empty('')
      .max(100)
      .optional()
      .when(labelsObj[constant.LocationFieldName.Location3], {
        is: customJoi.exist(),
        then: customJoi
          .required()
          .disallow(null, '')
          .messages({
            'any.required':
              [labelsObj[constant.LocationFieldName.Location2]] +
              joiErrMsg.mandatoryFieldForUpload,
          }),
      })
      .messages({
        'string.max':
          [labelsObj[constant.LocationFieldName.Location2]] +
          joiErrMsg.exceed100Char,
      }),
    [Location3Id]: customJoi
      .string()
      .optional()
      .empty('')
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'Location3Id' + joiErrMsg.invalidUId,
      }),
    [labelsObj[constant.LocationFieldName.Location3]]: customJoi
      .string()
      .restrictedCharacter()
      .trim()
      .empty('')
      .max(100)
      .optional()
      .messages({
        'string.max':
          [labelsObj[constant.LocationFieldName.Location3]] +
          joiErrMsg.exceed100Char,
      }),
  })
}

function dataValidationSchemaLocationV2(labelsObj) {
  const { Location1Id, Location2Id, Location3Id } = constant.LocationLevel

  return customJoi.object({
    [Location1Id]: customJoi
      .string()
      .optional()
      .empty('')
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'Location1Id' + invalidInputJoiValidation.notValidValue,
      }),
    [labelsObj[constant.LocationFieldName.Location1]]: customJoi
      .string()
      .restrictedCharacter()
      .trim()
      .empty('')
      .max(100)
      .required()
      .custom((value, helpers) => {
        if (!constant.NO_PIPE_PATTERN.test(value)) {
          return helpers.message(labelsObj[constant.LocationFieldName.Location1] + ':' + constant.invalidInputJoiValidation.restrictedCharacter)
        }
        return value
      })
      .messages({
        'string.max':
          [labelsObj[constant.LocationFieldName.Location1]] +
          exceedCharacters.limit100Char,
        'any.required':
          [labelsObj[constant.LocationFieldName.Location1]] +
          missingValueJoiValidation.requireField,
      }),
    [Location2Id]: customJoi
      .string()
      .optional()
      .empty('')
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'Location2Id' + invalidInputJoiValidation.notValidValue,
      }),
    [labelsObj[constant.LocationFieldName.Location2]]: customJoi
      .string()
      .restrictedCharacter()
      .trim()
      .empty('')
      .max(100)
      .optional()
      .custom((value, helpers) => {
        if (!constant.NO_PIPE_PATTERN.test(value)) {
          return helpers.message(labelsObj[constant.LocationFieldName.Location2] + ':' + constant.invalidInputJoiValidation.restrictedCharacter)
        }
        return value
      })
      .when(labelsObj[constant.LocationFieldName.Location3], {
        is: customJoi.exist(),
        then: customJoi
          .required()
          .disallow(null, '')
          .messages({
            'any.required':
              [labelsObj[constant.LocationFieldName.Location2]] +
              missingValueJoiValidation.requireField,
          }),
      })
      .messages({
        'string.max':
          [labelsObj[constant.LocationFieldName.Location2]] +
          exceedCharacters.limit100Char,
      }),
    [Location3Id]: customJoi
      .string()
      .optional()
      .empty('')
      .guid({ version: 'uuidv4' })
      .messages({
        'string.guid': 'Location3Id' + invalidInputJoiValidation.notValidValue,
      }),
    [labelsObj[constant.LocationFieldName.Location3]]: customJoi
      .string()
      .restrictedCharacter()
      .trim()
      .empty('')
      .max(100)
      .optional()
      .custom((value, helpers) => {
        if (!constant.NO_PIPE_PATTERN.test(value)) {
          return helpers.message(labelsObj[constant.LocationFieldName.Location3] + ':' + constant.invalidInputJoiValidation.restrictedCharacter)
        }
        return value
      })
      .messages({
        'string.max':
          [labelsObj[constant.LocationFieldName.Location3]] +
          exceedCharacters.limit100Char,
      }),
    Status: customJoi.string().required().valid('Active', 'Deactive').messages({
      'any.only': 'Status' + invalidInputJoiValidation.invalidCharacterInDropdown,
      'any.required':
        'Status' +
        missingValueJoiValidation.requireField,
    }),
  })
}

function hasValidDate(date) {
  return moment(date, UTC_DATE_FORMAT.ISO_FORMAT, true).isValid()
}

function customDateValidation(value, helpers) {
  if (hasValidDate(value) === false) {
    return helpers.error('any.invalidDate')
  }
  return value
}

module.exports = {
  dataValidationSchema,
  dataValidationSchemav2,
  dataValidationSchemaBph,
  dataValidationSchemaBphv3,
  dataValidationSchemaClientConsent,
  dataValidationSchemaLocation,
  dataValidationSchemaLocationV2,
  dataValidationSchemaUser,
  hasValidDate,
  customDateValidation,
}