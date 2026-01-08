const {
  MOST_CI_MONTH,
  callStoredProcedure,
  webjobAppInsightLogger,
  stringify,
  callStoredProcedureMsSQL,
} = require('@cp/common')


const {
  mostImpactedStakeholderGroupV2,
  highestChangeImpactCurrentMonthV2,
} = require('@cp/common')
const mssqlDB = require('../../config/mssqldatabase');

const {
  estimateMultiFactor,
  HIGHEST_RANGE,
  empSizeRange,
  TBD,
} = require('../../config/constant')
const { sortResultsByName ,getMultiplyingFactor} = require('../../utils/utils')
module.exports.getHighestChangeImpactCurrentMonthV2 = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getHighestChangeImpactCurrentMonthV2',
      id,
      level,
    })

    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_calculateciriskaverage',
      {
        id,
        level,
      }
    )
    if (!result.length) {
      return null
    }
    
    const groupedData = result.reduce((result, item) => {
      // Check if 'stakeholderIds' exists
      if (item.stakeholder_ids) {
        if (!result.stakeholder_ids) {
          result.stakeholder_ids = [];
        }
        result.stakeholder_ids.push(item);
      }
      // Check if 'projectId' exists
      else if (item.ProjectId) {
        if (!result.ProjectId) {
          result.ProjectId = [];
        }
        result.ProjectId.push(item);
      }
    
      return result;
    }, {});

    const data = [{ciJSON: JSON.stringify(groupedData.ProjectId)}, {impactedShgJSON: JSON.stringify(groupedData.stakeholder_ids)}]
    const maxImpactedCIList = highestChangeImpactCurrentMonthV2(data)

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getHighestChangeImpactCurrentMonthV2',
      id,
      level,
      Label: maxImpactedCIList
        ? maxImpactedCIList.map((item) => item.Label).join(',')
        : null,
    })
    const maxImpactedCILists =
      maxImpactedCIList?.length > 1
        ? sortResultsByName(maxImpactedCIList)
        : maxImpactedCIList
    return maxImpactedCILists
      ? {
          id: maxImpactedCILists[0].id,
          name: maxImpactedCILists[0].Label,
          projectId: maxImpactedCILists[0].projectId,
        }
      : null
  } catch (error) {
    error.message =
      '{funcname:getHighestChangeImpactCurrentMonthV2,message:' +
      stringify(error) +
      '}'
    throw error
  }
}

module.exports.getHighestChangeImpactCurrentMonthV3 = async (
  id,
  level,
  period,
  mssqlDB,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getHighestChangeImpactCurrentMonthV3',
      id,
      level,
    })
    const request = await mssqlDB.getRequest();
    const result = await callStoredProcedureMsSQL(
      ctx,
      request,
      'usp_calculateciriskaverage',
      {
        id,
        level,
        period,
      }
    )
     
    if (!result.recordsets || result.recordsets.length === 0) {
      return null;
    }

    const maxImpactedCIList = await highestChangeImpactCurrentMonthV3(result.recordsets)
 
    webjobAppInsightLogger.trackTrace({
      message: 'Completed getHighestChangeImpactCurrentMonthV3',
      id,
      level,
      Label: maxImpactedCIList
        ? maxImpactedCIList.slice(0, 5).map((item) => item.Label).join(',')
        : null,
    })

    return maxImpactedCIList  && maxImpactedCIList.length > 0
      ? maxImpactedCIList.map((item) => ({
        id: item.id,
        name: item.title,
        projectId: item.projectId,
        impactScore :item.avgCiScore,
        impactCategory : item.avgCiCategory,
        finalScore: item.finalScore,
        riskScore : item.riskScore,
        riskCategory : item.riskCategory,
        impactStakeholderGroups : item.impactStakeholderGroups,
        estimatedNoOfEmployees :  item.estimatedNoofEmployees,
        plannedCommunicationCount : item.plannedCommunicationCount,
        assignedInterventionsCount : item.assignedInterventionsCount,
        mostImpactedSubCategory : item.mostImpactedSubCategory

      }))
      : null
  } catch (error) {
    error.message =
      '{funcname:getHighestChangeImpactCurrentMonthV3,message:' +
      stringify(error) +
      '}'
    throw error
  }
}


