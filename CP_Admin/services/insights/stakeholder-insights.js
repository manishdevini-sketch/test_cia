const {
  callStoredProcedure,
  webjobAppInsightLogger,
  stringify,

  findMostOrLeastImpactedStakeholderV2,
  getImpactedStakeholderDataV2,
  getImpactedStakeholderDataV3,
} = require('@cp/common')
const constant = require('../../config/constant')
const sequelize = require('../../config/database')
const {
  getMultiplyingFactor,
  findMinMaxValues,
  getMostImpactedSubCategory,
} = require('../../utils/utils')

module.exports.getTotalNoOfStakeholderGroupsV2 = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started totalNoOfStakeholderGroupsV2',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getstakeholdercount',
      {
        ID: id,
        Level: level,
      }
    )
    const shgRes = {
      count: 0,
    }
    if (result.length > 0) {
      shgRes.count = result.reduce((sum, item) => sum + item.ShgCount, 0)
    }
    webjobAppInsightLogger.trackTrace({
      message: 'Completed totalNoOfStakeholderGroupsV2',
      id,
      level,
    })
    return !result.length ? null : shgRes
  } catch (error) {
    error.message =
      '{funcname:totalNoOfStakeholderGroupsV2,message:' + stringify(error) + '}'
    throw error
  }
}

module.exports.getTotalNoOfLevel03 = async (id, level, sequelize, ctx = '') => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started totalNoOfLevel3',
      id,
      level,
    })
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getlevel03countforprogram',
      {
        programId: id,
      }
    )

    webjobAppInsightLogger.trackTrace({
      message: 'Completed totalNoOfLevel3',
      id,
      level,
    })
    return {
      count: result[0]?.level03Count ? result[0].level03Count : 0,
    }
  } catch (error) {
    error.message =
      '{funcname:totalNoOfLevel3,message:' + stringify(error) + '}'
    throw new Error(error)
  }
}

module.exports.getImpactedStakeholderV2 = async (
  id,
  level,
  flag,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getImpactedStakeholderV2',
      id,
      level,
      flag,
    })
    const [resultArray] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getimpactedstakeholders',
      {
        ID: id,
        Level: level,
        Flag: flag,
      }
    )

    if (!resultArray.length) {
      return null
    }
    const outputArr = await getImpactedStakeholderDataV2(
      resultArray,
      level,
      flag
    )

    const result = await findMostOrLeastImpactedStakeholderV2(outputArr, flag)

    if (result != null) {
      delete result.stakeHolderAverage
      delete result.stakeHolderAttentionScore
      delete result.estimateNoOfEmp
      delete result.productOfCountAndMulti
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getImpactedStakeholderV2',
      id,
      level,
      flag,
    })
    return result
  } catch (error) {
    error.message =
      '{funcname:getImpactedStakeholderV2,message:' + stringify(error) + '}'
    throw error
  }
}

module.exports.getImpactedStakeholderV3 = async (
  id,
  level,
  flag,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getImpactedStakeholderV3',
      id,
      level,
      flag,
    })
    let resultArray
    if (level != constant.levels.PROGRAM) {
      ;[resultArray] = await callStoredProcedure(
        ctx,
        sequelize,
        'usp_getimpactedstakeholders',
        {
          ID: id,
          Level: level,
          Flag: flag,
        }
      )
    } else {
      ;[resultArray] = await callStoredProcedure(
        ctx,
        sequelize,
        'usp_getimpactedLevel03',
        {
          ID: id,
          Level: level,
          Flag: flag,
        }
      )
    }

    if (!resultArray.length) {
      return null
    }
    const outputArr = await getImpactedStakeholderDataV3(
      resultArray,
      level,
      flag
    )

    if (
      flag == 'MOST' &&
      level == 'PROGRAM' &&
      ((Array.isArray(outputArr) && outputArr?.length > 0) || outputArr != null)
    ) {
      const outputArray = Array.isArray(outputArr) ? outputArr : [outputArr]
      let newObj = {}
      outputArray.forEach((item) => {
        newObj = { ...item }
        newObj.id = newObj.level03Id
        delete newObj?.sumOfAvgPPT
        delete newObj.productOfEmp
        delete newObj.level03Id
        return newObj
      })
      return newObj
    }
    if (flag === constant.LEAST && level === constant.Ids_Level_Program) {
      return outputArr
    }

    const result = await findMostOrLeastImpactedStakeholderV2(outputArr, flag)

    if (result != null) {
      delete result.stakeHolderAverage
      delete result.stakeHolderAttentionScore
      delete result.estimateNoOfEmp
      delete result.productOfCountAndMulti
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getImpactedStakeholderV3',
      id,
      level,
      flag,
    })
    return result
  } catch (error) {
    error.message =
      '{funcname:getImpactedStakeholderV3,message:' + stringify(error) + '}'
    throw error
  }
}

module.exports.getImpactedStakeholderV4 = async (
  id,
  level,
  period,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getImpactedStakeholderV4',
      id,
      level,
      period,
    })
    const [resultArray] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getinsightstakeholders',
      {
        ID: id,
        Level: level,
        period,
      }
    )

    const [ciCommCountArray] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_get_perception_l4',
      {
        id,
        level,
        shgLevel: 4,
        period
      }
    )

    if (!resultArray.length) {
      return null
    }

    const outputArr = await getRawChaneIntensity(resultArray)

    const minMaxObj = await findMinMaxValues(outputArr)

    const allRawChangeIntensity = outputArr.map(
      (item) => item.rawChangeIntensity
    )

    const minRawChangeIntensity = Math.min(...allRawChangeIntensity)
    const maxRawChangeIntensity = Math.max(...allRawChangeIntensity)

    const top5Arr = await getTop5Arr(outputArr)
    const subCatArr = await getMostImpactedSubCategory(top5Arr, minMaxObj)

    const finalArr = await getImpactScore(
      subCatArr,
      minRawChangeIntensity,
      maxRawChangeIntensity,
      ciCommCountArray
    )

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getImpactedStakeholderV4',
      id,
      level,
    })
    return finalArr
  } catch (error) {
    error.message =
      '{funcname:getImpactedStakeholderV4,message:' + stringify(error) + '}'
    throw error
  }
}

