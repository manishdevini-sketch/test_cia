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
})

module.exports = schema
