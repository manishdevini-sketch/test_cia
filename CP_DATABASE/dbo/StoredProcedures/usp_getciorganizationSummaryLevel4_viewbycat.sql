/*Procedure:        [dbo].[[usp_getciorganizationSummaryLevel4_viewbycat]]                                
Create Date:        2025-02-04                                    
Author:             Anshul                                 
Description:        This SP gives CIHeatMap View by Category Model data                                      
Call by:            Repo - [CP_ChangeImpact]                                  
Affected table(s):                                    
Used By:            Change Impact Page                                        
          
EXEC [dbo].[usp_getciorganizationSummaryLevel4_viewbycat]                             
@id=N'CBD528F6-B484-41DF-9971-8B5796E78CBE',                            
@level=N'PROGRAM'                
     
      
          
****************************************************************************************************                                  
SUMMARY OF CHANGES                                  
Date(yyyy-mm-dd)    Author              Comments                                  
------------------- ------------------- ------------------------------------------------------------                                  
2025-02-04          Anshul                US:31432 
2025-04-15          Sinchana MS           US:34190 Added rowsattusID                       
***************************************************************************************************/      
CREATE PROCEDURE [dbo].[usp_getciorganizationSummaryLevel4_viewbycat]        
    @level VARCHAR(50),        
    @id NVARCHAR(MAX),        
    @restrictedUserUid UNIQUEIDENTIFIER = NULL        
