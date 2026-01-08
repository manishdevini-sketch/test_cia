/*Procedure:        [dbo].[usp_getciorganizationSummary3flow]                          
Create Date:        2025-01-23                              
Author:             NIDHI                           
Description:        This SP gives CIHeatMap View by Organization level3                                
Call by:            Repo - [CP_ChangeImpact]                            
Affected table(s):                              
Used By:            Change Impact Page                                  
    
EXEC [dbo].[usp_getciorganizationSummary4Flow]                         
@id=N'9893F746-E428-4240-A671-208DEAA210F7',                        
@level=N'PROJECT',             
@workstreams=N'', @level1=N'', @level2=N'', @level3=N'', @stakeholders=N'',                         
@location1=N'', @location2=N'',                        
@location3=N'' , @bph1=N'', @bph2=N'', @bph3=N''  

    
****************************************************************************************************                            
SUMMARY OF CHANGES                            
Date(yyyy-mm-dd)    Author              Comments                            
------------------- ------------------- ------------------------------------------------------------                            
2025-01-23          NIDHI                US:31432  
2025-04-05          Ritesh                old usp_getciorganizationSummaryLevel4 SP Optimized
***************************************************************************************************/
CREATE PROCEDURE [dbo].[usp_getciorganizationSummary4Flow]      
    @level VARCHAR(50),      
    @id NVARCHAR(MAX),      
    @workstreams NVARCHAR(MAX),      
    @stakeholders NVARCHAR(MAX),      
    @location1 NVARCHAR(MAX),      
    @location2 NVARCHAR(MAX),      
    @location3 NVARCHAR(MAX),      
    @bph1 NVARCHAR(MAX),      
    @bph2 NVARCHAR(MAX),      
    @bph3 NVARCHAR(MAX),      
    @level1 NVARCHAR(MAX),      
    @level2 NVARCHAR(MAX),      
    @level3 NVARCHAR(MAX),      
    @restrictedUserUid UNIQUEIDENTIFIER = NULL      
