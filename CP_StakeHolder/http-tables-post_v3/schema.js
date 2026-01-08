const joi = require('joi')
const Constant = require('../config/constant')

const schema = joi.object().keys({
    id: joi.string().guid({ version: 'uuidv4' }).required(),
    level: joi
        .string()
        .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
        .required(),
    page: joi.number().integer().default(1).optional().disallow(0),
    size: joi.number().integer().default(15).optional().disallow(0).max(999),
    workstreamIds: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    level04Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    location1Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    location2Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    location3Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    businessProcessLevel1Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    businessProcessLevel2Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    businessProcessLevel3Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
})

module.exports = schema