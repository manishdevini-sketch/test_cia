/* Procedure:              [usp_calculateciriskaverage]                   
Create Date:        2023-10-31                   
Author:             Nidhi Jawa                   
Description:        This SP will give CI risk average                   
Call by:            Repo - [CP_ChangeImpact], [CP_Admin]                   
Affected table(s):                    
Used By:            Change Impact Page                   
Usage:              EXEC dbo.usp_calculateciriskaverage                                           
      @id = 'A7DFADCA-E281-4901-81DD-01594986A81B'   ,                                    
      @level = 'PROJECT' or 'PROGRAM'                                           
                                     .                   
****************************************************************************************************                   
SUMMARY OF CHANGES Date(yyyy-mm-dd)    Author              Comments                  
------------------- ------------------- ------------------------------------------------------------                   
2023-10-31          Nidhi Jawa     Added to new table design                       
2024-05-08          Micah Aves     Handle CI dates                   
**************************************************************************************************                    
*/            
CREATE PROCEDURE [dbo].[usp_calculateciriskaverage] @id UNIQUEIDENTIFIER                      
    , @level NVARCHAR(max) ,    
 @period NVARCHAR(max),    
     @restrictedUserUid UNIQUEIDENTIFIER = NULL                     
AS                      
BEGIN                      
    BEGIN TRY                      
        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);  
        DECLARE @RowStatusUId UNIQUEIDENTIFIER;      
         SET @RowStatusUId = '00100000-0000-0000-0000-000000000000'                                  
        IF @restrictedUserUid IS NOT NULL                      
        BEGIN                      
            INSERT INTO @ProjectsWithAccess                      
            SELECT a.id                      
            FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a                      
        END                      
                      
        DECLARE @changeImpactIds NVARCHAR(max);                      
                                          
                    SELECT DISTINCT tb.change_impact_id                      
                        , tb.title  ,            
                         tb.people AS people,    
       tb.process AS process,    
       tb.technology AS technology,    
                               
                  -- Assign risk category based on the calculated risk score                    
       
                     CASE              -- If either risk_level_score or risk_likelihood_score is TBD (0), set risk score to 4                        
                          WHEN tb.risk_level_score = 0 OR tb.risk_likelihood_score = 0   THEN 4                       
                          ELSE   
    tb.risk_level_score * tb.risk_likelihood_score -- Otherwise, calculate the risk score by multiplying                   
                       END AS risk_score,  
         CASE                      
       WHEN   tb.risk_level_score = 0 OR tb.risk_likelihood_score = 0   THEN 'Medium'  
    WHEN   tb.risk_level_score  * tb.risk_likelihood_score IN (1, 2) THEN 'Low'                      
       WHEN tb.risk_level_score * tb.risk_likelihood_score IN (3, 4) THEN 'Medium'                      
       WHEN tb.risk_level_score * tb.risk_likelihood_score IN (6, 9) THEN 'High'                           
      END AS risk_category,          
                           CASE                           
    WHEN tb.risk_level_score = 0                          
       OR tb.risk_likelihood_score = 0                          
       THEN (ROUND(tb.pptavg, 2) * 4)                          
   ELSE (ROUND(tb.pptavg, 2) * ((tb.risk_level_score) * (tb.risk_likelihood_score)))                          
END AS risk_avg_prod,                  
tb.ProjectId,                
ROUND(tb.pptavg, 2) AS pptavg,                
CASE                         
    WHEN ROUND(tb.pptavg, 2) >= 0.01 AND ROUND(tb.pptavg, 2) <= 1 THEN 'Very low'                        
    WHEN ROUND(tb.pptavg, 2) > 1 AND ROUND(tb.pptavg, 2) <= 2 THEN 'Low'                         
    WHEN ROUND(tb.pptavg, 2) > 2 AND ROUND(tb.pptavg, 2) <= 3 THEN 'Medium'                        
    WHEN ROUND(tb.pptavg, 2) > 3 AND ROUND(tb.pptavg, 2) <= 4 THEN 'High'                        
    WHEN ROUND(tb.pptavg, 2) > 4 AND ROUND(tb.pptavg, 2) <= 5 THEN 'Very high'                                 
