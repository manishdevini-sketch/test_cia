const Joi = require('joi');
const { requestValidation } = require('@senacor/azure-function-middleware');
const BadRequestError = require('../errors/bad-request');

/**
 * Validates a GUID/UUID parameter
 * @param {string} paramName - The name of the parameter to validate
 * @returns {Joi.ValidationResult<any>}
 */
module.exports = function guidValidation(paramName) {
  const schema = Joi.string().guid().required();

  return requestValidation(schema, {
    extractValidationContentFromRequest: (_, req) => req.params[paramName],
    transformErrorMessage: (message) => {
      throw new BadRequestError(message);
    },
  });
};

