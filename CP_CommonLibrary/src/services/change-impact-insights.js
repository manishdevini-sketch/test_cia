const constant = require('../enum/constant');
const { callStoredProcedure } = require('../db-utils/call-stored-procedure');
const { webjobAppInsightLogger } = require('../webjobAppInsightLogger');
const { stringify, calculateImpactLevel,getMultiplyingFactor } = require("./utils/utils");

module.exports.highestChangeImpactCurrentMonth = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started highestChangeImpactCurrentMonth',
      id,
      level,
    });

    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_calculateciriskaverage',
      {
        id,
        level,
      }
    );
    if (!result.length) {
      return null;
    }
    const ciResultSet = JSON.parse(result[0].ciJSON);
    const shgResultSet = JSON.parse(result[1].impactedShgJSON);
    if (!ciResultSet) return null;
    else {
      if (!shgResultSet) return null;
      let maximpact = 0;
      let maxImpactedCIList = [];
      const multiplyingfactor =  findMultiplyingFactor(shgResultSet);
      ciResultSet.forEach((data) => {
        const datafromgetstakeholder = multiplyingfactor.find(
          (item) => item.changeimpactid === data.change_impact_id
        );
        if (datafromgetstakeholder) {
          const calculatedimpact =
            datafromgetstakeholder.multiplying_factor * data.risk_avg_prod;
          if (calculatedimpact == maximpact) {
            maximpact = calculatedimpact;
            maxImpactedCIList.push({
              Label: data.title,
            });
          } else if (calculatedimpact > maximpact) {
            maximpact = calculatedimpact;
            maxImpactedCIList = [];
            maxImpactedCIList.push({
              Label: data.title,
            });
          }
        }
      });

      webjobAppInsightLogger.trackTrace({
        message: 'Completed highestChangeImpactCurrentMonth',
        id,
        level,
        Label: maxImpactedCIList.map((item) => item.Label).join(','),
      });

      return { Label: maxImpactedCIList[0].Label };
    }
  } catch (error) {
    error.message =
    "{funcname:highestChangeImpactCurrentMonth,message:" + stringify(error) + "}";
  throw error;
  }
};




const findMultiplyingFactor =  (recordset) => {
  try {
    const employeerange = recordset;
    const result = [];
    employeerange.forEach((element) => {
      let newStakeholdersImpacted = element.stakeholders_impacted;
      const uniqueElements = [
        ...new Set(element.stakeholders_impacted.split(',')),
      ];

      if (element.stakeholders_impacted.includes(constant.TBD)) {
        newStakeholdersImpacted = element.stakeholders_impacted.replace(
          /TBD/g,
          ''
        );
      }

      if (newStakeholdersImpacted.includes(constant.HIGHEST_RANGE)) {
        result.push({
          changeimpactid: element.changeimpactid,
          multiplying_factor: 7,
        });
      } else if (uniqueElements.length === 1 && uniqueElements[0] === 'TBD') {
        result.push({
          changeimpactid: element.changeimpactid,
          multiplying_factor: 4,
        });
      } else {
        let max = 0;
        const shiArr = newStakeholdersImpacted
          .split(',')
          .filter((item) => item);
        for (const shiVal of shiArr) {
          const shiArr = shiVal.split('-');
          let avg = (parseInt(shiArr[0]) + parseInt(shiArr[1]))/2
          max += avg;
        }

        result.push({
          changeimpactid: element.changeimpactid,
          multiplying_factor: getMultiplyingFactor(max),
        });
      }
    });
    return result;
  } catch (err) {
    err.message =
    "{funcname:findMultiplyingFactor,message:" + stringify(err) + "}";
  throw err;
  }
};


