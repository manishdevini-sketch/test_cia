const {
  callStoredProcedure,
  callStoredProcedureMsSQL,
  webjobAppInsightLogger,
  stringify
} = require('@cp/common')
const sql = require("mssql");
const { executeQuery, getRequest } = require('../config/mssqldatabase')


const getOverallCIScoresV5 = async (params) => {
  try {
    const { ids, level } = params
    webjobAppInsightLogger.trackTrace({
      message: 'Started getOverallCIScoresV5',
      id: ids,
      level,
    })

    console.time('v5summary')
    const categoryTabData = await getChangeImpactSummaryByCategory(params)
    const orgSummaryData = await getChangeImpactSummaryByOrganizationV2(params)
    const personaData = await getChangeImpactSummaryByPersonaV2(params)
    console.timeEnd('v5summary')

    const response = {
      category: categoryTabData,
      organization: orgSummaryData?.level01?.length > 0 ? orgSummaryData : null,
      Personas: personaData?.length > 0 ? personaData : null,
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getOverallCIScoresV5',
      id: ids,
      level,
    })

    return response.category == null && response.organization == null && response.Personas == null ? null : response

  } catch (error) {
    error.message =
      '{funcname:getOverallCIScoresV5,message:' + stringify(error) + '}'
    throw error
  }
}

/**
 * This function is to get the overall CI score for Graph
 * @param {*} id PROGRAM / PROJECT UID
 * @param {*} level PROGRAM/PROJECT
 * @returns It returs the overall CI score based on the filters selected
 */
const getChangeImpactSummaryByCategory = async (params) => {
  try {
    const {
      ids,
      level,
      workstreams,
      level1,
      level2,
      level3,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
      context: ctx,
    } = params

    webjobAppInsightLogger.trackTrace({
      message: 'Started getOverallCIScore_v3',
      id: ids,
      level,
    })

    const commonOptions = {
      id: ids,
      level,
      restrictedUserUid: null
    };
  const request = await getRequest();

    const promise1 = callStoredProcedureMsSQL(
      ctx,
      request,
      'usp_getcisummarybycategory',
      {
        ids,
        level,
        workstreams:
          Array.isArray(workstreams) && workstreams.length > 0
            ? workstreams.join(',')
            : workstreams,
        level1:
          Array.isArray(level1) && level1.length > 0
            ? level1.join(',')
            : level1,
        level2:
          Array.isArray(level2) && level2.length > 0
            ? level2.join(',')
            : level2,
        level3:
          Array.isArray(level3) && level3.length > 0
            ? level3.join(',')
            : level3,
        stakeholders:
          Array.isArray(stakeholders) && stakeholders.length > 0
            ? stakeholders.join(',')
            : stakeholders,
        location1:
          Array.isArray(location1) && location1.length > 0
            ? location1.join(',')
            : location1,
        location2:
          Array.isArray(location2) && location2.length > 0
            ? location2.join(',')
            : location2,
        location3:
          Array.isArray(location3) && location3.length > 0
            ? location3.join(',')
            : location3,
        bph1: Array.isArray(bph1) && bph1.length > 0 ? bph1.join(',') : bph1,
        bph2: Array.isArray(bph2) && bph2.length > 0 ? bph2.join(',') : bph2,
        bph3: Array.isArray(bph3) && bph3.length > 0 ? bph3.join(',') : bph3,
      }
    )
    const promise2 = callStoredProcedure(
      ctx, sequelize, 
      'usp_getciorganizationSummaryLevel4_viewbycat', 
      commonOptions
    )

    const response = {
      people: {
        ciList: [],
        stakeholderDetails: [],
        cultureBehaviorChange: {
          ciList: [],
          stakeholderDetails: [],
        },
        employeeExperience: {
          ciList: [],
          stakeholderDetails: [],
        },
        ide: {
          ciList: [],
          stakeholderDetails: [],
        },
        leadership: {
          ciList: [],
          stakeholderDetails: [],
        },
        learningSkilling: {
          ciList: [],
          stakeholderDetails: [],
        },
      },
      process: {
        governance: {
          ciList: [],
          stakeholderDetails: [],
        },
        opModel: {
          ciList: [],
          stakeholderDetails: [],
        },
        orgDesign: {
          ciList: [],
          stakeholderDetails: [],
        },
        processProcedure: {
          ciList: [],
          stakeholderDetails: [],
        },
        rolesResponsibilities: {
          ciList: [],
          stakeholderDetails: [],
        },
        sustainability: {
          ciList: [],
          stakeholderDetails: [],
        },
        workingWays: {
          ciList: [],
          stakeholderDetails: [],
        },
        ciList: [],
        stakeholderDetails: [],
      },
      technology: {
        dataAnalytics: {
          ciList: [],
          stakeholderDetails: [],
        },
        insightsReporting: {
          ciList: [],
          stakeholderDetails: [],
        },
        security: {
          ciList: [],
          stakeholderDetails: [],
        },
        systemPlatform: {
          ciList: [],
          stakeholderDetails: [],
        },
        toolsTemplate: {
          ciList: [],
          stakeholderDetails: [],
        },
        ciList: [],
        stakeholderDetails: [],
      },
      totalCICount: null,
    }

    const [result1, result2] = await Promise.all([promise1, promise2]);

    const data = result1.recordsets
    const ciCategoryData = data[0] ? data[0] : null
    const ciData = data[1] ? data[1] : null
    const l4PerceptionData = data[3] ? data[3] : null
    
    const l4CategoryData = result2.length !== 0 ? result2[0]:null;

    if (ciCategoryData[0]?.totalCICount != null) {
      response.totalCICount = ciCategoryData[0].totalCICount;
      await getChangeImpactSummaryCategoryData(ciCategoryData, response)
      await getChangeImpactSummarySubCategoryData(ciCategoryData, response)
    } else {
      return null;
    }

    if (ciData != null) {
      await getChangeImpactList(ciData, response)
    } else {
      return  null;
    }
    if (l4CategoryData != null)  {
      await getL4List(l4CategoryData, l4PerceptionData, response)
    } else {
      return null;
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getOverallCIScore_v3',
      id: ids,
      level,
    })

    return response
  } catch (error) {
    error.message =
      '{funcname:getOverallCIScore_v3,message:' + stringify(error) + '}'
    throw error
  }
}

