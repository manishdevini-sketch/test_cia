const { getClientLabels } = require('../utils/utlis')
const { getReferenceData } = require('./MasterDataController')
const { getBlockBlobClient } = require('../utils/blob-client')
const constant = require('../config/constant')
const xlsxPopulate = require('xlsx-populate')
const _ = require('lodash')
const mssqlDB = require('../config/mssqldatabase');
const sql = require("mssql");
const moment = require('moment')

const templateExport = async ({ clientId, id, userInfoUid, projectName, programName, fileProcessingDetailUId }, ctx) => {
 
  const masterData = await getReferenceData(id, clientId, constant.level.PROJECT, ctx)

  const query = `Select  cid.ChangeImpactUId, 'CI-' + CONCAT(REPLICATE('0', 4 - LEN(ci.ChangeImpactId)), ci.ChangeImpactId) AS ImpactID,
  cid.Title, cid.ChangeSummary, cid.CurrentState,
  cid.FutureState,cid.Owner,cid.Level1,cid.Level2,cid.Level3,cid.Persona,cid.Level4,cid.PerceptionOfChangePositive,
  cid.PerceptionOfChangeNegative,cid.PerceptionOfChangeNeutral,cid.People,cid.CultureAndBehavior,
  cid.EmployeeExperience,cid.IDE,cid.Leadership,
  cid.LearningOrSkilling,cid.Process,cid.Governance,cid.OpModel,cid.OrgDesign,
  cid.ProcessAndProcedures,cid.RolesAndResponsibilities,
  cid.Sustainability,cid.WaysOfWorking,
  cid.Technology,cid.DataAndAnalytics,cid.InsightsAndReporting,cid.Security,
  cid.SystemsAndPlatforms,cid.ToolsAndTemplates,cid.StartDate,cid.EndDate, 'Draft' as CIStatus, null as CIState,
  cid.RiskLevel, cid.RiskLikelihood,'None' as AssignedInterventions,
  cid.LocationsLevel1,cid.LocationsLevel2,
  cid.LocationsLevel3,cid.BusinessProcessLevel1,cid.BusinessProcessLevel2,cid.BusinessProcessLevel3,cid.Workstreams,cid.ProjectDependencies,
  cid.Notes,cid.ErrorDescription from ChangeImpactIntermediate cid
  LEFT JOIN ChangeImpact ci ON ci.ChangeImpactUId = cid.ChangeImpactUId
  where cid.FileProcessingDetailUId='${fileProcessingDetailUId}' 
  and ((cid.IsValidRecord='N' and (cid.IsSPError='N' OR cid.IsSPError is null)) 
  OR (cid.aistatus = 'Failed' AND cid.IsValidRecord = 'Y' AND cid.ErrorDescription IS NOT NULL) 
  OR (cid.aistatus = 'Completed' AND cid.ErrorDescription IS NOT NULL))`

  const parameters = [
    { name: 'fileProcessingDetailUId', type: sql.NVarChar, value: fileProcessingDetailUId }
  ];
  
  const data = await mssqlDB.executeQuery(query, parameters);

  // Get customize labels from DB
  const labels = await getClientLabels(clientId)

  // Instance of blob storage
  const blobServiceClient = getBlockBlobClient()
  // Get template file on blob storage
  const containerCsvDownloadClient = blobServiceClient.getContainerClient(constant.CONTAINER_NAMES.Template)
  const blockBlobCSVDownloadClient = containerCsvDownloadClient.getBlockBlobClient(constant.TemplateName)

  const blobData = await blockBlobCSVDownloadClient.downloadToBuffer()

  // Master data writing on template file
  const blobWithMasterData = await masterDataWriting(
    blobData,
    masterData,
    projectName)

  const workbookTemplate = await xlsxPopulate.fromDataAsync(blobWithMasterData)

  // Access the desired sheet
  const templateSheet = workbookTemplate.sheet('Template_Change Impacts')
  const exampleSheet = workbookTemplate.sheet('Template_Examples CI')
  const definitionSheet = workbookTemplate.sheet('Definitions')

  // Indexes to write on sheet
  const dataIndex = 5

  writeInstructions(definitionSheet, labels)
  writeHeaders(templateSheet, exampleSheet, labels, programName, projectName)

  const transformDataRecord = transformData(data);
  
  if (transformDataRecord && transformDataRecord.length > 0) {
    const rangeData = templateSheet.range(`C5:BB${transformDataRecord.length + dataIndex}`)
    rangeData.value(_.map(transformDataRecord, _.values))
  }
  
  const fileBuffer = await workbookTemplate.outputAsync();
  return { fileBuffer };

}

