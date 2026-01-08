const constant = require('../config/constant')

/**
 * method to get Map StakeholderId with projectId
 * @param {*} shgpProjectMap map
 * @param {*} cliendShgArr Array
 */
async function shgProjectMap(shgpProjectMap, cliendShgArr) {
  for (const oneRecord of cliendShgArr) {
    if (oneRecord) {
      const projectIdObjList = shgpProjectMap.get(oneRecord.Level04UId)
      if (!projectIdObjList) {
        const projectIdArr = []
        projectIdArr.push(oneRecord.ProjectUId)
        shgpProjectMap.set(oneRecord.Level04UId, projectIdArr)
      } else {
        projectIdObjList.push(oneRecord.ProjectUId)
        shgpProjectMap.set(oneRecord.Level04UId, projectIdObjList)
      }
    }
  }
}

/**
 * method to get Map ClientId with each Object
 * @param {*} oneRecord Object
 * @param {*} clientShgMap Map
 * @param {*} clientId Id
 */
async function clientLevelMap(oneRecord, clientShgMap, clientId) {
  const objList = clientShgMap.get(oneRecord[clientId])
  if (!objList) {
    const objArr = []
    objArr.push(oneRecord)
    clientShgMap.set(oneRecord[clientId], objArr)
  } else {
    objList.push(oneRecord)
    clientShgMap.set(oneRecord[clientId], objList)
  }
}

/**
 * method to get Map programId with each Object
 * @param {*} oneRecord Object
 * @param {*} programCommsMap Map
 * @param {*} programId programId
 */
async function programLevelMap(oneRecord, programCommsMap, programId) {
  const objList = programCommsMap.get(oneRecord[programId])
  if (!objList) {
    const objArr = []
    objArr.push(oneRecord)
    programCommsMap.set(oneRecord[programId], objArr)
  } else {
    objList.push(oneRecord)
    programCommsMap.set(oneRecord[programId], objList)
  }
}

/**
 * method to get Map projectId with each Object
 * @param {*} oneRecord Object
 * @param {*} projectCommsMap Map
 * @param {*} projectId projectId
 */
async function projectLevelMap(oneRecord, projectCommsMap, projectId) {
  // project level mapping
  const objList = projectCommsMap.get(oneRecord[projectId])
  if (!objList) {
    const objArr = []
    objArr.push(oneRecord)
    projectCommsMap.set(oneRecord[projectId], objArr)
  } else {
    objList.push(oneRecord)
    projectCommsMap.set(oneRecord[projectId], objList)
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
async function calculateRiskProfileAndPrepareResponse(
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
) {
  let riskProfilevalue = 0
  let riskProfileLevel = ''
  const multi = Math.pow(10, 4)
  if (percentageoftotalciObj) {
    riskProfilevalue =
      riskProfilevalue +
      Math.floor(20 * percentageoftotalciObj.PercentageOfCI * multi) / multi
  }
  if (BussinessImpactRiskObj) {
    riskProfilevalue =
      riskProfilevalue +
      Math.floor(
        40 *
          (Math.floor(
            (BussinessImpactRiskObj.bussinessimpactriskavg / 9) * multi
          ) /
            multi) *
          multi
      ) /
        multi
  }
  if (unmitigatedCiObj) {
    riskProfilevalue =
      riskProfilevalue +
      Math.floor(
        ((20 * Math.floor(unmitigatedCiObj.unmitigatedChangeImpacts * multi)) /
          multi) *
          multi
      ) /
        multi
  }
  if (avganticipatedperceptionObj) {
    riskProfilevalue =
      riskProfilevalue +
      Math.floor(
        ((20 *
          Math.floor(
            (avganticipatedperceptionObj.OveralPerceptionOfCI / 3) * multi
          )) /
          multi) *
          multi
      ) /
        multi
  }
  if (riskProfilevalue >= 0 && riskProfilevalue <= 33) {
    riskProfileLevel = constant.Imapct_Category_Low
  } else if (riskProfilevalue > 33 && riskProfilevalue <= 66) {
    riskProfileLevel = constant.Imapct_Category_Medium
  } else if (riskProfilevalue > 66 && riskProfileLevel <= 100) {
    riskProfileLevel = constant.Imapct_Category_High
  }
  riskProfilevalue = Number.parseFloat(riskProfilevalue).toFixed(2)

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
}

module.exports = {
  shgProjectMap,
  clientLevelMap,
  programLevelMap,
  projectLevelMap,
  calculateRiskProfileAndPrepareResponse,
}