const getChangeImpactSummaryCategoryData = async (dataSet, result) => {
  const data = dataSet[0]
  // ...........people..................//
  result.people.impactedCICount = data.cicountaffectedby_people
  result.people.percentage = data.people_percentage != null ? truncateToDecimalPlaces(data.people_percentage, 2) : null
  result.people.score =  data.average_people_score != null ? truncateToDecimalPlaces(data.average_people_score, 2) : null
  result.people.scale = await convertScale(result.people.score)
  

  // ...........process..................//
  result.process.impactedCICount = data.cicountaffectedby_process
  result.process.percentage = data.process_percentage  != null ? truncateToDecimalPlaces(data.process_percentage, 2) : null
  result.process.score = data.average_process_score != null ? truncateToDecimalPlaces(data.average_process_score, 2) : null
  result.process.scale = await convertScale(result.process.score)

  // ...........technology..................//
  result.technology.impactedCICount = data.cicountaffectedby_technology
  result.technology.percentage = data.technology_percentage != null ? truncateToDecimalPlaces(data.technology_percentage, 2) : null
  result.technology.score = data.average_technology_score != null ? truncateToDecimalPlaces(data.average_technology_score, 2) : null
  result.technology.scale = await convertScale(result.technology.score)
}

const getChangeImpactSummarySubCategoryData = async (dataSet, result) => {
  const data = dataSet[0]
  // ...........people sub category..................//
  result.people.cultureBehaviorChange.impactedCICount = data.cicountaffectedby_culturebehaviorchange;
  result.people.cultureBehaviorChange.percentage = data.culturebehaviorchange_percentage != null ? truncateToDecimalPlaces(data.culturebehaviorchange_percentage, 2) : null;
  result.people.cultureBehaviorChange.score = data.average_culturebehaviorchange_score != null ? truncateToDecimalPlaces(data.average_culturebehaviorchange_score, 2) : null;
  result.people.cultureBehaviorChange.scale = await convertScale(result.people.cultureBehaviorChange.score);

  result.people.employeeExperience.impactedCICount =  data.cicountaffectedby_employeeexperience;
  result.people.employeeExperience.percentage =  data.employeeexperience_percentage != null ? truncateToDecimalPlaces(data.employeeexperience_percentage, 2) : null;
  result.people.employeeExperience.score = data.average_employeeexperience_score != null ? truncateToDecimalPlaces(data.average_employeeexperience_score, 2) : null;
  result.people.employeeExperience.scale = await convertScale(result.people.employeeExperience.score);

  result.people.ide.impactedCICount = data.cicountaffectedby_ide;
  result.people.ide.percentage = data.ide_percentage != null ? truncateToDecimalPlaces(data.ide_percentage, 2) : null;
  result.people.ide.score = data.average_ide_score != null ? truncateToDecimalPlaces(data.average_ide_score, 2) : null;
  result.people.ide.scale = await convertScale(result.people.ide.score);

  result.people.leadership.impactedCICount = data.cicountaffectedby_leadership;
  result.people.leadership.percentage = data.leadership_percentage != null ? truncateToDecimalPlaces(data.leadership_percentage, 2) : null;
  result.people.leadership.score = data.average_leadership_score != null ? truncateToDecimalPlaces(data.average_leadership_score, 2) : null;
  result.people.leadership.scale = await convertScale(result.people.leadership.score);

  result.people.learningSkilling.impactedCICount = data.cicountaffectedby_learningskilling;
  result.people.learningSkilling.percentage = data.learningskilling_percentage != null ? truncateToDecimalPlaces(data.learningskilling_percentage, 2) : null;
  result.people.learningSkilling.score = data.average_learningskilling_score != null ? truncateToDecimalPlaces(data.average_learningskilling_score, 2) : null;
  result.people.learningSkilling.scale = await convertScale(result.people.learningSkilling.score);

  // ...........process sub category..................//
  result.process.governance.impactedCICount = data.cicountaffectedby_governance;
  result.process.governance.percentage = data.governance_percentage != null ? truncateToDecimalPlaces(data.governance_percentage, 2) : null;
  result.process.governance.score = data.average_governance_score != null ? truncateToDecimalPlaces(data.average_governance_score, 2) : null;
  result.process.governance.scale = await convertScale(result.process.governance.score);

  result.process.opModel.impactedCICount = data.cicountaffectedby_opmodel;
  result.process.opModel.percentage = data.opmodel_percentage != null ? truncateToDecimalPlaces(data.opmodel_percentage, 2) : null;
  result.process.opModel.score = data.average_opmodel_score != null ? truncateToDecimalPlaces(data.average_opmodel_score, 2) : null;
  result.process.opModel.scale = await convertScale(result.process.opModel.score);

  result.process.orgDesign.impactedCICount = data.cicountaffectedby_orgdesign;
  result.process.orgDesign.percentage = data.orgdesign_percentage != null ? truncateToDecimalPlaces(data.orgdesign_percentage, 2) : null;
  result.process.orgDesign.score = data.average_orgdesign_score != null ? truncateToDecimalPlaces(data.average_orgdesign_score, 2) : null;
  result.process.orgDesign.scale = await convertScale(result.process.orgDesign.score);

  result.process.processProcedure.impactedCICount = data.cicountaffectedby_processprocedure;
  result.process.processProcedure.percentage = data.processprocedure_percentage != null ? truncateToDecimalPlaces(data.processprocedure_percentage, 2) : null;
  result.process.processProcedure.score = data.average_processprocedure_score != null ? truncateToDecimalPlaces(data.average_processprocedure_score, 2) : null;
  result.process.processProcedure.scale = await convertScale(result.process.processProcedure.score);

  result.process.rolesResponsibilities.impactedCICount = data.cicountaffectedby_rolesresponsibilities;
  result.process.rolesResponsibilities.percentage = data.rolesresponsibilities_percentage != null ? truncateToDecimalPlaces(data.rolesresponsibilities_percentage, 2) : null;
  result.process.rolesResponsibilities.score = data.average_rolesresponsibilities_score != null ? truncateToDecimalPlaces(data.average_rolesresponsibilities_score, 2) : null;
  result.process.rolesResponsibilities.scale = await convertScale(result.process.rolesResponsibilities.score);

  result.process.sustainability.impactedCICount = data.cicountaffectedby_sustainability;
  result.process.sustainability.percentage = data.sustainability_percentage != null ? truncateToDecimalPlaces(data.sustainability_percentage, 2) : null;
  result.process.sustainability.score = data.average_sustainability_score != null ? truncateToDecimalPlaces(data.average_sustainability_score, 2) : null;
  result.process.sustainability.scale = await convertScale(result.process.sustainability.score);

  result.process.workingWays.impactedCICount = data.cicountaffectedby_workingways;
  result.process.workingWays.percentage = data.workingways_percentage != null ? truncateToDecimalPlaces(data.workingways_percentage, 2) : null;
  result.process.workingWays.score = data.average_workingways_score != null ? truncateToDecimalPlaces(data.average_workingways_score, 2) : null;
  result.process.workingWays.scale = await convertScale(result.process.workingWays.score);

  // ...........technology sub category..................//
  result.technology.dataAnalytics.impactedCICount =  data.cicountaffectedby_dataanalytics
  result.technology.dataAnalytics.percentage = data.dataanalytics_percentage != null ? truncateToDecimalPlaces(data.dataanalytics_percentage, 2) : null
  result.technology.dataAnalytics.score = data.average_dataanalytics_score != null ? truncateToDecimalPlaces(data.average_dataanalytics_score, 2) : null
  result.technology.dataAnalytics.scale = await convertScale(result.technology.dataAnalytics.score)

  result.technology.insightsReporting.impactedCICount = data.cicountaffectedby_insightsreporting
  result.technology.insightsReporting.percentage = data.insightsreporting_percentage != null ? truncateToDecimalPlaces(data.insightsreporting_percentage, 2) : null
  result.technology.insightsReporting.score = data.average_insightsreporting_score != null ? truncateToDecimalPlaces(data.average_insightsreporting_score, 2) : null
  result.technology.insightsReporting.scale = await convertScale(result.technology.insightsReporting.score)

  result.technology.security.impactedCICount = data.cicountaffectedby_security
  result.technology.security.percentage = data.security_percentage != null ? truncateToDecimalPlaces(data.security_percentage, 2) : null
  result.technology.security.score = data.average_security_score != null ? truncateToDecimalPlaces(data.average_security_score, 2) : null
  result.technology.security.scale = await convertScale(result.technology.security.score)

  result.technology.systemPlatform.impactedCICount = data.cicountaffectedby_systemplatform
  result.technology.systemPlatform.percentage = data.systemplatform_percentage != null ? truncateToDecimalPlaces(data.systemplatform_percentage, 2) : null
  result.technology.systemPlatform.score = data.average_systemplatform_score != null ? truncateToDecimalPlaces(data.average_systemplatform_score, 2) : null
  result.technology.systemPlatform.scale = await convertScale(result.technology.systemPlatform.score)

  result.technology.toolsTemplate.impactedCICount =  data.cicountaffectedby_toolstemplate
  result.technology.toolsTemplate.percentage = data.toolstemplate_percentage != null ? truncateToDecimalPlaces(data.toolstemplate_percentage, 2) : null
  result.technology.toolsTemplate.score = data.average_toolstemplate_score != null ? truncateToDecimalPlaces(data.average_toolstemplate_score, 2) : null
  result.technology.toolsTemplate.scale = await convertScale(result.technology.toolsTemplate.score)
}

