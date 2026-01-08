/*                         
Procedure:          [usp_getinsightLevel03]                         
Create Date:        2025-03-20                         
Author:             Vijayvardhan Reddy                         
Description:        This SP will return change impacted stakeholders data                          
Call by:            Repo - [CP_Admin]                         
Affected table(s):                          
Used By:            Change Impact Page                         
Usage:              EXEC dbo.[usp_getinsightLevel03]                         
                        @Level = 'PROGRAM' OR 'PROJECT',        
      @period = 'This month' OR 'Next month' OR 'Previous month' OR 'Overall'        
                        @ID = '981C9EB7-47A9-4432-8F34-7285500D45B0' (project/program id)              
*/
CREATE PROCEDURE [dbo].[usp_getinsightLevel03]
    @ID UNIQUEIDENTIFIER,
    @Level NVARCHAR(max),
    @period NVARCHAR(max),
    @restrictedUserUid UNIQUEIDENTIFIER = NULL
AS  
BEGIN  
    BEGIN TRY  
	    DECLARE @RowStatusUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';
        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);  
        DECLARE @descopedCIStatus NVARCHAR(10) = 'Descoped';  
  
        IF @restrictedUserUid IS NOT NULL  
        BEGIN  
            INSERT INTO @ProjectsWithAccess  
            SELECT a.id  
            FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a  
        END  
  
        DECLARE @currentDate DATETIME;  
  
        SET @currentDate = GETDATE();  
  
        -- Fetch data                                     
        SELECT ci.ChangeImpactUId AS ChangeImpactID,  
               shg.Level04UId AS StakeholderID,  
               cism.PerceptionOfChange AS PerceptionOfChange,  
               ci.ProjectUId AS ProjectID,  
               ci.People AS People,  
               ci.Process AS Process,  
               ci.Technology AS Technology,  
               l3.LevelUId as level03Id,  
               l3.name as level03,  
               CASE  
                   WHEN PM.InfluenceLevel = 1 THEN  
                       'Low'  
                   WHEN PM.InfluenceLevel = 2 THEN  
                       'Medium'  
                   WHEN PM.InfluenceLevel = 3 THEN  
                       'High'  
               END AS InfluenceLevel,  
               CASE  
                   WHEN PM.Involvement = 1 THEN  
                       'Low'  
                   WHEN PM.Involvement = 2 THEN  
                       'Medium'  
                   WHEN PM.Involvement = 3 THEN  
                       'High'  
                   WHEN PM.Involvement = 0 THEN  
                       'TBD'  
               END AS Involvement,  
               string_Agg(CAST(REPLACE(REPLACE(PM.EstimateNoOfEmployees, '[', ''), ']', '') AS NVARCHAR(max)), ',') AS EstimateNoOfEmployees,  
               CS.EmployeeExperience,  
               CS.Leadership,  
               CS.CultureBehaviorChange,  
               CS.LearningSkilling,  
               CS.IDE,  
               CS.OpModel,  
               CS.ProcessProcedures,  
               CS.OrgDesign,  
               CS.RolesResponsibilities,  
               CS.WorkingWays,  
               CS.Governance,  
               CS.Sustainability,  
               CS.DataAnalytics,  
               CS.InsightsReporting,  
               CS.[Security],  
               CS.SystemPlatform,  
               CS.ToolsTemplate  
        FROM Project AS prj  
            INNER JOIN ChangeImpact AS ci  
                ON ci.ProjectUId = prj.ProjectUId  
                   AND ci.RowStatusUId = @RowStatusUId  
                   AND ci.ChangeImpactStatus != @descopedCIStatus  
            INNER JOIN CILevel04Map AS cism  
                ON cism.ChangeImpactUId = ci.ChangeImpactUId  
                   AND cism.RowStatusUId = @RowStatusUId  
            INNER JOIN Level04 AS shg  
                ON shg.Level04UId = cism.Level04UId  
                   AND shg.RowStatusUId = @RowStatusUId  
