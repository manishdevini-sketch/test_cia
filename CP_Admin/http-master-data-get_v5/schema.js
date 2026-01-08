const joi = require('joi')
const Constant = require('../config/constant')

const schema = joi.object().keys({
  id: joi.string().guid({ version: 'uuidv4' }).required(),
  clientId: joi
    .string()
    .guid({ version: ['uuidv4'] })
    .required(),
  level: joi
    .string()
    .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
    .required(),
  pageType: joi
    .string()
    .valid(Constant.pageType.CHANGEIMPACTV3, Constant.pageType.COMMUNICATION, Constant.pageType.STAKEHOLDER)
    .optional()
    .allow(''),
})

module.exports = schema