const getCleanData = async (value) => {
  return value != null || value != undefined ? value : null
}

const getChangeImpactList = async (dataSet, result) => {
  // Filter the array based on cat
  result.people.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.People > 0),
    result
  )
  result.process.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Process > 0),
    result
  )
  result.technology.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Technology > 0),
    result
  )

  // Filter the array based on people subcat
  result.people.cultureBehaviorChange.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.CultureBehaviorChange > 0),
      result
    )
  result.people.employeeExperience.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.EmployeeExperience > 0),
      result
    )
  result.people.ide.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.IDE > 0),
    result
  )
  result.people.leadership.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Leadership > 0),
    result
  )
  result.people.learningSkilling.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.LearningSkilling > 0),
    result
  )

  // Filter the array based on process subcat
  result.process.governance.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Governance > 0),
    result
  )
  result.process.opModel.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.OpModel > 0),
    result
  )
  result.process.orgDesign.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.OrgDesign > 0),
    result
  )
  result.process.processProcedure.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.ProcessProcedures > 0),
      result
    )
  result.process.rolesResponsibilities.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.RolesResponsibilities > 0),
      result
    )
  result.process.sustainability.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Sustainability > 0),
    result
  )
  result.process.workingWays.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.WorkingWays > 0),
    result
  )

  // Filter the array based on technology subcat
  result.technology.dataAnalytics.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.DataAnalytics > 0),
      result
    )
  result.technology.insightsReporting.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.InsightsReporting > 0),
      result
    )
  result.technology.security.ciList = await getCategoryWiseChangeImpactList(
    dataSet.filter((item) => item.Security > 0),
    result
  )
  result.technology.systemPlatform.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.SystemPlatform > 0),
      result
    )
  result.technology.toolsTemplate.ciList =
    await getCategoryWiseChangeImpactList(
      dataSet.filter((item) => item.ToolsTemplate > 0),
      result
    )
}

