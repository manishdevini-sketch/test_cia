const sequelize = require('../config/database')
const { callStoredProcedure } = require('@cp/common')

const getProgramsProjects = async (clientId, ctx) => {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getprogramsprojectsdetails',
      {
        ClientUId: clientId,
      }
    )

    return results[0].map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      modifiedOn: row.modifiedOn,
      createdOn: row.createdOn,
      status: row.status,
      riskLevel: row.riskLevel,
      percentCompleted: row.percentCompleted,
      ciCount: row.ciCount,
      commsCount: row.commsCount,
      sgCount: row.sgCount,
      totalProject: row.totalProject,
      projects: row.projects ? JSON.parse(row.projects) : [],
    }))
  } catch (error) {
    console.error(error)
    throw error
  }
}

module.exports = {
  getProgramsProjects,
}