module.exports.mostImpactedCategoryCurrentMonth = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    const COUNT_OF_IMPACTS = 'Count of impacts per category';

    webjobAppInsightLogger.trackTrace({
      message: 'Started mostImpactedCategoryCurrentMonth',
      id,
      level,
    });

    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_mostcicurrentmonth',
      {
        ids: id,
        level,
      }
    );
    if (result[0][COUNT_OF_IMPACTS] !== 0) {
      result[0].label = result[0][constant.MOST_CI_MONTH];
    }

    result[0].count = result[0][COUNT_OF_IMPACTS];
    delete result[0][COUNT_OF_IMPACTS];
    delete result[0][constant.MOST_CI_MONTH];

    webjobAppInsightLogger.trackTrace({
      message: 'Completed mostImpactedCategoryCurrentMonth',
      id,
      level,
    });
    return result[0].count == 0 ? null : result[0];
  } catch (error) {
    error.message =
    "{funcname:mostImpactedCategoryCurrentMonth,message:" + stringify(error) + "}";
    throw error;
  }
};

module.exports.mostImpactedStakeholderGroup = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started mostImpactedStakeholderGroup',
      id,
      level,
    });

    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getciperceptioninsight',
      {
        ID: id,
        Level: level,
      }
    );
    if (!result.length) {
      return null;
    }

    const getShgObj = {};
    const projectIdSet = new Set();
    const shgMap = new Map();
    const shgPerceptionCountObj = {};

    for (const record of result) {
      const avg = (record.people + record.process + record.technology) / 3;
      const key =
        level === constant.Ids_Level_Program
          ? `${record.project_id}-${record.stakeholder_id}`
          : `${record.stakeholder_id}`;
      if (shgPerceptionCountObj[`${record.stakeholder_id}`]) {
        ++shgPerceptionCountObj[`${record.stakeholder_id}`][
          `${record.perception_of_change}`
        ];
      } else {
        shgPerceptionCountObj[`${record.stakeholder_id}`] = {
          Neutral:
            record.perception_of_change ===
            constant.Perception_Of_Change_Neutral
              ? 1
              : 0,
          Positive:
            record.perception_of_change ===
            constant.Perception_Of_Change_Positive
              ? 1
              : 0,
          Negative:
            record.perception_of_change ===
            constant.Perception_Of_Change_Negative
              ? 1
              : 0,
          TBD:
            record.perception_of_change === constant.Perception_Of_Change_TBD
              ? 1
              : 0,
        };
      }
      if (getShgObj[key]) {
        getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg;
        getShgObj[key].count = getShgObj[key].count + 1;
      } else {
        projectIdSet.add(record.project_id);
        shgMap.set(record.stakeholder_id, record.stakeholder_group_name);
        getShgObj[key] = {
          totalAvg: avg,
          count: 1,
          name: record.stakeholder_group_name,
        };
      }
    }
    const outputArr = [];
    if (level === constant.Ids_Level_Program) {
      for (const [key, value] of shgMap) {
        let totVal = 0;
        for (const project of Array.from(projectIdSet)) {
          if (getShgObj[`${project}-${key}`]) {
            totVal +=
              getShgObj[`${project}-${key}`].totalAvg /
              getShgObj[`${project}-${key}`].count;
          }
        }
        outputArr.push({
          stakeHolderName: value,
          stakeHolderAverage: totVal / Array.from(projectIdSet).length,
        });
      }
    } else {
      for (const [key, value] of shgMap) {
        outputArr.push({
          stakeHolderName: value,
          stakeHolderAverage: getShgObj[key].totalAvg / getShgObj[key].count,
        });
      }
    }
    const highestAvg = outputArr.reduce((accumulator, currentValue) => {
      return accumulator.stakeHolderAverage > currentValue.stakeHolderAverage
        ? accumulator
        : currentValue;
    });
    highestAvg.label = highestAvg.stakeHolderName;
    delete highestAvg.stakeHolderName;
    delete highestAvg.stakeHolderAverage;

    webjobAppInsightLogger.trackTrace({
      message: 'Completed mostImpactedStakeholderGroup',
      id,
      level,
      highestAvg: highestAvg.Label,
    });

    return highestAvg;
  } catch (error) {
    error.message =
    "{funcname:mostImpactedStakeholderGroup,message:" + stringify(error) + "}";
    throw error;
  }
};

