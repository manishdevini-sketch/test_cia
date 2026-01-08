const sequelize = require('../config/database')
const ChangeImpact = require('../model/ChangeImpact')
const Communication = require('../model/Communications')
const { ProjectDB } = require('../model/db_associations/Project.model')
const { ProgramDB } = require('../model/db_associations/Program.model')
const ProjectStakeholderGroupMapDB = require('../model/db_associations/ProjectStakeholderGroupMap.model')
const StakeholderGroupDB = require('../model/db_associations/StakeholderGroup.model')
const constant = require('../config/constant')
const _ = require('lodash')
const { Op, Sequelize } = require('sequelize')
const { CustomError, callStoredProcedure, InternalError, convertToNewLine } = require('@cp/common')
const {
  invalidateUserProjProgAccessCache,
} = require('../utils/invaldiate-ci-shg-comms-proj-prog-access-cache')
const { handleMultilineAndTab } = require('../utils/utils')

const findAll = async (clientId) => {
  try {
    const result = Promise.all([
      getProgramPrjDetails(clientId),
      getCICount(),
      getCommCount(),
      getSHGCount(),
    ]).then(async (data) => {
      const programs = data[0]
      const ciCounts = data[1]
      const commCounts = data[2]
      const shgCounts = data[3]     
      await updateProjectDataValues(programs, ciCounts, shgCounts, commCounts)       
      return programs
    })

    return await result
  } catch (error) {
    console.error(error)
    throw error
  }
}

async function updateProjectDataValues(programs, ciCounts, shgCounts, commCounts) {
  for (const program of programs) {
    for (const project of program.dataValues.Projects) {
      project.dataValues.nooFChangeImpact =
        ciCounts[project.dataValues.ProjectUID] &&
          ciCounts[project.dataValues.ProjectUID][0].count
          ? ciCounts[project.dataValues.ProjectUID][0].count
          : 0
      project.dataValues.noOfStakeholderGroup =
        shgCounts[project.dataValues.ProjectUID] &&
          shgCounts[project.dataValues.ProjectUID][0].count
          ? shgCounts[project.dataValues.ProjectUID][0].count
          : 0
      project.dataValues.noOfCommunications =
        commCounts[project.dataValues.ProjectUID] &&
          commCounts[project.dataValues.ProjectUID][0].count
          ? commCounts[project.dataValues.ProjectUID][0].count
          : 0
    }
  }
}

async function getProgramPrjDetails(clientId) {
  try {
    return await ProgramDB.findAll({
      where: { [constant.Program.CLIENT_ID]: clientId },
      attributes: [constant.Program.PROGRAM_ID, constant.Program.PROGRAM_NAME],
      include: [
        {
          model: ProjectDB,
          attributes: [
            constant.Project.PROJECT_ID,
            constant.Project.PROJECT_NAME,
          ],
          group: [sequelize.literal('Projects.project_id')],
          as: 'Projects',
        },
      ],
    })
  } catch (err) {
    console.log('getProgramPrjDetails error - ', err.message)
    throw err
  }
}

async function getCICount() {
  try {
    const count = await ChangeImpact.findAll({
      attributes: [
        ['ProjectUId', 'projectId'],
        [sequelize.literal('COUNT(ChangeImpactUId)'), 'count'],
      ],
      group: ['[ChangeImpact].[ProjectUId]'],
      raw: true,
    })
    return _.groupBy(count, 'projectId')
  } catch (err) {
    console.log('getCICount - ', err.message)
    throw err
  }
}

async function getCommCount() {
  try {
    const count = await Communication.findAll({
      attributes: [
        ['ProjectUId', 'projectId'],
        [sequelize.literal('COUNT(CommunicationUId)'), 'count'],
      ],
      group: ['[Communication].[ProjectUId]'],
      raw: true,
    })
    return _.groupBy(count, 'projectId')
  } catch (err) {
    console.log('getCommCount - ', err.message)
    throw err
  }
}

async function getSHGCount() {
  try {
    const count = await ProjectStakeholderGroupMapDB.findAll({
      attributes: [
        ['projectUId', 'projectId'],
        [sequelize.literal('COUNT([Level04].[Level04UId])'), 'count'],
      ],
      include: [
        {
          model: StakeholderGroupDB,
          attributes: [],
          required: true,
        },
      ],
      group: ['[ProjectLevel04Map].[ProjectUId]'],
      raw: true,
    })

    return _.groupBy(count, 'projectId')
  } catch (err) {
    console.log('getSHGCount - ', err.message)
    throw err
  }
}

async function getProgramPrjDetailsWithProgramIds(ids) {
  try {
    return await ProgramDB.findAll({
      attributes: [constant.Program.PROGRAM_ID, constant.Program.PROGRAM_NAME],
      include: [
        {
          model: ProjectDB,
          attributes: [
            constant.Project.PROJECT_ID,
            constant.Project.PROJECT_NAME,
          ],
          group: [sequelize.literal('Project.project_id')],
          as: 'Projects',
        },
      ],
      where: {
        [constant.Program.PROGRAM_ID]: {
          [Op.in]: ids.split(','),
        },
      },
    })
  } catch (err) {
    console.log('getProgramPrjDetails error - ', err.message)
    throw err
  }
}