const getCategoryWiseChangeImpactList = async (filteredData, result) => {
  // Get unique ChangeImpactUId objects
  return filteredData.reduce((acc, current) => {
    if (!acc.some((item) => item.ChangeImpactUId === current.ChangeImpactUId)) {
      acc.push({
        projectId: current.ProjectUId,
        changeImpactUId: current.ChangeImpactUId,
        name: current.Title,
        changeImpactId:current.ChangeImpactId,
      }) // Add the object if it's not already in the accumulator
    }
    return acc
  }, [])
}

const getL4List = async (l4CategoryData, l4PerceptionData, result) => {
  for (const oneRecord of l4CategoryData) {
    // ........... for cat..................//
    if(oneRecord.cicountaffectedby_people>0){
    result.people.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.peopleaverage != null ? truncateToDecimalPlaces(oneRecord.peopleaverage, 2) : null,
      impactScoreScale: await convertScale(oneRecord.peopleaverage),
      ciCount: oneRecord.cicountaffectedby_people,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'People'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_process>0){
    result.process.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.processaverage != null ? truncateToDecimalPlaces(oneRecord.processaverage, 2) : null,
      impactScoreScale: await convertScale(oneRecord.processaverage),
      ciCount: oneRecord.cicountaffectedby_process,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'Process'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_technology>0){
    result.technology.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.technologyaverage != null ? truncateToDecimalPlaces(oneRecord.technologyaverage, 2) : null,
      impactScoreScale: await convertScale(oneRecord.technologyaverage),
      ciCount: oneRecord.cicountaffectedby_technology,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'Technology'
      ) :'TBD',
    })
  }
    // ........... for sub cat..................//
    if(oneRecord.cicountaffectedby_culturebehaviorchange>0){
    result.people.cultureBehaviorChange.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.culturebehaviorchange_average != null ? truncateToDecimalPlaces(oneRecord.culturebehaviorchange_average, 2) : null,
      impactScoreScale: await convertScale(
        oneRecord.culturebehaviorchange_average
      ),
      ciCount: oneRecord.cicountaffectedby_culturebehaviorchange,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'CultureBehaviorChange'
      ) :'TBD',
    })
  }