AS        
BEGIN        
    SET NOCOUNT ON;        
    BEGIN TRY        
        BEGIN TRANSACTION;        
        DECLARE @rowStatus uniqueidentifier = '00100000-0000-0000-0000-000000000000';        
        DECLARE @descopedCIStatus NVARCHAR(10) = 'Descoped';    
  
        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);        
        IF @restrictedUserUid IS NOT NULL        
        BEGIN        
            INSERT INTO @ProjectsWithAccess        
            SELECT a.id        
            FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a        
        END        
        
        
        ------------------------------------------------base query---------------------------------------------        
        SELECT prm.ProgramUId,        
               prj.ProjectUId,        
               cilmap.ChangeImpactUId,        
               cilmap.Level04UId,        
               l4.Name as level04Name,        
               plm.EstimateNoOfEmployees as EstimateNoOfEmployees,        
               CASE cilmap.PerceptionOfChange        
                   WHEN 'Negative' THEN        
                       -1        
                   WHEN 'Neutral' THEN        
                       0        
                   WHEN 'Positive' THEN        
                       1        
                   WHEN 'TBD' THEN        
                       null        
               END as PerceptionOfChange,        
               l3.LevelUId as Level03UId,        
               l3.Name as level03Name,        
               l2.LevelUId as Level02UId,        
               l2.Name as level02Name,        
               l1.LevelUId as Level01UId,        
               l1.Name as level01Name,        
               ISNULL(ci.People, 0) as People,        
            CAST((ISNULL(ci.People, 0) + ISNULL(ci.Process, 0) + ISNULL(ci.Technology, 0)) / 3.0 AS FLOAT) AS PPTAvg,    
               ISNULL(ci.Process, 0) as Process,        
               ISNULL(ci.Technology, 0) as Technology,        
               ISNULL(cisub.CultureBehaviorChange, 0) as CultureBehaviorChange,        
               ISNULL(cisub.DataAnalytics, 0) as DataAnalytics,        
               ISNULL(cisub.EmployeeExperience, 0) as EmployeeExperience,        
               ISNULL(cisub.Governance, 0) as Governance,        
               ISNULL(cisub.IDE, 0) as IDE,        
               ISNULL(cisub.InsightsReporting, 0) as InsightsReporting,        
               ISNULL(cisub.Leadership, 0) as Leadership,        
               ISNULL(cisub.LearningSkilling, 0) as LearningSkilling,        
               ISNULL(cisub.OpModel, 0) as OpModel,        
               ISNULL(cisub.OrgDesign, 0) as OrgDesign,        
               ISNULL(cisub.ProcessProcedures, 0) as ProcessProcedures,        
               ISNULL(cisub.RolesResponsibilities, 0) as RolesResponsibilities,        
               ISNULL(cisub.Security, 0) as Security,        
               ISNULL(cisub.Sustainability, 0) as Sustainability,        
               ISNULL(cisub.SystemPlatform, 0) as SystemPlatform,        
               ISNULL(cisub.ToolsTemplate, 0) as ToolsTemplate,        
               ISNULL(cisub.WorkingWays, 0) as WorkingWays        
        into #viewTable        
        FROM Program prm        
            INNER JOIN Project prj        
                on prm.ProgramUId = prj.ProgramUId        
                   AND prm.RowStatusUId = @rowStatus        
                   AND prj.RowStatusUId = @rowStatus        
            INNER JOIN ProjectLevel04Map plm        
                on prj.ProjectUId = plm.ProjectUId        
                   AND plm.RowStatusUId = @rowStatus        
            INNER JOIN level04 l4        
                on l4.Level04UId = plm.Level04UId        
                   AND l4.RowStatusUId = @rowStatus        
            INNER JOIN level04level03map l4l3        
                on l4l3.level04uid = plm.level04uid        
                   AND l4l3.RowStatusUId = @rowStatus        
            INNER JOIN LevelHierarchy l3        
                on l3.LevelUId = l4l3.level03uid        
				and l3.level=3
                   AND l3.RowStatusUId = @rowStatus        
            INNER JOIN LevelHierarchy l2        
                on l3.parentid = l2.LevelUId     
				and l2.level=2
                   AND l2.RowStatusUId = @rowStatus        
            INNER JOIN LevelHierarchy l1        
                on l1.LevelUId = l2.parentid
				and l1.level=1
                   AND l1.RowStatusUId = @rowStatus        
            INNER JOIN ChangeImpact ci        
                on ci.ProjectUId = prj.ProjectUId        
                   AND ci.RowStatusUId = @rowStatus  
                   AND ci.ChangeImpactStatus != @descopedCIStatus        
            INNER JOIN CILevel04Map cilmap        
                on ci.ChangeImpactUId = cilmap.ChangeImpactUId        
                   AND plm.Level04UId = cilmap.Level04UId        
                   AND cilmap.RowStatusUId = @rowStatus        
                   AND cilmap.PerceptionOfChange != ''        
                   AND cilmap.PerceptionOfChange is not null        
            INNER JOIN ChangeImpactSubCategoriesScores cisub        
                on cisub.Changeimpactuid = ci.Changeimpactuid        
                   AND cisub.RowStatusUId = @rowStatus        
        WHERE CASE        
                  WHEN @level = 'PROJECT' THEN        
                      prj.ProjectUId        
                  ELSE        
                      prm.ProgramUId        
              END = @id        
              AND (        
                      @restrictedUserUid IS NULL        
                      OR (        
                             @restrictedUserUid IS NOT NULL        
                             AND prj.ProjectUId IN (        
                                                       SELECT id FROM @ProjectsWithAccess        
                                                   )        
                         )        
                  )        
        
        -----------------------------------------------filtered query-------------------------------------        
        
        CREATE TABLE #vw_data_table        
        (     
            id uniqueidentifier,        
            name VARCHAR(255),        
            changeimpactuid uniqueidentifier,        
            PPTAvg FLOAT,        
            People FLOAT,        
  Process FLOAT,        
            Technology FLOAT,        
            CultureBehaviorChange FLOAT,        
            DataAnalytics FLOAT,        
            EmployeeExperience FLOAT,        
            Governance FLOAT,        
            IDE FLOAT,        
            InsightsReporting FLOAT,        
            Leadership FLOAT,        
            LearningSkilling FLOAT,        
            OpModel FLOAT,        
            OrgDesign FLOAT,        
            ProcessProcedures FLOAT,        
            RolesResponsibilities FLOAT,        
            Security FLOAT,        
            Sustainability FLOAT,        
            SystemPlatform FLOAT,        
            ToolsTemplate FLOAT,        
            WorkingWays FLOAT        
        );        
        
      INSERT INTO #vw_data_table         
     SELECT distinct        
            vw.level04uid as id,        
            vw.level04name as name,        
            vw.changeimpactuid,        
            CAST(vw.PPTAvg as FLOAT) as PPTAvg,        
            CAST(vw.People as FLOAT) as People,        
            CAST(vw.Process as FLOAT) as Process,        
            CAST(vw.Technology as FLOAT) as Technology,        
            CAST(vw.CultureBehaviorChange as FLOAT) as CultureBehaviorChange,        
            CAST(vw.DataAnalytics as FLOAT) as DataAnalytics,        
            CAST(vw.EmployeeExperience as FLOAT) as EmployeeExperience,        
            CAST(vw.Governance as FLOAT) as Governance,        
            CAST(vw.IDE as FLOAT) as IDE,        
            CAST(vw.InsightsReporting as FLOAT) as InsightsReporting,        
            CAST(vw.Leadership as FLOAT) as Leadership,        
            CAST(vw.LearningSkilling as FLOAT) as LearningSkilling,        
            CAST(vw.OpModel as FLOAT) as OpModel,        
            CAST(vw.OrgDesign as FLOAT) as OrgDesign,        
            CAST(vw.ProcessProcedures as FLOAT) as ProcessProcedures,        
            CAST(vw.RolesResponsibilities as FLOAT) as RolesResponsibilities,        
            CAST(vw.Security as FLOAT) as Security,        
            CAST(vw.Sustainability as FLOAT) as Sustainability,        
            CAST(vw.SystemPlatform as FLOAT) as SystemPlatform,        
            CAST(vw.ToolsTemplate as FLOAT) as ToolsTemplate,        
            CAST(vw.WorkingWays as FLOAT) as WorkingWays        
        FROM #viewTable vw        
        
              
        ------------------------------------query for main heatmap screen----------------------------------                
        SELECT tb.id,        
               tb.name,        
               SUM(tb.PPTAvg) as pptciRaw,        
               SUM(tb.People) as peopleciRaw,        
               SUM(tb.Process) as processciRaw,        
               SUM(tb.Technology) as technologyciRaw,        
               SUM(tb.CultureBehaviorChange) as CultureBehaviorChangeciRaw,        
               SUM(tb.DataAnalytics) as DataAnalyticsciRaw,        
               SUM(tb.EmployeeExperience) as EmployeeExperienceciRaw,        
               SUM(tb.Governance) as GovernanceciRaw,        
               SUM(tb.IDE) as IDEciRaw,        
               SUM(tb.InsightsReporting) as InsightsReportingciRaw,        
               SUM(tb.Leadership) as LeadershipciRaw,        
               SUM(tb.LearningSkilling) as LearningSkillingciRaw,        
               SUM(tb.OpModel) as OpModelciRaw,        
               SUM(tb.OrgDesign) as OrgDesignciRaw,        
               SUM(tb.ProcessProcedures) as ProcessProceduresciRaw,        
               SUM(tb.RolesResponsibilities) as RolesResponsibilitiesciRaw,        
               SUM(tb.Security) as SecurityciRaw,        
               SUM(tb.Sustainability) as SustainabilityciRaw,        
               SUM(tb.SystemPlatform) as SystemPlatformciRaw,        
               SUM(tb.ToolsTemplate) as ToolsTemplateciRaw,        
               SUM(tb.WorkingWays) as WorkingWaysciRaw,        
               COUNT(tb.ChangeImpactUId) as cicount,      
      COUNT(CASE WHEN tb.People > 0 THEN 1 END) AS cicountaffectedby_people,      