END AS pptavg_category           
                    FROM (                      
                        SELECT ci.ChangeImpactUId AS change_impact_id                      
                            , ci.title                      
                            , ci.people AS people                      
                            , ci.process AS process                      
                            , ci.technology AS technology                      
                            , CAST((CAST((ci.people + ci.process + ci.technology) AS FLOAT) / 3) AS FLOAT) AS pptavg       --average CI score           
                            , CASE                       
                                WHEN ci.RiskLevel = 'Low'                      
                      THEN 1                      
                                WHEN ci.RiskLevel = 'Medium'                      
                                    THEN 2                      
                                WHEN ci.RiskLevel = 'High'                      
                                    THEN 3                      
                                WHEN ci.RiskLevel = 'TBD'                      
                                    THEN 0                      
                                END AS risk_level_score                      
                            , CASE                       
                                WHEN ci.RiskLikelihood = 'Low'                      
                                    THEN 1                      
                                WHEN ci.RiskLikelihood = 'Medium'                      
                                    THEN 2                      
                                WHEN ci.RiskLikelihood = 'High'                      
                                    THEN 3                      
                                WHEN ci.RiskLikelihood = 'TBD'                      
                                    THEN 0                      
                                END AS risk_likelihood_score ,              
                                ci.ProjectUId as ProjectId                     
                        FROM ChangeImpact ci                      
         LEFT OUTER JOIN Project p                      
                            ON ci.ProjectUId = p.ProjectUId                      
                                AND p.RowStatusUId = @RowStatusUId                      
                        JOIN cilevel04map cilvl4                      
                            ON ci.changeimpactuid = cilvl4.changeimpactuid                      
                                AND cilvl4.RowStatusUId = @RowStatusUId                      
                        JOIN projectlevel04map prjlvl4                      
                            ON prjlvl4.level04uid = cilvl4.level04uid                      
                                AND prjlvl4.projectuid = ci.projectuid                      
                                AND prjlvl4.RowStatusUId = @RowStatusUId                      
                        WHERE  (                      
                                (                      
     @Level = 'PROJECT'                      
                                    AND p.ProjectUId = @ID                      
                                    )                      
                OR (                      
                                    @Level = 'PROGRAM'                      
         AND p.ProgramUId = @ID              
         )              
        ) AND ci.ChangeImpactStatus != 'Descoped'              
       AND ci.RowStatusUId = @RowStatusUId                  
                     
                            AND (                      
                                @restrictedUserUid IS NULL                      
                                OR (                      
                                    @restrictedUserUid IS NOT NULL                      
                                    AND ci.ProjectUId IN (                
                                        SELECT id                      
                                        FROM @ProjectsWithAccess                      
                                        )                      
                                    )                      
                   )        
     AND ((@period = 'This month'      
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
                            ci.StartDate <= GETDATE() AND ci.EndDate >= GETDATE()           
                        )              
     ))      
     OR (@period = 'Next month'      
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
      ))      
      OR (@period = 'Previous month'      
    AND (              
       
        (              
            MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE()))            
            AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE()))                        
        )              
        
        OR (              
            MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE()))               
            AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE()))              
        )              
       
        OR (              
            ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) -1 , 0)  
            AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0) 
        )  
    )
)      
     OR (@period = 'Overall'))                     
                        ) tb     ;               
        -- collect change_impact_ids                                
        WITH ChangeImpactIds                      
        AS (                      
            SELECT ci.ChangeImpactUId AS change_impact_id                      
            FROM ChangeImpact ci                      
            WHERE  (                      
                    (                      
                        @Level = 'PROJECT'                      
                        AND ci.ProjectUId = @ID                      
            )                      
                    OR (                      
                        @Level = 'PROGRAM'                      
                        AND ci.ProjectUId IN (                      
                           SELECT ProjectUId              
                            FROM Project              
                            WHERE ProgramUId = @ID              
                                AND RowStatusUId = @RowStatusUId              
                     
                            )                      
                        )                      
                    )                      
                AND (                      
                    @restrictedUserUid IS NULL                      
                    OR (                      
                        @restrictedUserUid IS NOT NULL                      
                        AND ci.ProjectUId IN (                      
                            SELECT id                      
                            FROM @ProjectsWithAccess                      
                            )                      
                        )                      
                    )   AND ((@period = 'This month'      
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
                            ci.StartDate <= GETDATE() AND ci.EndDate >= GETDATE()           
                        )              
     ))      
     OR (@period = 'Next month'      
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
      ))      
      OR (@period = 'Previous month'      
    AND (              
       
        (              
            MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE()))            
            AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE()))                       
        )              
        
        OR (              
            MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE()))               
            AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE()))              
        )              
       
        OR (              
            ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) -1, 0)  
            AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) , 0) 
        )  
    )
)     
     OR (@period = 'Overall'))      
                    
            )              
        -- Concatenate change_impact_ids into a comma-separated list                              
        SELECT @changeImpactIds = STRING_AGG(CAST(change_impact_id AS NVARCHAR(max)), ',')                      
        FROM ChangeImpactIds;                      
             
                    SELECT cis.ChangeImpactUId AS changeimpactid                      
                        ,              
      string_agg(CAST(cis.Level04UId AS NVARCHAR(max)), ',') AS stakeholder_ids ,            
   COUNT(cis.Level04UId) AS stakeholders_count            
                        , string_Agg(CAST(REPLACE(REPLACE(shg.EstimateNoOfEmployees, '[', ''), ']', '') AS NVARCHAR(max)), ',') AS stakeholders_impacted                      
                    FROM CILevel04Map AS cis                      
                    LEFT OUTER JOIN ProjectLevel04Map AS shg                      
                        ON cis.Level04UId = shg.Level04UId                      
                    LEFT JOIN ChangeImpact ci                      
                        ON ci.ChangeImpactUId = cis.ChangeImpactUId                      
                            AND ci.ProjectUId = shg.ProjectUId                      
                            AND shg.RowStatusUId = @RowStatusUId                      
                            AND ci.RowStatusUId = @RowStatusUId                      
                    WHERE cis.ChangeImpactUId IN (                      
                            SELECT value                      
                            FROM STRING_SPLIT(@changeImpactIds, ',')                      
                            )                      
                        AND cis.RowStatusUId = @RowStatusUId                      
                        AND shg.EstimateNoOfEmployees != ''                      
                        AND shg.EstimateNoOfEmployees IS NOT NULL                      
                    GROUP BY cis.ChangeImpactUId                      
   ---Query 3              
    SELECT ccm.ChangeImpactUId AS changeimpactid,        
    COUNT(ccm.communicationuid) AS comms_count          
   From ChangeImpact AS ci  Left JOIn commcimap ccm        
       on ccm.ChangeImpactUId = ci.ChangeImpactUId           
        AND ccm.RowStatusUId = @RowStatusUId          
        AND ci.RowStatusUId = @RowStatusUId         
        WHERE ccm.ChangeImpactUId IN (                      
                            SELECT value                      
                            FROM STRING_SPLIT(@changeImpactIds, ',')                      
                            )           
        GROUP BY ccm.ChangeImpactUId         
  ------Query 4        
        
  SELECT cim.ChangeImpactUId AS changeimpactid,        
    COUNT(cim.ChangeImpactUId) AS intervention_count          
   From Intervention AS i  Left JOIn CIInterventionmap cim        
       on cim.InterventionUID = i.InterventionUID           
        AND cim.RowStatusUId = @RowStatusUId          
        AND i.RowStatusUId = @RowStatusUId         
        WHERE cim.ChangeImpactUId IN (                      
                            SELECT value                      
                            FROM STRING_SPLIT(@changeImpactIds, ',')                      
                            )           
        GROUP BY cim.ChangeImpactUId        
        
  ----Query 5 To fetch the SubCategoriesScores       
        
  SELECT cism.ChangeImpactUId AS changeimpactid,      
  cism.EmployeeExperience AS employeeExperience,            
               cism.Leadership AS leadership,            
               cism.CultureBehaviorChange AS cultureBehaviourChange,            
               cism.LearningSkilling AS learningOrSkilling,         
      cism.IDE AS ide,      
      cism.OpModel AS opModel,      
      cism.ProcessProcedures AS processAndProcedures,       
      cism.OrgDesign AS orgDesign,            
               cism.RolesResponsibilities AS rolesAndResponsibilities,      
      cism.WorkingWays AS waysOfWorking,            
               cism.Governance AS governance,            
               cism.Sustainability AS  sustainability,      
               cism.DataAnalytics AS dataAndAnalytics,            
               cism.InsightsReporting AS insightsAndReporting,            
               cism.Security AS security,            
               cism.SystemPlatform AS systemsAndPlatforms,            
               cism.ToolsTemplate AS toolsAndTemplates               
                      
   From ChangeImpactSubCategoriesScores AS cism         
        WHERE cism.ChangeImpactUId IN (                      
     SELECT value                      
                            FROM STRING_SPLIT(@changeImpactIds, ',')                      
                            )        
       AND cism.RowStatusUId = @RowStatusUId          
        GROUP BY cism.ChangeImpactUId ,cism.EmployeeExperience,cism.Leadership,cism.CultureBehaviorChange,cism.LearningSkilling,cism.IDE,cism.OpModel,    
  cism.ProcessProcedures,cism.OrgDesign,cism.RolesResponsibilities,cism.WorkingWays,cism.Governance      
  ,cism.Sustainability,cism.DataAnalytics,cism.InsightsReporting,cism.Security,cism.SystemPlatform,cism.ToolsTemplate      
             
    END TRY                      
                      
    BEGIN CATCH                      
        SELECT ERROR_MESSAGE() AS Error                      
    END CATCH                      
END