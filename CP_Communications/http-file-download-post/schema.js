const constant = require('../config/constant')
const joi = require('joi')

const schema = joi
  .object({
    fileName: joi
      .string()
      .required()
      .messages({
        'any.required': 'fileName' + constant.joiErrMsg.requiredField,
        'string.base': 'fileName' + constant.joiErrMsg.mustBeString,
      }),
    // clientId: joi
    //   .string()
    //   .guid({ version: 'uuidv4' })
    //   .required()
    //   .messages({
    //     'any.required': 'clientId' + constant.joiErrMsg.requiredField,
    //     'string.guid': 'clientId' + constant.joiErrMsg.validGuid,
    //     'string.empty': 'clientId' + constant.joiErrMsg.empty,
    //   }),
    // projectId: joi
    //   .string()
    //   .guid({ version: 'uuidv4' })
    //   .required()
    //   .messages({
    //     'any.required': 'projectId' + constant.joiErrMsg.requiredField,
    //     'string.guid': 'projectId' + constant.joiErrMsg.validGuid,
    //     'string.empty': 'projectId' + constant.joiErrMsg.empty,
    //   }),
  })
  .required()

module.exports = schema
