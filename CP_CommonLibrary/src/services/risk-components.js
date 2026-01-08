const { webjobAppInsightLogger } = require('../webjobAppInsightLogger')
const constant = require('../enum/constant')
const { stringify } = require('./utils/utils')

/**
 * method to get BussinessImpactRisk of based on given project/program in the database
 * @param {*} Id projectiui/programuid
 * @param {*} level PROGRAM/PROJECT
 * @return Respose
 */
module.exports.getBussinessImpactRisk = async (projectIds, sequelize) => {
  try {
    const id = projectIds.toString()
    webjobAppInsightLogger.trackTrace({
      message: 'Inside getBussinessImpactRisk',
      id,
    })
    const rs = await sequelize.query(
      `EXEC [dbo].[usp_bussinessimpactrisk]  @Ids='${id}'`
    )

    const getBussinessImpactRisk = {
      programLevel: [],
      projectLevel: [],
    }
    const result = rs[0]
    if (result.length > 0) {
      result.forEach((item) => {
        if (item.ProgramUId) {
          getBussinessImpactRisk.programLevel.push(item)
        } else if (item.ProjectUId) {
          getBussinessImpactRisk.projectLevel.push(item)
        }
      })
    }
    return getBussinessImpactRisk
  } catch (err) {
    err.message =
      '{funcname:getBussinessImpactRisk,message:' + stringify(err) + '}'
    throw err
  }
}

/**
 * method to get BussinessImpactRisk of based on given project/program in the database
 * @param {*} Id projectiui/programuid
 * @param {*} level PROGRAM/PROJECT
 * @return Respose
 */
module.exports.getpercentageoftotalci = async (projectIds, sequelize) => {
  try {
    const id = projectIds.toString()
    webjobAppInsightLogger.trackTrace({
      message: 'Inside getpercentageoftotalci',
      id,
    })
    const rs = await sequelize.query(
      `EXEC [dbo].[usp_percentageoftotalimpacts]  @projectIds='${id}'`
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
  } catch (err) {
    err.message =
      '{funcname:getpercentageoftotalci,message:' + stringify(err) + '}'
    throw err
  }
}

/**
 * method to get BussinessImpactRisk of based on given project/program in the database
 * @param {*} Id projectiui/programuid
 * @param {*} level PROGRAM/PROJECT
 * @return Respose
 */
module.exports.getunmitigatedci = async (projectIds, sequelize) => {
  try {
    const id = projectIds.toString()
    webjobAppInsightLogger.trackTrace({
      message: 'Inside getunmitigatedci',
      id,
    })
    const rs = await sequelize.query(
      `EXEC [dbo].[usp_getunmitigatechangeimpact]  @projectIds='${id}'`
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
  } catch (err) {
    err.message = '{funcname:getunmitigatedci,message:' + stringify(err) + '}'
    throw err
  }
}

/**
 * method to get BussinessImpactRisk of based on given project/program in the database
 * @param {*} Id projectiui/programuid
 * @param {*} level PROGRAM/PROJECT
 * @return Respose
 */
module.exports.getavganticipatedperception = async (projectIds, sequelize) => {
  try {
    const id = projectIds.toString()
    webjobAppInsightLogger.trackTrace({
      message: 'Inside getunmitigatedci',
      id,
    })
    const rs = await sequelize.query(
      `EXEC usp_getchangeimpactdata @ProjectIds='${id}'`
    )
    const avganticipatedperceptionresponse = {
      programLevel: [],
      projectLevel: [],
    }
    const result = rs[0]
    if (result.length > 0) {
      result.forEach((item) => {
        if (item.ProgramUId) {
          avganticipatedperceptionresponse.programLevel.push(item)
        } else if (item.ProjectUId) {
          avganticipatedperceptionresponse.projectLevel.push(item)
        }
      })
    }
    return avganticipatedperceptionresponse
  } catch (err) {
    err.message =
      '{funcname:getavganticipatedperception,message:' + stringify(err) + '}'
    throw err
  }
}

/**
 * method to prepare response for RiskProfile
 * @param {*} level level
 * @param {*} programId programId
 * @param {*} projectId projectId
 * @param {*} programClientMap map
 * @param {*} projectProgramMap Map
 * @param {*} projectDependencyObj projectDependencyObj
 * @param {*} ciRiskObj ciRiskObj
 * @param {*} unmitigatedCiObj unmitigatedCiObj
 * @param {*} sentimentPercentageObj sentimentPercentageObj
 * @param {*} riskProfileResponse riskProfileResponse
 */
module.exports.calculateRiskProfileAndPrepareResponse = async (
  level,
  programId,
  projectId,
  programClientMap,
  projectProgramMap,
  percentageoftotalciObj,
  BussinessImpactRiskObj,
  unmitigatedCiObj,
  avganticipatedperceptionObj,
  riskProfileResponse
) => {
  try {
    let riskProfilevalue = 0
    let riskProfileLevel = ''
    const multi = Math.pow(10, 4)
    if (percentageoftotalciObj) {
      riskProfilevalue =
        riskProfilevalue +
        20 * (Math.trunc(percentageoftotalciObj.PercentageOfCI * multi) / multi)
    }
    if (BussinessImpactRiskObj) {
      riskProfilevalue =
        riskProfilevalue +
        (40 *
          (Math.trunc(BussinessImpactRiskObj.bussinessimpactriskavg * multi) /
            multi)) /
          9
    }
    if (unmitigatedCiObj) {
      riskProfilevalue =
        riskProfilevalue +
        20 *
          (Math.trunc(unmitigatedCiObj.UnmitigatedChangeImpacts * multi) /
            multi)
    }
    if (avganticipatedperceptionObj) {
      riskProfilevalue =
        riskProfilevalue +
        20 *
          0.5 *
          (1 -
            Math.trunc(
              avganticipatedperceptionObj.OveralPerceptionOfCI * multi
            ) /
              multi)
    }
    if (riskProfilevalue >= 0 && riskProfilevalue <= 33) {
      riskProfileLevel = constant.Impact_Category_Low
    } else if (riskProfilevalue > 33 && riskProfilevalue <= 66) {
      riskProfileLevel = constant.Impact_Category_Medium
    } else if (riskProfilevalue > 66 && riskProfilevalue <= 100) {
      riskProfileLevel = constant.Impact_Category_High
    }
    riskProfilevalue = Math.trunc(riskProfilevalue * multi) / multi

    if (level === constant.Ids_Level_Program) {
      riskProfileResponse.programLevel.push({
        clientId: programClientMap.get(programId),
        programId,
        riskProfilevalue,
        riskProfileLevel,
      })
    } else {
      riskProfileResponse.projectLevel.push({
        clientId: programClientMap.get(projectProgramMap.get(projectId)),
        programId: projectProgramMap.get(projectId),
        projectId,
        riskProfilevalue,
        riskProfileLevel,
      })
    }
  } catch (error) {
    error.message =
      '{funcname:calculateRiskProfileAndPrepareResponse,message:' +
      stringify(error) +
      '}'
    throw error
  }
}
