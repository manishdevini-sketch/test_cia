         
         
 -- =============================================              
/*              
Procedure:          [usp_bussinessimpactrisk]              
Create Date:        2024-01-04             
Author:             Mouli            
Description:        This SP will calculate Bussiness Impact risk for Program and Project              
Call by:            Repo - [CP_Admin]              
*/              
              
-- =============================================              
/*               
              
 EXEC [usp_bussinessimpactrisk]  @Ids='08EF1BAD-7BED-4EED-B193-867E81C99E66'        
              
*/         
              
          
CREATE PROCEDURE [dbo].[usp_bussinessimpactrisk]                      
(                      
 @Ids nvarchar(max)                     
)                      
AS                      
BEGIN    
Set NOCOUNT ON;  
BEGIN TRY               
BEGIN TRANSACTION  
DECLARE @active UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000'
DECLARE @risktable TABLE(                
program_id nvarchar(max),                
project_id nvarchar(max),                
change_impact_id nvarchar(max),                
risk_level_score integer,                
risk_likelihood_score integer,                
risk_product integer                
)           

DECLARE @projectIds TABLE(ProjectUID nvarchar(max));

INSERT INTO @projectIds (ProjectUID) 
SELECT value FROM String_Split(@Ids,',');
                
INSERT INTO @risktable  
SELECT p.ProgramUId,ci.ProjectUId,ci.ChangeImpactUId,
(CASE                
        WHEN ci.RiskLevel = 'Low' THEN 1                
        WHEN ci.RiskLevel = 'Medium' THEN 2                
        WHEN ci.RiskLevel = 'High' THEN 3                
        WHEN ci.RiskLevel = 'TBD' THEN 4                
        END) AS risk_level_score,  
(CASE                
        WHEN ci.RiskLikelihood = 'Low' THEN 1                
        WHEN ci.RiskLikelihood = 'Medium' THEN 2                
        WHEN ci.RiskLikelihood = 'High' THEN 3                
        WHEN ci.RiskLikelihood = 'TBD' THEN 4                
        END) AS risk_likelihood_score, 
(CASE
	  WHEN ci.RiskLevel='TBD' OR ci.RiskLikelihood = 'TBD' THEN 4    
      WHEN ci.RiskLevel = 'Low' AND ci.RiskLikelihood = 'Low' THEN 1
	  WHEN ci.RiskLevel = 'Low' AND ci.RiskLikelihood = 'Medium' THEN 2
	  WHEN ci.RiskLevel = 'Low' AND ci.RiskLikelihood = 'High' THEN 3
	  WHEN ci.RiskLevel = 'Medium' AND ci.RiskLikelihood = 'Low' THEN 2
	  WHEN ci.RiskLevel = 'Medium' AND ci.RiskLikelihood = 'Medium' THEN 4
	  WHEN ci.RiskLevel = 'Medium' AND ci.RiskLikelihood = 'High' THEN 6
      WHEN ci.RiskLevel = 'High' AND ci.RiskLikelihood = 'Low' THEN 3
	  WHEN ci.RiskLevel = 'High' AND ci.RiskLikelihood = 'Medium' THEN 6
	  WHEN ci.RiskLevel = 'High' AND ci.RiskLikelihood = 'High' THEN 9
	  END) AS risk_product  
       from ChangeImpact as ci            
       INNER JOIN project p 
       ON ci.projectuid = p.ProjectUId   
	  INNER JOIN @projectIds tempproj
	  ON ci.projectuid = tempproj.ProjectUID
      AND p.RowStatusUId = @active and ci.RowStatusUId = @active
      AND ci.ChangeImpactStatus != 'Descoped' 
          
SELECT count(change_impact_id) as CICount,program_id as ProgramUId, AVG(CAST(risk_product AS FLOAT)) as bussinessimpactriskavg from @risktable  group by program_id order by program_id                
                
SELECT count(change_impact_id) as CICount,project_id as ProjectUId, AVG(CAST(risk_product AS FLOAT)) as bussinessimpactriskavg from @risktable  group by project_id order by project_id                
              
              
COMMIT TRANSACTION;              
                
 END TRY                
  BEGIN CATCH                
  ROLLBACK TRANSACTION;              
    SELECT                
      ERROR_MESSAGE() AS Error                
  END CATCH                
END