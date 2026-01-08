const sequelize = require('../config/database')
const _ = require('lodash')

const getClientsByUserIdV2 = async (id) => {
  const results = await sequelize.query(
    'EXEC [usp_getclientsbyuserid_v1]  @UserInfoUId=:id',
    {
      replacements: { id },
      type: sequelize.QueryTypes.RAW,
    }
  )
  if (results[0][0].ErrorMessage) {
    throw new Error(results[0][0].ErrorMessage)
  } else {
    const clientMap = new Map()

    results[0].forEach((client) => {
      const obj = {
        appName: client.dataSource,
        consent: client.consent === 'Y',
        consentGivenDate: client.consentGivenDate,
        consentGivenTime: client.consentGivenTime,
        consentValidDate: client.consentValidDate,
        consentValidTime: client.consentValidTime,
      }
      const clientKey = client.clientUId + '|' + client.name
      if (clientMap.has(clientKey)) {
        clientMap.get(clientKey).push(obj)
      } else {
        clientMap.set(clientKey, [obj])
      }
    })

    return Array.from(clientMap, ([clientUId, consents]) => ({
      clientUId: clientUId.split('|')[0],
      name: clientUId.split('|')[1],
      consents,
    }))
  }
}

const getClientsByUserIdV3 = async (id) => {
  const results = await sequelize.query(
    'EXEC [usp_getclientsbyuserid_v1]  @UserInfoUId=:id',
    {
      replacements: { id },
      type: sequelize.QueryTypes.RAW,
    }
  )
  if (results[0][0].ErrorMessage) {
    throw new Error(results[0][0].ErrorMessage)
  } else {
    const clientMap = new Map()

    results[0].forEach((client) => {
      const obj = {
        appName: client.dataSource,
        consent: client.consent === 'Y',
        consentGivenDate: client.consentGivenDate,
        consentGivenTime: client.consentGivenTime,
        consentValidDate: client.consentValidDate,
        consentValidTime: client.consentValidTime,
      }
      const clientKey = client.clientUId + '|' + client.name + '|' + client.logo
      if (clientMap.has(clientKey)) {
        clientMap.get(clientKey).push(obj)
      } else {
        clientMap.set(clientKey, [obj])
      }
    })
    return Array.from(clientMap, ([clientUId, consents]) => {
      const logo =
        clientUId.split('|')[2] === 'undefined' ? null : clientUId.split('|')[2]
      return {
        clientId: clientUId.split('|')[0],
        name: clientUId.split('|')[1],
        logo,
        userInfoUId: id,
        consents,
      }
    })
  }
}

const getClientLevels = async () => {
  const results = await sequelize.query('EXEC [usp_getClientLevels]', {
    type: sequelize.QueryTypes.RAW,
  })

  if (results.ErrorMessage) {
    throw new Error(results.ErrorMessage)
  } else {
    const groupedByClient = _.groupBy(results[0], 'clientUid')

    return _.map(groupedByClient, (clientRows) => {
      return {
        clientId: clientRows[0].clientUid,
        clientName: clientRows[0].clientName,
        level1Label: clientRows[0].label1Name,
        level2Label: clientRows[0].label2Name,
        level01: _.map(_.groupBy(clientRows, 'level1Uid'), (level1Rows) => {
          return {
            id: level1Rows[0].level1Uid,
            name: level1Rows[0].level1Name,
            level02: _.map(level1Rows, (row) => ({
              id: row.level2Uid,
              name: row.level2Name,
            })),
          }
        }),
      }
    })
  }
}

module.exports = {
  getClientLevels,
  getClientsByUserIdV2,
  getClientsByUserIdV3,
}