if(oneRecord.cicountaffectedby_employeeexperience>0){
    result.people.employeeExperience.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.employeeexperience_average != null ? truncateToDecimalPlaces(oneRecord.employeeexperience_average, 2) : null,
      impactScoreScale: await convertScale(
        oneRecord.employeeexperience_average
      ),
      ciCount: oneRecord.cicountaffectedby_employeeexperience,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'EmployeeExperience'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_ide>0){
    result.people.ide.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.ide_average != null ? truncateToDecimalPlaces(oneRecord.ide_average, 2) : null,
      impactScoreScale: await convertScale(oneRecord.ide_average),
      ciCount: oneRecord.cicountaffectedby_ide,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'IDE'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_leadership>0){
    result.people.leadership.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.leadership_average != null ? truncateToDecimalPlaces(oneRecord.leadership_average, 2) : null,
      impactScoreScale: await convertScale(oneRecord.leadership_average),
      ciCount: oneRecord.cicountaffectedby_leadership,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'Leadership'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_learningskilling>0){
    result.people.learningSkilling.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.learningskilling_average != null ? truncateToDecimalPlaces(oneRecord.learningskilling_average, 2) : null,
      impactScoreScale: await convertScale(
        oneRecord.learningskilling_average
      ),
      ciCount: oneRecord.cicountaffectedby_learningskilling,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'LearningSkilling'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_governance>0){
    result.process.governance.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.governance_average != null ? truncateToDecimalPlaces(oneRecord.governance_average, 2) : null,
      impactScoreScale: await convertScale(oneRecord.governance_average),
      ciCount: oneRecord.cicountaffectedby_governance,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'Governance'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_opmodel>0){
    result.process.opModel.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.opmodel_average != null ? truncateToDecimalPlaces(oneRecord.opmodel_average, 2) : null,
      impactScoreScale: await convertScale(oneRecord.opmodel_average),
      ciCount: oneRecord.cicountaffectedby_opmodel,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'OpModel'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_orgdesign>0){
    result.process.orgDesign.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.orgdesign_average != null ? truncateToDecimalPlaces(oneRecord.orgdesign_average, 2) : null,
      impactScoreScale: await convertScale(oneRecord.orgdesign_average),
      ciCount: oneRecord.cicountaffectedby_orgdesign,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'OrgDesign'
      ) :'TBD',
    })
  }

    if(oneRecord.cicountaffectedby_processprocedure>0){
    result.process.processProcedure.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.processprocedure_average != null ? truncateToDecimalPlaces(oneRecord.processprocedure_average, 2) : null,
      impactScoreScale: await convertScale(
        oneRecord.processprocedure_average
      ),
      ciCount: oneRecord.cicountaffectedby_processprocedure,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'ProcessProcedures'
      ) :'TBD',
    })
  }