const highestChangeImpactCurrentMonthV3 = async (result) => {
 
  const ciResultSet = result[0];
  const shgResultSet = result[1];
  const commsResultSet = result[2];
  const interventionResultSet = result[3];
  const subcatgeriousResultSet = result[4];

 
  if (!ciResultSet || !shgResultSet || !commsResultSet || !interventionResultSet || !subcatgeriousResultSet) return null;

  // Step 1: Calculate the multiplying factor for each change impact
  const multiplyingfactor =  await findMultiplyingFactor(shgResultSet);

  
  // Step 2: Initialize an array to store the calculated scores for each change impact
  const changeImpactScores = [];

  // Step 3: Iterate through each change impact and calculate the final score
  ciResultSet.forEach((data) => {
    const datafromgetstakeholder = multiplyingfactor.find(
      (item) => item.changeimpactid === data.change_impact_id
    );

    const matchingShg = shgResultSet.find(
      (shg) => shg.changeimpactid === data.change_impact_id
    );

    const matchingComms = commsResultSet.find(
      (comms) => comms.changeimpactid === data.change_impact_id
    );

    const matchingInterventionCount = interventionResultSet.find(
      (intervention) => intervention.changeimpactid === data.change_impact_id
    );

    const matchingsubcatgeriousCount = subcatgeriousResultSet.find(
      (subcatdata) => subcatdata.changeimpactid === data.change_impact_id
    );
    

    if (datafromgetstakeholder && matchingShg) {
      // Calculate the final score (product of CI score, risk score, and multiplying factor)
      const finalScore = datafromgetstakeholder.multiplying_factor * data.risk_avg_prod;
      
      // Push the calculated score into the results array
      changeImpactScores.push({
        id: data.change_impact_id,
        title: data.title,
        projectId: data.ProjectId,
        avgCiScore : data.pptavg,
        avgCiCategory :data.pptavg_category,
        finalScore: finalScore ?? 0,
        riskScore : data.risk_avg_prod,
        riskCategory: data.risk_category,
        impactStakeholderGroups : matchingShg?.stakeholders_count ?? 0,
        estimatedNoofEmployees : datafromgetstakeholder?.estimatedNoOfEmployees ?? 0,
        plannedCommunicationCount : matchingComms?.comms_count ?? 0,
        assignedInterventionsCount : matchingInterventionCount?.intervention_count ?? 0,
        employeeExperience : matchingsubcatgeriousCount?.employeeExperience ?? 0,
        leadership : matchingsubcatgeriousCount?.leadership ?? 0,
        cultureBehaviourChange : matchingsubcatgeriousCount?.cultureBehaviourChange ?? 0,
        learningOrSkilling : matchingsubcatgeriousCount?.learningOrSkilling ?? 0,
        ide : matchingsubcatgeriousCount?.ide ?? 0,
        opModel : matchingsubcatgeriousCount?.opModel ?? 0,
        processAndProcedures : matchingsubcatgeriousCount?.processAndProcedures ?? 0,
        orgDesign : matchingsubcatgeriousCount?.orgDesign ?? 0,
        rolesAndResponsibilities : matchingsubcatgeriousCount?.rolesAndResponsibilities ?? 0,
        waysOfWorking: matchingsubcatgeriousCount?.waysOfWorking ?? 0,
        governance : matchingsubcatgeriousCount?.governance ?? 0,
        sustainability : matchingsubcatgeriousCount?.sustainability ?? 0,
        dataAndAnalytics : matchingsubcatgeriousCount?.dataAndAnalytics ?? 0,
        insightsAndReporting : matchingsubcatgeriousCount?.insightsAndReporting ?? 0,
        security : matchingsubcatgeriousCount?.security ?? 0,
        systemsAndPlatforms : matchingsubcatgeriousCount?.systemsAndPlatforms ?? 0,
        toolsAndTemplates : matchingsubcatgeriousCount?.toolsAndTemplates ?? 0,

      });
    }
  });

  const subCategoryImportance = {
    "Leadership": 2.6,
    "Culture and behavior": 2.5,
    "Roles and responsibilities": 2.4,
    "Learning and skilling": 2.3,
    "Operating model": 2.2,
    "Systems and platforms": 2.1,
    "Ways of working": 2.0,
    "Organizational design": 1.9,
    "Employee experience": 1.8,
    "Process and procedures": 1.7,
    "Governance": 1.6,
    "Security": 1.5,
    "Data and analytics": 1.4,
    "Insights and reporting": 1.3,
    "Inclusion and diversity": 1.2,
    "Sustainability": 1.1,
    "Tools and templates": 1.0
  };

  
  // Step 5: Get the top 5 change impacts with the highest final scores and tie breaker Scenario
  const top5ChangeImpacts = changeImpactScores.sort((a, b) => {
    if (b.finalScore !== a.finalScore) {
      return b.finalScore - a.finalScore
    }
    return a.title.localeCompare(b.title)
  })
  .slice(0, 5)

  top5ChangeImpacts.forEach((item) => {
    const subCategories =[
      {name: "Employee experience", value: item.employeeExperience},
      {name: "Leadership", value: item.leadership},
      {name: "Culture and behavior", value: item.cultureBehaviourChange},
      {name: "Learning and skilling", value: item.learningOrSkilling},
      {name: "Inclusion and diversity", value: item.ide},
      {name: "Operating model", value: item.opModel},
      {name: "Process and procedures", value: item.processAndProcedures},
      {name: "Organizational design", value: item.orgDesign},
      {name: "Roles and responsibilities", value: item.rolesAndResponsibilities},
      {name: "Ways of working", value: item.waysOfWorking},
      {name: "Governance", value: item.governance},
      {name: "Sustainability", value: item.sustainability},
      {name: "Data and analytics", value: item.dataAndAnalytics},
      {name: "Insights and reporting", value: item.insightsAndReporting},
      {name: "Security", value: item.security},
      {name: "Systems and platforms", value: item.systemsAndPlatforms},
      {name: "Tools and templates", value: item.toolsAndTemplates}
      
      
    ];

     subCategories.sort((a, b) => {
      if(b.value !== a.value) {
        return b.value - a.value
      }
      
      return  subCategoryImportance[`${b.name}`] - subCategoryImportance[`${a.name}`]
    })

 
    item.mostImpactedSubCategory = subCategories[0].name;
   
  });

  return top5ChangeImpacts;
};





