const Joi = require('joi');
const { RESTRICTED_PATTERN_REGEX }= require('../enum/joi-validation.constant');

const customJoi = Joi.extend((joi) => ({
  type: 'string',
  base: joi.string(),
  messages: {
      'string.restrictedcharacter': '{{#label}} contains restricted characters or patterns that may pose a security risk.',
  },
  rules: {
      restrictedCharacter: {
          validate(value, helpers) {
              for (const pattern of RESTRICTED_PATTERN_REGEX) {
                  const regex = new RegExp(pattern, 'i'); // Create a new RegExp for each pattern
                  if (regex.test(value)) {
                      return helpers.error('string.restrictedcharacter'); // Return custom error
                  }
              }
              return value; // If valid, return the value
          }
      }
  }
}));

module.exports = customJoi;