const getRawChaneIntensity = async (result) => {
  const getShgObj = {}
  const shgMap = new Map()
  for (const record of result) {
    const key = `${record.StakeholderID}`
    const pptAvg = (record.People + record.Process + record.Technology) / 3
    if (getShgObj[key]) {
      getShgObj[key].totalAvg = getShgObj[key].totalAvg + pptAvg
      getShgObj[key].count = getShgObj[key].count + 1
      ++getShgObj[key].perceptionCount[`${record.PerceptionOfChange}`]
      getShgObj[key].subCategories["Employee experience"] += record.EmployeeExperience
      getShgObj[key].subCategories.Leadership += record.Leadership
      getShgObj[key].subCategories["Culture and behavior"] += record.CultureBehaviorChange
      getShgObj[key].subCategories["Learning and skilling"] += record.LearningSkilling
      getShgObj[key].subCategories["Inclusion and diversity"] += record.IDE
      getShgObj[key].subCategories["Operating model"] += record.OpModel
      getShgObj[key].subCategories["Process and procedures"] += record.ProcessProcedures
      getShgObj[key].subCategories["Organizational design"] += record.OrgDesign
      getShgObj[key].subCategories["Roles and responsibilities"] += record.RolesResponsibilities
      getShgObj[key].subCategories["Ways of working"] += record.WorkingWays
      getShgObj[key].subCategories.Governance += record.Governance
      getShgObj[key].subCategories.Sustainability += record.Sustainability
      getShgObj[key].subCategories["Data and analytics"] += record.DataAnalytics
      getShgObj[key].subCategories["Insights and reporting"] += record.InsightsReporting
      getShgObj[key].subCategories.Security += record.Security
      getShgObj[key].subCategories["Systems and platforms"] += record.SystemPlatform
      getShgObj[key].subCategories["Tools and templates"] += record.ToolsTemplate
    } else {
      shgMap.set(record.StakeholderID, `${record.StakeholderGroupName}`)

      getShgObj[key] = {
        totalAvg: pptAvg,
        count: 1,
        name: record.StakeholderGroupName,
        influence_level: record.InfluenceLevel,
        estimateNoOfEmp: record.EstimateNoOfEmployees,
        involvement: record.Involvement,
        perceptionCount: {
          Neutral:
            record.PerceptionOfChange === constant.Perception_Of_Change_Neutral
              ? 1
              : 0,
          Positive:
            record.PerceptionOfChange === constant.Perception_Of_Change_Positive
              ? 1
              : 0,
          Negative:
            record.PerceptionOfChange === constant.Perception_Of_Change_Negative
              ? 1
              : 0,
          TBD:
            record.PerceptionOfChange === constant.Perception_Of_Change_TBD
              ? 1
              : 0,
        },
        subCategories: {
          "Employee experience": record.EmployeeExperience,
          "Leadership": record.Leadership,
          "Culture and behavior": record.CultureBehaviorChange,
          "Learning and skilling": record.LearningSkilling,
          "Inclusion and diversity": record.IDE,
          "Operating model": record.OpModel,
          "Process and procedures": record.ProcessProcedures,
          "Organizational design": record.OrgDesign,
          "Roles and responsibilities": record.RolesResponsibilities,
          "Ways of working": record.WorkingWays,
          "Governance": record.Governance,
          "Sustainability": record.Sustainability,
          "Data and analytics": record.DataAnalytics,
          "Insights and reporting": record.InsightsReporting,
          "Security": record.Security,
          "Systems and platforms": record.SystemPlatform,
          "Tools and templates": record.ToolsTemplate,
        },
      }
    }
  }
  return await getTiebreakelement(shgMap, getShgObj)
}

const getTiebreakelement = async (shgMap, getShgObj) => {
  const outputArr = [];

  for (const [key, value] of shgMap) {
    const estimate = getShgObj[key]?.estimateNoOfEmp;
    let multiplicationFactor;

    if (estimate === 'TBD') {
      multiplicationFactor = 4;
    } else if (estimate === '5001+') {
      multiplicationFactor = 7;
    } else {
      const empRange = estimate?.split('-')[0];
      multiplicationFactor = await getMultiplyingFactor(empRange);
    }

    const highestCount = getShgObj[key].count * multiplicationFactor;

    outputArr.push({
      id: key,
      name: value,
      rawChangeIntensity: getShgObj[key].totalAvg,
      estimateNoOfEmployees: estimate,
      influence: getShgObj[key]?.influence_level,
      involvement: getShgObj[key]?.involvement,
      productOfCountAndMulti: highestCount,
      perceptionCount: getShgObj[key].perceptionCount,
      subCategories: getShgObj[key].subCategories,
    });
  }

  return outputArr;
};


const getImpactScore = async (
  outputArr,
  minRawChangeIntensity,
  maxRawChangeIntensity,
  ciCommCountArray
) => {
  for (const record of outputArr) {
    const normalizedChangeIntensity =
      minRawChangeIntensity === maxRawChangeIntensity
        ? 0
        : (record.rawChangeIntensity - minRawChangeIntensity) /
        (maxRawChangeIntensity - minRawChangeIntensity)
    const impactScore = normalizedChangeIntensity * 5
    let impactLevel
    switch (true) {
      case impactScore === 0:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_NoImpact
        break
      case impactScore > 0 && impactScore <= 1:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_VeryLow
        break
      case impactScore > 1 && impactScore <= 2:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_Low
        break
      case impactScore > 2 && impactScore <= 3:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_Medium
        break
      case impactScore > 3 && impactScore <= 4:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_High
        break
      case impactScore > 4 && impactScore <= 5:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_VeryHigh
        break
    }
    record.impactScore = impactScore
    record.impactLevel = impactLevel
    record.perception = calculatePerceptionLevel(record.perceptionCount)
    const matchingObj = ciCommCountArray.find((item) => item.id === record.id)
    if (matchingObj) {
      record.totalCi = matchingObj.ciCount
      record.totalComm = matchingObj.commCount
      record.perception = matchingObj.perception_of_change
    }
    delete record.rawChangeIntensity
    delete record.productOfCountAndMulti
    delete record.perceptionCount
  }
  return outputArr
}

const getTop5Arr = (inputArr) => {
  return inputArr
    .sort((a, b) => {
      if (b.rawChangeIntensity !== a.rawChangeIntensity) {
        return b.rawChangeIntensity - a.rawChangeIntensity
      }
      if (b.productOfCountAndMulti !== a.productOfCountAndMulti) {
        return b.productOfCountAndMulti - a.productOfCountAndMulti
      }
      return a.name.localeCompare(b.name)
    })
    .slice(0, 5)
}

const calculatePerceptionLevel = (perceptionCount) => {
  const { Positive, Negative, Neutral } = perceptionCount
  const total = Positive + Neutral + Negative

  if (total === 0) {
    return 'TBD'
  }

  const score = (Positive * 1 + Negative * -1) / total

  if (score > 0) {
    return 'Positive'
  } else if (score < 0) {
    return 'Negative'
  } else {
    return 'Neutral'
  }
}

