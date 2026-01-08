const { BadRequestError } = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const Joi = require('joi')

/**
 * Validates a GUID parameter
 * @param {string} paramName - The name of the parameter to validate
 * @returns {Joi.ValidationResult<any>}
 */
const validateGuid = (paramName) => {
  const schema = Joi.string().guid().required()

  return requestValidation(schema, {
    extractValidationContentFromRequest: (_, req) => req.params[paramName],
    transformErrorMessage: (message) => {
      throw new BadRequestError(message)
    },
  })
}

module.exports = {
  validateGuid,
}
