const { joiErrMsg } = require('../config/constant')
const joi = require('joi')

const schema = joi
  .object({
    review: joi
      .number()
      .integer()
      .min(1)
      .max(5)
      .required()
      .disallow(null, '')
      .messages({
        'any.required': 'Review' + joiErrMsg.requiredField,
        'any.invalid': 'Review' + joiErrMsg.mandatoryField,
      }),
    feedback: joi
      .string()
      .required()
      .disallow(null, '')
      .messages({
        'any.required': 'Feedback' + joiErrMsg.requiredField,
        'any.invalid': 'Feedback' + joiErrMsg.mandatoryField,
      }),
    clientId: joi
      .string()
      .disallow(null, '')
      .guid({ version: ['uuidv4'] })
      .required()
      .messages({
        'any.required': 'ClientId' + joiErrMsg.requiredField,
        'any.invalid': 'ClientId' + joiErrMsg.mandatoryField,
        'string.guid': 'ClientId' + joiErrMsg.invalidUId,
      }),
  })
  .required()
  .messages({
    'any.required': joiErrMsg.requestBody + joiErrMsg.requiredField,
  })

module.exports = schema