module.exports.getImpactedLevel03 = async (
  id,
  level,
  period,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getImpactedLevel03',
      id,
      level,
      period,
    })
    const [resultArray] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getinsightLevel03',
      {
        ID: id,
        Level: level,
        period,
      }
    )

    const [perceptionArray] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_get_perception',
      {
        id,
        level,
        shgLevel: 3,
        period
      }
    )

    if (!resultArray.length) {
      return null
    }
    const rawChangeintensityArr = await getRawChaneIntensityL3(resultArray)

    const minMaxObj = await findMinMaxValues(rawChangeintensityArr)

    const allRawChangeIntensity = rawChangeintensityArr.map(
      (item) => item.rawChangeIntensity
    )

    const minRawChangeIntensity = Math.min(...allRawChangeIntensity)
    const maxRawChangeIntensity = Math.max(...allRawChangeIntensity)

    const top5Arr = await getTop5Arr(rawChangeintensityArr)
    const subCatArr = await getMostImpactedSubCategory(top5Arr, minMaxObj)

    const finalArr = await getImpactScoreForL3(
      subCatArr,
      minRawChangeIntensity,
      maxRawChangeIntensity,
      perceptionArray
    )

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getImpactedLevel03',
      id,
      level,
    })
    return finalArr
  } catch (error) {
    error.message =
      '{funcname:getImpactedLevel03,message:' + stringify(error) + '}'
    throw error
  }
}

const getRawChaneIntensityL3 = async (resultArray) => {
  const getCIObj = {}
  const ciPerceptionCountObj = {}
  const getShgObj = {}
  const l3EstEmp = {}
  for (const record of resultArray) {
    const avg = (record.People + record.Process + record.Technology) / 3
    const cikey = `${record.ChangeImpactID}-${record.level03Id}`
    const sgKey = `${record.StakeholderID}-${record.level03Id}`

    if (!getCIObj[cikey]) {
      getCIObj[cikey] = {
        totalAvg: avg,
        count: 1,
        name: record.level03,
        level03Id: record.level03Id,
        changeImpactId: record.ChangeImpactID,
        subCategories: {
          "Employee experience": record.EmployeeExperience,
          "Leadership": record.Leadership,
          "Culture and behavior": record.CultureBehaviorChange,
          "Learning and skilling": record.LearningSkilling,
          "Inclusion and diversity": record.IDE,
          "Operating model": record.OpModel,
          "Process and procedures": record.ProcessProcedures,
          "Organizational design": record.OrgDesign,
          "Roles and responsibilities": record.RolesResponsibilities,
          "Ways of working": record.WorkingWays,
          "Governance": record.Governance,
          "Sustainability": record.Sustainability,
          "Data and analytics": record.DataAnalytics,
          "Insights and reporting": record.InsightsReporting,
          "Security": record.Security,
          "Systems and platforms": record.SystemPlatform,
          "Tools and templates": record.ToolsTemplate,
        }
      }
    }

    if (!getShgObj[sgKey]) {
      getShgObj[sgKey] = {
        name: record.level03,
        level03Id: record.level03Id,
        estimateNoOfEmpMid: calculateMidpoint1(record.EstimateNoOfEmployees),
        l4Involvement: {
          Low: record.Involvement === 'Low' ? 1 : 0,
          Medium: record.Involvement === 'Medium' ? 1 : 0,
          High: record.Involvement === 'High' ? 1 : 0,
          TBD: record.Involvement === 'TBD' ? 1 : 0,
        },
        l4Influence: {
          Low: record.InfluenceLevel === 'Low' ? 1 : 0,
          Medium: record.InfluenceLevel === 'Medium' ? 1 : 0,
          High: record.InfluenceLevel === 'High' ? 1 : 0,
        }
      }
    }
  }

  for (const key in getCIObj) {
    const value = getCIObj[key]
    const level03Id = value.level03Id

    if (ciPerceptionCountObj[level03Id]) {
      ciPerceptionCountObj[level03Id].rawChangeIntensity += value.totalAvg;
      ciPerceptionCountObj[level03Id].count++;
      ciPerceptionCountObj[level03Id].subCategories["Employee experience"] +=
        value.subCategories["Employee experience"]
      ciPerceptionCountObj[level03Id].subCategories.Leadership += value.subCategories.Leadership
      ciPerceptionCountObj[level03Id].subCategories["Culture and behavior"] +=
        value.subCategories["Culture and behavior"]
      ciPerceptionCountObj[level03Id].subCategories["Learning and skilling"] += value.subCategories["Learning and skilling"]
      ciPerceptionCountObj[level03Id].subCategories["Inclusion and diversity"] += value.subCategories["Inclusion and diversity"]
      ciPerceptionCountObj[level03Id].subCategories["Operating model"] += value.subCategories["Operating model"]
      ciPerceptionCountObj[level03Id].subCategories["Process and procedures"] += value.subCategories["Process and procedures"]
      ciPerceptionCountObj[level03Id].subCategories["Organizational design"] += value.subCategories["Organizational design"]
      ciPerceptionCountObj[level03Id].subCategories["Roles and responsibilities"] +=
        value.subCategories["Roles and responsibilities"]
      ciPerceptionCountObj[level03Id].subCategories["Ways of working"] += value.subCategories["Ways of working"]
      ciPerceptionCountObj[level03Id].subCategories.Governance += value.subCategories.Governance
      ciPerceptionCountObj[level03Id].subCategories.Sustainability += value.subCategories.Sustainability
      ciPerceptionCountObj[level03Id].subCategories["Data and analytics"] += value.subCategories["Data and analytics"]
      ciPerceptionCountObj[level03Id].subCategories["Insights and reporting"] += value.subCategories["Insights and reporting"]
      ciPerceptionCountObj[level03Id].subCategories.Security += value.subCategories.Security
      ciPerceptionCountObj[level03Id].subCategories["Systems and platforms"] += value.subCategories["Systems and platforms"]
      ciPerceptionCountObj[level03Id].subCategories["Tools and templates"] += value.subCategories["Tools and templates"]
    } else {
      ciPerceptionCountObj[level03Id] = {
        rawChangeIntensity: value.totalAvg,
        count: 1,
        id: value.level03Id,
        name: value.name,
        subCategories: { ...value.subCategories }
      }
    }
  }
  for (const key in getShgObj) {
    const value = getShgObj[key]
    const level03Id = value.level03Id

    if (l3EstEmp[level03Id]) {
      l3EstEmp[level03Id].sumOfMidEmp += value.estimateNoOfEmpMid;
      ++l3EstEmp[level03Id].count;
      l3EstEmp[level03Id].sumOfInvolvement.Low += value.l4Involvement.Low;
      l3EstEmp[level03Id].sumOfInvolvement.Medium += value.l4Involvement.Medium;
      l3EstEmp[level03Id].sumOfInvolvement.High += value.l4Involvement.High;
      l3EstEmp[level03Id].sumOfInvolvement.TBD += value.l4Involvement.TBD;
      l3EstEmp[level03Id].sumOfInfluence.Low += value.l4Influence.Low;
      l3EstEmp[level03Id].sumOfInfluence.Medium += value.l4Influence.Medium;
      l3EstEmp[level03Id].sumOfInfluence.High += value.l4Influence.High;
    } else {
      l3EstEmp[level03Id] = {
        id: value.level03Id,
        name: value.name,
        sumOfMidEmp: value.estimateNoOfEmpMid,
        count: 1,
        sumOfInvolvement: { ...value.l4Involvement },
        sumOfInfluence: { ...value.l4Influence },
      }
    }
  }

  for (const key in l3EstEmp) {
    const value = l3EstEmp[key]
    let estimateNoOfEmployees
    let multiplicationFactor
    const l3involvement = getL3involevement(value.sumOfInvolvement)
    const l3influence = getL3involevement(value.sumOfInfluence)

    switch (true) {
      case (value.sumOfMidEmp >= 1 && value.sumOfMidEmp <= 10):
        estimateNoOfEmployees = '1-10';
        multiplicationFactor = 1;
        break;
      case (value.sumOfMidEmp >= 11 && value.sumOfMidEmp <= 50):
        estimateNoOfEmployees = '11-50';
        multiplicationFactor = 2;
        break;
      case (value.sumOfMidEmp >= 51 && value.sumOfMidEmp <= 100):
        estimateNoOfEmployees = '51-100';
        multiplicationFactor = 3;
        break;
      case (value.sumOfMidEmp >= 101 && value.sumOfMidEmp <= 500):
        estimateNoOfEmployees = '101-500';
        multiplicationFactor = 4;
        break;
      case (value.sumOfMidEmp >= 501 && value.sumOfMidEmp <= 2000):
        estimateNoOfEmployees = '501-2000';
        multiplicationFactor = 5;
        break;
      case (value.sumOfMidEmp >= 2001 && value.sumOfMidEmp <= 5000):
        estimateNoOfEmployees = '2001-5000';
        multiplicationFactor = 6;
        break;
      case (value.sumOfMidEmp >= 5001):
        estimateNoOfEmployees = '5001+';
        multiplicationFactor = 7;
        break;
    }

    if (ciPerceptionCountObj[key]) {
      ciPerceptionCountObj[key].estimateNoOfEmployees = estimateNoOfEmployees
      ciPerceptionCountObj[key].multiplicationFactor = multiplicationFactor
      ciPerceptionCountObj[key].productOfCountAndMulti = ciPerceptionCountObj[key].count * multiplicationFactor
      ciPerceptionCountObj[key].involvement = l3involvement
      ciPerceptionCountObj[key].influence = l3influence
    }
  }
  return Object.values(ciPerceptionCountObj)
}