module.exports.mostImpactedStakeholderGroupV2=(result,level)=> {
  const getShgObj = {}
  const projectIdSet = new Set()
  const shgMap = new Map()
  const shgPerceptionCountObj = {}

  for (const record of result) {
    const avg = (record.people + record.process + record.technology) / 3
    const key = record.stakeholder_id
    if (shgPerceptionCountObj[`${record.stakeholder_id}`]) {
      ++shgPerceptionCountObj[`${record.stakeholder_id}`][
        `${record.perception_of_change}`
      ]
    } else {
      shgPerceptionCountObj[`${record.stakeholder_id}`] = {
        Neutral:
          record.perception_of_change ===
          constant.Perception_Of_Change_Neutral
            ? 1
            : 0,
        Positive:
          record.perception_of_change ===
          constant.Perception_Of_Change_Positive
            ? 1
            : 0,
        Negative:
          record.perception_of_change ===
          constant.Perception_Of_Change_Negative
            ? 1
            : 0,
        TBD:
          record.perception_of_change === constant.Perception_Of_Change_TBD
            ? 1
            : 0,
      }
    }
    if (getShgObj[key]) {
      getShgObj[key].totalAvg = getShgObj[key].totalAvg + avg
      getShgObj[key].count = getShgObj[key].count + 1
    } else {
      projectIdSet.add(record.project_id)
      shgMap.set(record.stakeholder_id, record.stakeholder_group_name)
      getShgObj[key] = {
        totalAvg: avg,
        count: 1,
        name: record.stakeholder_group_name,
      }
    }
  }
  const outputArr = []
  if (level === constant.Ids_Level_Program) {
    for (const [key, value] of shgMap) {
      let totVal = 0
      for (const project of Array.from(projectIdSet)) {
        if (getShgObj[`${key}`]) {
          totVal +=
            getShgObj[`${key}`].totalAvg /
            getShgObj[`${key}`].count
        }
      }
      outputArr.push({
        stakeholderId: key,
        stakeHolderName: value,
        stakeHolderAverage: totVal / Array.from(projectIdSet).length,
      })
    }
  } else {
    for (const [key, value] of shgMap) {
      outputArr.push({
        stakeholderId: key,
        stakeHolderName: value,
        stakeHolderAverage: getShgObj[key].totalAvg / getShgObj[key].count,
      })
    }
  }
  const highestAvg = outputArr.reduce((accumulator, currentValue) => {
    return accumulator.stakeHolderAverage > currentValue.stakeHolderAverage
      ? accumulator
      : currentValue
  })
  highestAvg.id = highestAvg.stakeholderId
  highestAvg.name = highestAvg.stakeHolderName
  delete highestAvg.stakeholderId
  delete highestAvg.stakeHolderName
  delete highestAvg.stakeHolderAverage
  return highestAvg
}

module.exports.getStakeholderGroupByPerception=(recordSet) => {
  const obj = {}
  const res = {}
  for (const record of recordSet[0]) {
    if (obj[record.PerceptionOfChange]) {
      if (obj[record.PerceptionOfChange] < record.Count) {
        obj[record.PerceptionOfChange] = record.Count
      }
    } else {
      obj[record.PerceptionOfChange] = record.Count
    }
  }

  for (const key in obj) {
    if (key !== 'TBD') {
      const camelCaseKey = toCamelCase(key)
      obj[camelCaseKey] = obj[key]
      delete obj[key]
    }
  }

  const updatedFieldName = recordSet[0].map((obj) => {
    const newObj = {}
    for (const key in obj) {
      newObj[toCamelCase(key)] = obj[key]
    }
    return newObj
  })

  res.perceptionDetails = updatedFieldName
  res.maxCount = obj
  const perceptionOfChangeArr = [
    constant.Perception_Of_Change_negative,
      constant.Perception_Of_Change_neutral,
      constant.Perception_Of_Change_positive,
      constant.Perception_Of_Change_TBD,
  ]

  if (Object.keys(res.maxCount).length !== 0) {
    const resultPerceptionArr = Object.keys(res.maxCount)
    const missingPerception = perceptionOfChangeArr.filter(
      (el) => resultPerceptionArr.indexOf(el) == -1
    )
    missingPerception.forEach((element) => {
      res.maxCount[element] = 0
    })
  }
  return res
}