const findMultiplyingFactor =   async (recordset) => {
  try {
    const employeerange = recordset;
    const result = [];
    //employeerange.forEach((element) => {
      for (const element of employeerange) {
     // let newStakeholdersImpacted = element.stakeholders_impacted;

      const employeeElements = element.stakeholders_impacted.split(',')
      
     
      const midpoint = await getEstNoOfEmployees(employeeElements);
      
       result.push({
        changeimpactid: element.changeimpactid,
        estimatedNoOfEmployees : midpoint.estimateNoOfEmployees,
        multiplying_factor: midpoint.multiplicationFactor
      })

    };
    return result;
  } catch (err) {
    err.message =
    "{funcname:findMultiplyingFactor,message:" + stringify(err) + "}";
  throw err;
  }
};

const getEstNoOfEmployees = async(input) => {
  let midpointsum = 0;
   for (const element of input){
     if(element === '5001+'){
       midpointsum += 5001;
     }else if(element === 'TBD'){
      midpointsum += 300.5
     }else{
      const [lower,upper] =element.split('-').map(Number)
        midpointsum += (lower+upper)/2
     }
   }
   let estimateNoOfEmployees;
   let multiplicationFactor;
   switch (true) {
    case (midpointsum >= 1 && midpointsum <= 10):
      estimateNoOfEmployees = '1-10';
      multiplicationFactor = 1;
      break;
    case (midpointsum >= 11 && midpointsum <= 50):
      estimateNoOfEmployees = '11-50';
      multiplicationFactor = 2;
      break;
    case (midpointsum >= 51 && midpointsum <= 100):
      estimateNoOfEmployees = '51-100';
      multiplicationFactor = 3;
      break;
    case (midpointsum >= 101 && midpointsum <= 500):
      estimateNoOfEmployees = '101-500';
      multiplicationFactor = 4;
      break;
    case (midpointsum >= 501 && midpointsum <= 2000):
      estimateNoOfEmployees = '501-2000';
      multiplicationFactor = 5;
      break;
    case (midpointsum >= 2001 && midpointsum <= 5000):
      estimateNoOfEmployees = '2001-5000';
      multiplicationFactor = 6;
      break;
    case (midpointsum >= 5001):
      estimateNoOfEmployees = '5001+';
      multiplicationFactor = 7;
      break;
  }

  return {estimateNoOfEmployees, multiplicationFactor};

}




