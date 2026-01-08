const {
  CustomError,
  DWH,
  InternalError,
  replaceSpaces,
  callStoredProcedureMsSQL
} = require('@cp/common')
const { Sequelize } = require('sequelize')
const sequelize = require('../config/database')
const { CPDWHDATABASESCHEMA } = require('../config')
const catalog = `rndwh_cpdb_${CPDWHDATABASESCHEMA}`
const tablePrefix = `${catalog}.gold`
const constant = require('../config/constant')
const { groupBy } = require('lodash')
const mssqlDB = require('../config/mssqldatabase')

const createStakeholder = async (projectUId, payload) => {
  payload = JSON.stringify(payload)

  return await sequelize.query(
    `EXEC usp_insertlevel04data @JsonArray=:payload, @projectUId=:projectUId`,
    {
      replacements: {
        projectUId,
        payload,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )
}

const createStakeholderV2 = async (projectId, payload) => {
  payload = {
    ...payload,
    description: replaceSpaces(payload.description),
    motivations: replaceSpaces(payload.motivations),
    barriers: replaceSpaces(payload.barriers),
  }
  payload = JSON.stringify(payload)

  return await sequelize.query(
    `EXEC usp_insertlevel04data_v2 @JsonArray=:payload, @projectId=:projectId`,
    {
      replacements: {
        projectId,
        payload,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )
}

const updateStakeholder = async (projectUId, level04UId, payload) => {
  payload = JSON.stringify(payload)

  return await sequelize.query(
    `EXEC usp_updatelevel04data @JsonArray=:payload, @projectUId=:projectUId, @level04UId=:level04UId`,
    {
      replacements: {
        projectUId,
        level04UId,
        payload,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )
}

const updateStakeholderV2 = async (projectId, level04Id, payload) => {
  payload = {
    ...payload,
    description: replaceSpaces(payload.description),
    motivations: replaceSpaces(payload.motivations),
    barriers: replaceSpaces(payload.barriers),
  }
  payload = JSON.stringify(payload)

  return await sequelize.query(
    `EXEC usp_updatelevel04data_v2 @JsonArray=:payload, @projectId=:projectId, @level04Id=:level04Id`,
    {
      replacements: {
        projectId,
        level04Id,
        payload,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )
}

const getStakeholderDetails = async (level04Id, context) => {
  const clientId = context.clientUId
  return await sequelize.query(
    `EXEC usp_getlevel04details @Level04UId=:level04Id,@ClientId=:clientId`,
    {
      replacements: {
        level04Id,
        clientId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )
}

const deleteStakeholderValidation = async (context, projectUId, level04UId) => {
  
    const request = await mssqlDB.getRequest();
    const  response   = await callStoredProcedureMsSQL(
      context,
      request,
      "usp_deletestakeholdervalidation_v1",
      {
        stakeholderId: level04UId,
        projectId: projectUId,
      }
    ); 

    
   
      // Check if response or recordsets are null or empty
      if (response?.recordset?.[0]?.error) {
        console.log("Inside error handling block");
    
           const errorArray = JSON.parse(response?.recordset[0].error);
    
          // Log the parsed error details
          console.error("Parsed Error Details:", errorArray);
      
          // If the error array is valid and contains at least one error, throw a CustomError
          if (Array.isArray(errorArray) && errorArray.length > 0) {
           
            throw new CustomError(errorArray[0].message, errorArray[0].status, {
              success: false,
              error: errorArray[0].message,
            });
          }
        }

    // Check if the first recordset exists and contains valid data
    const hasUniqueAssociationJSON = response.recordsets[0]?.[0]?.hasUniqueAssociation
      ? response.recordsets[0][0].hasUniqueAssociation === "true"
      : false; // Default to false if null or undefined

    // Handle impactedChangeImpacts
    const impactedChangeImpactsJSON = Array.isArray(response.recordsets[1])
      ? response.recordsets[1]
      : []; // Default to an empty array if null or invalid

    // Handle impactedCommunications
    const impactedCommunicationsJSON = Array.isArray(response.recordsets[2])
      ? response.recordsets[2]
      : []; // Default to an empty array if null or invalid

    // Handle stakeholders
    const stakeholdersJSON = Array.isArray(response.recordsets[3])
      ? response.recordsets[3]
      : []; // Default to an empty array if null or invalid

    return {
      hasUniqueAssociation: hasUniqueAssociationJSON,
      impactedChangeImpacts: impactedChangeImpactsJSON,
      impactedCommunications: impactedCommunicationsJSON,
      stakeholders: stakeholdersJSON,
    };
 
 
};



const deleteStakeholderReassign = async (
  context,
  level04UId,
  projectUId,
  newLevel04UId
) => {
 
    const request = await mssqlDB.getRequest();
    const response = await callStoredProcedureMsSQL(
      context,
      request,
      "usp_deletestakeholderreassign_v1",
      {
        stakeholderId: level04UId,
        projectId: projectUId,
        userinfoUid: context.userInfoUId,
        newStakeholderId: newLevel04UId,
      }
    );

    if (response?.recordset?.[0]?.error) {
        console.log("Inside error handling block");
    
        
           const errorArray = JSON.parse(response?.recordset[0].error);
    
          // Log the parsed error details
          console.error("Parsed Error Details:", errorArray);
      
          // If the error array is valid and contains at least one error, throw a CustomError
          if (Array.isArray(errorArray) && errorArray.length > 0) {
            throw new CustomError(errorArray[0].message, errorArray[0].status, {
              success: false,
              error: errorArray[0].message,
            });
          }
        }


        const dbResponse =
        response.recordset[0] && response.recordset[0] != '' && response.recordset[0] != null
          ? response.recordset[0] : {}
    
     const idJSON = dbResponse?.id || null;
     const nameJSON = dbResponse?.name || null;
    
      return {
        id: idJSON,
        name: nameJSON,
      };
  
};

const deleteStakeholder = async (context, projectUId, level04UId) => {

    const request = await mssqlDB.getRequest();
    const  response = await callStoredProcedureMsSQL(
      context,
      request,
      "usp_deletestakeholder_v1",
      {
        stakeholderId: level04UId,
        projectId: projectUId,
        userinfoUid: context.userInfoUId,
      }
    );
   
    
    if (response?.recordset?.[0]?.error) {
      console.log("Inside error handling block");
  
      
         const errorArray = JSON.parse(response?.recordset[0].error);
  
        // Log the parsed error details
        console.error("Parsed Error Details:", errorArray);
    
        // If the error array is valid and contains at least one error, throw a CustomError
        if (Array.isArray(errorArray) && errorArray.length > 0) {
          throw new CustomError(errorArray[0].message, errorArray[0].status, {
            success: false,
            error: errorArray[0].message,
          });
        }
      }
      
    
    const dbResponse =
    response.recordset[0] && response.recordset[0] != '' && response.recordset[0] != null
      ? response.recordset[0] : {}

 const idJSON = dbResponse.id || null;
 const nameJSON = dbResponse.name || null;

  return {
    id: idJSON,
    name: nameJSON,
  };

};



const getLevel01Stakeholders = async (context, clientUId) => {
  const query = `
    SELECT 
      Level01UId,
      L1
    FROM ${tablePrefix}.stakeholder_group_l1_vw
    WHERE clientuid = "${clientUId}"
  `

  const response = await DWH.query(query, context)

  if (response?.data?.status?.state === 'SUCCEEDED') {
    const data = response.data.result?.data_array

    if (!data?.length) {
      return []
    }

    return data.map((row) => ({
      uuid: row[0],
      name: row[1],
    }))
  } else {
    throw new InternalError(
      'Failed to retrieve level01 data from DWH with response: ' +
        JSON.stringify(response.data)
    )
  }
}

const getStakeholdersLevelsAndProjectDetails = async (context, clientId) => {
  try {
    const catalog = `rndwh_cpdb_${CPDWHDATABASESCHEMA}`
    const query = `SELECT * FROM ${catalog}.dwh_api.stakeholder_levels_l1_l2_l3_vw WHERE clientuId = '${clientId}'`
    const queryLabels = `select Field,LabelName from ClientLabelMap
                      where Field in ('Level01','Level02','Level03','Level04')
                      and RowStatusUId='00100000-0000-0000-0000-000000000000'
                      and ClientUId='${clientId}'
                      order by Field`
    const response = await DWH.query(query, context)
    const l4Query = `SELECT * FROM ${catalog}.dwh_api.stakeholder_l4_project_program_vw WHERE clientuid = "${clientId}"`
    const l4Response = await DWH.query(l4Query, context)
    const labels = await sequelize.query(queryLabels)
    const formattedlabels = labels[0].reduce((acc, item) => {
      acc[item.Field] = item.LabelName
      return acc
    }, {})

    if (response?.data?.status?.state === 'SUCCEEDED' &&
        l4Response?.data?.status?.state === 'SUCCEEDED') {
      const data = response.data.result?.data_array
      const l4Data = l4Response.data.result?.data_array

      if (!data?.length && !l4Data?.length) {
        return []
      }
      
      const groupBySHG = {all3Levels: data, l4level: l4Data}
      const groupedData = await getDataUnique(groupBySHG);
      return { client_lables: formattedlabels, stakeholder_data: groupedData }
    } else {
      throw new InternalError(
        'Failed to getStakeholdersLevelsAndProjectDetails from DWH with response: ' +
          JSON.stringify(response.data) + 'L4 response: ' +
          JSON.stringify(l4Response.data)
      )
    }
  } catch (error) {
    if (error.status) throw error
    else
      throw new InternalError(
        'Failed to retrieve getStakeholdersLevelsAndProjectDetails from DWH with response: ' +
          JSON.stringify(error)
      )
  }
}
 
const getDataUnique = async (groupBySHG) => {
  try{
const level01Shg = groupBySHG?.all3Levels
  .filter(row => row[2] === '1')
  .map(row => ({ uuid: row[0], name: row[1] }));
  const level02Shg = groupBySHG?.all3Levels
  .filter(row => row[2] === '2')
  .map(row => ({ uuid: row[0], name: row[1] }));
  const level03Shg = groupBySHG?.all3Levels
  .filter(row => row[2] === '3')
  .map(row => ({ uuid: row[0], name: row[1] }));

const level04Shg = [
  ...new Map(
    groupBySHG?.l4level?.map(row => ({
      uuid: row[0],
      name: row[1],
      program: {
        uuid: row[2],
        name: row[3],
      },
      project: {
        uuid: row[4],
        name: row[5],
      },
    }))
    .map(item => [item.uuid, item])
  ).values()
];

return {level01_shg : level01Shg, 
  level02_shg : level02Shg,
  level03_shg : level03Shg,
  level04_shg : level04Shg,
};

} catch (error) {
  if (error.status) throw error
  else
    throw new InternalError(
      'Failed to retrieve getStakeholdersLevelsAndProjectDetails from DWH with response: ' +
        JSON.stringify(error)
    )
}

}

// Helper to extract unique items based on uuid and index positions
function getUniqueItems(data, uuidIndex, nameIndex) {
  
  return [
    ...new Map(
      data.map(row => ({
        uuid: row[uuidIndex],
        name: row[nameIndex],
      }))
      .map(item => [item.uuid, item])
    ).values()
  ];
}


/** get stakeholder prioritization graph data */
const getPrioritizationData = async (
  sequelize,
  id,
  level,
  filterObj,
  hasFilter,
  isWebJob,
  context = ''
) => {
  try {
  const queryRes = await getLevelWiseShgAvgScoresAndInfluenceData(
      sequelize,
      id,
      level,
      filterObj,
      hasFilter,
      isWebJob,
      context
    )

    const parsedQueryRes = JSON.parse(queryRes);
    const scoreRes = parsedQueryRes.avgScoresJSON;
    if (!scoreRes.length) {
      return []
    }

    const addMinMaxToData = (data) => {
      // Group data by level
      const levelMinMax = data.reduce((acc, item) => {
        if (!acc[item.level]) {
          acc[item.level] = {
            minPPTScore: Infinity,
            maxPPTScore: -Infinity,
            minPeopleScore: Infinity,
            maxPeopleScore: -Infinity,
            minProcessScore: Infinity,
            maxProcessScore: -Infinity,
            minTechnologyScore: Infinity,
            maxTechnologyScore: -Infinity,
          }
        }

        // Calculate min and max for each field for each level
        if (item.avgPPTScore < acc[item.level].minPPTScore)
          acc[item.level].minPPTScore = item.avgPPTScore
        if (item.avgPPTScore > acc[item.level].maxPPTScore)
          acc[item.level].maxPPTScore = item.avgPPTScore

        if (item.avgPeopleScore < acc[item.level].minPeopleScore)
          acc[item.level].minPeopleScore = item.avgPeopleScore
        if (item.avgPeopleScore > acc[item.level].maxPeopleScore)
          acc[item.level].maxPeopleScore = item.avgPeopleScore

        if (item.avgProcessScore < acc[item.level].minProcessScore)
          acc[item.level].minProcessScore = item.avgProcessScore
        if (item.avgProcessScore > acc[item.level].maxProcessScore)
          acc[item.level].maxProcessScore = item.avgProcessScore

        if (item.avgTechnologyScore < acc[item.level].minTechnologyScore)
          acc[item.level].minTechnologyScore = item.avgTechnologyScore
        if (item.avgTechnologyScore > acc[item.level].maxTechnologyScore)
          acc[item.level].maxTechnologyScore = item.avgTechnologyScore

        return acc
      }, {})

      // Add the min/max values to each item in the data
      return data.map((item) => {
        const minMax = levelMinMax[item.level]
        return {
          ...item,
          minMax: {
            minPPTScore: minMax.minPPTScore,
            diffPPTScore: minMax.maxPPTScore - minMax.minPPTScore,
            minPeopleScore: minMax.minPeopleScore,
            diffPeopleScore: minMax.maxPeopleScore - minMax.minPeopleScore,
            minProcessScore: minMax.minProcessScore,
            diffProcessScore: minMax.maxProcessScore - minMax.minProcessScore,
            minTechnologyScore: minMax.minTechnologyScore,
            diffTechnologyScore:
              minMax.maxTechnologyScore - minMax.minTechnologyScore,
          },
        }
      })
    }

    // Calculate and add min/max values to the data
    const updatedScoreRes = addMinMaxToData(scoreRes)
    const influenceAndEmpSizeRes = parsedQueryRes.empInfluenceScoresJSON
    if (!influenceAndEmpSizeRes.length) {
      return []
    }

    const personaObj =
      level === constant.Ids_Level_Project
        ? parsedQueryRes.personaJSON
                : []
    const mergedArray = mergeArrays(updatedScoreRes, influenceAndEmpSizeRes)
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
   

    
    
  const request = await mssqlDB.getRequest();
  const ciResult = await callStoredProcedureMsSQL(
      context,
      request,
      'usp_getshgprioritizationdataTableSHG',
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
      }
  );

  let jsonData = {
    avgScoresJSON: ciResult.recordsets[0], // First result set
    empInfluenceScoresJSON: ciResult.recordsets[1] // Second result set
    
};
if (ciResult.recordsets.length > 2 && ciResult.recordsets[2]) {
  jsonData.personaJSON = ciResult.recordsets[2];
}

  return JSON.stringify(jsonData, null, 2);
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
  iterator.impact =
    iterator.minMax.diffPPTScore === 0
      ? 2.5
      : parseFloat(
          Number.parseFloat(
            ((iterator.avgPPTScore - iterator.minMax.minPPTScore) /
              iterator.minMax.diffPPTScore) *
              5
          ).toFixed(2)
        )
  iterator.influenceLevel = +iterator.influenceScore
  iterator.absoluteInfluenceScore = +iterator.absoluteInfluenceScore
  iterator.estimateNoOfEmployees = calcMidPointOfEstimateNoOfEmployees(
    iterator.estimateNoOfEmployees
  )
  iterator.averageCategoryScore = {
    peopleAvg:
      iterator.minMax.diffPeopleScore === 0
        ? 2.5
        : parseFloat(
            Number.parseFloat(
              ((iterator.avgPeopleScore - iterator.minMax.minPeopleScore) /
                iterator.minMax.diffPeopleScore) *
                5
            ).toFixed(2)
          ),
    processAvg:
      iterator.minMax.diffProcessScore === 0
        ? 2.5
        : parseFloat(
            Number.parseFloat(
              ((iterator.avgProcessScore - iterator.minMax.minProcessScore) /
                iterator.minMax.diffProcessScore) *
                5
            ).toFixed(2)
          ),
    technologyAvg:
      iterator.minMax.diffTechnologyScore === 0
        ? 2.5
        : parseFloat(
            Number.parseFloat(
              ((iterator.avgTechnologyScore -
                iterator.minMax.minTechnologyScore) /
                iterator.minMax.diffTechnologyScore) *
                5
            ).toFixed(2)
          ),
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
  delete iterator.minMax
}

module.exports = {
  createStakeholder,
  updateStakeholder,
  createStakeholderV2,
  updateStakeholderV2,
  getStakeholderDetails,
  deleteStakeholderValidation,
  deleteStakeholderReassign,
  deleteStakeholder,
  getLevel01Stakeholders,
  getPrioritizationData,
  getStakeholdersLevelsAndProjectDetails,
}
