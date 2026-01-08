const { joiErrMsg } = require('../config/constant')
const joi = require('joi')

const schema = joi
  .object({
    logo: joi
      .string()
      .required()
      .disallow(null, '')
      .pattern(/^[^.]+\.(jpeg|jpg|png|svg)$/)
      .messages({
        'any.required': 'Logo' + joiErrMsg.requiredField,
        'any.invalid': 'Logo' + joiErrMsg.mandatoryField,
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
