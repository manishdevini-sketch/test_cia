const constant = require('../config/constant');
const { Frequency } = require('../constants/frequency.enum');
const dateFormat = ['MM/DD/YYYY', 'M/D/YYYY'];
const moment = require('moment');
const {
  customJoi
} = require('@cp/common');

// Function to validate upload file type using customJoi
function validateFileType(fileName) {
  const schema = customJoi
    .string()
    .valid(constant.Constants.FILE_TYPE)
    .error(new Error('File is not in CSV format!'));
  return schema.validate(fileName.split('.')[1]);
}

// Function to validate csv data using customJoi
function dataValidationSchema(labelsObj,lowestLocationLevel) {
  const lowestLoc = 'Lowest Location ';
  const anyInvalidValue = 'any.invalidValue';
  const stringEmpty = 'string.empty';
  const stringGUI = 'string.guid';
  const objBase = 'object.base';
  return customJoi.object({
    Title: customJoi
      .string().restrictedCharacter()
      .required() 
      .max(240) 
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .custom((value, helpers) => {
        if (/^[^a-zA-Z0-9]+$/.test(value)) {
          return value;
        }
        if (value.includes('|')) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.max': constant.COMMUNICATION_TEMPLATE_FIELD.TITLE + constant.exceedCharacters.limit240Char,
        'any.required': constant.COMMUNICATION_TEMPLATE_FIELD.TITLE + constant.missingValueJoiValidation.requireField,
        'string.empty': constant.COMMUNICATION_TEMPLATE_FIELD.TITLE + constant.missingValueJoiValidation.requireField,
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.TITLE + constant.missingValueJoiValidation.requireField,
        'string.pattern.base':
        constant.COMMUNICATION_TEMPLATE_FIELD.TITLE + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.COMMUNICATION_TEMPLATE_FIELD.TITLE + constant.missingValueJoiValidation.requireField,
        'any.pipe': constant.COMMUNICATION_TEMPLATE_FIELD.TITLE + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.TITLE + constant.invalidInputJoiValidation.restrictedCharacter,
      }),
    Description: customJoi
      .string().restrictedCharacter()
      .max(2000)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .required()
      .invalid(null)
      .custom((value, helpers) => {
        if (/^[^a-zA-Z0-9]+$/.test(value)) {
          return value;
        }
        if (value.includes('|')) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'any.invalid': constant.COMMUNICATION_TEMPLATE_FIELD.DESCRIPTION + constant.missingValueJoiValidation.requireField,
        'string.max': constant.COMMUNICATION_TEMPLATE_FIELD.DESCRIPTION + constant.exceedCharacters.limit2000Char,
        'any.required': constant.COMMUNICATION_TEMPLATE_FIELD.DESCRIPTION + constant.missingValueJoiValidation.requireField,
        'string.empty': constant.COMMUNICATION_TEMPLATE_FIELD.DESCRIPTION + constant.missingValueJoiValidation.requireField,
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.DESCRIPTION + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.pattern.base':
        constant.COMMUNICATION_TEMPLATE_FIELD.DESCRIPTION + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.COMMUNICATION_TEMPLATE_FIELD.DESCRIPTION + constant.missingValueJoiValidation.requireField,
        'any.pipe': constant.COMMUNICATION_TEMPLATE_FIELD.DESCRIPTION + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.DESCRIPTION + constant.invalidInputJoiValidation.restrictedCharacter,
      }),
    Status: customJoi
      .string().restrictedCharacter()
      .required()
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
    .custom((value, helpers) => {
      if (value === ''){
        return helpers.error('string.empty')
      } else if (!Object.values(constant.OptionsEnum.ProjectStatus).includes(value)) {
        return helpers.error(anyInvalidValue);
      }
        return value;
    })
      .messages({
        'any.required': constant.COMMUNICATION_TEMPLATE_FIELD.STATUS + constant.missingValueJoiValidation.dropDownRequiredField,
        'any.invalidValue': constant.COMMUNICATION_TEMPLATE_FIELD.STATUS + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.empty': constant.COMMUNICATION_TEMPLATE_FIELD.STATUS + constant.missingValueJoiValidation.dropDownRequiredField,
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.STATUS + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.pattern.base':
        constant.COMMUNICATION_TEMPLATE_FIELD.STATUS + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.COMMUNICATION_TEMPLATE_FIELD.STATUS + constant.missingValueJoiValidation.requireField,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.STATUS + constant.invalidInputJoiValidation.restrictedCharacter,

      }),
    'Channel / Medium': customJoi
      .string().restrictedCharacter()
      .required()
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .custom((value, helpers) => {
        if (value === ''){
          return helpers.error(stringEmpty)
        } else if (!Object.values(constant.OptionsEnum.ChannelMedium).includes(value)) {
          return helpers.error(anyInvalidValue);
        }
          return value;
      })
      .messages({
        'any.required': constant.COMMUNICATION_TEMPLATE_FIELD.CHANNEL_MEDIUM + constant.missingValueJoiValidation.dropDownListRequiredField,
        'any.invalidValue': constant.COMMUNICATION_TEMPLATE_FIELD.CHANNEL_MEDIUM + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.empty': constant.COMMUNICATION_TEMPLATE_FIELD.CHANNEL_MEDIUM + constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.CHANNEL_MEDIUM + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.pattern.base':
        constant.COMMUNICATION_TEMPLATE_FIELD.CHANNEL_MEDIUM + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.COMMUNICATION_TEMPLATE_FIELD.CHANNEL_MEDIUM + constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.CHANNEL_MEDIUM + constant.invalidInputJoiValidation.invalidCharacterInDropdown,

      }),
    'Content / Event Types': customJoi
      .string().restrictedCharacter()
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .custom((value, helpers) => {
        if (value === ''){
          return helpers.error(stringEmpty)
        }
        const values = value.split('|').map((val) => val.trim());
        const validValues = Object.values(
          constant.OptionsEnum.ContentEventTypes,
        );
        if (values.some((val) => !validValues.includes(val))) {
          return helpers.error(anyInvalidValue);
        }
        return values;
      })
      .required()
      .invalid(null)
      .messages({
        'string.empty': constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_EVENT_TYPES + constant.missingValueJoiValidation.dropDownListRequiredField,
        'any.invalidValue': constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_EVENT_TYPES + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'any.invalid': constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_EVENT_TYPES + constant.missingValueJoiValidation.dropDownListRequiredField,
        'any.required': constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_EVENT_TYPES + constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.pattern.base':
        constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_EVENT_TYPES + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_EVENT_TYPES + constant.invalidInputJoiValidation.invalidCharacterInDropdown,

      }),

    'Start Date': customJoi
      .string()
      .custom((value, helpers) => {
        if(value !== '' || value !== null){
        const date = moment(value, dateFormat, true);
        if (!date.isValid()) {
          return helpers.error('any.invalidDate');
        }
        const endDateField = helpers.state.ancestors[0]['End Date'];
        const endDate = endDateField ? moment(endDateField, dateFormat, true) : null;
        if (endDate && date.isAfter(endDate)) {
          return helpers.error('any.startGreaterThanEnd')
        }
      } else {
        return helpers.error('any.required');
      }
        return value;
      })
      .required()
      .messages({
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE + constant.invalidFormatValidation.invalidDateFormat,
        'any.invalid': constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE + constant.missingValueJoiValidation.requireField,
        'any.invalidDate': constant.invalidFormatValidation.invalidDateFormat,
        'any.required': constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE + constant.missingValueJoiValidation.requireField,
        'string.empty': constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE + constant.missingValueJoiValidation.requireField,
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
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE + constant.invalidFormatValidation.invalidDateFormat,
        'any.invalidDate': constant.invalidFormatValidation.invalidDateFormat,
        'any.greaterThan': constant.invalidFormatValidation.EndDateCheck
      }),
    Priority: customJoi
      .string().restrictedCharacter()
      .custom((value, helpers) => {
        if (value === '') {
          return helpers.error('any.required');
        } else if (!['Yes', 'No'].includes(value)) {
          return helpers.error('any.only');
        }
        return value
      })
      .required()
      .messages({
        'any.only': constant.COMMUNICATION_TEMPLATE_FIELD.PRIORITY + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'any.required': constant.COMMUNICATION_TEMPLATE_FIELD.PRIORITY + constant.missingValueJoiValidation.dropDownRequiredField,
        'string.empty': constant.COMMUNICATION_TEMPLATE_FIELD.PRIORITY + constant.missingValueJoiValidation.dropDownRequiredField,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.PRIORITY + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
      }),
    'Sender / Organizer': customJoi
      .string().restrictedCharacter()
      .max(240)
      .min(1)
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .required()
      .invalid(null)
      .custom((value, helpers) => {
        if (/^[^a-zA-Z0-9]+$/.test(value)) {
          return value;
        }
        if (value.includes('|')) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.SENDER_ORGANIZER + constant.invalidFormatValidation.alphanumericCharacter,
        'any.invalid': constant.COMMUNICATION_TEMPLATE_FIELD.SENDER_ORGANIZER + constant.missingValueJoiValidation.requireField,
        'any.required': constant.COMMUNICATION_TEMPLATE_FIELD.SENDER_ORGANIZER + constant.missingValueJoiValidation.requireField,
        'string.max': constant.COMMUNICATION_TEMPLATE_FIELD.SENDER_ORGANIZER + constant.exceedCharacters.limit240Char,
        'string.empty': constant.COMMUNICATION_TEMPLATE_FIELD.SENDER_ORGANIZER +  constant.missingValueJoiValidation.requireField,
        'string.pattern.base': constant.COMMUNICATION_TEMPLATE_FIELD.SENDER_ORGANIZER + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.COMMUNICATION_TEMPLATE_FIELD.SENDER_ORGANIZER + constant.missingValueJoiValidation.requireField,
        'any.pipe': constant.COMMUNICATION_TEMPLATE_FIELD.SENDER_ORGANIZER + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.SENDER_ORGANIZER + constant.invalidInputJoiValidation.restrictedCharacter,

      }),
    [labelsObj[constant.StakeholderGroup.LEVEL1]]: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base':
          labelsObj[constant.StakeholderGroup.LEVEL1] +
          constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': labelsObj[constant.StakeholderGroup.LEVEL1] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': labelsObj[constant.StakeholderGroup.LEVEL1] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,

      }),
    [labelsObj[constant.StakeholderGroup.LEVEL2]]: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base':
          labelsObj[constant.StakeholderGroup.LEVEL2] +
          constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': labelsObj[constant.StakeholderGroup.LEVEL2] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': labelsObj[constant.StakeholderGroup.LEVEL2] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,

      }),
    [labelsObj[constant.StakeholderGroup.LEVEL3]]: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base':
          labelsObj[constant.StakeholderGroup.LEVEL3] +
          constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': labelsObj[constant.StakeholderGroup.LEVEL3] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': labelsObj[constant.StakeholderGroup.LEVEL3] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,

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
      .messages({
        'any.required':
          labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] +
          constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.base':
          labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] +
          constant.invalidFormatValidation.alphanumericCharacter,
        'string.empty': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] +
        constant.missingValueJoiValidation.dropDownListRequiredField,
        'any.pipe': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,

      }),
    Persona: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.PERSONA + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': constant.COMMUNICATION_TEMPLATE_FIELD.PERSONA + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.PERSONA + constant.invalidInputJoiValidation.restrictedCharacter
      }),
    ID: customJoi
      .string()
      .guid({ version: ['uuidv4'] })
      .allow(null, '')
      .optional()
      .messages({
        'string.guid': 'ID' + constant.invalidInputJoiValidation.notValidValue,
      }),
    Workstreams: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.WORKSTREAMS + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': constant.COMMUNICATION_TEMPLATE_FIELD.WORKSTREAMS + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.WORKSTREAMS + constant.invalidInputJoiValidation.invalidCharacterInDropdown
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
        'string.base':
          labelsObj[constant.LOCATION_LEVEL.Location1] +
          constant.invalidFormatValidation.alphanumericCharacter,
        'string.empty': labelsObj[constant.LOCATION_LEVEL.Location1] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'any.pipe': labelsObj[constant.LOCATION_LEVEL.Location1] +  constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': labelsObj[constant.LOCATION_LEVEL.Location1] +  constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        // 'any.required': labelsObj[constant.LOCATION_LEVEL.Location1] + constant.missingValueJoiValidation.dropDownListRequiredField,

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
        'string.base':
          labelsObj[constant.LOCATION_LEVEL.Location2] +
          constant.invalidFormatValidation.alphanumericCharacter,
        'string.empty': labelsObj[constant.LOCATION_LEVEL.Location2] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'any.pipe': labelsObj[constant.LOCATION_LEVEL.Location2] +  constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': labelsObj[constant.LOCATION_LEVEL.Location2] +  constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        // 'any.required': labelsObj[constant.LOCATION_LEVEL.Location2] + constant.missingValueJoiValidation.dropDownRequiredField,
      }),
    [labelsObj[constant.LOCATION_LEVEL.Location3]]: customJoi
      .string().restrictedCharacter()
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base':
          labelsObj[constant.LOCATION_LEVEL.Location3] +
          constant.invalidFormatValidation.alphanumericCharacter,
        'string.empty': labelsObj[constant.LOCATION_LEVEL.Location3] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'any.pipe': labelsObj[constant.LOCATION_LEVEL.Location3] +  constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': labelsObj[constant.LOCATION_LEVEL.Location3] +  constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        // 'any.required': labelsObj[constant.LOCATION_LEVEL.Location3] + constant.missingValueJoiValidation.dropDownListRequiredField,
      }),
      'Communications ID': customJoi
      .string()
      .allow(null, '')
      .messages({
        'string.base':  constant.COMMUNICATION_TEMPLATE_FIELD.COMMS_ID + constant.invalidFormatValidation.alphanumericCharacter,
      })
      .optional(),
      'Action Type': customJoi
        .string()
        .restrictedCharacter()
        .pattern(constant.ALPHA_NUMERIC_PATTERN)
        .custom((value, helpers) => {
          if (value === '') {
            return helpers.error(stringEmpty);
          }

          const validValues = Object.values(constant.OptionsEnum.actionType)
            .map(v => v.toLowerCase()); // Convert allowed values to lowercase

          if (!validValues.includes(value.toLowerCase())) { // Compare lowercase input
            return helpers.error(anyInvalidValue);
          }

          return value;
        })
      .required()// must be made required once data setup completed
      .messages({
        'string.empty': constant.COMMUNICATION_TEMPLATE_FIELD.ACTION_TYPE + constant.missingValueJoiValidation.dropDownRequiredField,
        'any.invalidValue': constant.COMMUNICATION_TEMPLATE_FIELD.ACTION_TYPE + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'any.invalid': constant.COMMUNICATION_TEMPLATE_FIELD.ACTION_TYPE + constant.missingValueJoiValidation.dropDownRequiredField,
        'any.required': constant.COMMUNICATION_TEMPLATE_FIELD.ACTION_TYPE + constant.missingValueJoiValidation.dropDownRequiredField,
        'string.pattern.base':
        constant.COMMUNICATION_TEMPLATE_FIELD.ACTION_TYPE + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.ACTION_TYPE + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
      }),
      'ShgLoc': customJoi
      .required()
      .custom((value, helpers) => {
        if(typeof value === 'object' && Object.keys(value).length === 0){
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
    'Change Impacts': customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.CHANGE_IMPACTS + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': constant.COMMUNICATION_TEMPLATE_FIELD.CHANGE_IMPACTS + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.CHANGE_IMPACTS + constant.invalidInputJoiValidation.invalidCharacterInDropdown
      }),
    Frequency: customJoi
      .string().restrictedCharacter()
      .valid(Frequency.One_Time)
      .allow(null, '')
      .optional()
      .messages({
        'any.only': constant.COMMUNICATION_TEMPLATE_FIELD.FREQUENCY + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.FREQUENCY + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
      }),
    Owner: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .max(4800)
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        if (value.startsWith('|') || value.endsWith('|')) {
          return helpers.error('any.invalidSemicolon');
        }
        return value;
      })
      .messages({
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.OWNER + constant.invalidFormatValidation.alphanumericCharacter,
        'string.max': constant.COMMUNICATION_TEMPLATE_FIELD.OWNER + constant.exceedCharacters.limit4800Char,
        'string.pattern.base': constant.COMMUNICATION_TEMPLATE_FIELD.OWNER + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': constant.COMMUNICATION_TEMPLATE_FIELD.OWNER + constant.invalidInputJoiValidation.restrictedCharacter,
        'any.invalidSemicolon': constant.COMMUNICATION_TEMPLATE_FIELD.OWNER + constant.invalidInputJoiValidation.restrictedCharacter,
       'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.OWNER + constant.invalidInputJoiValidation.restrictedCharacter
      }),
    Approver: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .max(4800)
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .custom((value, helpers) => {
          if (value.startsWith('|') || value.endsWith('|')) {
            return helpers.error('any.invalidSemicolon');
          }
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.APPROVER + constant.invalidFormatValidation.alphanumericCharacter,
        'string.max': constant.COMMUNICATION_TEMPLATE_FIELD.APPROVER + constant.exceedCharacters.limit4800Char,
        'string.pattern.base': constant.COMMUNICATION_TEMPLATE_FIELD.APPROVER + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': constant.COMMUNICATION_TEMPLATE_FIELD.APPROVER + constant.invalidInputJoiValidation.restrictedCharacter,
        'any.invalidSemicolon': constant.COMMUNICATION_TEMPLATE_FIELD.APPROVER + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.APPROVER + constant.invalidInputJoiValidation.restrictedCharacter

      }),
    'Internal or External': customJoi
      .string().restrictedCharacter()
      .valid(...Object.values(constant.OptionsEnum.InternalExternal))
      .allow(null, '')
      .optional()
      .messages({
        'any.only': constant.COMMUNICATION_TEMPLATE_FIELD.INTERNAL_EXTERNAL + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter':  constant.COMMUNICATION_TEMPLATE_FIELD.INTERNAL_EXTERNAL + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
      }),
    Languages: customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        return value;
      })
      .messages({
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.LANGUAGES + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': constant.COMMUNICATION_TEMPLATE_FIELD.LANGUAGES + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
       'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.LANGUAGES + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        
      }),
    'Content Sources': customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .max(2000)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .custom((value, helpers) => {
        if (!constant.OnlyOnePipeAllowed.test(value)) {
          return helpers.error('any.pipe');
        }
        if (value.startsWith('|') || value.endsWith('|')) {
          return helpers.error('any.invalidSemicolon');
        }
        return value;
      })
      .messages({
        'string.base': constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_SOURCES + constant.invalidFormatValidation.alphanumericCharacter,
        'string.max': constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_SOURCES + constant.exceedCharacters.limit2000Char,
        'string.pattern.base':constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_SOURCES + constant.invalidFormatValidation.alphanumericCharacter,
        'any.pipe': constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_SOURCES + constant.invalidInputJoiValidation.restrictedCharacter,
        'any.invalidSemicolon': constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_SOURCES + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.restrictedcharacter':  constant.COMMUNICATION_TEMPLATE_FIELD.CONTENT_SOURCES + constant.invalidInputJoiValidation.restrictedCharacter,

      }),
    'Engagement Level (Click-through Rate OR Participation Rate)': customJoi
    .number()
    .allow(null, '') // Allow null and empty strings
    .optional() // Make the field optional
    .custom((value, helpers) => {
      if (value !== null) {
        // Check if the number exceeds 3 digits
        if (value.toString().length > 3) {
          return helpers.error('number.exceedLimit');
        }
        // Check if the number is between 0 and 100
        if (value < 0 || value > 100) {
          return helpers.error('number.base');
        } 
        
      }
      return value; // Return the value if it passes validation
    })
    .messages({
      'number.base': constant.COMMUNICATION_TEMPLATE_FIELD.ENGAGEMENT_LEVEL + constant.invalidInputJoiValidation.numberLimit,
      'number.exceedLimit': constant.COMMUNICATION_TEMPLATE_FIELD.ENGAGEMENT_LEVEL + constant.exceedCharacters.limit3Numbers,
    }),
    'Requires Legal Point of Contact': customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .messages({
        'string.base':
          constant.COMMUNICATION_TEMPLATE_FIELD.LEGAL_CONTACT + constant.invalidFormatValidation.alphanumericCharacter,
          'string.restrictedcharacter': constant.COMMUNICATION_TEMPLATE_FIELD.LEGAL_CONTACT + constant.invalidInputJoiValidation.restrictedCharacter,
      }),
    'Error Description': customJoi
      .string()
      .allow(null, '')
  });
}

module.exports = {
  validateFileType,
  dataValidationSchema,
};