module.exports.getMostImpactedStakeholderGroupV2 = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    webjobAppInsightLogger.trackTrace({
      message: 'Started getMostImpactedStakeholderGroupV2',
      id,
      level,
    })

    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getciperceptioninsight',
      {
        ID: id,
        Level: level,
      }
    )
    if (!result.length) {
      return null
    }

    const highestAvg = mostImpactedStakeholderGroupV2(result, level)

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getMostImpactedStakeholderGroupV2',
      id,
      level,
      highestAvg: highestAvg.Label,
    })

    return highestAvg
  } catch (error) {
    error.message =
      '{funcname:getMostImpactedStakeholderGroupV2,message:' +
      stringify(error) +
      '}'
    throw error
  }
}

module.exports.getMostImpactedCategoryCurrentMonthV2 = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    const COUNT_OF_IMPACTS = 'Count of impacts per category'

    webjobAppInsightLogger.trackTrace({
      message: 'Started getMostImpactedCategoryCurrentMonthV2',
      id,
      level,
    })

    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_mostcicurrentmonth',
      {
        ids: id,
        level,
      }
    )

    if (result[0][COUNT_OF_IMPACTS] !== 0) {
      result[0].name = result[0][MOST_CI_MONTH]
    }

    result[0].count = result[0][COUNT_OF_IMPACTS]
    delete result[0][COUNT_OF_IMPACTS]
    delete result[0][MOST_CI_MONTH]

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getMostImpactedCategoryCurrentMonthV2',
      id,
      level,
    })
    return result[0].count == 0 ? null : result[0]
  } catch (error) {
    error.message =
      '{funcname:getMostImpactedCategoryCurrentMonthV2,message:' +
      stringify(error) +
      '}'
    throw error
  }
}

module.exports.getMostImpactedStakeholderGroupV3 = async (
  id,
  level,
  sequelize,
  ctx = ''
) => {
  try {
    const [result] = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getciperceptioninsight',
      {
        ID: id,
        Level: level,
      }
    )
    if (!result.length) {
      return null
    }

    const highestAvg = Math.max(...result.map((item) => item.totalSum))
    const highestScoreObjects = result.filter(
      (item) => item.totalSum === highestAvg
    )
    return highestScoreObjects.length == 1
      ? { id: highestScoreObjects[0]?.id, name: highestScoreObjects[0]?.name }
      : filterBasedOnEmpRange(highestScoreObjects)
  } catch (error) {
    error.message =
      '{funcname:getMostImpactedStakeholderGroupV3,message:' +
      stringify(error) +
      '}'
    throw error
  }
}

const filterBasedOnEmpRange = (data) => {
  data.forEach((obj) => {
    obj.maxVal =
      estimateMultiFactor[
        calcMidPointOfEstimateNoOfEmployees(obj.estimateNoOfEmployees)
      ] * obj.ciCount
  })

  const maxEmpRange = Math.max(...data.map((obj) => obj.maxVal))
  let result = data.filter((obj) => obj.maxVal === maxEmpRange)
  result = result?.length > 1 ? sortResultsByName(result) : result
  return { id: result[0].id, name: result[0].name }
}

const calcMidPointOfEstimateNoOfEmployees = (input) => {
  // Split the input string by comma
  const groups = input.split(';')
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

  const range = empSizeRange.find(
    (range) => sum >= range.min && sum <= range.max
  )

  // return range ? range.label : sum >= 5001 ? HIGHEST_RANGE : '0'

  let result

  if (range) {
    result = range.label
  } else if (sum >= 5001) {
    result = HIGHEST_RANGE
  } else {
    result = '0'
  }

  return result
}
