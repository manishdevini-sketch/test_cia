const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')
const ClientLabelMapping = require('../model/ClientLabelMapping')
const constant = require('../config/constant')
const { toCamelCase } = require('../utils/utils')

/**
 * Function to return labels of given client
 * @param {*} id clientId
 * @returns Label Object
 */

const getClientLabelDetails = async (id) => {
  try {
    const activeRowStatusUId = constant.ActiveStatusUId
    const clientquery = `select clientUId from client where ClientUId= '${id}' and RowStatusUId = '${activeRowStatusUId}'`
    const clientdata = await sequelize.query(clientquery, {
      type: Sequelize.QueryTypes.SELECT,
    })

    if (clientdata.length == 0) {
      return constant.No_Client
    }

    const baseQuery = `select Field,LabelName from clientlabelmap where ClientUId= '${id}' 
    and RowStatusUId = '${activeRowStatusUId}'`

    const result = await sequelize.query(baseQuery, {
      type: Sequelize.QueryTypes.SELECT,
    })

    const obj = constant.ClientLabelDefaultObj

    result.forEach((record) => {
      const fieldName = toCamelCase(record.Field)
      obj[fieldName] = record.LabelName
    })

    return result.length > 0 ? obj : null;
  } catch (err) {
    console.error(err)
    throw err
  }
}

/**
 * method to get completion percentage of project/program based on date ranges assigned to different phases
 * @param {Integer} id project id or program id
 * @param {String} level project level or progarm level
 * @returns {Number} It returns decimal value of percentage of time elapsed out of total duration
 */

/**
 * method to insert/update data in Client_label_mapping table
 * @param {*} body data object
 * @returns
 */
const updateOrInsertClientLabelData = async (body) => {
  try {
    for (const element of body) {
      if (element.id) {
        await ClientLabelMapping.update(element, {
          where: { id: element.id },
        })
      } else {
        await ClientLabelMapping.create(element)
      }
    }
    return 'Success'
  } catch (err) {
    throw err
  }
}


module.exports = {
  getClientLabelDetails,
  updateOrInsertClientLabelData,
}
