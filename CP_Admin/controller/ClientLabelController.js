const sequelize = require('../config/database')
const Constant = require('../config/constant')
const { InternalError } = require('@cp/common')
const { toCamelCase } = require('../utils/utils')
const { redis } = require('../redis')
const { organizationTemplateRedisKey } = require('../utils/redis-key')

/**
 * method to insert/update data in Client_label_mapping table
 * @param {*} body data object
 * @param {*} userid uuid of logged in person making change
 * @param {*} clientid uuid of client
 * @returns
 */
const updateOrInsertClientLabelData = async (body, userid, clientid) => {
  const labefieldmap = Constant.LABELFIELDMAP

  body.forEach((element) => {
    labefieldmap.find((obj, i) => {
      if (obj.field === element.field) {
        labefieldmap[i].labelName = element.labelName
        return true
      }
      return undefined
    })
  })

  const jsonbody = JSON.stringify(labefieldmap)

  const result = await sequelize.query(
    'EXEC [usp_insertupdateclientlabels] @InputJson=:jsonbody, @createdModifiedBy=:userid, @clientUId=:clientid',
    {
      replacements: { jsonbody, userid, clientid },
      type: sequelize.QueryTypes.RAW,
    }
  )

  if (!result[0][0].Output_JSON) {
    const obj = Constant.ClientLabelDefaultObj
    result[0].forEach((record) => {
      const fieldName = toCamelCase(record.Field)
      obj[fieldName] = record.LabelName
    })
    redis.del(organizationTemplateRedisKey(clientid))
    return obj
  } else {
    throw InternalError('Error on request to update labels')
  }
}

module.exports = {
  updateOrInsertClientLabelData,
}