const calculateMidpoint1 = (estimate) => {
  if (estimate === '5001+') {
    return 5001
  } else if (estimate === 'TBD') {
    return 300.5
  } else {
    const [lower, upper] = estimate.split('-').map(Number)
    return ((lower + upper) / 2)
  }
}

const getImpactScoreForL3 = async (
  outputArr,
  minRawChangeIntensity,
  maxRawChangeIntensity,
  perceptionArray
) => {
  for (const record of outputArr) {
    const normalizedChangeIntensity =
      minRawChangeIntensity === maxRawChangeIntensity
        ? 0
        : (record.rawChangeIntensity - minRawChangeIntensity) /
        (maxRawChangeIntensity - minRawChangeIntensity)
    const impactScore = normalizedChangeIntensity * 5
    let impactLevel
    switch (true) {
      case impactScore === 0:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_NoImpact;
        break
      case impactScore > 0 && impactScore <= 1:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_VeryLow;
        break
      case impactScore > 1 && impactScore <= 2:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_Low;
        break
      case impactScore > 2 && impactScore <= 3:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_Medium;
        break
      case impactScore > 3 && impactScore <= 4:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_High;
        break
      case impactScore > 4 && impactScore <= 5:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_VeryHigh;
        break
    }
    record.impactScore = impactScore
    record.impactLevel = impactLevel
    const matchingObj = perceptionArray.find((item) => item.id === record.id)
    if (matchingObj) {
      record.totalCi = matchingObj.ciCount
      record.totalComm = matchingObj.commCount
      record.perception = matchingObj.perception_of_change
    }
    delete record.rawChangeIntensity
    delete record.count
    delete record.multiplicationFactor
    delete record.productOfCountAndMulti
  }
  return outputArr
}

const getL3involevement = (involvementCount) => {
  const { Low, Medium, High } = involvementCount
  const total = Low + Medium + High

  if (total === 0) {
    return 'TBD'
  }

  let score = (Low * 1 + Medium * 2 + High * 3) / total

  score = Math.floor(score * 100) / 100;

  if (score >= 1 && score <= 1.67) {
    return constant.IMPACT_CATEGORY.Impact_Category_Low
  } else if (score >= 1.68 && score <= 2.33) {
    return constant.IMPACT_CATEGORY.Impact_Category_Medium
  } else if (score >= 2.34 && score <= 3) {
    return constant.IMPACT_CATEGORY.Impact_Category_High
  }
}

/** get stakeholder prioritization graph data */
module.exports.getPrioritizationData = async (
  sequelize,
  id,
  level,
  filterObj,
  hasFilter,
  isWebJob,
  context = ''
) => {
  try {
    const [queryRes] = await getLevelWiseShgAvgScoresAndInfluenceData(
      sequelize,
      id,
      level,
      filterObj,
      hasFilter,
      isWebJob,
      context
    )

    const avgScoreRes = parseJSON(queryRes[0].avgScoresJSON)
    if (!avgScoreRes.length) {
      return []
    }
    const influenceAndEmpSizeRes = parseJSON(queryRes[1].empInfluenceScoresJSON)
    if (!influenceAndEmpSizeRes.length) {
      return []
    }

    const personaObj =
      level === constant.Ids_Level_Project
        ? parseJSON(queryRes[2].personaJSON)
        : []
    const mergedArray = mergeArrays(avgScoreRes, influenceAndEmpSizeRes)

    processMergedArray(mergedArray, personaObj, level)

    const result = mergedArray.reduce((acc, { level, rawChangeIntensity }) => {
      if (!acc[level]) {
        // Initialize min and max scores for the level
        acc[level] = { min: rawChangeIntensity, max: rawChangeIntensity }
      } else {
        // Update min and max scores for the level
        acc[level].min = Math.min(acc[level].min, rawChangeIntensity)
        acc[level].max = Math.max(acc[level].max, rawChangeIntensity)
      }
      return acc
    }, {})

    const standardDeviationAndMeanRes = await calcStandardDeviationAndMean(
      mergedArray,
      level
    )

    processMergedArrayWithScores(
      mergedArray,
      standardDeviationAndMeanRes,
      result
    )

    return {
      mergedArray,
      personaObj,
    }
  } catch (err) {
    console.error(err)
    throw err
  }
}

const parseJSON = (json) => (json != null ? JSON.parse(json) : [])

/** get shg average category score for level 1,2,3,4 */
const getLevelWiseShgAvgScoresAndInfluenceData = async (
  sequelize,
  id,
  level,
  filterObj,
  hasFilter,
  isWebJob,
  context
) => {
  try {
    const {
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      orgUIds,
      baUIds,
      sbaUIds,
      bph1,
      bph2,
      bph3,
    } = filterObj
    return await callStoredProcedure(
      context,
      sequelize,
      'usp_getshgprioritizationdata',
      {
        id,
        level,
        workstreams,
        stakeholders,
        orgUIds,
        baUIds,
        sbaUIds,
        location1,
        location2,
        location3,
        bph1,
        bph2,
        bph3,
        hasFilter,
      },
      isWebJob
    )
  } catch (error) {
    console.error(error)
    throw error
  }
}

