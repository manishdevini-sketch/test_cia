/******                      
Procedure:          [dbo].[usp_updatecisubcategoriesscores]    
Create Date:        2025-01-22                 
Author:             Abhishek Pandey                   
Description:        This SP is used for updating SubCategories change impact cat & sub categories scores    
Call by:            Repo - [CP_ChangeImpact]                   
Affected table(s):  ChangeImpactSubCategoriesScores, ChangeImpact    
                                       
Usage:                                 
exec usp_updatecisubcategoriesscores                          
                     
****************************************************************************************************                     
SUMMARY OF CHANGES                     
Date(yyyy-mm-dd)    Author                     Comments                     
------------------- ------------------- ------------------------------------------------------------                     
2025-01-22          Abhishek Pandey              Created new sp    
***************************************************************************************************/    
CREATE PROCEDURE [dbo].[usp_updatecisubcategoriesscores]    
    @JsonArray NVARCHAR(MAX)  -- The JSON string containing the change impact details    
AS    
BEGIN    
    --SET NOCOUNT ON                                                
    BEGIN TRY            
        BEGIN TRANSACTION            
            
        BEGIN    
           
    SET NOCOUNT ON;    
    
    -- Create a temporary table to hold the parsed JSON data    
    CREATE TABLE #TempChangeImpactData (    
        IntermediateUId UNIQUEIDENTIFIER,      
        SubcategoriesPeople_EmployeeExperience INT,    
        SubcategoriesPeople_Leadership INT,    
        SubcategoriesPeople_CultureAndBehavior INT,    
        SubcategoriesPeople_LearningOrSkilling INT,    
        SubcategoriesPeople_IDE INT,    
        SubcategoriesProcess_OpModel INT,    
        SubcategoriesProcess_ProcessAndProcedures INT,    
        SubcategoriesProcess_OrgDesign INT,    
        SubcategoriesProcess_RolesAndResponsibilities INT,    
        SubcategoriesProcess_WaysOfWorking INT,    
        SubcategoriesProcess_Governance INT,    
        SubcategoriesProcess_Sustainability INT,    
        SubcategoriesTechnology_DataAndAnalytics INT,    
        SubcategoriesTechnology_InsightsAndReporting INT,    
        SubcategoriesTechnology_Security INT,    
        SubcategoriesTechnology_SystemsAndPlatforms INT,    
        SubcategoriesTechnology_ToolsAndTemplates INT    
    );    
    -- Parse the input JSON and insert into the temporary table    
    INSERT INTO #TempChangeImpactData    
    SELECT     
        CAST(JSON_VALUE(value, '$.ChangeImpactUId') AS UNIQUEIDENTIFIER) AS IntermediateUId,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.People.EmployeeExperience') AS INT) AS SubcategoriesPeople_EmployeeExperience,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.People.Leadership') AS INT) AS SubcategoriesPeople_Leadership,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.People.CultureAndBehavior') AS INT) AS SubcategoriesPeople_CultureAndBehavior,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.People.LearningOrSkilling') AS INT) AS SubcategoriesPeople_LearningOrSkilling,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.People.IDE') AS INT) AS SubcategoriesPeople_IDE,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Process.OpModel') AS INT) AS SubcategoriesProcess_OpModel,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Process.ProcessAndProcedures') AS INT) AS SubcategoriesProcess_ProcessAndProcedures,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Process.OrgDesign') AS INT) AS SubcategoriesProcess_OrgDesign,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Process.RolesAndResponsibilities') AS INT) AS SubcategoriesProcess_RolesAndResponsibilities,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Process.WaysOfWorking') AS INT) AS SubcategoriesProcess_WaysOfWorking,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Process.Governance') AS INT) AS SubcategoriesProcess_Governance,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Process.Sustainability') AS INT) AS SubcategoriesProcess_Sustainability,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Technology.DataAndAnalytics') AS INT) AS SubcategoriesTechnology_DataAndAnalytics,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Technology.InsightsAndReporting') AS INT) AS SubcategoriesTechnology_InsightsAndReporting,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Technology.Security') AS INT) AS SubcategoriesTechnology_Security,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Technology.SystemsAndPlatforms') AS INT) AS SubcategoriesTechnology_SystemsAndPlatforms,    
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Subcategories.Technology.ToolsAndTemplates') AS INT) AS SubcategoriesTechnology_ToolsAndTemplates    
    FROM OPENJSON(@JsonArray);    
    -- Update the target table using the data from the temporary table    
    MERGE INTO ChangeImpactSubCategoriesScores AS t  
            USING #TempChangeImpactData AS temp  
            ON t.ChangeImpactUId = temp.IntermediateUId  
            WHEN MATCHED THEN  
                UPDATE SET   
                    t.EmployeeExperience = temp.SubcategoriesPeople_EmployeeExperience,    
                    t.Leadership = temp.SubcategoriesPeople_Leadership,    
                    t.CultureBehaviorChange = temp.SubcategoriesPeople_CultureAndBehavior,    
                    t.LearningSkilling = temp.SubcategoriesPeople_LearningOrSkilling,    
                    t.IDE = temp.SubcategoriesPeople_IDE,    
                    t.OpModel = temp.SubcategoriesProcess_OpModel,    
                    t.ProcessProcedures = temp.SubcategoriesProcess_ProcessAndProcedures,    
                    t.OrgDesign = temp.SubcategoriesProcess_OrgDesign,    
                    t.RolesResponsibilities = temp.SubcategoriesProcess_RolesAndResponsibilities,    
                    t.WorkingWays = temp.SubcategoriesProcess_WaysOfWorking,    
                    t.Governance = temp.SubcategoriesProcess_Governance,    
                    t.Sustainability = temp.SubcategoriesProcess_Sustainability,    
                    t.DataAnalytics = temp.SubcategoriesTechnology_DataAndAnalytics,    
                    t.InsightsReporting = temp.SubcategoriesTechnology_InsightsAndReporting,    
                    t.Security = temp.SubcategoriesTechnology_Security,    
                    t.SystemPlatform = temp.SubcategoriesTechnology_SystemsAndPlatforms,    
                    t.ToolsTemplate = temp.SubcategoriesTechnology_ToolsAndTemplates,    
                    t.ModifiedOn = GETDATE()  
            WHEN NOT MATCHED THEN  
                INSERT (ChangeImpactUId, EmployeeExperience, Leadership, CultureBehaviorChange,   
                        LearningSkilling, IDE, OpModel, ProcessProcedures, OrgDesign,   
                        RolesResponsibilities, WorkingWays, Governance, Sustainability,   
                        DataAnalytics, InsightsReporting, Security, SystemPlatform,   
                        ToolsTemplate, CreatedOn, ModifiedOn)  
                VALUES (temp.IntermediateUId,   
                        temp.SubcategoriesPeople_EmployeeExperience,    
                        temp.SubcategoriesPeople_Leadership,    
                        temp.SubcategoriesPeople_CultureAndBehavior,    
                        temp.SubcategoriesPeople_LearningOrSkilling,    
                        temp.SubcategoriesPeople_IDE,    
                        temp.SubcategoriesProcess_OpModel,    
                        temp.SubcategoriesProcess_ProcessAndProcedures,    
                  temp.SubcategoriesProcess_OrgDesign,    
                        temp.SubcategoriesProcess_RolesAndResponsibilities,    
                        temp.SubcategoriesProcess_WaysOfWorking,    
                        temp.SubcategoriesProcess_Governance,    
                        temp.SubcategoriesProcess_Sustainability,    
                        temp.SubcategoriesTechnology_DataAndAnalytics,    
                        temp.SubcategoriesTechnology_InsightsAndReporting,    
                        temp.SubcategoriesTechnology_Security,    
                        temp.SubcategoriesTechnology_SystemsAndPlatforms,    
                        temp.SubcategoriesTechnology_ToolsAndTemplates,    
                        GETDATE(),  
      GETDATE());    
 UPDATE Z  
    SET Z.AIProcess = 'Processed'  
    FROM ChangeImpact Z  
    JOIN #TempChangeImpactData temp  
        ON Z.ChangeImpactUId = temp.IntermediateUId;  
    -- Clean up: Drop the temporary table    
    DROP TABLE #TempChangeImpactData;;   
  COMMIT TRANSACTION   
  END            
    END TRY            
    BEGIN CATCH            
        -- Handle any errors that occur during the execution.                                              
        -- Roll back the transaction and return an error message.                                              
        PRINT 'ROLLBACK'            
        ROLLBACK TRANSACTION            
        PRINT 'Error: ' + ERROR_MESSAGE();    
  THROW         
    END CATCH    
END