if(oneRecord.cicountaffectedby_rolesresponsibilities>0){
    result.process.rolesResponsibilities.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.rolesresponsibilities_average != null ? truncateToDecimalPlaces(oneRecord.rolesresponsibilities_average, 2) : null,
      impactScoreScale: await convertScale(
        oneRecord.rolesresponsibilities_average
      ),
      ciCount: oneRecord.cicountaffectedby_rolesresponsibilities,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'RolesResponsibilities'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_sustainability>0){
    result.process.sustainability.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.sustainability_average != null ? truncateToDecimalPlaces(oneRecord.sustainability_average, 2) : null,
      impactScoreScale: await convertScale(
        oneRecord.sustainability_average
      ),
      ciCount: oneRecord.cicountaffectedby_sustainability,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'Sustainability'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_workingways>0){
    result.process.workingWays.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.workingways_average != null ? truncateToDecimalPlaces(oneRecord.workingways_average, 2) : null,
      impactScoreScale: await convertScale(oneRecord.workingways_average),
      ciCount: oneRecord.cicountaffectedby_workingways,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'WorkingWays'
      ) :'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_dataanalytics>0){
    result.technology.dataAnalytics.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.dataanalytics_average != null ? truncateToDecimalPlaces(oneRecord.dataanalytics_average, 2) : null,
      impactScoreScale: await convertScale(
        oneRecord.dataanalytics_average
      ),
      ciCount: oneRecord.cicountaffectedby_dataanalytics,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'DataAnalytics'
      ) : 'TBD',
    })
  }

    if(oneRecord.cicountaffectedby_insightsreporting>0){
    result.technology.insightsReporting.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.insightsreporting_average != null ? truncateToDecimalPlaces(oneRecord.insightsreporting_average, 2) : null,
      impactScoreScale: await convertScale(
        oneRecord.insightsreporting_average
      ),
      ciCount: oneRecord.cicountaffectedby_insightsreporting,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'InsightsReporting'
      ) : 'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_security>0){
    result.technology.security.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.security_average != null ? truncateToDecimalPlaces(oneRecord.security_average, 2) : null,
      impactScoreScale: await convertScale(oneRecord.security_average),
      ciCount: oneRecord.cicountaffectedby_security,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'Security'
      ) : 'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_systemplatform>0){
    result.technology.systemPlatform.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.systemplatform_average != null ? truncateToDecimalPlaces(oneRecord.systemplatform_average, 2) : null,
      impactScoreScale: await convertScale(
        oneRecord.systemplatform_average
      ),
      ciCount: oneRecord.cicountaffectedby_systemplatform,
      perception: l4PerceptionData != null ? await getL4Perception(
        oneRecord.id,
        l4PerceptionData,
        'SystemPlatform'
      ) : 'TBD',
    })
  }

  if(oneRecord.cicountaffectedby_toolstemplate>0){
    result.technology.toolsTemplate.stakeholderDetails.push({
      projectId: oneRecord.projectUId,
      id: oneRecord.id,
      name: oneRecord.name,
      impactScore: oneRecord.toolstemplate_average != null ? truncateToDecimalPlaces(oneRecord.toolstemplate_average, 2) : null,
      impactScoreScale: await convertScale(
        oneRecord.toolstemplate_average
      ),
      ciCount: oneRecord.cicountaffectedby_toolstemplate,
      perception: l4PerceptionData != null ? await getL4Perception(oneRecord.id,l4PerceptionData,'ToolsTemplate') : 'TBD',
    })
  }
  }
}

const getL4Perception = async (
  stakeholderIdToSearch,
  l4PerceptionData,
  category
) => {
  const data = l4PerceptionData.find(
    (item) =>
      item.stakeholderId === stakeholderIdToSearch && item.category === category
  )
  if (data === undefined) {
    return null
  }
  return data.perception_scale != null ? data.perception_scale : 'TBD'
}


function transformArrayParam(param) {
return Array.isArray(param) && param.length > 0 ? param.join(',') : param;
}

/**
 * This function is to get the overall CI summary for organization
 * @param {*} id PROGRAM / PROJECT UID
 * @param {*} level PROGRAM/PROJECT
 * @returns It returs the overall CI summary for organization
 */
const getChangeImpactSummaryByOrganizationV2 = async (params) => {
  try {
    const {
      ids: id,
      level,
      workstreams,
      level1,
      level2,
      level3,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
      context: ctx,
    } = params

    // Common options for both promises
    const commonOptions = {
      id,
      level,
      workstreams: transformArrayParam(workstreams),
      level1: transformArrayParam(level1),
      level2: transformArrayParam(level2),
      level3: transformArrayParam(level3),
      stakeholders: transformArrayParam(stakeholders),
      location1: transformArrayParam(location1),
      location2: transformArrayParam(location2),
      location3: transformArrayParam(location3),
      bph1: transformArrayParam(bph1),
      bph2: transformArrayParam(bph2),
      bph3: transformArrayParam(bph3),
    };
    const promise1 = callStoredProcedure(ctx, sequelize, 'usp_getciorganizationSummaryFlow', commonOptions);
    const promise2 = callStoredProcedure(ctx, sequelize, 'usp_getciorganizationSummary2Flow', commonOptions);
    const promise3 = callStoredProcedure(ctx, sequelize, 'usp_getciorganizationSummary3flow', commonOptions);
    const promise4 = callStoredProcedure(ctx, sequelize, 'usp_getciorganizationSummary4Flow', commonOptions);

    console.time('spCalled')
    const [result1, result2, result3, result4] = await Promise.all([promise1, promise2, promise3, promise4]);
    console.timeEnd('spCalled')
  let finalResult;
  if(result1[0]?.length == 0 && result2[0]?.length == 0 && result3[0]?.length == 0 && result4[0]?.length == 0)
  {
    finalResult = null
  }
  console.time('HeatMapResult')

  finalResult =  {
      level01: result1[0]?.length == 0 ? null : await getUniqueLevelDataV2(result1),
      level02: result2[0]?.length == 0 ? null : await getUniqueLevelDataV2(result2),
      level03: result3[0]?.length == 0 ? null: await getUniqueLevelDataV2(result3),
      level04: result4[0]?.length == 0 ? null : await getUniqueLevelDataV2(result4),
   }
   console.timeEnd('HeatMapResult')

return finalResult
  } catch (error) {
    error.message =
      '{funcname:getChangeImpactSummaryByOrganizationV2,message:' + stringify(error) + '}'
    throw error
  }
}


