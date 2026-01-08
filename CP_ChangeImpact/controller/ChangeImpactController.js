const sequelize = require('../config/database')
const { callStoredProcedure } = require('@cp/common')

/**
 * This function helps to get the change impact average score by stakeholder
 * @param {Integer} id project id or program id
 * @param {String} level project level or progarm level
 * @returns {Promise<Object>} It contains change impact average score and category
 */
const getChangeImpactCategoryPerStakeholder = async (id, level, ctx) => {
  const rs = await callStoredProcedure(ctx, sequelize, 'usp_getcalcicategory', {
    ids: id,
    level,
  })

  const obj = {}

  for (const record of rs[0]) {
    const { People, Process, technology } = record

    obj[record.stakeholder_group_name] = {
      People: (obj[record.stakeholder_group_name]?.People || 0) + (People !== 0 ? 1 : 0),
      Process: (obj[record.stakeholder_group_name]?.Process || 0) + (Process !== 0 ? 1 : 0),
      Technology: (obj[record.stakeholder_group_name]?.Technology || 0) + (technology !== 0 ? 1 : 0),
    }
  }

  return obj
}


module.exports = {
  getChangeImpactCategoryPerStakeholder,
}
