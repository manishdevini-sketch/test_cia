const joi = require('joi')
const constant = require('../config/constant')

const schema = joi
  .object({
    projectId: joi
      .string()
      .guid({ version: 'uuidv4' })
      .required()
      .messages({
        'any.required': 'projectId' + constant.joiErrMsg.requiredField,
        'string.guid': 'projectId' + constant.joiErrMsg.validGuid,
        'string.empty': 'projectId' + constant.joiErrMsg.empty,
      }),
    fileProcessingDetailId: joi
      .string()
      .guid({ version: 'uuidv4' })
      .required()
      .messages({
        'string.guid': 'fileProcessingDetailId' + constant.joiErrMsg.validGuid,
        'any.required': 'fileProcessingDetailId' + constant.joiErrMsg.requiredField,
        'string.empty': 'fileProcessingDetailId' + constant.joiErrMsg.empty,
      }),
    topic: joi
      .string()
      .valid(...Object.values(constant.OptionsEnum.selectedTopic))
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
