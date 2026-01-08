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
    fileProcessingDetailId: joi
      .string()
      .guid({ version: 'uuidv4' })
      .optional()
      .messages({
        'string.guid': 'fileProcessingDetailId' + constant.joiErrMsg.validGuid,
      }),
    projectId: joi
      .string()
      .guid({ version: 'uuidv4' })
      .when('status', {
        is: 'Draft',
        then: joi.required(),
        otherwise: joi.optional()
      })
      .messages({
        'any.required': 'projectId' + constant.joiErrMsg.requiredField,
        'string.guid': 'projectId' + constant.joiErrMsg.validGuid,
        'string.empty': 'projectId' + constant.joiErrMsg.empty,
      }),
    errorFileName: joi
      .string()
      .optional()
      .messages({
        'string.base': 'errorFileName' + constant.joiErrMsg.mustBeString,
      }),
  })
  .required()

module.exports = schema