/** merge response of emp size , influence score with shg average category score */
function mergeArrays(avgScoreRes, influenceAndEmpSizeRes) {
  return avgScoreRes.map((obj1) => {
    const obj2 = influenceAndEmpSizeRes.find((obj2) => obj2.id === obj1.id)
    return { ...obj1, ...obj2 }
  })
}

/** calculate mid points for multiple emp size */
const calcMidPointOfEstimateNoOfEmployees = (input) => {
  // Split the input string by comma
  const groups = input.split(',')
  let sum = 0

  // Iterate over each group
  groups.forEach((group) => {
    if (group == '5001+') {
      const firstNumber = 5001
      const secondNumber = 5001
      sum += (firstNumber + secondNumber) / 2
    } else if (group == 'TBD') {
      const firstNumber = 101
      const secondNumber = 500
      sum += (firstNumber + secondNumber) / 2
    } else {
      const numbers = group.match(/\[(\d+)-(\d+)\]/)
      const firstNumber = parseInt(numbers[1])
      const secondNumber = parseInt(numbers[2])
      sum += (firstNumber + secondNumber) / 2
    }
  })

  const range = constant.empSizeRange.find(
    (range) => sum >= range.min && sum <= range.max
  )

  let result

  if (range) {
    result = range.label
  } else if (sum >= 5001) {
    result = constant.HIGHEST_RANGE
  } else {
    result = '0'
  }

  return result
}

/** calculate standard deviation and mean for level 1,2,3,4 */
const calcStandardDeviationAndMean = async (mergedArray, level) => {
  // Helper function to calculate the mean
  const calculateMean = (values) =>
    values.reduce((acc, val) => acc + val, 0) / values.length

  // Helper function to calculate the variance
  const calculateVariance = (values, mean) => {
    const squaredDifferences = values.map((val) => Math.pow(val - mean, 2))
    return squaredDifferences.length == 1 && squaredDifferences[0] == 0
      ? 0
      : squaredDifferences.reduce((acc, val) => acc + val, 0) /
      (values.length - 1)
  }

  // Helper function to calculate the standard deviation
  const calculateStandardDeviation = (variance) => Math.sqrt(variance)

  // Extract significance values for each level
  const getSignificanceValues = (level) =>
    mergedArray
      .filter((item) => item.level === level)
      .map((item) => item.significance)

  // Calculate mean, variance, and standard deviation for each level
  const calculateStats = (level) => {
    const values = getSignificanceValues(level)
    if (values.length === 0) return { mean: 0, standardDeviation: 0 }

    const mean = calculateMean(values)
    const variance = calculateVariance(values, mean)
    const standardDeviation = calculateStandardDeviation(variance)

    return { mean, standardDeviation }
  }

  // Calculate stats based on levels
  const statsL1 = calculateStats(1)
  const statsL2 = calculateStats(2)
  const statsL3 = calculateStats(3)

  // Initialize the return object with required values
  const result = {
    meanL1: statsL1.mean,
    standardDeviationL1: statsL1.standardDeviation,
    meanL2: statsL2.mean,
    standardDeviationL2: statsL2.standardDeviation,
    meanL3: statsL3.mean,
    standardDeviationL3: statsL3.standardDeviation,
  }

  // Check if level is for Project and include L4 stats
  if (level === constant.Ids_Level_Project) {
    const statsL4 = calculateStats(4)
    result.meanL4 = statsL4.mean
    result.standardDeviationL4 = statsL4.standardDeviation
  }

  // Return the result object dynamically
  return result
}

/** calculate attention score for level 1,2,3,4 */
function calculateAttentionScore(
  iterator1,
  level,
  standardDeviationAndMeanRes,
  result
) {
  // Helper function to calculate zSignificance and normalizedChangeIntensity
  const calculateScoreForLevel = (level) => {
    const sdKey = `standardDeviationL${level}`
    const meanKey = `meanL${level}`

    // Handle zSignificance calculation
    const zSignificance =
      standardDeviationAndMeanRes[sdKey] === 0
        ? 0
        : (iterator1.significance - standardDeviationAndMeanRes[meanKey]) /
        standardDeviationAndMeanRes[sdKey]

    // Handle normalizedChangeIntensity calculation
    const resultMin = result[level]?.min
    const resultMax = result[level]?.max
    const normalizedChangeIntensity =
      resultMin === resultMax
        ? 0
        : (iterator1.rawChangeIntensity - resultMin) / (resultMax - resultMin)

    return { zSignificance, normalizedChangeIntensity }
  }

  // Get the calculated values for the current level
  const { zSignificance, normalizedChangeIntensity } =
    calculateScoreForLevel(level)

  // Calculate the attention score
  return +(
    normalizedChangeIntensity +
    (zSignificance / 3) * (1 - normalizedChangeIntensity)
  ).toFixed(4)
}

function processMergedArrayWithScores(
  mergedArray,
  standardDeviationAndMeanRes,
  result
) {
  for (const iterator1 of mergedArray) {
    const attentionScore = calculateAttentionScore(
      iterator1,
      iterator1.level,
      standardDeviationAndMeanRes,
      result
    )
    iterator1.attentionScore = attentionScore
  }
}

function processMergedArray(mergedArray, personaObj, level) {
  for (const iterator of mergedArray) {
    processIterator(iterator, personaObj, level)
  }
}

function processIterator(iterator, personaObj, level) {
  // Process individual iterator fields
  iterator.impact = +iterator.avgPPTScore.toFixed(2)
  iterator.influenceLevel = +iterator.influenceScore
  iterator.absoluteInfluenceScore = +iterator.absoluteInfluenceScore
  iterator.estimateNoOfEmployees = calcMidPointOfEstimateNoOfEmployees(
    iterator.estimateNoOfEmployees
  )
  iterator.averageCategoryScore = {
    peopleAvg: +iterator.avgPeopleScore.toFixed(2),
    processAvg: +iterator.avgProcessScore.toFixed(2),
    technologyAvg: +iterator.avgTechnologyScore.toFixed(2),
    personaIds:
      level === constant.Ids_Level_Project && iterator.level === 4
        ? personaObj.find((obj) => obj.stakeholderID == iterator.id)
          ?.personaIds || null
        : null,
    personaGroup:
      level === constant.Ids_Level_Project && iterator.level === 4
        ? personaObj.find((obj) => obj.stakeholderID == iterator.id)
          ?.personaGroup || null
        : null,
  }

  // Calculate significance
  iterator.significance =
    (iterator.absoluteInfluenceScore *
      constant.estimateMultiFactor[iterator.estimateNoOfEmployees]) /
    21

  // Delete unnecessary fields
  delete iterator.avgPPTScore
  delete iterator.influenceScore
  delete iterator.avgPeopleScore
  delete iterator.avgProcessScore
  delete iterator.avgTechnologyScore
}