COUNT( CASE WHEN tb.Process > 0 THEN 1 END) AS cicountaffectedby_process,        
COUNT( CASE WHEN tb.Technology > 0 THEN 1 END) AS cicountaffectedby_technology,      
       
COUNT(CASE WHEN tb.CultureBehaviorChange > 0 THEN 1 END) AS cicountaffectedby_culturebehaviorchange,      
COUNT(CASE WHEN tb.EmployeeExperience > 0 THEN 1 END) AS cicountaffectedby_employeeexperience,                                 
COUNT(CASE WHEN tb.IDE > 0 THEN 1 END) AS cicountaffectedby_ide,      
COUNT(CASE WHEN tb.Leadership > 0 THEN 1 END) AS cicountaffectedby_leadership,                    
COUNT(CASE WHEN tb.LearningSkilling > 0 THEN 1 END) AS cicountaffectedby_learningskilling,      
       
COUNT( CASE WHEN tb.Governance > 0 THEN 1 END) AS cicountaffectedby_governance,      
COUNT( CASE WHEN tb.OpModel > 0 THEN 1 END) AS cicountaffectedby_opmodel,                    
COUNT( CASE WHEN tb.OrgDesign > 0 THEN 1 END) AS cicountaffectedby_orgdesign,                                 
COUNT( CASE WHEN tb.ProcessProcedures > 0 THEN 1 END) AS cicountaffectedby_processprocedure,      
COUNT( CASE WHEN tb.RolesResponsibilities > 0 THEN 1 END) AS cicountaffectedby_rolesresponsibilities,                    
COUNT( CASE WHEN tb.Sustainability > 0 THEN 1 END) AS cicountaffectedby_sustainability,                                 
COUNT( CASE WHEN tb.WorkingWays > 0 THEN 1 END) AS cicountaffectedby_workingways,      
       
