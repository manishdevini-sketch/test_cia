const constant = require('../config/constant')
const sequelize = require('../config/database')
const { callStoredProcedure, convertToNewLine } = require('@cp/common')
const {
  getBussinessImpactRisk,
  getavganticipatedperception,
  calculateRiskProfileAndPrepareResponse,
} = require('../node_modules/@cp/common/src/services/risk-components')

const getRiskProfile = async (clientUId, userInfoUId, context) => {
  try {
    const riskProfileResponse = {
      programLevel: [],
    }

    const result = await fetchResult(clientUId, context)
    const nonDraftArray = filterNonDraftItems(result)
    const draftArray = filterDraftItems(result)

    const transformedData = []

    if (nonDraftArray.length > 0) {
      const rs = nonDraftArray
      const programClientMap = new Map(
        rs.map((obj) => [obj.ProgramUId, obj.ClientUId])
      )
      const projectProgramMap = new Map(
        rs.map((obj) => [obj.ProjectUId, obj.ProgramUId])
      )

      const programIds = Array.from(programClientMap.keys()).filter(
        (id) => id !== null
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

      riskProfileResponse.programLevel.forEach((item) => {
        const matchingProfile = rs.find(
          (profile) => profile.ProgramUId === item.programId
        )
        let riskLevel = item.riskProfileLevel
        if (matchingProfile && matchingProfile.ProjectUId === null) {
          riskLevel = null
        }
        transformedData.push({
          id: matchingProfile.ProgramUId,
          title: matchingProfile.Name,
          description: convertToNewLine(matchingProfile.Description),
          modifiedOn: matchingProfile.ModifiedOn,
          createdOn: matchingProfile.CreatedOn,
          riskLevel,
          percentCompleted: matchingProfile.percentCompleted,
          status: matchingProfile.programStatus,
        })
      })
    }
    draftArray.forEach((item) => {
      const exists = transformedData.some(
        (responseItem) => responseItem.id === item.ProgramUId
      )
      if (!exists) {
        transformedData.push({
          id: item.ProgramUId,
          title: item.Name,
          description: convertToNewLine(item.Description),
          modifiedOn: item.ModifiedOn,
          createdOn: item.CreatedOn,
          riskLevel: null,
          percentCompleted: 0,
          status: item.programStatus,
        })
      }
    })

    const totalRecords = transformedData?.length
    if (totalRecords > 0) {
      return {
        totalRecords,
        programs: transformedData,
      }
    } else {
      return null
    }
  } catch (error) {
    console.error('getRiskProfile - ', error.message)
    throw error
  }
}

const getRiskProfileV2 = async (clientUId, userInfoUId, context) => {
  try {
    const riskProfileResponse = {
      programLevel: [],
    }

    const result = await fetchResultV2(clientUId, context)
    const nonDraftArray = filterNonDraftItems(result)
    const draftArray = filterDraftItems(result)

    const transformedData = []

    if (nonDraftArray.length > 0) {
      const rs = nonDraftArray
      const programClientMap = new Map(
        rs.map((obj) => [obj.ProgramUId, obj.ClientUId])
      )
      const projectProgramMap = new Map(
        rs.map((obj) => [obj.ProjectUId, obj.ProgramUId])
      )

      const programIds = Array.from(programClientMap.keys()).filter(
        (id) => id !== null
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

      riskProfileResponse.programLevel.forEach((item) => {
        const matchingProfile = rs.find(
          (profile) => profile.ProgramUId === item.programId
        )
        let riskLevel = item.riskProfileLevel
        if (matchingProfile && matchingProfile.ProjectUId === null) {
          riskLevel = null
        }
        transformedData.push({
          id: matchingProfile.ProgramUId,
          title: matchingProfile.Name,
          description: convertToNewLine(matchingProfile.Description),
          modifiedOn: matchingProfile.ModifiedOn,
          createdOn: matchingProfile.CreatedOn,
          riskLevel,
          percentCompleted: matchingProfile.percentCompleted,
          status: matchingProfile.programStatus,
          ciCount: matchingProfile.ciCount,
          commsCount: matchingProfile.commsCount,
          sgCount: matchingProfile.sgCount,
        })
      })
    }
    draftArray.forEach((item) => {
      const exists = transformedData.some(
        (responseItem) => responseItem.id === item.ProgramUId
      )
      if (!exists) {
        transformedData.push({
          id: item.ProgramUId,
          title: item.Name,
          description: convertToNewLine(item.Description),
          modifiedOn: item.ModifiedOn,
          createdOn: item.CreatedOn,
          riskLevel: null,
          percentCompleted: 0,
          status: item.programStatus,
          ciCount: item.ciCount,
          commsCount: item.commsCount,
          sgCount: item.sgCount
        })
      }
    })

    const totalRecords = transformedData?.length
    if (totalRecords > 0) {
      return {
        totalRecords,
        programs: transformedData,
      }
    } else {
      return null
    }
  } catch (error) {
    console.error('getRiskProfile - ', error.message)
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

const fetchResult = async (clientUId, context) => {
  return await callStoredProcedure(
    context,
    sequelize,
    'usp_getprojectprogramclientid_for_prog_risk',
    {
      ClientUId: clientUId,
    }
  )
}

const fetchResultV2 = async (clientUId, context) => {
  return await callStoredProcedure(
    context,
    sequelize,
    'usp_getprojectprogramclientid_for_prog_risk',
    {
      ClientUId: clientUId,
    }
  )
}


const filterNonDraftItems = (result) => {
  return result[0].filter(
    (item) =>
      item.programStatus !== 'Draft' &&
      (item.projectStatus !== 'Draft' || item.projectStatus === null) &&
      item.ciCount > 0
  )
}

const filterDraftItems = (result) => {
  return result[0].filter(
    (item) =>
      item.programStatus === 'Draft' ||
      item.projectStatus === 'Draft' ||
      item.ciCount === 0
  )
}

module.exports = {
  getRiskProfile,
  getRiskProfileV2
}