const transformData = (data) => {
  const impactMap = Object.keys(constant.impactRange).reduce((acc, key) => {
    acc[constant.impactRange[key]] = key
    return acc
  }, {})

  return data ? data.map((record) => {
    record.ChangeImpactUId = record.ChangeImpactUId === '00000000-0000-0000-0000-000000000000' ? '' : record.ChangeImpactUId

    const fieldsToTransform = [
      'People', 'EmployeeExperience', 'Leadership', 'CultureAndBehavior', 'LearningOrSkilling',
      'IDE', 'Technology', 'DataAndAnalytics', 'InsightsAndReporting', 'Security', 'SystemsAndPlatforms',
      'ToolsAndTemplates', 'Process', 'OpModel', 'ProcessAndProcedures', 'OrgDesign', 'RolesAndResponsibilities',
      'WaysOfWorking', 'Governance', 'Sustainability'
    ]

    fieldsToTransform.forEach(field => {
      if (record[field] !== undefined && record[field] !== null) {
        const value = parseInt(record[field], 10)
        if (!isNaN(value) && impactMap.hasOwnProperty(value)) {
          record[field] = impactMap[value]
        }
      }
    })

    return record
  }) : null
}

const writeInstructions = (definitionSheet, labels, lowestlevelloc) => {
  const definitionLetter = 'B'
 const definitionMapping = {
     Level01: { letter: `${definitionLetter}15`, property: labels[constant.CLIENT_LABEL.Level01] },
     Level02: { letter: `${definitionLetter}16`, property: labels[constant.CLIENT_LABEL.Level02] },
     Level03: { letter: `${definitionLetter}17`, property: labels[constant.CLIENT_LABEL.Level03] },
     Level04: { letter: `${definitionLetter}19`, property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] },
     BphLevel01: { letter: `${definitionLetter}50`, property: labels[constant.BPH_LEVEL.ProcessLevel1] },
     BphLevel02: { letter: `${definitionLetter}51`, property: labels[constant.BPH_LEVEL.ProcessLevel2] },
     BphLevel03: { letter: `${definitionLetter}52`, property: labels[constant.BPH_LEVEL.ProcessLevel3] },
   }

   if (lowestlevelloc === 1) {
    definitionMapping.LocationLevel01 = { letter: `${definitionLetter}49`, property: labels[constant.LOCATION_LEVEL.Location1] };
  }
  if (lowestlevelloc === 2) {
    definitionMapping.LocationLevel02 = { letter: `${definitionLetter}49`, property: labels[constant.LOCATION_LEVEL.Location2] }  // Update for Level 1
  }
  if (lowestlevelloc === 3) {
    definitionMapping.LocationLevel03 = { letter: `${definitionLetter}49`, property: labels[constant.LOCATION_LEVEL.Location3] };  // Update for Level 1
  }


   Object.keys(definitionMapping).forEach((v) => {
    definitionSheet.cell(`${definitionMapping[v].letter}`).value(definitionMapping[v].property)
  })
}

const writeHeaders = (templateSheet, exampleSheet, labels, programName, projectName) => {
  const headerIndex = 4
  const programProjectRange = '1'
  const dateFormat = 'DD-MMM-YYYY'

  const headerTemplateMapping = {
      Level01: { letter: 'J', property: labels[constant.CLIENT_LABEL.Level01] },
      Level02: { letter: 'K', property: labels[constant.CLIENT_LABEL.Level02] },
      Level03: { letter: 'L', property: labels[constant.CLIENT_LABEL.Level03] },
      Level04: { letter: 'N', property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] },
      LocationLevel01: { letter: 'AS', property: labels[constant.LOCATION_LEVEL.Location1] },
      LocationLevel02: { letter: 'AT', property: labels[constant.LOCATION_LEVEL.Location2] },
      LocationLevel03: { letter: 'AU', property: labels[constant.LOCATION_LEVEL.Location3] },
      BphLevel01: { letter: 'AV', property: labels[constant.BPH_LEVEL.ProcessLevel1] },
      BphLevel02: { letter: 'AW', property: labels[constant.BPH_LEVEL.ProcessLevel2] },
      BphLevel03: { letter: 'AX', property: labels[constant.BPH_LEVEL.ProcessLevel3] },
    }
  
  const headerExampleMapping = {
      Level01: { letter: 'I', property: labels[constant.CLIENT_LABEL.Level01] },
      Level02: { letter: 'J', property: labels[constant.CLIENT_LABEL.Level02] },
      Level03: { letter: 'K', property: labels[constant.CLIENT_LABEL.Level03] },
      Level04: { letter: 'M', property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD] },
      LocationLevel01: { letter: 'AR', property: labels[constant.LOCATION_LEVEL.Location1] },
      LocationLevel02: { letter: 'AS', property: labels[constant.LOCATION_LEVEL.Location2] },
      LocationLevel03: { letter: 'AT', property: labels[constant.LOCATION_LEVEL.Location3] },
      BphLevel01: { letter: 'AU', property: labels[constant.BPH_LEVEL.ProcessLevel1] },
      BphLevel02: { letter: 'AV', property: labels[constant.BPH_LEVEL.ProcessLevel2] },
      BphLevel03: { letter: 'AW', property: labels[constant.BPH_LEVEL.ProcessLevel3] },
    }

     templateSheet.cell(`B${programProjectRange}`).value(`${programName} | ${projectName} | File Downloaded ${moment().format(dateFormat)}`)
     exampleSheet.cell(`A${programProjectRange}`).value(`${programName} | ${projectName} | File Downloaded ${moment().format(dateFormat)}`)

     Object.keys(headerTemplateMapping).forEach((v) => {
      templateSheet.cell(`${headerTemplateMapping[v].letter}${headerIndex}`).value(headerTemplateMapping[v].property)
    })
  
      Object.keys(headerExampleMapping).forEach((v) => {
        exampleSheet
            .cell(`${headerExampleMapping[v].letter}${headerIndex}`)
            .value(headerExampleMapping[v].property)
    })
    
}