async function getUniqueLevelDataV2 (dataSet){
  return dataSet[0]?.map(item => ({
      id: item.id,
      name:item.name,
      totall4ciavg: item.totalciavg != null ? truncateToDecimalPlaces(item.totalciavg, 2)   : null,
      people: item.peopleaverage != null ? truncateToDecimalPlaces(item.peopleaverage, 2)   : null,
      process: item.processaverage != null ? truncateToDecimalPlaces(item.processaverage, 2) : null,
      technology: item.technologyaverage != null ? truncateToDecimalPlaces(item.technologyaverage, 2) : null,
      ciCount:item.cicount,

      peopleSubcategories:{
        employeeExperience:item.employeeexperience_average != null ? truncateToDecimalPlaces(item.employeeexperience_average, 2) : null,
        leadership:item.leadership_average != null ? truncateToDecimalPlaces(item.leadership_average, 2) : null,
        cultureAndBehaviorChange:item.culturebehaviorchange_average != null ? truncateToDecimalPlaces(item.culturebehaviorchange_average, 2) : null,
        learningSkilling:item.learningskilling_average != null ? truncateToDecimalPlaces(item.learningskilling_average, 2) : null,
        IDE:item.ide_average != null ? truncateToDecimalPlaces(item.ide_average, 2) : null,
      },
      processSubcategories:{
        opModel:item.opmodel_average != null ? truncateToDecimalPlaces(item.opmodel_average, 2) : null,
        processProcedures: item.processprocedure_average != null ? truncateToDecimalPlaces(item.processprocedure_average, 2) : null,	
        orgDesign: item.orgdesign_average != null ? truncateToDecimalPlaces(item.orgdesign_average, 2) : null,	
        rolesResponsibilities: item.rolesresponsibilities_average != null ? truncateToDecimalPlaces(item.rolesresponsibilities_average, 2) : null,	
        waysOfWorking: item.workingways_average != null ? truncateToDecimalPlaces(item.workingways_average, 2) : null,	
        governance: item.governance_average != null ? truncateToDecimalPlaces(item.governance_average, 2) : null,
        sustainability:item.sustainability_average != null ? truncateToDecimalPlaces(item.sustainability_average, 2) : null
      },
      technologySubcategories:{
        dataAnalytics:item.dataanalytics_average != null ? truncateToDecimalPlaces(item.dataanalytics_average, 2) : null,
        insightsReporting: item.insightsreporting_average != null ? truncateToDecimalPlaces(item.insightsreporting_average, 2) : null,	
        security: item.security_average != null ? truncateToDecimalPlaces(item.security_average, 2) : null,	
        systemsPlatforms: item.systemplatform_average != null ? truncateToDecimalPlaces(item.systemplatform_average, 2) : null,	
        toolsTemplates: item.toolstemplate_average != null ? truncateToDecimalPlaces(item.toolstemplate_average, 2) : null
      }
  }));
 
  
}

function getEmpRange (value){
 
  if(value == null){
    return 'TBD';
  }

  if(value >= 0 && value <11){
    return '[1-10]';
  }
  if(value >= 11 && value < 51){
    return '[11-50]';
  }
  if(value >= 51 && value < 101){
    return '[51-100]';
  }
  if(value >= 101 && value < 501){
    return '[101-500]';
  }
  if(value >= 501 && value < 2001){
    return '[501-2000]';
  }
  if(value >= 2001 && value < 5001){
    return '[2001-5000]';
  }
  if(value >= 5001){
    return '5001+';
  }
  
}




