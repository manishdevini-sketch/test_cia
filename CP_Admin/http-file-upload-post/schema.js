const joi = require('joi')
const constant = require('../config/constant')

const schema = joi
  .object({
    status: joi
      .string()
      .valid(...Object.values(constant.OptionsEnum.status))
      .required()
      .messages({
        'any.required': 'status' + constant.joiErrMsg.requiredField,
        'any.only': constant.joiErrMsg.dropdown + 'status',
        'any.invalid': 'status' + constant.joiErrMsg.empty,
        'string.base': 'status' + constant.joiErrMsg.mustBeString,
      }),
    fileName: joi
      .string()
      .pattern(/^[^.]+(?:\.[^.]+)*\.csv$/)
      .when('status', {
        is: 'Draft',
        then: joi.required(),
        otherwise: joi.optional()
      })
      .messages({
        'string.base': 'fileName' + constant.joiErrMsg.mustBeString,
        'string.pattern.base': 'fileName' + constant.joiErrMsg.mustBeCsv,
      }),
    clientId: joi
      .string()
      .guid({ version: 'uuidv4' })
      .when('status', {
        is: 'Draft',
        then: joi.required(),
        otherwise: joi.optional()
      })
      .messages({
        'any.required': 'clientId' + constant.joiErrMsg.requiredField,
        'string.guid': 'clientId' + constant.joiErrMsg.validGuid,
        'string.empty': 'clientId' + constant.joiErrMsg.empty,
      }),
    adminFileProcessingDetailId: joi
      .string()
      .guid({ version: 'uuidv4' })
      .optional()
      .messages({
        'string.guid': 'adminFileProcessingDetailId' + constant.joiErrMsg.validGuid
      }),   
    errorFileName: joi
      .string()
      .optional()
      .messages({
        'string.base': 'errorFileName' + constant.joiErrMsg.mustBeString,
      }),
      topic: joi
      .string()
      .valid(...Object.values(constant.OptionsEnum.topic))
      .required()
      .messages({
        'any.required': 'topic' + constant.joiErrMsg.requiredField,
        'any.only': constant.joiErrMsg.dropdown + 'topic',
        'any.invalid': 'topic' + constant.joiErrMsg.empty,
        'string.base': 'topic' + constant.joiErrMsg.mustBeString,
      }),
  })
  .required()

module.exports = schema