const masterDataWriting = async (blobData, masterData, projectName) => {
  const workbookTemplate = await xlsxPopulate.fromDataAsync(blobData)
  const masterDataSheet = workbookTemplate.sheet('masterData')
  const masterDataIndex = 2

  const writeDataToSheet = (data, startColumn, endColumn) => {
    if (data && data.length > 0) {
      const rangeData = masterDataSheet.range(
        `${startColumn}${masterDataIndex}:${endColumn}${data.length + masterDataIndex}`
      )
      rangeData.value(data)
    }
  }

  writeDataToSheet(masterData?.projectLevel04, 'A', 'A')
  writeDataToSheet(masterData?.workStream, 'N', 'N')
  writeDataToSheet(masterData?.projects, 'I', 'I')
  writeDataToSheet(masterData?.locations1, 'P', 'Q')
  writeDataToSheet(masterData?.level1, 'U', 'V')
  writeDataToSheet(masterData?.level2, 'W', 'X')
  writeDataToSheet(masterData?.level3, 'Y', 'Z')
  writeDataToSheet(masterData?.locations2, 'R', 'S')
  writeDataToSheet(masterData?.persona, 'AB', 'AC')
  writeDataToSheet(masterData?.bph1, 'AF', 'AG')
  writeDataToSheet(masterData?.bph2, 'AH', 'AI')
  writeDataToSheet(masterData?.level4Location1, 'AL', 'AO')

  masterDataSheet.cell(`AQ${masterDataIndex}`).value(projectName)
  return await workbookTemplate.outputAsync()
}

const insertBulkDownloadHistory = async (ctx, id, userInfoUid) => {
  const request = await mssqlDB.getRequest();

  request.input('Id', sql.UniqueIdentifier, id);
  request.input('Level', sql.NVarChar, constant.level.PROJECT);
  request.input('UserInfoUId', sql.UniqueIdentifier, userInfoUid);
  request.input('type', sql.NVarChar, 'changeimpact');
  request.input('ProjectId', sql.UniqueIdentifier, null);

  await request.execute('usp_insertbulkhistorydata');
}

const fileDownload = async (fileName, ctx) => {
  const blobService = getBlockBlobClient();
  const blobData = blobService.getContainerClient(
    constant.CONTAINER_NAMES.Error,
    fileName,
  );

  const blockBlobCSVDownloadClient = blobData.getBlockBlobClient(fileName);

  return await blockBlobCSVDownloadClient.downloadToBuffer();
};


const resMiddlewareToHandleFile = async (context) => {
  const fileBuffer = context.res.body;
  if (Buffer.isBuffer(fileBuffer)) {
    const fileBase = replace(context.req.query.fileName, ' ', '_').split('.');
    const fileBaseName = fileBase[0];
    const fileExt = fileBase[1];
    const file = `${fileBaseName}_BulkUpload_Error.${fileExt}`;
    context.res.headers = {
      'Content-Type': 'application/vnd.ms-excel',
      'Content-Disposition': `attachment; filename=${file}`,
    };
  }
};

module.exports = {
  templateExport,
  insertBulkDownloadHistory,
  masterDataWriting,
  writeInstructions,
  writeHeaders,
  transformData,
  fileDownload,
  resMiddlewareToHandleFile
}
