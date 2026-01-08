/* eslint-disable sonarjs/prefer-immediate-return */
const sequelize = require('../config/database')
const { QueryTypes } = require('sequelize')

const updateClient = async (body, context) => {
  body.clientUid = body.clientId
  try {
    const results = await sequelize.query(
      `EXEC [usp_updateClient] @clientUid=:clientUid,@jsonData=:JsonArray`,
      {
        replacements: {
          JsonArray: JSON.stringify({ logo: body.logo }),
          clientUid: body.clientUid,
        },
        type: QueryTypes.RAW,
      }
    )
    return results
  } catch (error) {
    throw error
  }
}

module.exports = { updateClient }