/**
 * -------WIDGET :: STAKEHOLDER NEEDS ATTENTION BEGINS--------
*/
module.exports.getNeedAttentionStakeholderForProgram = async (
  id,
  level,
  period,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getNeedAttentionStakeholderForProgram',
      id,
      level,
    })
    const [resultArray] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getinsightLevel03',
      {
        ID: id,
        Level: level,
        period
      })

    if (!resultArray.length) {
      return null
    }

    const processedLevel03Data = await processlevel03Data(resultArray);
    const calculatedRawChangeIntensity = await calculateRawChangeIntensity(processedLevel03Data)
    const updatedLevel03Data = await calculateNormalizedChangeIntensity(calculatedRawChangeIntensity)
    const level03DataArray = Object.values(updatedLevel03Data);
    const top5level03 = await getTop5Level03(level03DataArray)
    const minMaxObj = await findMinMaxValues(level03DataArray)
    const mostImpactedSubCategoryResult = await getMostImpactedSubCategory(top5level03, minMaxObj)
    const finalLevel03Result = {};
    mostImpactedSubCategoryResult.forEach(stakeholder => {
      finalLevel03Result[stakeholder.level03Id] = stakeholder;
    });
    const updateCICommPerceptionResult = await updateCICommPerception(finalLevel03Result, id, level, period, ctx)

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getNeedAttentionStakeholderForProgram',
      id,
      level,
    })

    return await removeKeys(Object.values(updateCICommPerceptionResult));
  } catch (error) {
    error.message =
      '{funcname:getNeedAttentionStakeholderForProgram,message:' + stringify(error) + '}'
    throw error
  }
}

const getTop5Level03 = async (level03Data) => {
  return level03Data
    .sort((a, b) => {
      if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
      if (b.totalEmployees !== a.totalEmployees) return b.totalEmployees - a.totalEmployees;
      return a.name.localeCompare(b.name);
    })
    .slice(0, 5);
};

const removeKeys = async (data) => {
  const keysToRemove = ["stakeholders", "rawChangeIntensity", "totalEmployees", "significance",
    "multiplyingFactor", "changeImpacts", "normalizedChangeIntensity", "minRawChangeIntensity",
    "maxRawChangeIntensity", "zSignificance", "level03Id", "priorityScore"];

  data.forEach(item => {
    item.id = item.level03Id;
    keysToRemove.forEach(key => {
      delete item[key];
    });
  });

  return data;
}

const updateCICommPerception = async (result, id, level, period, ctx) => {
  const [responseArray] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_get_perception',
    {
      id,
      level,
      shgLevel: 3,
      period
    }
  )
  if (!responseArray.length) {
    return result;
  }
  responseArray.forEach(dbItem => {
    const id = dbItem.id;
    if (result[id]) {
      result[id].perception = dbItem.perception_of_change;
      result[id].totalCi = dbItem.ciCount;
      result[id].totalComm = dbItem.commCount;
    }
  });
  return result;
}

const processlevel03Data = async (data) => {
  const result = {};
  for (const item of data) {
    const { level03Id, StakeholderID, EstimateNoOfEmployees, ChangeImpactID, People, Process, Technology, level03, InfluenceLevel, Involvement, EmployeeExperience, Leadership, CultureBehaviorChange, LearningSkilling, IDE, OpModel, ProcessProcedures, OrgDesign, RolesResponsibilities, WorkingWays, Governance, Sustainability, DataAnalytics, InsightsReporting, Security, SystemPlatform, ToolsTemplate } = item;

    if (!result[level03Id]) {
      result[level03Id] = {
        stakeholders: [],
        name: level03,
        level03Id,
        subCategories: {
          "Employee experience": 0,
          "Leadership": 0,
          "Culture and behavior": 0,
          "Learning and skilling": 0,
          "Inclusion and diversity": 0,
          "Operating model": 0,
          "Process and procedures": 0,
          "Organizational design": 0,
          "Roles and responsibilities": 0,
          "Ways of working": 0,
          "Governance": 0,
          "Sustainability": 0,
          "Data and analytics": 0,
          "Insights and reporting": 0,
          "Security": 0,
          "Systems and platforms": 0,
          "Tools and templates": 0,
        },
        changeImpacts: []
      };
    }

    let stakeholder = result[level03Id].stakeholders.find(stakeholder => stakeholder.StakeholderID === StakeholderID);

    if (!stakeholder) {
      stakeholder = {
        StakeholderID,
        estimateNoOfEmployees: EstimateNoOfEmployees === "TBD" ? "101-500" : EstimateNoOfEmployees,
        InfluenceLevel,
        Involvement
      };
      result[level03Id].stakeholders.push(stakeholder);
    }

    const changeImpact = {
      ChangeImpactID,
      People,
      Process,
      Technology,
      ciAvg: (People + Process + Technology) / 3,
    };

    const existingChangeImpact = result[level03Id].changeImpacts.find(ci => ci.ChangeImpactID === ChangeImpactID);

    if (!existingChangeImpact) {
      result[level03Id].changeImpacts.push(changeImpact);

      result[level03Id].subCategories["Employee experience"] += EmployeeExperience;
      result[level03Id].subCategories["Leadership"] += Leadership;
      result[level03Id].subCategories["Culture and behavior"] += CultureBehaviorChange;
      result[level03Id].subCategories["Learning and skilling"] += LearningSkilling;
      result[level03Id].subCategories["Inclusion and diversity"] += IDE;
      result[level03Id].subCategories["Operating model"] += OpModel;
      result[level03Id].subCategories["Process and procedures"] += ProcessProcedures;
      result[level03Id].subCategories["Organizational design"] += OrgDesign;
      result[level03Id].subCategories["Roles and responsibilities"] += RolesResponsibilities;
      result[level03Id].subCategories["Ways of working"] += WorkingWays;
      result[level03Id].subCategories["Governance"] += Governance;
      result[level03Id].subCategories["Sustainability"] += Sustainability;
      result[level03Id].subCategories["Data and analytics"] += DataAnalytics;
      result[level03Id].subCategories["Insights and reporting"] += InsightsReporting;
      result[level03Id].subCategories["Security"] += Security;
      result[level03Id].subCategories["Systems and platforms"] += SystemPlatform;
      result[level03Id].subCategories["Tools and templates"] += ToolsTemplate;
    }
  }
  return result;
};

const calculateRawChangeIntensity = async (data) => {
  Object.keys(data).forEach(level => {
    const changeImpacts = data[level].changeImpacts || [];
    const totalRawChangeIntensity = changeImpacts.reduce((sum, impact) => {
      return sum + impact.ciAvg;
    }, 0);
    data[level].rawChangeIntensity = totalRawChangeIntensity;
  });

  return data;
};

