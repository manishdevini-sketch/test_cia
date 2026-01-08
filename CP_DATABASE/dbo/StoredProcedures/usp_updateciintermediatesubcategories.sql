/******                        
Procedure:          [dbo].[usp_updateciintermediatesubcategories]      
Create Date:        2024-11-268                   
Author:             Nidhi Jawa                     
Description:        This SP is used for updating intermediate change impact cat & sub categories scores      
Call by:            Repo - [CP_ChangeImpact]                     
Affected table(s):  ChangeImpactIntermediate      
                                         
Usage:                                   
exec usp_updateciintermediatesubcategories                             
                       
****************************************************************************************************                       
SUMMARY OF CHANGES                       
Date(yyyy-mm-dd)    Author                     Comments                       
------------------- ------------------- ------------------------------------------------------------                       
2024-11-28          Nidhi Jawa              Created new sp      
***************************************************************************************************/      
CREATE PROCEDURE [dbo].[usp_updateciintermediatesubcategories]      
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
        CategoriesPeople INT,      
        CategoriesProcess INT,      
        CategoriesTechnology INT,      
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
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Categories.People') AS INT) AS CategoriesPeople,      
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Categories.Process') AS INT) AS CategoriesProcess,      
        CAST(JSON_VALUE(value, '$.AIGeneratedFields.Categories.Technology') AS INT) AS CategoriesTechnology,      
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
    UPDATE t      
    SET       
        t.People = temp.CategoriesPeople,      
        t.Process = temp.CategoriesProcess,      
        t.Technology = temp.CategoriesTechnology,      
        t.EmployeeExperience = temp.SubcategoriesPeople_EmployeeExperience,      
        t.Leadership = temp.SubcategoriesPeople_Leadership,      
        t.CultureAndBehavior = temp.SubcategoriesPeople_CultureAndBehavior,      
        t.LearningOrSkilling = temp.SubcategoriesPeople_LearningOrSkilling,      
        t.IDE = temp.SubcategoriesPeople_IDE,      
        t.OpModel = temp.SubcategoriesProcess_OpModel,      
        t.ProcessAndProcedures = temp.SubcategoriesProcess_ProcessAndProcedures,      
        t.OrgDesign = temp.SubcategoriesProcess_OrgDesign,      
        t.RolesAndResponsibilities = temp.SubcategoriesProcess_RolesAndResponsibilities,      
        t.WaysOfWorking = temp.SubcategoriesProcess_WaysOfWorking,      
        t.Governance = temp.SubcategoriesProcess_Governance,      
        t.Sustainability = temp.SubcategoriesProcess_Sustainability,      
        t.DataAndAnalytics = temp.SubcategoriesTechnology_DataAndAnalytics,      
        t.InsightsAndReporting = temp.SubcategoriesTechnology_InsightsAndReporting,      
        t.Security = temp.SubcategoriesTechnology_Security,      
        t.SystemsAndPlatforms = temp.SubcategoriesTechnology_SystemsAndPlatforms,      
        t.ToolsAndTemplates = temp.SubcategoriesTechnology_ToolsAndTemplates,      
  t.AIStatus = 'Completed',      
  t.ModifiedOn = GETDATE()      
    FROM ChangeImpactIntermediate t      
    JOIN #TempChangeImpactData temp      
        ON t.IntermediateUId = temp.IntermediateUId;      
      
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