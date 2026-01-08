const {
  getProgramNames,
  getProgramProjList,
  updateProjectOverviewDetailsRowStatus,
  insertIntoProjectOverviewDetails,
  updateProgramOverviewDetailsRowStatus,
  insertIntoProgramOverviewDetails,
  getProgramOrProjectId,
  projectProgramDetails,
  updateProgramProjectStatus,  
  getProjectIdList,
  getProgramIdList,
  updateProjectProgramOverviewDetails,
} = require('../db-utils/prog-proj.db')
const constant = require('../enum/constant')
const { webjobAppInsightLogger } = require('../webjobAppInsightLogger')
const moment = require('moment')
const { stringify } = require('./utils/utils')

const {
  getBussinessImpactRisk,
  getpercentageoftotalci,
  getunmitigatedci,
  getavganticipatedperception,
  calculateRiskProfileAndPrepareResponse,
} = require('./risk-components')

module.exports.getProgramProjectIds = async (sequelize) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getProgramProjectIds',
    })

    const rs = await getProgramOrProjectId(sequelize)
    const ProgramMap = new Map(rs.map((i) => [i.ProgramUId, i.ProgramName]))
    const ProjectMap = new Map(rs.map((i) => [i.ProjectUId, i.ProjectName]))

    return {
      ProgramMap,
      ProjectMap,
    }
  } catch (error) {
    error.message =
      '{funcname:getProgramProjectIds,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * method invoked by scheduler to get completion and modification data of project and program and
 * map them with the object having risk score data and populate in db program and project overview tables
 * @returns {} as it is invoked by scheduler to insert data in program_overview_details and project_overview_details
 */
module.exports.projProgCompletionRiskCalculations = async (sequelize) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started projProgCompletionRiskCalc',
    })
    const projectDetails = []
    const programDetails = []
    const projectIdList = []
    const programIdList = []
    const getProjectProgramData = await projectProgramDetails(sequelize)
    const [projCompletionData, progCompletionData, riskData] =
      await Promise.all([
        getProjectCompletionData(sequelize, getProjectProgramData),
        getProgramCompletionData(sequelize, getProjectProgramData),
        getRiskProfile(sequelize),
      ])
    const projectRiskData = riskData.projectLevel
    const programRiskData = riskData.programLevel
    if (projCompletionData.length > 0) {
      for (const projCompletionObj of projCompletionData) {
        const matchingProjectItem = projectRiskData.find(
          (projRiskObj) => projRiskObj.projectId === projCompletionObj.projectId
        )
        if (matchingProjectItem) {
          projectIdList.push(matchingProjectItem.projectId)
          projectDetails.push({
            ClientUId: `'${matchingProjectItem.clientId}'`,
            ProjectUId: `'${matchingProjectItem.projectId}'`,
            RiskProfileScore: isNaN(matchingProjectItem?.riskProfilevalue)
            ? 0 : parseFloat(
            matchingProjectItem.riskProfilevalue
            ).toFixed(4),
            RiskProfileCategory: matchingProjectItem.riskProfileLevel,
            CompletionPercentage: isNaN(projCompletionObj.completion)
              ? 0.0
              : Math.round(parseFloat(projCompletionObj.completion).toFixed(2)),
            CompletionStatus:
              projCompletionObj.completion ==
              constant.programProjectPhaseStatus.HUNDRED
                ? constant.programProjectPhaseStatus.COMPLETED
                : constant.programProjectPhaseStatus.INPROGRESS,
            RowStatusUId: constant.ROWSTATUSUIDACTIVE,
            LastModified: moment(projCompletionObj.lastModificationOn).format(
              constant.programProjectPhaseStatus.DATETIMEFORMAT
            ),
            ModifiedOn: moment().format(
              constant.programProjectPhaseStatus.DATETIMEFORMAT
            ),
            CreatedOn: moment().format(
              constant.programProjectPhaseStatus.DATETIMEFORMAT
            ),
          })
        }
      }

    //  await updateProjectOverviewDetailsRowStatus(projectIdList, sequelize)

      const projectObj = []
      const updateProjectArray = []
      let riskCategoryValueForProjectLevel
      for (const projectDetail of projectDetails) {
        riskCategoryValueForProjectLevel =
          projectDetail.RiskProfileCategory === null
            ? null
            : projectDetail.RiskProfileCategory
        projectObj.push(
          {
            clientId : projectDetail.ClientUId.replace(/'/g, ''), 
            projectId : projectDetail.ProjectUId.replace(/'/g, ''), 
            riskProfileScore : projectDetail.RiskProfileScore,
            riskCategoryValueForProject : riskCategoryValueForProjectLevel, 
            completionPercentage : projectDetail.CompletionPercentage,
            completionStatus : projectDetail.CompletionStatus, 
            lastModified : projectDetail.LastModified,
            rowStatusUId : projectDetail.RowStatusUId, 
            modifiedOn : moment().format(constant.programProjectPhaseStatus.DATETIMEFORMAT), 
            createdOn : moment().format(constant.programProjectPhaseStatus.DATETIMEFORMAT)
          }
        )

        updateProjectArray.push({
          Id: projectDetail.ProjectUId.replace(/'/g, ''),
          Status: projectDetail.CompletionStatus,
        })

        webjobAppInsightLogger.trackTrace({
          message: JSON.stringify({
            funcname: 'projProgCompletionRiskCalc',
            project_uid: projectDetail.ProjectUId,
            process: 'completed',
          }),
        })
      }

      const getProjectId = await getProjectIdList(sequelize);      
      const projectUIdsSet = new Set(getProjectId[0].map(project => project.ProjectUId));
      const dataToInsert = [];
      const dataToUpdate = [];  

      for (const oneObj of projectObj) {
        if (projectUIdsSet.has(oneObj.projectId)) {
          dataToUpdate.push(oneObj);
        } else {
          dataToInsert.push(oneObj);
        }
      }


      if (dataToInsert.length > 0) {
        const insertDataToInsert = dataToInsert.map((oneObj) => {
          const riskVal = oneObj.riskCategoryValueForProject == null ? null : `'${oneObj.riskCategoryValueForProject}'`;
          return `('${oneObj.clientId}','${oneObj.projectId}',${oneObj.riskProfileScore},${riskVal},${oneObj.completionPercentage},'${oneObj.completionStatus}','${oneObj.lastModified}','${oneObj.rowStatusUId}','${oneObj.modifiedOn}','${oneObj.createdOn}')`;
        });
      
        await insertIntoProjectOverviewDetails(insertDataToInsert, sequelize);
      }
      
      
      if(dataToUpdate.length > 0) {
        const stringifyDataToUpdate = JSON.stringify(dataToUpdate); 
        await updateProjectProgramOverviewDetails(stringifyDataToUpdate, sequelize, 'PROJECT');
      }    

      await updateProgramProjectStatus(
        JSON.stringify(updateProjectArray),
        'PROJECT',
        sequelize
      )
    } else {
      webjobAppInsightLogger.trackTrace({
        message:
          'projCompletionData array is empty. projCompletionData.length : ',
        projCompletionDataLength: projCompletionData.length,
      })
    }
    if (progCompletionData.length > 0) {
      for (const progCompletionObj of progCompletionData) {
        const matchingProgramItem = programRiskData.find(
          (progRiskObj) => progRiskObj.programId === progCompletionObj.programId
        )
        if (matchingProgramItem) {
          programIdList.push(matchingProgramItem.programId)
          programDetails.push({
            ClientUId: `'${matchingProgramItem.clientId}'`,
            ProgramUId: `'${matchingProgramItem.programId}'`,
            RiskProfileScore: isNaN(matchingProgramItem?.riskProfilevalue)
              ? 0 : parseFloat(
                matchingProgramItem.riskProfilevalue
              ).toFixed(4),
            RiskProfileCategory: matchingProgramItem.riskProfileLevel,
            CompletionPercentage: isNaN(progCompletionObj.completion)
              ? 0
              : Math.round(parseFloat(progCompletionObj.completion).toFixed(2)),
            CompletionStatus:
              progCompletionObj.completion ==
              constant.programProjectPhaseStatus.HUNDRED
                ? constant.programProjectPhaseStatus.COMPLETED
                : constant.programProjectPhaseStatus.INPROGRESS,
            RowStatusUId: constant.ROWSTATUSUIDACTIVE,
            LastModified: moment(progCompletionObj.lastModificationOn).format(
              constant.programProjectPhaseStatus.DATETIMEFORMAT
            ),
          })
        }
      }
    //  await updateProgramOverviewDetailsRowStatus(programIdList, sequelize)

      const programObj = []
      const updateProgramArray = []
      let riskCategoryValueProgram
      for (const programDetail of programDetails) {
        riskCategoryValueProgram =
          programDetail.RiskProfileCategory === null
            ? null
            : programDetail.RiskProfileCategory
        programObj.push(
          {
            clientId : programDetail.ClientUId.replace(/'/g, ''), 
            programId : programDetail.ProgramUId.replace(/'/g, ''), 
            riskProfileScore : programDetail.RiskProfileScore,
            riskCategoryValue : riskCategoryValueProgram, 
            completionPercentage : programDetail.CompletionPercentage, 
            completionStatus : programDetail.CompletionStatus, 
            lastModified : programDetail.LastModified, 
            rowStatusUId : programDetail.RowStatusUId, 
            modifiedOn : moment().format(constant.programProjectPhaseStatus.DATETIMEFORMAT), 
            createdOn : moment().format(constant.programProjectPhaseStatus.DATETIMEFORMAT)
      }
      )

        updateProgramArray.push({
          Id: programDetail.ProgramUId.replace(/'/g, ''),
          Status: programDetail.CompletionStatus,
        })

        webjobAppInsightLogger.trackTrace({
          message: JSON.stringify({
            funcname: 'projProgCompletionRiskCalc',
            project_uid: programDetail.ProgramUId,
            process: 'completed',
          }),
        })
      }

      const getProgramId = await getProgramIdList(sequelize);
      const programUIdsSet = new Set(getProgramId[0].map(program => program.ProgramUId));
      const dataToInsert = [];
      const dataToUpdate = [];

      for (const oneObj of programObj) {
        if (programUIdsSet.has(oneObj.programId)) {
          dataToUpdate.push(oneObj);
        } else {
          dataToInsert.push(oneObj);
        }
      }

      if (dataToInsert.length > 0) {
        const insertDataToInsert = dataToInsert.map((oneObj) => `('${oneObj.clientId}','${oneObj.programId}',${oneObj.riskProfileScore},'${oneObj.riskCategoryValue}',${oneObj.completionPercentage},'${oneObj.completionStatus}','${oneObj.lastModified}','${oneObj.rowStatusUId}','${oneObj.modifiedOn}','${oneObj.createdOn}')`);
        await insertIntoProgramOverviewDetails(insertDataToInsert, sequelize);
      }

      if (dataToUpdate.length > 0) {
        const stringifyDataToUpdate = JSON.stringify(dataToUpdate);
        await updateProjectProgramOverviewDetails(stringifyDataToUpdate, sequelize, 'PROGRAM');
      }

      await updateProgramProjectStatus(
        JSON.stringify(updateProgramArray),
        'PROGRAM',
        sequelize
      )
    } else {
      webjobAppInsightLogger.trackTrace({
        message:
          'progCompletionData array is empty. progCompletionData.length : ',
        progCompletionDataLength: progCompletionData.length,
      })
    }
  } catch (error) {
    error.message =
      '{funcname:projProgCompletionRiskCalculations,message:' +
      stringify(error) +
      '}'
    throw error
  }
}

/**
 * method to get completion data and modification dates of project based on date ranges assigned to different phases
 * and modified_on columns in change impact, communication and stakeholder tables
 * @returns {Array} It returns array of object with each project completion percent and last modification date
 */
const getProjectCompletionData = async (sequelize, ProjectProgramData) => {
  const statusList = []

  try {
    const completionStatus = await completionCalculation(
      'LevelProject',
      sequelize
    )

    ProjectProgramData.forEach((element) => {
      const dataObj = completionStatus[0].find(
        (obj) => obj.ProjectUId === element.ProjectUId
      )
      const maxDate = new Date(
        Math.max(
          ...[
            new Date(element.ci_modified),
            new Date(element.comm_modified),
            new Date(element.shg_modified),
          ]
        )
      )
      if (dataObj) {
        const completionPercentage = (
          (dataObj.ElapsedTime * 100) /
          dataObj.PhaseDuration
        ).toFixed(2)
        statusList.push({
          projectId: element.ProjectUId,
          projectName: element.Name,
          completion: completionPercentage,
          lastModificationOn: maxDate,
        })
      } else {
        statusList.push({
          projectId: element.ProjectUId,
          projectName: element.Name,
          completion: '0.00',
          lastModificationOn: maxDate,
        })
      }
    })
    return statusList
  } catch (err) {
    err.message =
      '{funcname:getProjectCompletionData,message:' + stringify(err) + '}'
    throw err
  }
}

/**
 * method to get completion data and modification dates of program based on date ranges assigned to different phases
 * and modified_on columns in change impact, communication and stakeholder tables based on projects associated to program
 * @returns {Array} It returns array of object with each program completion percent and last modification date
 */
const getProgramCompletionData = async (sequelize, ProjectProgramData) => {
  const statusList = []

  try {
    const completionStatus = await completionCalculation(
      'LevelProgram',
      sequelize
    )
    let programNames = await getProgramNames(sequelize)
    programNames = programNames[0]
    let progProjList = await getProgramProjList(sequelize)
    progProjList = progProjList[0]
    for (const projList of progProjList) {
      const getProgramName = programNames.find(
        (obj) => obj.ProgramUId == projList.ProgramUId
      )
      if (getProgramName == undefined) {
        continue
      }
      const lastModified = ProjectProgramData.filter(
        (obj) => obj.ProgramUId == projList.ProgramUId
      )
      const maxDateArray = []
      lastModified.forEach((obj) => {
        const maxDate = new Date(
          Math.max(
            ...[
              new Date(obj.ci_modified),
              new Date(obj.comm_modified),
              new Date(obj.shg_modified),
            ]
          )
        )
        maxDateArray.push(maxDate)
      })
      let lastModifDate //= new Date(Math.max(...maxDateArray));
      if (maxDateArray.length > 0) {
        lastModifDate = new Date(Math.max(...maxDateArray))
      } else {
        lastModifDate = new Date(null)
      }
      const progObj = completionStatus[0].find(
        (obj) => obj.ProgramUId == projList.ProgramUId
      )
      if (progObj) {
        const completionPercentage = (
          (progObj.ElapsedTime * 100) /
          progObj.PhaseDuration
        ).toFixed(2)
        statusList.push({
          programId: getProgramName.ProgramUId,
          programName: getProgramName.Name,
          completion: completionPercentage,
          lastModificationOn: lastModifDate,
        })
      } else if (getProgramName) {
        statusList.push({
          programId: getProgramName.ProgramUId,
          programName: getProgramName.Name,
          completion: '0.00',
          lastModificationOn: lastModifDate,
        })
      }
    }
    return statusList
  } catch (err) {
    err.message =
      '{funcname:getProgramCompletionData,message:' + stringify(err) + '}'
    throw err
  }
}

/**
 * method to get completion percentage of project/program based on date ranges assigned to different phases
 * @param {String} uid ProjectId or ProgramId field name as in model as per level of data needed
 * @returns {Object} It returns value of progProjId, time elapsed and total duration
 */
const completionCalculation = async (level, sequelize) => {
  try {
    if (level == 'LevelProject') {
      return await sequelize.query(`select ProjectUId, SUM(DateDiff(DAY, StartDate, EndDate)+1) AS PhaseDuration, SUM(CASE 
                when GETDATE() > EndDate then DATEDIFF(day, StartDate, EndDate)+1 
                when GETDATE() >= StartDate AND GETDATE() <= EndDate then DATEDIFF(day, StartDate, GETDATE()) ELSE 0 END) AS ElapsedTime 
                from ProjectPhaseMap where RowStatusUId = '00100000-0000-0000-0000-000000000000' GROUP BY ProjectUId`)
    } else {
      return await sequelize.query(`select ProgramUId, SUM(DateDiff(DAY, StartDate, EndDate)+1) AS PhaseDuration, SUM(CASE 
                when GETDATE() > EndDate then DATEDIFF(day, StartDate, EndDate)+1 
                when GETDATE() >= StartDate AND GETDATE() <= EndDate then DATEDIFF(day, StartDate, GETDATE()) ELSE 0 END) AS ElapsedTime 
                from ProgramPhaseMap where RowStatusUId = '00100000-0000-0000-0000-000000000000' GROUP BY ProgramUId`)
    }
  } catch (error) {
    error.message =
      '{funcname:completionCalculation,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * method to get risk Score of based on all the project/program in the database
 * @return Response
 */
const getRiskProfile = async (sequelize) => {
  try {
    const riskProfileResponse = {
      programLevel: [],
      projectLevel: [],
    }

    const baseQuery = `exec usp_getprojectprogramclientid`

    const result = await sequelize.query(baseQuery, {
      type: sequelize.QueryTypes.SELECT,
    })

    const ciArray = []
    const noCiArray = []
    result.forEach((item) => {
      if (item.ciCount > 0) {
        ciArray.push(item)
      } else if (item.ciCount === 0) {
        noCiArray.push(item)
      }
    })
    const programClientMap = new Map()
    const projectProgramMap = new Map()

    ciArray.forEach((obj) => {
      programClientMap.set(obj.ProgramUId, obj.ClientUId)
      projectProgramMap.set(obj.ProjectUId, obj.ProgramUId)
    })

    const programIds = Array.from(programClientMap.keys())
    const projectIds = Array.from(projectProgramMap.keys()).filter(
      (value) => value !== null
    )

    const [
      BussinessImpactRisk,
      percentageoftotalci,
      unmitigatedci,
      avganticipatedperception,
    ] = await Promise.all([
      getBussinessImpactRisk(projectIds, sequelize),
      getpercentageoftotalci(projectIds, sequelize),
      getunmitigatedci(projectIds, sequelize),
      getavganticipatedperception(projectIds, sequelize),
    ])

    for (const programId of programIds) {
      const percentageoftotalciObj = percentageoftotalci.programLevel.find(
        (obj) => {
          return obj.ProgramUId == programId
        }
      )
      const BussinessImpactRiskObj = BussinessImpactRisk.programLevel.find(
        (obj) => {
          return obj.ProgramUId == programId
        }
      )
      const unmitigatedCiObj = unmitigatedci.programLevel.find((obj) => {
        return obj.ProgramUId == programId
      })
      const avganticipatedperceptionObj =
        avganticipatedperception.programLevel.find((obj) => {
          return obj.ProgramUId == programId
        })

      await calculateRiskProfileAndPrepareResponse(
        constant.Ids_Level_Program,
        programId,
        null,
        programClientMap,
        projectProgramMap,
        percentageoftotalciObj,
        BussinessImpactRiskObj,
        unmitigatedCiObj,
        avganticipatedperceptionObj,
        riskProfileResponse
      )
    }

    for (const projectId of projectIds) {
      const unmitigatedCiObj = unmitigatedci.projectLevel.find((obj) => {
        return obj.ProjectUId == projectId
      })
      const percentageoftotalciObj = percentageoftotalci.projectLevel.find(
        (obj) => {
          return obj.ProjectUId == projectId
        }
      )
      const BussinessImpactRiskObj = BussinessImpactRisk.projectLevel.find(
        (obj) => {
          return obj.ProjectUId == projectId
        }
      )
      const avganticipatedperceptionObj =
        avganticipatedperception.projectLevel.find((obj) => {
          return obj.ProjectUId == projectId
        })

      await calculateRiskProfileAndPrepareResponse(
        constant.Ids_Level_Project,
        null,
        projectId,
        programClientMap,
        projectProgramMap,
        percentageoftotalciObj,
        BussinessImpactRiskObj,
        unmitigatedCiObj,
        avganticipatedperceptionObj,
        riskProfileResponse
      )
    }

    noCiArray.forEach((item) => {
      const exists = riskProfileResponse.programLevel.some(
        (responseItem) => responseItem.programId === item.ProgramUId
      )
      if (!exists && item.ProgramUId) {
        riskProfileResponse.programLevel.push({
          clientId: item.ClientUId,
          programId: item.ProgramUId,
          riskProfilevalue: 0,
          riskProfileLevel: null,
        })
      }
      const existsProject = riskProfileResponse.projectLevel.some(
        (responseItem) => responseItem.projectId === item.ProjectUId
      )
      if (!existsProject && item.ProjectUId) {
        riskProfileResponse.projectLevel.push({
          clientId: item.ClientUId,
          programId: item.ProgramUId,
          projectId: item.ProjectUId,
          riskProfilevalue: 0,
          riskProfileLevel: null,
        })
      }
    })
    return riskProfileResponse
  } catch (err) {
    err.message = '{funcname:getRiskProfile,message:' + stringify(err) + '}'
    throw err
  }
}
