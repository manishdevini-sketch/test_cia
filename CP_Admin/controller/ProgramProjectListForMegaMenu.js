const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')

const getProgramProjectListForMegaMenu = async (userInfoUId) => {
  const data = await sequelize.query(
    `EXEC [usp_getprogramprojectsformegamenu] @UserUid=:userInfoUId`,
    {
      replacements: {
        userInfoUId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  if (data[0].length > 0) {
    const result = {
      programs: [],
    }
    data[0].forEach((entry) => {
      let programIndex = result.programs.findIndex(
        (program) => program.id === entry.ProgramUid
      )

      if (programIndex === -1) {
        programIndex = result.programs.length
        result.programs.push({
          id: entry.ProgramUid,
          name: entry.ProgramName,
          projects: [],
        })
      }
      result.programs[programIndex].projects.push({
        id: entry.ProjectUId,
        name: entry.ProjectName,
      })
    })
    return result
  } else {
    return null
  }
}

const getProgramProjectListForMegaMenuV2 = async (userInfoUId) => {
  const data = await sequelize.query(
    `EXEC [usp_getprogramprojectsformegamenu] @UserUid=:userInfoUId`,
    {
      replacements: {
        userInfoUId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  if (data[0].length > 0) {
    const result = {
      programs: [],
    }
    data[0].forEach((entry) => {
      let programIndex = result.programs.findIndex(
        (program) => program.id === entry.ProgramUid
      )

      if (programIndex === -1) {
        programIndex = result.programs.length
        result.programs.push({
          id: entry.ProgramUid,
          name: entry.ProgramName,
          status: entry.ProgramStatus,
          projects: [],
        })
      }
      result.programs[programIndex].projects.push({
        id: entry.ProjectUId,
        name: entry.ProjectName,
        status: entry.ProjectStatus,
      })
    })
    return result
  } else {
    return null
  }
}

module.exports = {
  getProgramProjectListForMegaMenu,
  getProgramProjectListForMegaMenuV2,
}