async function getProgramsByOrg(clientId, ctx) {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getprograms',
      {
        ClientUId: clientId,
      }
    )

    if (results?.[0]?.[0]?.ERROR) throw new Error()

    const totalRecords = results[0]?.length
    if (totalRecords > 0) {
      return {
        totalRecords,
        programs: results[0],
      }
    } else {
      return null
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

async function getProgramsByOrgV2(clientId, ctx) {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getprograms_v2',
      {
        ClientUId: clientId,
      }
    )
    if (results?.[0]?.[0]?.ERROR) {
      throw new Error()
    }

    const updateResult=results[0]?.map((res)=>{
      return{...res,description:convertToNewLine(res.description)}
    })
    const totalRecords = updateResult?.length
    if (totalRecords > 0) {

      
      return {
        totalRecords,
        programs: updateResult,
      }
    } else {
      return null
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

async function getProgramsByOrgV3(clientId, ctx) {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getprograms',
      {
        ClientUId: clientId,
      }
    )
    if (results?.[0]?.[0]?.ERROR) {
      throw new Error()
    }

    const updateResult=results[0]?.map((res)=>{
      return{...res,description:convertToNewLine(res.description)}
    })
    const totalRecords = updateResult?.length
    if (totalRecords > 0) {

      
      return {
        totalRecords,
        programs: updateResult,
      }
    } else {
      return null
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const findAllWithProgramIds = async (ids) => {
  try {
    const result = Promise.all([
      getProgramPrjDetailsWithProgramIds(ids),
      getCICount(),
      getCommCount(),
      getSHGCount(),
    ]).then(async (data) => {
      const programs = data[0]
      const ciCounts = data[1]
      const commCounts = data[2]
      const shgCounts = data[3]
      await updateProjectDataValuesWithProgramIds(programs, ciCounts, commCounts, shgCounts)
      return programs
    })

    return await result
  } catch (error) {
    throw error
  }
}

async function updateProjectDataValuesWithProgramIds(programs, ciCounts, commCounts, shgCounts) {
  for (const program of programs) {
    for (const project of program.dataValues.Projects) {
      project.dataValues.noOfChangeImpacts =
        ciCounts[project.dataValues.ProjectUID] &&
        ciCounts[project.dataValues.ProjectUID][0].count
          ? ciCounts[project.dataValues.ProjectUID][0].count
          : 0
      project.dataValues.noOfStakeholderGroup =
        shgCounts[project.dataValues.ProjectUID] &&
        shgCounts[project.dataValues.ProjectUID][0].count
          ? shgCounts[project.dataValues.ProjectUID][0].count
          : 0
      project.dataValues.noOfCommunications =
        commCounts[project.dataValues.ProjectUID] &&
        commCounts[project.dataValues.ProjectUID][0].count
          ? commCounts[project.dataValues.ProjectUID][0].count
          : 0
    }
  }
}

const getProjectsByProgram = async (programId, ctx) => {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getprojectsbyprogram',
      {
        ProgramUId: programId,
      }
    )

    // If any other generic error found
    if (results?.[0]?.[0]?.ERROR) throw new Error()

    // On Success
    const totalRecords = results[0]?.length
    if (totalRecords > 0) {
      return {
        totalRecords,
        projects: results[0],
      }
    } else {
      return null
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const getProjectsByProgramV2 = async (programId, ctx) => {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getprojectsbyprogram',
      {
        ProgramUId: programId,
      }
    )

    // If any other generic error found
    if (results?.[0]?.[0]?.ERROR) 
      {throw new Error()
      }

    // On Success
    const totalRecords = results[0]?.length
    if (totalRecords > 0) {
     
      const modifiedResult=results[0]?.map((res)=>{
        return{...res,description:convertToNewLine(res.description)}
      })
    
      return {
        totalRecords,
        projects: modifiedResult,
      }
    } else {
      return null
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const getProjectsByProgramV3 = async (programId, ctx) => {
  try {
    const results = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getprojectsbyprogram_v3',
      {
        ProgramUId: programId,
      }
    )

    // If any other generic error found
    if (results?.[0]?.[0]?.ERROR) 
      {throw new Error()
      }

    // On Success
    const totalRecords = results[0]?.length
    if (totalRecords > 0) {
     
      const modifiedResult=results[0]?.map((res)=>{
        return{...res,description:convertToNewLine(res.description)}
      })
    
      return {
        totalRecords,
        projects: modifiedResult,
      }
    } else {
      return null
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const getProjectDetails = async (projectId) => {
  try {
    const results = await sequelize.query(
      'EXEC [usp_getproject] @Id=:projectId',
      {
        replacements: { projectId },
        type: Sequelize.QueryTypes.RAW,
      }
    )
    const errorResult = results[0][0]?.Output_JSON
      ? JSON.parse(results[0][0]?.Output_JSON)
      : null

    if (errorResult && errorResult[0]?.OutputCode !== 0) {
      throw new CustomError('Project Id does not exist in DB', 404, {
        status:404,
        body:{
          message:"Not Found"
        }        
      })
    } else {
      const parsedJson=JSON.parse(results[0][0].data)
      const modifiedOutput=await handleMultilineAndTab(parsedJson[0],convertToNewLine)
      return modifiedOutput ?? null
    }
  } catch (error) {
    console.error(error)
    throw error
  }
}

const deleteProgramProject = async(id, level, context) => {
  try {
    await invalidateUserProjProgAccessCache(id, level)
    const result = await callStoredProcedure(
      context,
      sequelize,
      'usp_deleteprogramproject',
      {
        id,
        level,
        UserInfoUId: context.userInfoUId,
      }
    )

    if (result[0][0].Error) {
      const [error] = JSON.parse(result[0][0].Error)
      if (error.status === 500) {
        throw new InternalError(error.message)
      } 
    } 
    return true
  } catch (error) {
    context.log.error(`Delete ${level} failed: `, error)
    throw error
  }
}

module.exports = {
  findAll,
  findAllWithProgramIds,
  getProjectsByProgram,
  getProgramsByOrg,
  getProjectDetails,
  getProgramsByOrgV2,
  getProjectsByProgramV2,
  deleteProgramProject,
  getProgramsByOrgV3,
  getProjectsByProgramV3
}
