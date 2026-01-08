const { Sequelize } = require('sequelize')

module.exports.getProgramOrProjectId = async (sequelize) => {
  try {
    const programRowStatusUId = '00100000-0000-0000-0000-000000000000'
    const projectRowStatusUId = '00100000-0000-0000-0000-000000000000'
    const baseQuery = `select  prog.ProgramUId,prog.Name AS ProgramName,proj.Name AS ProjectName, proj.ProjectUId from Program prog
      inner join Project proj on proj.ProgramUId = prog.ProgramUId where prog.RowStatusUId = '${programRowStatusUId}'
      AND proj.RowStatusUId = '${projectRowStatusUId}'  AND (proj.Status IS NULL OR proj.Status != 'Draft')`

    return await sequelize.query(baseQuery, {
      type: Sequelize.QueryTypes.SELECT,
    })
  } catch (error) {
    console.error(error)
    throw error
  }
}

module.exports.getProgramNames = async (sequelize) => {
  return await sequelize.query(
    `select ProgramUId, Name from Program where (Status IS NULL OR Status != 'Draft') and RowStatusUId = '00100000-0000-0000-0000-000000000000'`
  )
}

module.exports.getProgramProjList = async (sequelize) => {
  return await sequelize.query(
    `select pr.ProgramUId, STRING_AGG(CONVERT(NVARCHAR(36), ProjectUId), ',') as ProjectUId from Program pr Left join
Project proj on proj.ProgramUId=pr.ProgramUId and (proj.Status IS NULL OR proj.Status != 'Draft') 
and pr.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
and proj.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
GROUP BY pr.ProgramUId`
  )
}

module.exports.lastModifiedDatesProgram = async (sequelize) => {
  return await sequelize.query('EXEC [usp_getprojectdetailsforprogram]', {
    type: sequelize.QueryTypes.SELECT,
  })
}

module.exports.projectProgramDetails = async (sequelize) => {
  return await sequelize.query('EXEC [usp_getprojectdetailsprogram]', {
    type: sequelize.QueryTypes.SELECT,
  })
}

module.exports.updateProjectOverviewDetailsRowStatus = async (
  projectIdList,
  sequelize
) => {
  const formattedprojectIdList = projectIdList.map((id) => `'${id}'`)
  return await sequelize.query(
    `Update ProjectOverviewDetails set RowStatusUId = '00200000-0000-0000-0000-000000000000',ModifiedOn=getdate() where 
     RowStatusUId = '00100000-0000-0000-0000-000000000000'`
  )
}

module.exports.insertIntoProjectOverviewDetails = async (
  projectObj,
  sequelize
) => {
  return await sequelize.query(
    `INSERT INTO ProjectOverviewDetails 
        (ClientUId,ProjectUId,RiskProfileScore,RiskProfileCategory,CompletionPercentage,CompletionStatus,LastModified,RowStatusUId,ModifiedOn,CreatedOn) 
        values ${projectObj.join(',')}`
  )
}

module.exports.updateProgramOverviewDetailsRowStatus = async (
  programIdList,
  sequelize
) => {
  const formattedprogramIdList = programIdList.map((id) => `'${id}'`)
  return await sequelize.query(
    `Update ProgramOverviewDetails set RowStatusUId = '00200000-0000-0000-0000-000000000000',ModifiedOn=getdate() where RowStatusUId = '00100000-0000-0000-0000-000000000000'`
  )
}

module.exports.insertIntoProgramOverviewDetails = async (
  programObj,
  sequelize
) => {
  return await sequelize.query(
    `INSERT INTO ProgramOverviewDetails 
      (ClientUId,ProgramUId,RiskProfileScore,RiskProfileCategory,CompletionPercentage,CompletionStatus,LastModified,RowStatusUId,ModifiedOn,CreatedOn) 
      values ${programObj.join(',')}`
  )
}

module.exports.updateProgramProjectStatus = async (
  updateObj,
  level,
  sequelize
) => {
  return await sequelize.query(
    'EXEC usp_updateprogramprojectstatus @JsonData =:updateObj , @Level =:level',
    {
      replacements: {
        updateObj,
        level,
      },
      type: sequelize.QueryTypes.RAW,
    }
  )
}

module.exports.getProjectIdList = async (sequelize) => {
  return await sequelize.query(
    `select distinct(ProjectUId) from ProjectOverviewDetails where RowStatusUId='00100000-0000-0000-0000-000000000000'`
  )
}

module.exports.getProgramIdList = async (sequelize) => {
  return await sequelize.query(
    `select distinct(ProgramUId) from ProgramOverviewDetails where RowStatusUId='00100000-0000-0000-0000-000000000000'`
  )
}

module.exports.updateProjectProgramOverviewDetails = async (
  dataObj,
  sequelize,
  level,
) => {
  
    await sequelize.query(
      'EXEC usp_updateProgramProjectData @JsonData =:dataObj, @Level =:level',
      {
        replacements: {
          dataObj,
          level,
        },
        type: sequelize.QueryTypes.RAW,
      }
    )
}