COUNT( CASE WHEN tb.DataAnalytics > 0 THEN 1 END) AS cicountaffectedby_dataanalytics,                    
COUNT( CASE WHEN tb.InsightsReporting > 0 THEN 1 END) AS cicountaffectedby_insightsreporting,                                 
COUNT( CASE WHEN tb.Security > 0 THEN 1 END) AS cicountaffectedby_security,      
COUNT( CASE WHEN tb.SystemPlatform > 0 THEN 1 END) AS cicountaffectedby_systemplatform,                    
COUNT( CASE WHEN tb.ToolsTemplate > 0 THEN 1 END) AS cicountaffectedby_toolstemplate      
        into #tempTableWithFilters        
        FROM        
        (SELECT * FROM #vw_data_table vw) tb        
        group by tb.id,        
                 tb.name;        
        
        ------------------------------------final result----------------------------------------------------                
        
        WITH MinMaxValues        
        AS (SELECT MIN(pptciRaw) AS pptminVal,        
                   MAX(pptciRaw) AS pptmaxVal,        
                   MIN(peopleciRaw) AS peopleminVal,        
                   MAX(peopleciRaw) AS peoplemaxVal,        
                   MIN(processciRaw) AS processminVal,        
                   MAX(processciRaw) AS processmaxVal,        
                   MIN(technologyciRaw) AS technologyminVal,        
                   MAX(technologyciRaw) AS technologymaxVal,        
                   MIN(CultureBehaviorChangeciRaw) AS CultureBehaviorChangeminVal,        
                   MAX(CultureBehaviorChangeciRaw) AS CultureBehaviorChangemaxVal,        
                   MIN(DataAnalyticsciRaw) AS DataAnalyticsminVal,        
                   MAX(DataAnalyticsciRaw) AS DataAnalyticsmaxVal,        
                   MIN(EmployeeExperienceciRaw) AS EmployeeExperienceminVal,        
                   MAX(EmployeeExperienceciRaw) AS EmployeeExperiencemaxVal,        
                   MIN(GovernanceciRaw) AS GovernanceminVal,        
                   MAX(GovernanceciRaw) AS GovernancemaxVal,        
                   MIN(IDEciRaw) AS IDEminVal,        
                   MAX(IDEciRaw) AS IDEmaxVal,        
                   MIN(LeadershipciRaw) AS LeadershipminVal,        
                   MAX(LeadershipciRaw) AS LeadershipmaxVal,        
                   MIN(InsightsReportingciRaw) AS InsightsReportingminVal,       
                   MAX(InsightsReportingciRaw) AS InsightsReportingmaxVal,        
                   MIN(LearningSkillingciRaw) AS LearningSkillingminVal,        
                   MAX(LearningSkillingciRaw) AS LearningSkillingmaxVal,        
                   MIN(OpModelciRaw) AS OpModelminVal,        
                   MAX(OpModelciRaw) AS OpModelmaxVal,        
                   MIN(OrgDesignciRaw) AS OrgDesignminVal,        
                   MAX(OrgDesignciRaw) AS OrgDesignmaxVal,        
                   MIN(ProcessProceduresciRaw) AS ProcessProceduresminVal,        
                   MAX(ProcessProceduresciRaw) AS ProcessProceduresmaxVal,        
                   MIN(RolesResponsibilitiesciRaw) AS RolesResponsibilitiesminVal,        
       MAX(RolesResponsibilitiesciRaw) AS RolesResponsibilitiesmaxVal,        
                   MIN(SecurityciRaw) AS SecurityminVal,        
                   MAX(SecurityciRaw) AS SecuritymaxVal,        
                   MIN(SustainabilityciRaw) AS SustainabilityminVal,        
                   MAX(SustainabilityciRaw) AS SustainabilitymaxVal,        
                   MIN(SystemPlatformciRaw) AS SystemPlatformminVal,        
                   MAX(SystemPlatformciRaw) AS SystemPlatformmaxVal,        
                   MIN(ToolsTemplateciRaw) AS ToolsTemplateminVal,        
                   MAX(ToolsTemplateciRaw) AS ToolsTemplatemaxVal,        
                   MIN(WorkingWaysciRaw) AS WorkingWaysminVal,        
                   MAX(WorkingWaysciRaw) AS WorkingWaysmaxVal        
            FROM #tempTableWithFilters        
           )        
        SELECT tb.id,        
               tb.name,        
               tb.cicount,        
               dbo.fn_normalizedImpactFormula(tb.pptciRaw, mm.pptminVal, mm.pptmaxVal) AS totalciavg,        
               dbo.fn_normalizedImpactFormula(tb.peopleciRaw, mm.peopleminVal, mm.peoplemaxVal) AS peopleaverage,        
               dbo.fn_normalizedImpactFormula(tb.processciRaw, mm.processminVal, mm.processmaxVal) AS processaverage,        
               dbo.fn_normalizedImpactFormula(tb.technologyciRaw, mm.technologyminVal, mm.technologymaxVal) AS technologyaverage,        
               dbo.fn_normalizedImpactFormula(        
                                                 tb.CultureBehaviorChangeciRaw,        
                                                 mm.CultureBehaviorChangeminVal,        
                                                 mm.CultureBehaviorChangemaxVal        
                                             ) AS culturebehaviorchange_average,        
               dbo.fn_normalizedImpactFormula(tb.DataAnalyticsciRaw, mm.DataAnalyticsminVal, mm.DataAnalyticsmaxVal) AS dataanalytics_average,        
               dbo.fn_normalizedImpactFormula(        
                                                 tb.EmployeeExperienceciRaw,        
                                                 mm.EmployeeExperienceminVal,        
                                                 mm.EmployeeExperiencemaxVal        
                                             ) AS employeeexperience_average,        
               dbo.fn_normalizedImpactFormula(tb.GovernanceciRaw, mm.GovernanceminVal, mm.GovernancemaxVal) AS governance_average,        
               dbo.fn_normalizedImpactFormula(tb.IDEciRaw, mm.IDEminVal, mm.IDEmaxVal) AS ide_average,        
               dbo.fn_normalizedImpactFormula(        
                                                 tb.InsightsReportingciRaw,        
                                                 mm.InsightsReportingminVal,        
                                                 mm.InsightsReportingmaxVal        
                                             ) AS insightsreporting_average,        
               dbo.fn_normalizedImpactFormula(tb.LeadershipciRaw, mm.LeadershipminVal, mm.LeadershipmaxVal) AS leadership_average,        
               dbo.fn_normalizedImpactFormula(        
                              tb.LearningSkillingciRaw,        
                                                 mm.LearningSkillingminVal,        
                                                 mm.LearningSkillingmaxVal        
                                             ) AS learningskilling_average,        
               dbo.fn_normalizedImpactFormula(tb.OpModelciRaw, mm.OpModelminVal, mm.OpModelmaxVal) AS opmodel_average,        
               dbo.fn_normalizedImpactFormula(tb.OrgDesignciRaw, mm.OrgDesignminVal, mm.OrgDesignmaxVal) AS orgdesign_average,     
               dbo.fn_normalizedImpactFormula(        
                                                 tb.ProcessProceduresciRaw,        
                                                 mm.ProcessProceduresminVal,        
                                                 mm.ProcessProceduresmaxVal        
                                             ) AS processprocedure_average,        
               dbo.fn_normalizedImpactFormula(        
                                                 tb.RolesResponsibilitiesciRaw,        
                                                 mm.RolesResponsibilitiesminVal,        
                      mm.RolesResponsibilitiesmaxVal        
                                             ) AS rolesresponsibilities_average,        
               dbo.fn_normalizedImpactFormula(tb.SecurityciRaw, mm.SecurityminVal, mm.SecuritymaxVal) AS security_average,        
               dbo.fn_normalizedImpactFormula(tb.SustainabilityciRaw, mm.SustainabilityminVal, mm.SustainabilitymaxVal) AS sustainability_average,        
               dbo.fn_normalizedImpactFormula(tb.SystemPlatformciRaw, mm.SystemPlatformminVal, mm.SystemPlatformmaxVal) AS systemplatform_average,        
               dbo.fn_normalizedImpactFormula(tb.ToolsTemplateciRaw, mm.ToolsTemplateminVal, mm.ToolsTemplatemaxVal) AS toolstemplate_average,        
               dbo.fn_normalizedImpactFormula(tb.WorkingWaysciRaw, mm.WorkingWaysminVal, mm.WorkingWaysmaxVal) AS workingways_average ,    
      tb.cicountaffectedby_people,    
tb.cicountaffectedby_process,      
tb.cicountaffectedby_technology,    
     
tb.cicountaffectedby_culturebehaviorchange,    
tb.cicountaffectedby_employeeexperience,                               
tb.cicountaffectedby_ide,    
tb.cicountaffectedby_leadership,                  
tb.cicountaffectedby_learningskilling,    
     
tb.cicountaffectedby_governance,    
tb.cicountaffectedby_opmodel,                  
tb.cicountaffectedby_orgdesign,                               
tb.cicountaffectedby_processprocedure,    
tb.cicountaffectedby_rolesresponsibilities,                  
tb.cicountaffectedby_sustainability,                               
tb.cicountaffectedby_workingways,    
     
tb.cicountaffectedby_dataanalytics,                  
tb.cicountaffectedby_insightsreporting,                               
tb.cicountaffectedby_security,    
tb.cicountaffectedby_systemplatform,                  
tb.cicountaffectedby_toolstemplate,    
pmp.projectUId    
        FROM #tempTableWithFilters tb        
            CROSS JOIN MinMaxValues mm    
   INNER JOIN ProjectLevel04Map pmp on pmp.level04uid = tb.id and pmp.rowstatusuid =@rowStatus ;        
        
        DROP TABLE #tempTableWithFilters        
        COMMIT TRANSACTION;        
    END TRY        
    BEGIN CATCH        
        ROLLBACK TRANSACTION;        
        SELECT TRY_CAST(        
               (        
                   SELECT 'Error occured in retrieving data! ' + ERROR_MESSAGE() + CAST(ERROR_LINE() AS VARCHAR(50)) AS OutputMessage,        
                          0 AS OutputCode        
                   FOR JSON PATH        
               ) AS VARCHAR(MAX)) AS Output_JSON        
    END CATCH;        
END;