const getChangeImpactSummaryByPersonaV2 = async (params) => {
  try {
    const {
      ids: id,
      level,
      workstreams,
      level1,
      level2,
      level3,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
      context: ctx,
    } = params
    webjobAppInsightLogger.trackTrace({
      message: 'Started getChangeImpactSummaryByPersonaV2',
      id,
      level,
    })
    console.time('v5SummaryPersona')
    const rs = await callStoredProcedure(
      ctx,
      sequelize,
      'usp_getciPersonaHeatmapSummaryTable',
      {
        id,
        level,
        workstreams:
          Array.isArray(workstreams) && workstreams.length > 0
            ? workstreams.join(',')
            : workstreams,
        level1:
          Array.isArray(level1) && level1.length > 0
            ? level1.join(',')
            : level1,
        level2:
          Array.isArray(level2) && level2.length > 0
            ? level2.join(',')
            : level2,
        level3:
          Array.isArray(level3) && level3.length > 0
            ? level3.join(',')
            : level3,
        stakeholders:
          Array.isArray(stakeholders) && stakeholders.length > 0
            ? stakeholders.join(',')
            : stakeholders,
        location1:
          Array.isArray(location1) && location1.length > 0
            ? location1.join(',')
            : location1,
        location2:
          Array.isArray(location2) && location2.length > 0
            ? location2.join(',')
            : location2,
        location3:
          Array.isArray(location3) && location3.length > 0
            ? location3.join(',')
            : location3,
        bph1: Array.isArray(bph1) && bph1.length > 0 ? bph1.join(',') : bph1,
        bph2: Array.isArray(bph2) && bph2.length > 0 ? bph2.join(',') : bph2,
        bph3: Array.isArray(bph3) && bph3.length > 0 ? bph3.join(',') : bph3,
      }
    )
    console.timeEnd('v5SummaryPersona')

    if(rs[0]?.length>0)
    {
      return await getUniqueLevelDataV2(rs)
    }

    webjobAppInsightLogger.trackTrace({
      message: 'Completed getChangeImpactSummaryByPersonaV2',
      id,
      level,
    })

    return null;
  } catch (error) {
    error.message =
      '{funcname:getChangeImpactSummaryByPersonaV2,message:' + stringify(error) + '}'
    throw error
  }
}


function truncateToDecimalPlaces(num, decimalPlaces) {
const factor = Math.pow(10, decimalPlaces);
return Math.floor(num * factor) / factor;
}

const getHeatmapModelDetails = async (params) => {
  try {
    const { id, level, shgId,shgLevel, sequelize,
      context } = params
    webjobAppInsightLogger.trackTrace({
      message: 'Started getHeatmapModelDetails',
      id,
      level,
    })
    let finalRes = [];
    if(shgLevel == 5) {
      console.time('personaModel')
      const response = await callStoredProcedure(
        context,
        sequelize,
        'usp_getpersonadetails_heatmapgraph',
        {
          id,
          level,
          personaId: shgId
        }
      )
      console.timeEnd('personaModel')
      finalRes = response[0]?.map(item => ({
        name: item.Name,
        ciCount:item.ciCount,
        id: item.id,
        projectId: item.projectId,
        impact: item.impact != null ? truncateToDecimalPlaces(item.impact, 2)   : null,
        perceptionOfChange: item.perception_of_change != null ? item.perception_of_change : 'TBD'
      }));
    }else{
      console.time('orgModel')
      const response = await callStoredProcedure(
        context,
        sequelize,
        'usp_getshgdetails_heatmapgraph',
        {
          id,
          level,
          shgId,
          shgLevel
        }
      )
      console.timeEnd('orgModel')

      finalRes = response[0]?.map(item => ({
        peopleaverage: item.peopleaverage != null ? truncateToDecimalPlaces(item.peopleaverage, 2)   : null,
        processaverage: item.processaverage != null ? truncateToDecimalPlaces(item.processaverage, 2)   : null,
        technologyaverage: item.technologyaverage != null ? truncateToDecimalPlaces(item.technologyaverage, 2) : null,
        ciCount:item.ciCount,
        commsCount:item.commCount,
        perceptionOfChange: item.perception_of_change != null ? item.perception_of_change : 'TBD',
        employees: item.empSize != null ?  getEmpRange(truncateToDecimalPlaces(item.empSize, 2)) : 'TBD' ,
    }));
    }
   
    webjobAppInsightLogger.trackTrace({
      message: 'Completed getHeatmapModelDetails',
      id,
      level,
    })

    return finalRes.length > 0 ? finalRes : null
  } catch (error) {
    error.message =
      '{funcname:getHeatmapModelDetails,message:' + stringify(error) + '}'
    throw error
  }
}

const convertScale = async (value) => {

  const scaleRanges = [
    { min: 0.01, max: 1, label: 'Very Low' },
    { min: 1.01, max: 2, label: 'Low' },
    { min: 2.01, max: 3, label: 'Medium' },
    { min: 3.01, max: 4, label: 'High' },
    { min: 4.01, max: 5, label: 'Very High' }
  ];

  if (value === null || value === undefined) return null;
  else if (value === 0) return 'No Impact';
  else{
    for (const range of scaleRanges) {
      if (value >= range.min && value <= range.max) {
        return range.label;
      }
    }
  } 
  return null
}


module.exports = {
  getOverallCIScoresV5,
  getHeatmapModelDetails
}