AS      
BEGIN      
    SET NOCOUNT ON;      
    BEGIN TRY      
        BEGIN TRANSACTION;      
        DECLARE @rowStatus UNIQUEIDENTIFIER= '00100000-0000-0000-0000-000000000000';      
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
               lv.LevelUId as Level03UId,      
               lv.Name as level03Name,      
               lc.LevelUId as Level02UId,      
               lc.Name as level02Name,      
               ld.LevelUId as Level01UId,      
               ld.Name as level01Name,      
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
                INNER JOIN LevelHierarchy AS lv ON lv.LevelUId=l4l3.Level03UId AND                              
                 lv.RowstatusUId=@rowStatus         
               INNER JOIN LevelHierarchy AS lc ON lc.LevelUId=lv.parentid AND                              
                  lv.RowstatusUId=@rowStatus        
                INNER JOIN LevelHierarchy AS ld ON ld.LevelUId=lc.parentid AND                              
                 ld.RowstatusUId=@rowStatus        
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
              AND (      
                      (      
                          LEN(@stakeholders) = 0      
                          AND LEN(@level1) = 0      
                          AND LEN(@level2) = 0      
                          AND LEN(@level3) = 0      
                      )      
                      OR (      
                             LEN(@stakeholders) > 0      
                             AND l4.Level04UId IN (      
                                                      SELECT value FROM STRING_SPLIT(@stakeholders, ',')      
                                                  )      
                         )      
                      OR (      
      LEN(@level1) > 0      
                             AND ld.LevelUId IN (      
                                                      SELECT value FROM STRING_SPLIT(@level1, ',')      
                                                  )      
                         )      
                      OR (      
                             LEN(@level2) > 0      
                             AND lc.LevelUId  IN (      
                                                      SELECT value FROM STRING_SPLIT(@level2, ',')      
                                                  )      
                         )      
                      OR (      
                             LEN(@level3) > 0      
    AND lv.LevelUId  IN (      
                                                      SELECT value FROM STRING_SPLIT(@level3, ',')      
                                                  )      
                         )      
                  )      
      
         -------------------------------------workstream filter -----------------------------------      
        CREATE TABLE #wsFilter      
        (      
            ChangeImpactUId uniqueidentifier      
        );      
        IF (LEN(@workstreams) > 0)      
        BEGIN      
            INSERT INTO #wsFilter      
            SELECT distinct      
                ciws.ChangeImpactUId AS ChangeImpactUId      
            FROM       
   Project prj      
   INNER JOIN ProjectWorkStreamMap AS ws      
                    ON prj.ProjectUId = ws.ProjectUId      
                       AND ws.RowStatusUId = @rowStatus      
                       AND prj.RowStatusUId = @rowStatus      
   INNER JOIN  CIWorkstreamMap AS ciws      
                    ON ws.ProjectWorkStreamMapUId = ciws.WorkstreamUId      
                       AND ciws.RowStatusUId = @rowStatus      
            WHERE (ws.ProjectWorkstreamMapUId IN (      
                                                         SELECT value AS ProjectWorkstreamMapUId      
                                                         FROM STRING_SPLIT(@workstreams, ',')      
                                                     )      
                      )      
                  AND CASE      
                          WHEN @level = 'PROJECT' THEN      
                              prj.ProjectUId      
                          ELSE      
                              prj.ProgramUId      
                      END = @id      
            GROUP BY ciws.ChangeImpactUId      
        END      
        -----------------------------------------bph1 filter ---------------------------------------------------      
        CREATE TABLE #bphFilter      
        (      
            ChangeImpactUId uniqueidentifier,      
            Name NVARCHAR(MAX)      
        );      
        IF (LEN(@bph1) > 0)      
        BEGIN      
      
            INSERT INTO #bphFilter      
            SELECT distinct      
                ci.ChangeImpactUId,    
                       string_agg(CONVERT(NVARCHAR(max), bph.Name), ';') AS Name      
    
            FROM Project prj      
     INNER JOIN ChangeImpact ci       
                    on prj.ProjectUId = ci.ProjectUId      
                       AND ci.RowstatusUId = @rowStatus      
                       AND prj.RowstatusUId = @rowStatus    
                       AND ci.ChangeImpactStatus != @descopedCIStatus      
                JOIN CIBPHMap cibph      
                    ON cibph.ChangeImpactUId = ci.ChangeImpactUId      
                       AND cibph.RowstatusUId = @rowStatus      
                JOIN BusinessProcessHierarchy bph      
                    ON bph.BusinessProcessHierarchyUId = cibph.BusinessProcessHierarchyUId      
                       AND bph.RowstatusUId = @rowStatus      
                       AND bph.Level = 1      
            WHERE (cibph.BusinessProcessHierarchyUId IN (      
                                                            SELECT value AS BusinessProcessHierarchyUId FROM STRING_SPLIT(@bph1, ',')      
                                                        )      
                  )      
                  AND CASE      
                          WHEN @level = 'PROJECT' THEN      
                              prj.ProjectUId      
          ELSE      
                              prj.ProgramUId      
                      END = @id      
            GROUP BY ci.changeimpactuid      
        END      
        ------------------------------------------bph2 filter------------------------------------------------------      
        IF (LEN(@bph2) > 0)      
        BEGIN      
      
            INSERT INTO #bphFilter      
            SELECT ci.ChangeImpactUId,      
                   string_agg(CONVERT(NVARCHAR(max), bph.Name), ';') AS Name      
             FROM Project prj      
     INNER JOIN ChangeImpact ci       
                    on prj.ProjectUId = ci.ProjectUId      
                       AND ci.RowstatusUId = @rowStatus      
                       AND prj.RowstatusUId = @rowStatus    
                       AND ci.ChangeImpactStatus != @descopedCIStatus      
                JOIN CIBPHMap cibph      
                    ON cibph.ChangeImpactUId = ci.ChangeImpactUId      
                       AND cibph.RowstatusUId = @rowStatus      
                JOIN BusinessProcessHierarchy bph      
                    ON bph.BusinessProcessHierarchyUId = cibph.BusinessProcessHierarchyUId      
                       AND bph.RowstatusUId = @rowStatus      
                       AND bph.Level = 2      
            WHERE (cibph.BusinessProcessHierarchyUId IN (      
                                                            SELECT value AS BusinessProcessHierarchyUId FROM STRING_SPLIT(@bph2, ',')      
                                                        )      
                  )      
                  AND CASE      
                          WHEN @level = 'PROJECT' THEN      
                              prj.ProjectUId      
                          ELSE      
                              prj.ProgramUId      
                      END = @id      
            GROUP BY ci.changeimpactuid      
        END      
        --------------------------------bph3 filter------------------------------------------------      
        IF (LEN(@bph3) > 0)      
        BEGIN      
      
            INSERT INTO #bphFilter      
            SELECT ci.ChangeImpactUId,      
                   string_agg(CONVERT(NVARCHAR(max), bph.Name), ';') AS Name      
            FROM Project prj      
     INNER JOIN ChangeImpact ci       
                    on prj.ProjectUId = ci.ProjectUId      
                       AND ci.RowstatusUId = @rowStatus      
                       AND prj.RowstatusUId = @rowStatus    
                       AND ci.ChangeImpactStatus != @descopedCIStatus      
                JOIN CIBPHMap cibph      
                    ON cibph.ChangeImpactUId = ci.ChangeImpactUId      
                       AND cibph.RowstatusUId = @rowStatus      
                JOIN BusinessProcessHierarchy bph      
                    ON bph.BusinessProcessHierarchyUId = cibph.BusinessProcessHierarchyUId      
                       AND bph.RowstatusUId = @rowStatus      
                       AND bph.Level = 3      
            WHERE (cibph.BusinessProcessHierarchyUId IN (      
                                                            SELECT value AS BusinessProcessHierarchyUId FROM STRING_SPLIT(@bph3, ',')      
                    )      
                  )      
                  AND CASE      
                          WHEN @level = 'PROJECT' THEN      
                              prj.ProjectUId      
                          ELSE      
                              prj.ProgramUId      
                      END = @id      
            GROUP BY ci.changeimpactuid      
        END      
        ------------------------------------------loc1 filter -----------------------------------------------      
        CREATE TABLE #locFilter      
        (      
            ChangeImpactUId uniqueidentifier,      
            Name NVARCHAR(MAX)      
        );      
        IF (LEN(@location1) > 0)      
        BEGIN      
      
            INSERT INTO #locFilter      
            SELECT loc1.ChangeImpactUId,      
                   string_agg(CAST(loc1.LocationLevel1 AS NVARCHAR(MAX)), ';') AS Name      
            FROM      
            (      
                SELECT DISTINCT      
                    case when l1.level=1 then l1.name end as LocationLevel1,      
 ci.ChangeImpactUId      
                FROM Project prj      
     INNER JOIN ChangeImpact ci       
                    on prj.ProjectUId = ci.ProjectUId      
                       AND ci.RowstatusUId = @rowStatus      
                       AND prj.RowstatusUId = @rowStatus     
                       AND ci.ChangeImpactStatus != @descopedCIStatus     
                    JOIN CILocationMap ciloc      
                        ON ci.ChangeImpactUId = ciloc.ChangeImpactUId      
                           AND ciloc.RowstatusUId = @rowStatus      
                    --JOIN location1 l1      
                    --    ON l1.Location1UId = ciloc.Location1UId      
                             
  INNER hash JOIN LocationHierarchy l3 ON l3.LocationUId = ciloc.Location3UId                        
  INNER hash JOIN LocationHierarchy l2 ON l2.LocationUId = l3.parentid                        
  INNER hash JOIN LocationHierarchy l1 ON l1.LocationUId = l2.parentid                        
  and l1.level=1   
   AND l1.RowStatusUId = @rowStatus     
    AND l2.RowStatusUId = @rowStatus     
  AND l3.RowStatusUId = @rowStatus     
                WHERE (l1.LocationUId IN (      
                                              SELECT value AS location1 FROM STRING_SPLIT(@location1, ',')      
                                          )      
                      )      
                      AND CASE      
                              WHEN @level = 'PROJECT' THEN      
                                  prj.ProjectUId      
                              ELSE      
                                  prj.ProgramUId      
                          END = @id      
            ) AS loc1      
            GROUP BY loc1.ChangeImpactUId      
        END      
        ---------------------------------------------------loc2 filter --------------------------------      
        IF (LEN(@location2) > 0)      
        BEGIN      
      
            INSERT INTO #locFilter      
            SELECT loc2.ChangeImpactUId,      
                   string_agg(CAST(loc2.LocationLevel2 AS NVARCHAR(MAX)), ';') AS name      
            FROM      
            (      
                SELECT DISTINCT      
                    case when l2.level=2 then l2.name end as LocationLevel2,      
                    ci.ChangeImpactUId      
                FROM Project prj      
     INNER JOIN ChangeImpact ci       
                    on prj.ProjectUId = ci.ProjectUId      
                       AND ci.RowstatusUId = @rowStatus      
                       AND prj.RowstatusUId = @rowStatus     
                       AND ci.ChangeImpactStatus != @descopedCIStatus     
                    JOIN CILocationMap ciloc      
                        ON ci.ChangeImpactUId = ciloc.ChangeImpactUId      
                           AND ciloc.RowstatusUId = @rowStatus      
                       INNER hash JOIN LocationHierarchy l3 ON l3.LocationUId = ciloc.Location3UId                        
                      INNER hash JOIN LocationHierarchy l2 ON l2.LocationUId = l3.parentid          
                       and l2.level=2         
        AND l2.RowstatusUId = @rowStatus    
        AND l3.RowstatusUId = @rowStatus    
                WHERE (l2.LocationUId IN (      
                                              SELECT value AS location2 FROM STRING_SPLIT(@location2, ',')      
                                         )      
                      )      
                      AND CASE      
                              WHEN @level = 'PROJECT' THEN                                        prj.ProjectUId      
                              ELSE      
                                  prj.ProgramUId      
                          END = @id      
            ) AS loc2      
            GROUP BY loc2.ChangeImpactUId      
        END      
        -----------------------------------------------loc3 filter -------------------------------------------      
        IF (LEN(@location3) > 0)      
        BEGIN      
            INSERT INTO #locFilter      
            SELECT loc3.ChangeImpactUId,      
                   string_agg(CAST(loc3.LocationLevel3 AS NVARCHAR(MAX)), ';') AS name      
  
 FROM                          
    (  SELECT                          
        DISTINCT                          
        case when l2.level=3 then l2.name end as LocationLevel3,                         
        ci.ChangeImpactUId   
            FROM Project prj      
     INNER JOIN ChangeImpact ci       
                    on prj.ProjectUId = ci.ProjectUId      
                       AND ci.RowstatusUId = @rowStatus      
                       AND prj.RowstatusUId = @rowStatus    
                       AND ci.ChangeImpactStatus != @descopedCIStatus      
                JOIN CILocationMap ciloc      
                    ON ci.ChangeImpactUId = ciloc.ChangeImpactUId      
                       AND ciloc.RowstatusUId = @rowStatus      
                     inner hash JOIN LocationHierarchy l2 ON l2.LocationUId = ciloc.Location3UId          
                     and l2.level=3      
      AND l2.RowstatusUId = @rowStatus   
            WHERE (l2.LocationUId IN (      
                                          SELECT value AS location3 FROM STRING_SPLIT(@location3, ',')      
                                      )      
                  )      
                  AND CASE      
                          WHEN @level = 'PROJECT' THEN      
                              prj.ProjectUId      
                          ELSE      
                              prj.ProgramUId      
                      END = @id      
       )  AS loc3  
            GROUP BY loc3.ChangeImpactUId      
        END      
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
      
        DECLARE @sql NVARCHAR(MAX);      
        SET @sql      
            = 'INSERT INTO #vw_data_table       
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
        FROM #viewTable vw'      
      
        IF LEN(@workstreams) > 0      
        BEGIN      
            SET @sql += ' INNER JOIN #wsFilter i ON i.ChangeImpactUId = vw.changeimpactuid';      
        END      
      
        IF LEN(@bph1) > 0      
           OR LEN(@bph2) > 0      
           OR LEN(@bph3) > 0      
        BEGIN      
            SET @sql += ' INNER JOIN #bphFilter b ON b.ChangeImpactUId = vw.changeimpactuid';      
        END      
      
        IF LEN(@location1) > 0      
           OR LEN(@location2) > 0             OR LEN(@location3) > 0      
        BEGIN      
            SET @sql += ' INNER JOIN #locFilter loc ON loc.ChangeImpactUId = vw.changeimpactuid';      
        END      
        print @sql;      
        EXEC sp_executesql @sql;      
           
      
      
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
               COUNT(tb.ChangeImpactUId) as cicount      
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
               dbo.fn_normalizedImpactFormula(tb.WorkingWaysciRaw, mm.WorkingWaysminVal, mm.WorkingWaysmaxVal) AS workingways_average      
        FROM #tempTableWithFilters tb      
            CROSS JOIN MinMaxValues mm;      
      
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