const calculateNormalizedChangeIntensity = async (data) => {
  let minIntensity = Infinity;
  let maxIntensity = -Infinity;
  let mean = 0;
  let sumSignificance = 0;
  let countSignificance = 0;
  for (const level of Object.keys(data)) {
    const levelData = data[level];
    const rawChangeIntensity = levelData.rawChangeIntensity;

    if (rawChangeIntensity < minIntensity) {
      minIntensity = rawChangeIntensity;
    }

    if (rawChangeIntensity > maxIntensity) {
      maxIntensity = rawChangeIntensity;
    }

    /**
     * Loop over Stakeholders to calculate the attention score
     */
    const stakeholders = levelData.stakeholders;
    let totalEmployees = 0;
    let influenceCount = 0;
    let influenceSum = 0;
    let meanInfluenceScore = 0;
    let involvementCount = 0;
    let involvementSum = 0;
    let meanInvolvementScore = 0;
    let tbdFlag = [];
    for (const stakeholder of stakeholders) {
      const employeeRange = stakeholder.estimateNoOfEmployees;
      const midpoint = await calculateMidpoint(employeeRange);
      totalEmployees += midpoint;

      //Calculate Influence
      //stakeholder.InfluenceLevel = getScoreValue[stakeholder.InfluenceLevel];
      influenceSum += constant.getScoreValue[stakeholder.InfluenceLevel];
      influenceCount++;

      if (stakeholder.Involvement === "TBD") {
        tbdFlag.push(stakeholder.Involvement);
      } else {
        involvementSum += constant.getScoreValue[stakeholder.Involvement];
        involvementCount++;
      }
    }

    const range = constant.empSizeRange1.find(
      (range) => totalEmployees >= range.min && totalEmployees <= range.max
    )
    if (range) {
      levelData.estimateNoOfEmployees = range.label
    } else if (range >= 5001) {
      levelData.estimateNoOfEmployees = constant.HIGHEST_RANGE
    } else {
      levelData.estimateNoOfEmployees = '0'
    }
    levelData.totalEmployees = totalEmployees;
    const multiplyingFactor = constant.estimateMultiFactor1[levelData.estimateNoOfEmployees];

    if (tbdFlag.length > 0 && involvementCount === 0) {
      levelData.involvement = "TBD";
    } else {
      meanInvolvementScore = involvementSum / involvementCount;
      const mappedScore1 = await mapInfluenceScore(meanInvolvementScore);
      levelData.involvement = mappedScore1 ?? null;
    }
    meanInfluenceScore = influenceSum / influenceCount;
    const mappedScore = await mapInfluenceScore(meanInfluenceScore);
    levelData.influence = mappedScore ?? null;
    //levelData.significance = (getScoreValue[mappedScore] * multiplyingFactor) / 21;
    levelData.significance = (meanInfluenceScore * multiplyingFactor) / 21;
    levelData.multiplyingFactor = multiplyingFactor;
    sumSignificance += levelData.significance;
    countSignificance++;
  }
  mean = sumSignificance / countSignificance;
  const variance = Object.values(data).reduce((acc, level03Data) => {
    return acc + Math.pow(level03Data.significance - mean, 2);
  }, 0) / Object.values(data).length;
  const standardDeviation = Math.sqrt(variance);

  for (const level of Object.keys(data)) {
    const levelData = data[level];
    const rawChangeIntensity = levelData.rawChangeIntensity;

    let normalizedChangeIntensity;
    if (maxIntensity !== minIntensity) {
      normalizedChangeIntensity = (rawChangeIntensity - minIntensity) / (maxIntensity - minIntensity);
    } else {
      normalizedChangeIntensity = 0;
    }

    const impactScore = normalizedChangeIntensity * 5;

    let impactLevel = constant.IMPACT_CATEGORY.Impact_Category_NoImpact;
    if (impactScore > 0 && impactScore <= 1) {
      impactLevel = constant.IMPACT_CATEGORY.Impact_Category_VeryLow;
    } else if (impactScore > 1 && impactScore <= 2) {
      impactLevel = constant.IMPACT_CATEGORY.Impact_Category_Low;
    } else if (impactScore > 2 && impactScore <= 3) {
      impactLevel = constant.IMPACT_CATEGORY.Impact_Category_Medium;
    } else if (impactScore > 3 && impactScore <= 4) {
      impactLevel = constant.IMPACT_CATEGORY.Impact_Category_High;
    } else if (impactScore > 4 && impactScore <= 5) {
      impactLevel = constant.IMPACT_CATEGORY.Impact_Category_VeryHigh;
    }

    levelData.normalizedChangeIntensity = normalizedChangeIntensity;
    levelData.impactScore = impactScore
    levelData.impactLevel = impactLevel;
    levelData.minRawChangeIntensity = minIntensity;
    levelData.maxRawChangeIntensity = maxIntensity;

    const zSignificance = standardDeviation === 0 ? 0 : (levelData.significance - mean) / standardDeviation;
    levelData.zSignificance = zSignificance;
    levelData.priorityScore = levelData.normalizedChangeIntensity + ((zSignificance / 3) * (1 - levelData.normalizedChangeIntensity))

  }
  return data;
}

const mapInfluenceScore = async (score) => {
  const roundedScore = Math.round(score * 100) / 100;
  if (roundedScore >= 1 && roundedScore <= 1.67) {
    return constant.IMPACT_CATEGORY.Impact_Category_Low;
  } else if (roundedScore >= 1.68 && roundedScore <= 2.33) {
    return constant.IMPACT_CATEGORY.Impact_Category_Medium;
  } else if (roundedScore >= 2.34 && roundedScore <= 3) {
    return constant.IMPACT_CATEGORY.Impact_Category_High;
  }
};

const calculateMidpoint = async (employeeRange) => {
  if (employeeRange.includes("+")) {
    return 5001;
  }
  const [lower, upper] = employeeRange.split('-').map(num => parseInt(num.trim(), 10));
  return (lower + upper) / 2;
}


module.exports.getNeedAttentionStakeholderForProject = async (
  id,
  level,
  period,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getNeedAttentionStakeholderProject',
      id,
      level,
    })
    const [resultArray] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getinsightstakeholders',
      {
        ID: id,
        Level: level,
        period
      }
    )

     if (!resultArray.length) {
       return null
     }

   
    const outputArr = await calculateStakeholderChangeIntensitiesAndPriorityScore(resultArray)
    
    const top5Stakeholders = await getTop5Stakeholders(outputArr)
    
    await updateCICommPerception1(top5Stakeholders, id, level, period, ctx)
    const minMaxObj = await findMinMaxValues(outputArr)
    const finalResult = getMostImpactedSubCategory(top5Stakeholders, minMaxObj)

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getNeedAttentionStakeholderProject',
      id,
      level,
    })
    return finalResult
  } catch (error) {
    error.message =
      '{funcname:getNeedAttentionStakeholderProject,message:' + stringify(error) + '}'
    throw error
  }
}

