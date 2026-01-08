/*Procedure:        dbo.[usp_gettiebreakerdata]    
Create Date:        2024-06-10      
Author:             Maruthi Raman      
Description:        This SP gives tie breaker ci , shg data    
Call by:            Repo - [CP_Communication], [CP_Admin]        
Affected table(s):          
Used By:            Communication page        
Parameter(s):       @ID - project or program uid        
                    @Level - PROJECT or PROGRAM    
       @Level04IdArray - 'ABF8E074-71F6-46F4-8CEB-00133F4734C3,4FFE583A-5ADF-464B-B920-011CA7D17362'    
          Comma seperated Level04UIds    
Usage:              EXEC [usp_gettiebreakerdata_redesigned]       
                        @ID = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',        
                        @Level = 'PROJECT',     
      @Level04IdArray = 'ABF8E074-71F6-46F4-8CEB-00133F4734C3,4FFE583A-5ADF-464B-B920-011CA7D17362'    
                              
****************************************************************************************************        
SUMMARY OF CHANGES        
Date(yyyy-mm-dd)    Author              Comments        
------------------- ------------------- ------------------------------------------------------------        
2024-06-10           Anshul             created version2 for calculating data of level03 based on program level         
26-08-2024   Anshul    At program level getting unique CI data  
2025-04-04           Maruthi            Decalred active variables
2025-04-04           Maruthi            Changed level03 dependency table to LevelHierarchy table
2025-04-11           Shifan Khan         rollback params name as Level04IdArray due to inishgt api failing.
    
    
    
***************************************************************************************************/    
CREATE PROCEDURE [dbo].[usp_gettiebreakerdata]     
(    
 @ID uniqueidentifier,      
 @Level nvarchar(max),      
 @Level04IdArray nvarchar(max)    
)      
AS      
BEGIN      
    DECLARE @Active NVARCHAR(MAX) = '00100000-0000-0000-0000-000000000000';   
  BEGIN TRY      
      
 -- Split the @Level04IdArray into a table variable      
    DECLARE @IDSTable TABLE (      
      Id uniqueidentifier      
    );      
       
 INSERT INTO @IDSTable (Id)      
    SELECT value FROM STRING_SPLIT(@Level04IdArray, ',');     
      
  -------------------------Start Project Level-------------------------    
    
    IF (@level='PROJECT')           
 BEGIN      
     
 SELECT      
    ci.ProjectUId AS ProjectID,      
    ci.People,      
    ci.Process,      
    ci.Technology,    
    CASE      
      WHEN ci.RiskLevel = 'TBD' THEN 0      
      WHEN ci.RiskLevel = 'Low' THEN 1      
      WHEN ci.RiskLevel = 'Medium' THEN 2      
      WHEN ci.RiskLevel = 'High' THEN 3      
    END AS RiskLevelScore,      
      
    CASE      
      WHEN ci.RiskLikelihood = 'TBD' THEN 0      
      WHEN ci.RiskLikelihood = 'Low' THEN 1      
      WHEN ci.RiskLikelihood = 'Medium' THEN 2      
      WHEN ci.RiskLikelihood = 'High' THEN 3      
    END AS RiskLikelihoodScore,      
    shg.Name AS StakeholderGroupName,      
    ciShgMap.Level04UId AS StakeholderID,      
    ciShgMap.ChangeImpactUId AS ChangeImpactID,    
 shg.InfluenceLevel as InfluenceLevel    
    FROM ChangeImpact AS ci      
    INNER JOIN Project AS prj ON prj.ProjectUId = ci.ProjectUId AND prj.RowStatusUId = @Active      
    INNER JOIN CILevel04Map AS ciShgMap ON ci.ChangeImpactUId = ciShgMap.ChangeImpactUId AND ciShgMap.RowStatusUId = @Active      
    INNER JOIN Level04 AS shg ON shg.Level04UId = ciShgMap.Level04UId AND shg.RowStatusUId = @Active      
    WHERE     
    (@Level = 'PROJECT' AND prj.ProjectUId = @ID)     
    AND ci.RowStatusUId = @Active 
	AND ci.ChangeImpactStatus <> 'Descoped' 
    AND ciShgMap.Level04UId IN (SELECT Id FROM @IDSTable);      
     
 END         
    
   -------------------------End Project Level---------------------    
    
    
   -------------------------Start Program Level-------------------------    
   IF (@level='PROGRAM')          
 BEGIN      
    
     
    SELECT      
    distinct(ciShgMap.ChangeImpactUId) AS ChangeImpactID,    
    ci.ProjectUId AS ProjectID,      
    ci.People,      
    ci.Process,      
    ci.Technology,    
    CASE      
      WHEN ci.RiskLevel = 'TBD' THEN 0      
      WHEN ci.RiskLevel = 'Low' THEN 1      
      WHEN ci.RiskLevel = 'Medium' THEN 2      
      WHEN ci.RiskLevel = 'High' THEN 3      
    END AS RiskLevelScore,      
      
    CASE      
      WHEN ci.RiskLikelihood = 'TBD' THEN 0      
      WHEN ci.RiskLikelihood = 'Low' THEN 1      
      WHEN ci.RiskLikelihood = 'Medium' THEN 2      
      WHEN ci.RiskLikelihood = 'High' THEN 3      
    END AS RiskLikelihoodScore,      
    shg.Name AS StakeholderGroupName,      
    ciShgMap.Level04UId AS StakeholderID, 
 shg.InfluenceLevel as InfluenceLevel    
    FROM ChangeImpact AS ci      
    INNER JOIN Project AS prj ON prj.ProjectUId = ci.ProjectUId AND prj.RowStatusUId = @Active      
    INNER JOIN CILevel04Map AS ciShgMap ON ci.ChangeImpactUId = ciShgMap.ChangeImpactUId AND ciShgMap.RowStatusUId = @Active      
 INNER JOIN Level04 AS shg ON shg.Level04UId = ciShgMap.Level04UId AND shg.RowStatusUId = @Active     
 WHERE      
    (@Level = 'PROGRAM' AND prj.ProgramUId = @ID)     
    AND ci.RowStatusUId = @Active      
	AND ci.ChangeImpactStatus <> 'Descoped' 
    AND ciShgMap.Level04UId IN (SELECT Id FROM @IDSTable);      
    
    
 END    
   ----------------------------End Program Level------------------    
    
  END TRY      
  BEGIN CATCH      
    SELECT      
      ERROR_MESSAGE() AS Error      
  END CATCH      
END
GO
