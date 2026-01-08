const constant = require('../config/constant')
const sequelize = require('../config/database')
const { callStoredProcedure, convertToNewLine } = require('@cp/common')
const {
  getBussinessImpactRisk,
  getavganticipatedperception,
  calculateRiskProfileAndPrepareResponse,
} = require('@cp/common/src/services/risk-components')

const getProjectRiskProfile = async (programId, userInfoUId, context) => {
  try {
    const riskProfileResponse = {
      projectLevel: [],
    }

    const result = await callStoredProcedure(
      context,
      sequelize,
      'usp_getprojectprogramclientid_for_proj_risk',
      {
        ProgramUId: programId,
      }
    )
    const nonDraftArray = result[0].filter(
      (item) =>
        item.programStatus !== 'Draft' &&
        (item.projectStatus !== 'Draft' || item.projectStatus === null) &&
        item.ciCount > 0
    )

    const draftArray = result[0].filter(
      (item) =>
        item.programStatus === 'Draft' ||
        item.projectStatus === 'Draft' ||
        item.ciCount === 0
    )

    const transformedData = []

    if (nonDraftArray.length > 0) {
      const rs = nonDraftArray
      const programClientMap = new Map(
        rs.map((obj) => [obj.ProgramUId, obj.ClientUId])
      )
      const projectProgramMap = new Map(
        rs.map((obj) => [obj.ProjectUId, obj.ProgramUId])
      )

      const projectIds = Array.from(projectProgramMap.keys()).filter(
        (id) => id !== null
      )

      const BussinessImpactRisk = await getBussinessImpactRisk(
        projectIds,
        sequelize
      )
      const percentageoftotalci = await getpercentageoftotalci(
        projectIds,
        userInfoUId,
        sequelize
      )
      const unmitigatedci = await getunmitigatedci(projectIds, sequelize)
      const avganticipatedperception = await getavganticipatedperception(
        projectIds,
        sequelize
      )

      for (const projectId of projectIds) {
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
        const unmitigatedCiObj = unmitigatedci.projectLevel.find((obj) => {
          return obj.ProjectUId == projectId
        })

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

      riskProfileResponse.projectLevel.forEach((item) => {
        const matchingProfile = rs.find(
          (profile) => profile.ProjectUId === item.projectId
        )

        transformedData.push({
          id: matchingProfile.ProjectUId,
          title: matchingProfile.Name,
          description: convertToNewLine(matchingProfile.ProjectDescription),
          createdOn: matchingProfile.CreatedOn,
          modifiedOn: matchingProfile.ModifiedOn,
          riskLevel: item.riskProfileLevel,
          percentCompleted: matchingProfile.percentCompleted,
          status: matchingProfile.projectStatus,
        })
      })
    }
    draftArray.forEach((item) => {
      const exists = transformedData.some(
        (responseItem) => responseItem.id === item.ProjectUId
      )
      if (!exists) {
        transformedData.push({
          id: item.ProjectUId,
          title: item.Name,
          description: convertToNewLine(item.ProjectDescription),
          modifiedOn: item.ModifiedOn,
          createdOn: item.CreatedOn,
          riskLevel: null,
          percentCompleted: 0,
          status: item.projectStatus,
        })
      }
    })

    const totalRecords = transformedData?.length
    if (totalRecords > 0) {
      return {
        totalRecords,
        projects: transformedData,
      }
    } else {
      return null
    }
  } catch (error) {
    console.error('getProjectRiskProfile - ', error.message)
    throw error
  }
}

const getProjectRiskProfileV2 = async (programId, userInfoUId, context) => {
  try {
    const riskProfileResponse = {
      projectLevel: [],
    }

    const result = await callStoredProcedure(
      context,
      sequelize,
      'usp_getprojectprogramclientid_for_proj_risk_v2',
      {
        ProgramUId: programId,
      }
    )
    const nonDraftArray = result[0].filter(
      (item) =>
        item.programStatus !== 'Draft' &&
        (item.projectStatus !== 'Draft' || item.projectStatus === null) &&
        item.ciCount > 0
    )

    const draftArray = result[0].filter(
      (item) =>
        item.programStatus === 'Draft' ||
        item.projectStatus === 'Draft' ||
        item.ciCount === 0
    )

    const transformedData = []

    if (nonDraftArray.length > 0) {
      const rs = nonDraftArray
      const programClientMap = new Map(
        rs.map((obj) => [obj.ProgramUId, obj.ClientUId])
      )
      const projectProgramMap = new Map(
        rs.map((obj) => [obj.ProjectUId, obj.ProgramUId])
      )

      const projectIds = Array.from(projectProgramMap.keys()).filter(
        (id) => id !== null
      )

      const BussinessImpactRisk = await getBussinessImpactRisk(
        projectIds,
        sequelize
      )
      const percentageoftotalci = await getpercentageoftotalci(
        projectIds,
        userInfoUId,
        sequelize
      )
      const unmitigatedci = await getunmitigatedci(projectIds, sequelize)
      const avganticipatedperception = await getavganticipatedperception(
        projectIds,
        sequelize
      )

      for (const projectId of projectIds) {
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
        const unmitigatedCiObj = unmitigatedci.projectLevel.find((obj) => {
          return obj.ProjectUId == projectId
        })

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

      riskProfileResponse.projectLevel.forEach((item) => {
        const matchingProfile = rs.find(
          (profile) => profile.ProjectUId === item.projectId
        )

        transformedData.push({
          id: matchingProfile.ProjectUId,
          title: matchingProfile.Name,
          description: convertToNewLine(matchingProfile.ProjectDescription),
          createdOn: matchingProfile.CreatedOn,
          modifiedOn: matchingProfile.ModifiedOn,
          riskLevel: item.riskProfileLevel,
          percentCompleted: matchingProfile.percentCompleted,
          status: matchingProfile.projectStatus,
          ciCount: matchingProfile.ciCount,
          commsCount: matchingProfile.commsCount,
          sgCount: matchingProfile.sgCount,
        })
      })
    }
    draftArray.forEach((item) => {
      const exists = transformedData.some(
        (responseItem) => responseItem.id === item.ProjectUId
      )
      if (!exists) {
        transformedData.push({
          id: item.ProjectUId,
          title: item.Name,
          description: convertToNewLine(item.ProjectDescription),
          modifiedOn: item.ModifiedOn,
          createdOn: item.CreatedOn,
          riskLevel: null,
          percentCompleted: 0,
          status: item.projectStatus,
          ciCount: item.ciCount,
          commsCount: item.commsCount,
          sgCount: item.sgCount,
        })
      }
    })

    const totalRecords = transformedData?.length
    if (totalRecords > 0) {
      return {
        totalRecords,
        projects: transformedData,
      }
    } else {
      return null
    }
  } catch (error) {
    console.error('getProjectRiskProfile - ', error.message)
    throw error
  }
}

const getProjectRiskProfileTesting = async (programId, context) => {
  try {
    const result = await callStoredProcedure(
      context,
      sequelize,
      'usp_get_project_risk_score',
      {
        ProgramUId: programId,
      }
    )

    const totalRecords = result[0]?.length
    if (totalRecords > 0) {
      return {
        totalRecords,
        projects: result[0],
      }
    } else {
      return null
    }
  } catch (error) {
    console.error('getProjectRiskProfileTesting - ', error.message)
    throw error
  }
}

const getpercentageoftotalci = async (projectIds, userInfoUId, sequelize) => {
  try {
    const id = projectIds.toString()
    const rs = await sequelize.query(
      `EXEC [dbo].[usp_percentageoftotalimpacts_rbac]  @projectIds='${id}',@userInfoUId='${userInfoUId}'`
    )
    const percentageoftotalciresponse = {
      programLevel: [],
      projectLevel: [],
    }
    const result = rs[0]
    if (result.length > 0) {
      result.forEach((item) => {
        if (item.ProgramUId) {
          percentageoftotalciresponse.programLevel.push(item)
        } else if (item.ProjectUId) {
          percentageoftotalciresponse.projectLevel.push(item)
        }
      })
    }
    return percentageoftotalciresponse
  } catch (error) {
    console.error('getpercentageoftotalci - ', error.message)
    throw error
  }
}

const getunmitigatedci = async (projectIds, sequelize) => {
  try {
    const id = projectIds.toString()
    const rs = await sequelize.query(
      `EXEC [dbo].[usp_getunmitigatechangeimpact_rbac]  @projectIds='${id}'`
    )
    const unmitigatedciresponse = {
      programLevel: [],
      projectLevel: [],
    }
    const result = rs[0]
    if (result.length > 0) {
      result.forEach((item) => {
        if (item.ProgramUId) {
          unmitigatedciresponse.programLevel.push(item)
        } else if (item.ProjectUId) {
          unmitigatedciresponse.projectLevel.push(item)
        }
      })
    }
    return unmitigatedciresponse
  } catch (error) {
    console.error('getunmitigatedci - ', error.message)
    throw error
  }
}

module.exports = {
  getProjectRiskProfile,
  getProjectRiskProfileV2,
  getProjectRiskProfileTesting,
}