const updateCICommPerception1 = async (result, id, level, period, ctx) => {
  const [responseArray] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_get_perception_l4',
    {
      id,
      level,
      shgLevel: 4,
      period
    }
  )

  if (!responseArray.length) {
    result.forEach(item => {
      item.perception = null;
      item.totalCi = 0;
      item.totalComm = 0;

      delete item.rawChangeIntensity;
      delete item.perceptionCount;
      delete item.multiplicationFactor;
      delete item.normalizedChangeIntensity;
      delete item.significance;
      delete item.zSignificance;
      delete item.priorityScore;
    });
    return result;
  }

  responseArray.forEach(dbItem => {
    const item = result.find(item => item.id === dbItem.id);
    if (item) {
      item.perception = dbItem.perception_of_change;
      item.totalCi = dbItem.ciCount;
      item.totalComm = dbItem.commCount;

      delete item.rawChangeIntensity
      delete item.perceptionCount
      delete item.multiplicationFactor
      delete item.normalizedChangeIntensity
      delete item.significance
      delete item.zSignificance
      delete item.priorityScore
    }
  });
  return result;
}

const getTop5Stakeholders = async (stakeholders) => {
  return stakeholders
    .sort((a, b) => {
      if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
      if (b.multiplicationFactor !== a.multiplicationFactor) return b.multiplicationFactor - a.multiplicationFactor;
      return a.name.localeCompare(b.name);
    })
    .slice(0, 5);
};


const calculateStakeholderChangeIntensitiesAndPriorityScore = async (result) => {
  const getShgObj = {};
  result.forEach(record => {
    const key = `${record.StakeholderID}`;

    if (!getShgObj[key]) {
      getShgObj[key] = {
        totalAvg: 0,
        name: record.StakeholderGroupName,
        influenceLevel: record.InfluenceLevel,
        estimateNoOfEmp: record.EstimateNoOfEmployees,
        involvement: record.Involvement,
        subCategories: {
          "Employee experience": 0,
          Leadership: 0,
          "Culture and behavior": 0,
          "Learning and skilling": 0,
          "Inclusion and diversity": 0,
          "Operating model": 0,
          "Process and procedures": 0,
          "Organizational design": 0,
          "Roles and responsibilities": 0,
          "Ways of working": 0,
          Governance: 0,
          Sustainability: 0,
          "Data and analytics": 0,
          "Insights and reporting": 0,
          Security: 0,
          "Systems and platforms": 0,
          "Tools and templates": 0,
        },
      };
    }

    const shgData = getShgObj[key];
    const PPTavg = (record.People + record.Process + record.Technology) / 3;
    shgData.totalAvg += PPTavg;

    shgData.subCategories["Employee experience"] += record.EmployeeExperience
    shgData.subCategories.Leadership += record.Leadership
    shgData.subCategories["Culture and behavior"] += record.CultureBehaviorChange
    shgData.subCategories["Learning and skilling"] += record.LearningSkilling
    shgData.subCategories["Inclusion and diversity"] += record.IDE
    shgData.subCategories["Operating model"] += record.OpModel
    shgData.subCategories["Process and procedures"] += record.ProcessProcedures
    shgData.subCategories["Organizational design"] += record.OrgDesign
    shgData.subCategories["Roles and responsibilities"] += record.RolesResponsibilities
    shgData.subCategories["Ways of working"] += record.WorkingWays
    shgData.subCategories.Governance += record.Governance
    shgData.subCategories.Sustainability += record.Sustainability
    shgData.subCategories["Data and analytics"] += record.DataAnalytics
    shgData.subCategories["Insights and reporting"] += record.InsightsReporting
    shgData.subCategories.Security += record.Security
    shgData.subCategories["Systems and platforms"] += record.SystemPlatform
    shgData.subCategories["Tools and templates"] += record.ToolsTemplate

  });

  // const outputArr = Object.keys(getShgObj).map(key => {
  const outputArr = await Promise.all(Object.keys(getShgObj).map(async (key) => {
    const shgData = getShgObj[key];
    let multiplicationFactor;
    const empRange = shgData.estimateNoOfEmp;
    if (empRange === 'TBD') {
      multiplicationFactor = 4;
    } else if (empRange === '5001+') {
      multiplicationFactor = 7;
    } else {
      multiplicationFactor = await getMultiplyingFactor(empRange.split('-')[0]);
    }
    const significance = (constant.getScoreValue[shgData.influenceLevel] * multiplicationFactor) / 21;

    return {
      id: key,
      name: shgData.name,
      rawChangeIntensity: shgData.totalAvg,
      estimateNoOfEmployees: shgData.estimateNoOfEmp === "TBD" ? "101-500" : shgData.estimateNoOfEmp,
      influence: shgData.influenceLevel,
      involvement: shgData.involvement,
      multiplicationFactor,
      significance,
      subCategories: shgData.subCategories,
    };
  }));

  const rawChangeIntensities = outputArr.map(stakeholder => stakeholder.rawChangeIntensity);
  const [lowest, highest] = [Math.min(...rawChangeIntensities), Math.max(...rawChangeIntensities)];

  for (const stakeholder of outputArr) {
    stakeholder.normalizedChangeIntensity = highest === lowest
      ? 0
      : (stakeholder.rawChangeIntensity - lowest) / (highest - lowest);
    const impactScore = stakeholder.normalizedChangeIntensity * 5;
    let impactLevel;
    switch (true) {
      case impactScore === 0:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_NoImpact;
        break;
      case impactScore > 0 && impactScore <= 1:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_VeryLow;
        break;
      case impactScore > 1 && impactScore <= 2:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_Low;
        break;
      case impactScore > 2 && impactScore <= 3:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_Medium;
        break;
      case impactScore > 3 && impactScore <= 4:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_High;
        break;
      case impactScore > 4 && impactScore <= 5:
        impactLevel = constant.IMPACT_CATEGORY.Impact_Category_VeryHigh;
        break;
    }

    stakeholder.impactScore = impactScore
    stakeholder.impactLevel = impactLevel;
  }

  let sumSignificance = 0;
  outputArr.forEach(stakeholder => {
    sumSignificance += stakeholder.significance;
  });
  const mean = sumSignificance / outputArr.length;
  const variance = outputArr.reduce((acc, stakeholder) => {
    return acc + Math.pow(stakeholder.significance - mean, 2);
  }, 0) / outputArr.length;
  const standardDeviation = Math.sqrt(variance);

  outputArr.forEach(stakeholder => {
    const zSignificance = standardDeviation === 0 ? 0 : (stakeholder.significance - mean) / standardDeviation;
    stakeholder.zSignificance = zSignificance;
    stakeholder.priorityScore = stakeholder.normalizedChangeIntensity + ((zSignificance / 3) * (1 - stakeholder.normalizedChangeIntensity))
  });

  return outputArr;
}

const truncateToDecimalPlaces = async (num, decimalPlaces) => {
  const factor = Math.pow(10, decimalPlaces);
  return Math.floor(num * factor) / factor;
}

/**
 * -------WIDGET :: STAKEHOLDER NEEDS ATTENTION ENDS--------
*/