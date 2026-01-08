const Joi = require('joi');
const constant = require('../config/constant');

const uuidValidation = (property) => {
  return Joi.string().guid({ version: ['uuidv4'] }).messages({
  'any.required': property + constant.joiErrMsg.requiredField,
  'string.guid': property + constant.joiErrMsg.validGuid,
  'string.empty': property + constant.joiErrMsg.empty
})
};

const schema = Joi.object({
    type: Joi.string().required().valid('validation', 'delete', 'reassign').invalid(null, '').messages({
      'any.required': 'type' + constant.joiErrMsg.requiredField,
      'any.only': constant.joiErrMsg.dropdown + `[validation', 'delete', 'reassign'] ` + 'type',
      'any.invalid': 'type' + constant.joiErrMsg.empty,
      'string.base': 'type' + constant.joiErrMsg.mustBeString
      
    }),
    projectId: uuidValidation('projectId').required(),
    stakeholderId: uuidValidation('stakeholderId').required(),
    newStakeholderId: Joi.when('type', {
        is: 'reassign',
        then: uuidValidation('newStakeholderId').required(),
        otherwise: Joi.forbidden()
    })
}).unknown(false);

module.exports = schema;