const toCamelCase = (str) => {
  return str
    .replace(/(?:^\w|[A-Z]|\b\w)/g, function (word, index) {
      return index === 0 ? word.toLowerCase() : word.toUpperCase();
    })
    .replace(/\s+/g, '');
};

/**
 * This function is to get the overall CI score for Graph
 * @param {*} responseSet  It contains the response set from the stored procedure
 * @returns  It returs the overall CI score based on the filters selected   
 */
module.exports.getOverallCIScore=(responseSet) =>{
  const peopleImpactLevel = calculateImpactLevel(responseSet[0][0].people_average)
  const processImpactLevel = calculateImpactLevel(responseSet[0][0].process_average)
  const technologyImpactLevel = calculateImpactLevel(
    responseSet[0][0].technology_average
  )

  const peoplePercentage =
    responseSet[0][0].totalCICount === 0
      ? null
      : (responseSet[0][0].people_count / responseSet[0][0].totalCICount) * 100
  const processPercentage =
    responseSet[0][0].totalCICount === 0
      ? null
      : (responseSet[0][0].process_count / responseSet[0][0].totalCICount) * 100
  const technologyPercentage =
    responseSet[0][0].totalCICount === 0
      ? null
      : (responseSet[0][0].technology_count / responseSet[0][0].totalCICount) * 100
  return {
    peopleImpactLevel,
    peoplePercentage,
    processImpactLevel,
    processPercentage,
    technologyImpactLevel,
    technologyPercentage,
  }
}


/**
 * method to get the overall CI score and category
 * @param {*} id program or project id
 * @param {*} level Level can be either PROGRAM or PROJECT
 * @returns
 */
module.exports.getChangeImpactScoreAndCategory = async (id, level, sequelize, ctx = '') => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getChangeImpactScoreAndCategory',
      id,
      level,
    });
  const res = {}
  let rs
  const [result] = await callStoredProcedure(
    ctx,
    sequelize,
    'usp_getoverallcisummarydetails',
    {
      id,
      level,
    }
  )
  if (level === constant.Ids_Level_Program) {
    rs = result
  } else if (level === constant.Ids_Level_Project) {
    rs = JSON.parse(result[0].overallCIProjectSummaryJSON)
    res.AverageCategoryScore =
      rs == null ? null : JSON.parse(result[1].peopleProcessTechnologyAvgJSON)
  }

  webjobAppInsightLogger.trackTrace({
    message: 'Completed getChangeImpactScoreAndCategory',
    id,
    level,
  });
  res.changeImpactDetails = rs
  return (res.changeImpactDetails && res.changeImpactDetails.length == 0) ||
    !res.changeImpactDetails
    ? null
    : res
  } catch (error) {
    error.message =
    "{funcname:getChangeImpactScoreAndCategory,message:" + stringify(error) + "}";
    throw error;
  }
}

module.exports.highestChangeImpactCurrentMonthV2 =  (result) => {
  const ciResultSet = JSON.parse(result[0].ciJSON);
  const shgResultSet = JSON.parse(result[1].impactedShgJSON);
  if (!ciResultSet) return null;
  else {
    if (!shgResultSet) return null;
    let maximpact = 0;
    let maxImpactedCIList = [];
    const multiplyingfactor =  findMultiplyingFactor(shgResultSet);
    ciResultSet.forEach((data) => {
      const datafromgetstakeholder = multiplyingfactor.find(
        (item) => item.changeimpactid === data.change_impact_id
      );
      if (datafromgetstakeholder) {
        const calculatedimpact =
          datafromgetstakeholder.multiplying_factor * data.risk_avg_prod;
        if (calculatedimpact == maximpact) {
          maximpact = calculatedimpact;
          maxImpactedCIList.push({
            id:data.change_impact_id,
            Label: data.title,
            projectId: data.ProjectId
          });
        } else if (calculatedimpact > maximpact) {
          maximpact = calculatedimpact;
          maxImpactedCIList = [];
          maxImpactedCIList.push({
            id:data.change_impact_id,
            Label: data.title,
            projectId: data.ProjectId
          });
        }
      }
    });


    return maxImpactedCIList;

  }
};


