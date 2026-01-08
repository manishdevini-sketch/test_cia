const constant = require('../config/constant')
const { customJoi } = require('@cp/common');

// Function to validate csv data using joi
function dataValidationSchema(labelsObj) {
  const stringEmpty = 'string.empty';
  const invalidValue = 'any.invalidValue';
  const objBase = 'object.base';

  return customJoi.object({
    'ID': customJoi
      .string()
      .guid({ version: 'uuidv4' })
      .allow(null, '')
      .optional().messages({
        'string.guid': 'ID' + constant.invalidInputJoiValidation.notValidValue
      }),
    [labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD]]: customJoi
      .string().restrictedCharacter()
      .max(200)
      .required()
      .invalid(null)
      .pattern(/^\s+$/, { invert: true })
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .custom((value, helpers) => {
        if (/^[^a-zA-Z0-9]+$/.test(value)) {
          return value;
        }
        if (!constant.NO_PIPE_PATTERN.test(value)) {
          return helpers.message(labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.invalidInputJoiValidation.restrictedCharacter)
        }
        return value
      })
      .messages({
        'string.max': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.exceedCharacters.limit200Char,
        'any.required':
          labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.missingValueJoiValidation.requireField,
        'string.min': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.missingValueJoiValidation.requireField,
        'any.invalid': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.missingValueJoiValidation.requireField,
        [stringEmpty]: labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.missingValueJoiValidation.requireField,
        'string.pattern.base': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + ' ' + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.missingValueJoiValidation.requireField,
        'string.restrictedcharacter': labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
      }),
    'Persona(s)': customJoi
      .string().restrictedCharacter()
      .allow(null, '')
      .optional()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .custom((value, helpers) => {
        if (/^[^a-zA-Z0-9]+$/.test(value)) {
          return value;
        }
        if(!constant.OnlyOnePipeAllowed.test(value))
          {
            return helpers.message( constant.fields.persona + constant.invalidInputJoiValidation.restrictedCharacter)
          }
        const values = value.split(constant.TemplateDelimeter).map((val) => val.trim())
        const overallLength = values.reduce((acc, val) => acc + val.length, 0)
        if (overallLength > 255) {
          return helpers.message(
            constant.fields.persona + constant.exceedCharacters.limitTotal255Char
          )
        }

        const uniqueValues = new Set(values);
        if (uniqueValues.size !== values.length) {
          return helpers.message(constant.fields.persona + constant.invalidInputJoiValidation.unique)
        }

        return values
      })
      .messages({
        'string.min': constant.fields.persona + constant.missingValueJoiValidation.requireField,
        'string.pattern.base': constant.fields.persona +
          constant.invalidInputJoiValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.fields.persona + constant.missingValueJoiValidation.requireField,
        'string.restrictedcharacter': constant.fields.persona + constant.invalidInputJoiValidation.restrictedCharacter,
      }),
    [labelsObj[constant.LEVEL.Level03]]: customJoi
      .string().restrictedCharacter()
      .required()
      .invalid(null)
      .pattern(constant.OnlyOnePipeAllowed)
      .messages({
        'any.required':
          labelsObj[constant.LEVEL.Level03] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.base':
          labelsObj[constant.LEVEL.Level03] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'any.invalid':
          labelsObj[constant.LEVEL.Level03] + constant.missingValueJoiValidation.dropDownListRequiredField,
        [stringEmpty]:
          labelsObj[constant.LEVEL.Level03] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.pattern.base': labelsObj[constant.LEVEL.Level03] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.restrictedcharacter': labelsObj[constant.LEVEL.Level03] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
      }),
    Description: customJoi
      .string().restrictedCharacter()
      .max(2000)
      .required()
      .invalid(null)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .custom((value, helpers) => {
        if (/^[^a-zA-Z0-9]+$/.test(value)) {
          return value;
        }
        if (value.includes('|')) {
          return helpers.error('string.pattern.name');
        }
        return value;
      }).messages({
        'string.max': constant.fields.description + constant.exceedCharacters.limit2000Char,
        'any.required': constant.fields.description + constant.missingValueJoiValidation.requireField,
        'string.min': constant.fields.description + constant.missingValueJoiValidation.requireField,
        [stringEmpty]: constant.fields.description + constant.missingValueJoiValidation.requireField,
        'string.pattern.base': constant.fields.description + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.fields.description + constant.missingValueJoiValidation.requireField,
        'string.pattern.name': constant.fields.description + constant.invalidInputJoiValidation.restrictedCharacter,  
        'string.restrictedcharacter': constant.fields.description + constant.invalidInputJoiValidation.restrictedCharacter,

      }),
    'Motivations or Value Drivers': customJoi
      .string().restrictedCharacter()
      .max(2000)
      .required()
      .invalid(null)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .custom((value, helpers) => {
        if (/^[^a-zA-Z0-9]+$/.test(value)) {
          return value;
        }
        if (value.includes('|')) {
          return helpers.error('string.pattern.name');
        }
        return value;
      }).messages({
        [stringEmpty]:
          constant.fields.motivationsDesc + constant.missingValueJoiValidation.requireField,
        'string.max':
          constant.fields.motivationsDesc + constant.exceedCharacters.limit2000Char,
        'any.required':
          constant.fields.motivationsDesc + constant.missingValueJoiValidation.requireField,
        'any.invalid':
          constant.fields.motivationsDesc + constant.missingValueJoiValidation.requireField,
        'string.min':
          constant.fields.motivationsDesc + constant.missingValueJoiValidation.requireField,
        'string.base':
          constant.fields.motivationsDesc + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.pattern.base': constant.fields.motivationsDesc + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.fields.motivationsDesc + constant.missingValueJoiValidation.requireField,
        'string.pattern.name': constant.fields.motivationsDesc + constant.invalidInputJoiValidation.restrictedCharacter, 
         'string.restrictedcharacter': constant.fields.motivationsDesc + constant.invalidInputJoiValidation.restrictedCharacter,
      }),
    'Concerns or Barriers': customJoi
      .string().restrictedCharacter()
      .max(2000)
      .required()
      .invalid(null)
      .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
      .pattern(/^\s+$/, { invert: true })
      .custom((value, helpers) => {
        if (/^[^a-zA-Z0-9]+$/.test(value)) {
          return value;
        }
        if (value.includes('|')) {
          return helpers.error('string.pattern.name');
        }
        return value;
      }).messages({
        [stringEmpty]: constant.fields.concernsDesc + constant.missingValueJoiValidation.requireField,
        'string.max': constant.fields.concernsDesc + constant.exceedCharacters.limit2000Char,
        'any.required':
          constant.fields.concernsDesc + constant.missingValueJoiValidation.requireField,
        'any.invalid': constant.fields.concernsDesc + constant.missingValueJoiValidation.requireField,
        'string.min': constant.fields.concernsDesc + constant.missingValueJoiValidation.requireField,
        'string.base':
          constant.fields.concernsDesc + constant.invalidInputJoiValidation.restrictedCharacter,
        'string.pattern.base':
          constant.fields.concernsDescWithSpace + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.invert.base': constant.fields.concernsDesc + constant.missingValueJoiValidation.requireField,
        'string.pattern.name': constant.fields.concernsDesc + constant.invalidInputJoiValidation.restrictedCharacter, 
         'string.restrictedcharacter': constant.fields.concernsDesc + constant.invalidInputJoiValidation.restrictedCharacter,
      }),
    'Est # of Employees': customJoi
      .string().restrictedCharacter()
      .required()
      .custom((value, helpers) => {
        if (value === ''){
          return helpers.error(stringEmpty)
        } else if(!Object.values(constant.OptionsEnum.EstnoOfEmployee).includes(value)){
          return helpers.error(invalidValue)
        }
        return value
      })
      .messages({
        [stringEmpty]: constant.fields.estOfEmp + constant.missingValueJoiValidation.dropDownRequiredField,
        'any.required': constant.fields.estOfEmp + constant.missingValueJoiValidation.dropDownRequiredField,
        [invalidValue]: constant.fields.estOfEmp + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
         'string.restrictedcharacter': constant.fields.estOfEmp + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        
      }),
    [labelsObj[constant.LOCATION_LEVEL.Location1]]: customJoi
      .string()
      .restrictedCharacter()
      .when(customJoi.ref('$level'), { 
        is: 1, 
        then: customJoi.custom((value, helpers) => {
          if (value === ''){
            return helpers.error(stringEmpty)
          } 
          return value
        }),
        otherwise: customJoi.optional().allow(null, '')
      })
      .pattern(constant.OnlyOnePipeAllowed, { name: 'pipeRestriction' })
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .messages({
        [stringEmpty]: labelsObj[constant.LOCATION_LEVEL.Location1] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.pattern.base': labelsObj[constant.LOCATION_LEVEL.Location1] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.name': labelsObj[constant.LOCATION_LEVEL.Location1] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.base': labelsObj[constant.LOCATION_LEVEL.Location1] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': labelsObj[constant.LOCATION_LEVEL.Location1] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
      }),   
    [labelsObj[constant.LOCATION_LEVEL.Location2]]: customJoi
      .string()
      .restrictedCharacter()
      .when(customJoi.ref('$level'), { 
        is: 2, 
        then: customJoi.custom((value, helpers) => {
          if (value === ''){
            return helpers.error(stringEmpty)
          } 
          return value
        }),
        otherwise: customJoi.optional().allow(null, '')
      })
      .pattern(constant.OnlyOnePipeAllowed, { name: 'pipeRestriction' })
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .messages({
        [stringEmpty]: labelsObj[constant.LOCATION_LEVEL.Location2] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.pattern.base': labelsObj[constant.LOCATION_LEVEL.Location2] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.pattern.name': labelsObj[constant.LOCATION_LEVEL.Location2] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.base': labelsObj[constant.LOCATION_LEVEL.Location2] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': labelsObj[constant.LOCATION_LEVEL.Location2] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
      }), 
    [labelsObj[constant.LOCATION_LEVEL.Location3]]: customJoi
      .string()
      .restrictedCharacter()   
      .when(customJoi.ref('$level'), { 
        is: 3, 
        then: customJoi.custom((value, helpers) => {
          if (value === ''){
            return helpers.error(stringEmpty)
          } 
          return value
        }),
        otherwise: customJoi.optional().allow(null, '')
      })
      .pattern(constant.OnlyOnePipeAllowed, { name: 'pipeRestriction' })
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .messages({
        [stringEmpty]: labelsObj[constant.LOCATION_LEVEL.Location3] + constant.missingValueJoiValidation.dropDownListRequiredField,
        'string.pattern.name': labelsObj[constant.LOCATION_LEVEL.Location3] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
        'string.pattern.base': labelsObj[constant.LOCATION_LEVEL.Location3] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.base': labelsObj[constant.LOCATION_LEVEL.Location3] + constant.invalidFormatValidation.alphanumericCharacter,
        'string.restrictedcharacter': labelsObj[constant.LOCATION_LEVEL.Location3] + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
      }), 
    Influence: customJoi
      .string().restrictedCharacter()
      .required()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .custom((value, helpers) => {
        if (value === ''){
          return helpers.error(stringEmpty)
        } else if(!Object.values(constant.OptionsEnum.Influence).includes(value)){
          return helpers.error(invalidValue)
        }
        return value
      })
      .messages({
        [stringEmpty]: constant.fields.influence + constant.missingValueJoiValidation.dropDownRequiredField,
        'any.required': constant.fields.influence + constant.missingValueJoiValidation.dropDownRequiredField,
        [invalidValue]: constant.fields.influence + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
         'string.restrictedcharacter': constant.fields.influence + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
         'string.pattern.base': constant.fields.influence + constant.invalidFormatValidation.alphanumericCharacter, 
      }),
    Involvement: customJoi
      .string().restrictedCharacter()
      .pattern(constant.ALPHA_NUMERIC_PATTERN)
      .custom((value, helpers) => {
        if (value === ''){
          return helpers.error(stringEmpty)
        } else if(!Object.values(constant.OptionsEnum.Involvement).includes(value)){
          return helpers.error(invalidValue)
        }
        return value
      })
      .required()
      .messages({
        [stringEmpty]: constant.fields.involvement + constant.missingValueJoiValidation.requireField,
        'any.required': constant.fields.influence + constant.missingValueJoiValidation.dropDownRequiredField,
        [invalidValue]: constant.fields.involvement + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
         'string.restrictedcharacter': constant.fields.involvement + constant.invalidInputJoiValidation.invalidCharacterInDropdown,
         'string.pattern.base': constant.fields.involvement + constant.invalidFormatValidation.alphanumericCharacter,
      }),
      ShgLoc: customJoi
      .required()
      .custom((value, helpers) => {
        try {
          if( value === '' || value === null || !value){
            return helpers.error('any.required');
          } 
          if(typeof value === 'string' && value){           
            const parsedValue = JSON.parse(value); // Parse JSON string
            if (!parsedValue.SHGLocjson || !Array.isArray(parsedValue.SHGLocjson)) {
              throw helpers.error(objBase); // Ensure it's an object with an array
            }
            if (parsedValue.SHGLocjson.length === 0) {
              throw helpers.error(objBase); // Ensure array is not empty
            }
            const uuidRegex = /^[0-9]\d*$/;
            if (!parsedValue.SHGLocjson.every((id) => uuidRegex.test(id))) {
              throw helpers.error(objBase); // Ensure all IDs are valid UUIDs
            }
            return value; // Return value if everything is valid
          }else{
            return helpers.error(objBase);
          }
        } catch (error) {
          console.error('Error parsing SHGLoc JSON:', error.message); // Log the error for debugging
          return helpers.error(objBase); // Return a meaningful Joi error
        }
      })
      .messages({
        'any.required': constant.missingValueJoiValidation.invalidAdditionalLocationDetail,
        'invalidUUID': 'ShgLoc' + constant.invalidInputJoiValidation.invalidUID,
        'object.base': 'ShgLoc' + constant.invalidInputJoiValidation.notValidValue,
      }),
      'Stakeholder ID': customJoi.string().allow('',null).optional(), // Allows empty string or undefined
      'Action Type': customJoi
        .string()
        .pattern(constant.ALPHA_NUMERIC_PATTERN)
        .custom((value, helpers) => {
          const restrictedCharacterPattern = /.*\|.*/
          if (value === '' || value === null) {
            return helpers.error(stringEmpty)
          }
          if (restrictedCharacterPattern.test(value)){
            return helpers.error('string.restrictedcharacter')
          } 
          if(!Object.values(constant.OptionsEnum.ActionType).includes(value)){
            return helpers.error('any.only')
          }
          return value
        })
        .messages({
          'string.pattern.base': constant.fields.ActionType + constant.invalidFormatValidation.alphanumericCharacter,
          'string.restrictedcharacter': constant.fields.ActionType + constant.invalidInputJoiValidation.restrictedCharacter,
          [stringEmpty]: constant.fields.ActionType + constant.missingValueJoiValidation.dropDownRequiredField,
          'any.only': constant.fields.ActionType + constant.invalidInputJoiValidation.invalidActionType,
        }),
  });
}

module.exports = {
  dataValidationSchema,
}
