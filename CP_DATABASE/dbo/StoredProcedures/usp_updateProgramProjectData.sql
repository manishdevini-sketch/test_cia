/******     
Procedure:          [dbo].[usp_updateProgramProjectData]    
Create Date:        2025-02-25                     
Author:             Anshul Gupta                  
Description:        This is to update the data of program/project when scheduler runs    
Call by:            Repo - [CP_Commonlibrary]                   
Affected table(s):  ProjectOverviewDetails            
                    ProgramOverviewDetails      
    
Parameter(s):       @JsonData,                     
                    @Level                     
                                     
Usage:    EXEC [dbo].[usp_updateProgramProjectData]     
@JsonData = N'[{    
  "clientId": "C1167835-FC4B-4ACA-9D1E-ADC43870D5FC",    
  "projectId": "795A8126-A1C7-4224-A9EF-006C1460E688",    
  "riskProfileScore": 64.8407,    
  "riskCategoryValueForProject": "Medium",    
  "completionPercentage": 23,    
  "completionStatus": "Completed",    
  "lastModified": "2025-02-11T12:48:20",    
  "rowStatusUId": "00100000-0000-0000-0000-000000000000",    
  "modifiedOn": "2025-02-25T12:44:16",    
  "createdOn": "2025-02-25T12:44:16"    
}]',    
@Level='PROJECT'    
    
EXEC [dbo].[usp_updateProgramProjectData]     
@JsonData = N'[{    
"clientId": "11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",    
  "programId": "B0C9E73E-1677-4A23-88C8-13E042B2CB9B",    
  "riskProfileScore": 5.8407,    
  "riskCategoryValue": "Low",    
  "completionPercentage": 11,    
  "completionStatus": "InProgress",    
  "lastModified": "2025-02-12T12:48:20",    
  "rowStatusUId": "00100000-0000-0000-0000-000000000000",    
  "modifiedOn": "2025-02-25T12:44:16",    
  "createdOn": "2025-02-25T12:44:16"    
  }]',    
@Level='PROGRAM'    
************************************************************/    
CREATE PROCEDURE [dbo].[usp_updateProgramProjectData]    
(    
    @JsonData NVARCHAR(MAX),    
 @Level NVARCHAR(MAX)    
)    
AS      
BEGIN      
    SET NOCOUNT ON;      
      
    BEGIN TRY      
        BEGIN TRANSACTION;      
    
   DECLARE @RowStatusUId as nvarchar(max)        
   SET @RowStatusUId = '00100000-0000-0000-0000-000000000000'         
    
   IF(@Level = 'PROGRAM')    
   BEGIN    
   PRINT('Inside Program')    
    
    DECLARE @TempProgramTable TABLE  (    
    programId UNIQUEIDENTIFIER,    
    riskProfileScore FLOAT,    
    riskProfileCategory NVARCHAR(MAX),    
    completionPercentage INT,    
    completionStatus NVARCHAR(MAX),        
    lastModified datetime,    
    modifiedOn datetime    
   );    
    
   INSERT INTO @TempProgramTable     
   SELECT    
    j.programId ,    
    j.riskProfileScore ,    
    j.riskProfileCategory ,    
    j.completionPercentage,    
    j.completionStatus ,    
    j.lastModified,    
    j.modifiedOn    
             FROM OPENJSON(@JsonData)    
                        WITH    
                        (    
       programId UNIQUEIDENTIFIER '$.programId',    
       riskProfileScore FLOAT '$.riskProfileScore',    
       riskProfileCategory NVARCHAR(MAX) '$.riskCategoryValue',    
       completionPercentage INT '$.completionPercentage',    
       completionStatus NVARCHAR(MAX) '$.completionStatus',    
       lastModified datetime '$.lastModified',    
       modifiedOn datetime '$.modifiedOn'    
                        ) AS j    
    
    --------------- update the program data-------------    
    
    UPDATE prog    
    SET     
    prog.RiskProfileScore = tprog.riskProfileScore,    
    prog.RiskProfileCategory = tprog.riskProfileCategory,  
    prog.CompletionPercentage = tprog.completionPercentage,    
    prog.CompletionStatus = tprog.completionStatus,    
    prog.LastModified = tprog.lastModified,    
    prog.ModifiedOn = tprog.modifiedOn    
    FROM ProgramOverviewDetails AS prog    
    JOIN @TempProgramTable AS tprog ON prog.ProgramUId = tprog.programId    
    where prog.RowStatusUId = @RowStatusUId;    
    
    
   END    
   ELSE IF(@Level = 'PROJECT')     
    BEGIN   
   DECLARE @TempProjTable TABLE  (    
    projectId UNIQUEIDENTIFIER,    
    riskProfileScore FLOAT,    
    riskProfileCategory NVARCHAR(MAX),    
    completionPercentage INT,    
    completionStatus NVARCHAR(MAX),        
    lastModified datetime,    
    modifiedOn datetime    
   );    
    
   INSERT INTO @TempProjTable     
   SELECT    
    j.projectId ,    
    j.riskProfileScore ,    
     CASE   
        WHEN j.riskProfileCategory = 'null' THEN NULL  
        ELSE j.riskProfileCategory  END AS riskProfileCategory,    
    j.completionPercentage,    
    j.completionStatus ,    
    j.lastModified,    
    j.modifiedOn    
             FROM OPENJSON(@JsonData)    
                        WITH    
                        (    
       projectId UNIQUEIDENTIFIER '$.projectId',    
       riskProfileScore FLOAT '$.riskProfileScore',    
       riskProfileCategory NVARCHAR(MAX) '$.riskCategoryValueForProject',    
       completionPercentage INT '$.completionPercentage',    
       completionStatus NVARCHAR(MAX) '$.completionStatus',    
       lastModified datetime '$.lastModified',    
       modifiedOn datetime '$.modifiedOn'    
                        ) AS j    
       
    --------------- update the project data-------------    
    
    UPDATE proj    
    SET     
    proj.RiskProfileScore = tproj.riskProfileScore,    
    proj.RiskProfileCategory = tproj.riskProfileCategory,    
 --proj.RiskProfileCategory =   
 --       CASE   
 --           WHEN tproj.riskProfileCategory = 'null' THEN NULL   
 --           ELSE tproj.riskProfileCategory   
 --       END,  
    proj.CompletionPercentage = tproj.completionPercentage,    
    proj.CompletionStatus = tproj.completionStatus,    
    proj.LastModified = tproj.lastModified,    
    proj.ModifiedOn = tproj.modifiedOn    
    FROM ProjectOverviewDetails AS proj    
    JOIN @TempProjTable AS tproj ON proj.ProjectUId = tproj.projectId    
    where proj.RowStatusUId = @RowStatusUId;    
  END  
        COMMIT TRANSACTION;      
    END TRY      
    BEGIN CATCH      
        ROLLBACK TRANSACTION;      
        SELECT ERROR_MESSAGE() AS ErrorMessage;      
    END CATCH;      
END;