INNER JOIN ProjectLevel04Map PM  
                ON PM.ProjectUId = prj.ProjectUId  
                   AND PM.Level04UId = shg.Level04UId  
                   AND PM.RowStatusUId = @RowStatusUId  
            INNER JOIN ChangeImpactSubCategoriesScores CS  
                ON CS.ChangeImpactUId = ci.ChangeImpactUId  
                   AND CS.RowStatusUId = @RowStatusUId  
            INNER JOIN Level04Level03Map as l4l3  
                ON l4l3.level04uid = shg.level04uid  
                   AND l4l3.RowStatusUId = @RowStatusUId  
            INNER JOIN LevelHierarchy as l3  
                ON l3.leveluid = l4l3.level03uid  
				AND l3.level = 3
                   AND l3.RowStatusUId = @RowStatusUId  
        WHERE (  
                  (  
                      @Level = 'PROJECT'  
                      AND prj.ProjectUId = @ID  
                  )  
                  OR (  
                         @Level = 'PROGRAM'  
                         AND prj.ProgramUId = @ID  
                     )  
              )  
              AND (  
                      @restrictedUserUid IS NULL  
                      OR (  
                             @restrictedUserUid IS NOT NULL  
                             AND prj.ProjectUId IN (  
                                                       SELECT id FROM @ProjectsWithAccess  
                                                   )  
                         )  
                  )  
              AND prj.RowStatusUId = @RowStatusUId  
              AND (  
                      (  
                          @period = 'This month'  
                          AND (  
                                  (  
                                      (  
                                          MONTH(ci.StartDate) = MONTH(GETDATE())  
                                          AND YEAR(ci.StartDate) = YEAR(GETDATE())  
                                      )  
                                      AND ci.EndDate IS NULL  
                                  )  
                                  OR (  
                                         MONTH(ci.EndDate) = MONTH(GETDATE())  
                                         AND YEAR(ci.EndDate) = YEAR(GETDATE())  
                                     )  
                                  OR (  
                                         ci.StartDate <= GETDATE()  
                                         AND ci.EndDate >= GETDATE()  
                                     )  
                              )  
                      )  
                      OR (  
                             @period = 'Next month'  
                             AND (  
                                     (  
                                         (  
                                             MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, 1, GETDATE()))  
                                             AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, 1, GETDATE()))  
                                         )  
                                         AND ci.EndDate IS NULL  
                                     )  
                                     OR (  
                                            MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, 1, GETDATE()))  
                                            AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, 1, GETDATE()))  
                                        )  
                                     OR (  
                                            ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, getDate()) + 1, 0)  
                                            AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, getDate()) + 2, 0)  
                                        )  
                                 )  
                         )  
                      OR (  
                             @period = 'Previous month'  
                             AND (  
                                     (  
                                        MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE()))  
                                        AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE()))  
                                     )  
                                     OR 
                                        (  
                                            MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE()))  
                                            AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE()))  
                                        )  
                                     OR (  
                                            ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, getDate()) - 1, 0)  
                                            AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, getDate()), 0)  
                                        )  
                                 )  
                         )  
                      OR (@period = 'Overall')  
                  )  
        GROUP BY ci.ChangeImpactUId,  
                 shg.Level04UId,  
                 cism.PerceptionOfChange,  
                 ci.ProjectUId,  
                 ci.People,  
                 ci.Process,  
                 ci.Technology,  
                 shg.Name,  
                 PM.InfluenceLevel,  
                 PM.Involvement,  
                 PM.EstimateNoOfEmployees,  
                 CS.EmployeeExperience,  
                 CS.Leadership,  
                 CS.CultureBehaviorChange,  
                 CS.LearningSkilling,  
                 CS.IDE,  
                 CS.OpModel,  
                 CS.ProcessProcedures,  
                 CS.OrgDesign,  
                 CS.RolesResponsibilities,  
                 CS.WorkingWays,  
                 CS.Governance,  
                 CS.Sustainability,  
                 CS.DataAnalytics,  
                 CS.InsightsReporting,  
                 CS.[Security],  
                 CS.SystemPlatform,  
                 CS.ToolsTemplate,  
                 l3.LevelUId,  
                 l3.name;  
  
    END TRY  
    BEGIN CATCH  
        SELECT ERROR_MESSAGE() AS Error  
    END CATCH  
END