/******                      
Procedure:          [dbo].[usp_getciintermediatesubcategories]    
Create Date:        2024-11-28                 
Author:             Nidhi Jawa                    
Description:        This SP is used to get intermediate change impact categories & subcategories scores and update AIStatus to 'Processing' for the selected rows.    
Call by:            Repo - [CP_ChangeImpact]                    
Affected table(s):  ChangeImpactIntermediate    
                                       
Usage:                                 
exec usp_getciintermediatesubcategories                           
  SELECT * from changeimpactintermediate order by intermediateid
************ ****************************************************************************************                      
SUMMARY OF CHANGES                      
Date(yyyy-mm-dd)    Author                     Comments                      
------------------- ------------------- ------------------------------------------------------------                      
2024-11-28          Nidhi Jawa              Created new SP    
***************************************************************************************************/    
  
CREATE PROCEDURE [dbo].[usp_getciintermediatesubcategories]  
(@batchSize INT)  
AS  
BEGIN  
    --SET NOCOUNT ON                                                  
    BEGIN TRY  
        BEGIN TRANSACTION  
  
        BEGIN  
    -- Step 1: Create a temporary table to store the selected records  
    CREATE TABLE #SelectedRecords (  
        IntermediateId INT,      
        ChangeSummary NVARCHAR(MAX),       
        People NVARCHAR(MAX),      
        Process NVARCHAR(MAX),      
        Technology NVARCHAR(MAX),    
        EmployeeExperience NVARCHAR(MAX),      
        Leadership NVARCHAR(MAX),      
        CultureAndBehavior NVARCHAR(MAX),      
        LearningOrSkilling NVARCHAR(MAX),      
        IDE NVARCHAR(MAX),    
        OpModel NVARCHAR(MAX),      
        ProcessAndProcedures NVARCHAR(MAX),      
        OrgDesign NVARCHAR(MAX),      
        RolesAndResponsibilities NVARCHAR(MAX),      
        WaysOfWorking NVARCHAR(MAX),      
        Governance NVARCHAR(MAX),      
        Sustainability NVARCHAR(MAX),     
        DataAndAnalytics NVARCHAR(MAX),      
        InsightsAndReporting NVARCHAR(MAX),      
        Security NVARCHAR(MAX),      
        SystemsAndPlatforms NVARCHAR(MAX),      
        ToolsAndTemplates NVARCHAR(MAX)  
    );  

    Declare @FileProcessingDetailUId uniqueidentifier;
	SELECT TOP 1 
		@FileProcessingDetailUId = cii.FileProcessingDetailUId   --, cii.AIStatus, cfd.FileProcessingDetailId 
		from cifileprocessingdetail cfd
		 join changeimpactintermediate cii on cii.FileProcessingDetailUId=cfd.FileProcessingDetailUId
		where cfd.Status='InProgress'
		and cii.IsValidRecord = 'Y'     
		  AND cii.AIRequired = 1     
		  AND cii.AIStatus = 'Draft'
	order by cfd.fileprocessingdetailid
  
    -- Step 2: Insert the top 50 records into the temporary table  
    INSERT INTO #SelectedRecords  
    SELECT TOP (@batchSize)  
        IntermediateId,      
        ChangeSummary,       
        People,      
        Process,      
        Technology,    
        EmployeeExperience,      
        Leadership,      
        CultureAndBehavior,      
        LearningOrSkilling,      
        IDE,    
        OpModel,      
        ProcessAndProcedures,      
        OrgDesign,      
        RolesAndResponsibilities,      
        WaysOfWorking,      
        Governance,      
        Sustainability,     
        DataAndAnalytics,      
        InsightsAndReporting,      
        Security,      
        SystemsAndPlatforms,      
        ToolsAndTemplates      
    FROM ChangeImpactIntermediate      
    WHERE IsValidRecord = 'Y'   
      AND AIRequired = 1   
      AND AIStatus = 'Draft'   
      AND AIGeneratedFields IS NOT NULL  
      AND FileProcessingDetailUId = @FileProcessingDetailUId
    ORDER BY IntermediateId ASC;  
  
    -- Step 3: Update AIStatus to 'Processing' for the selected records  
    UPDATE ci
	    SET AIStatus = 'Processing'  
	 from ChangeImpactIntermediate ci
	 inner join #SelectedRecords s on s.intermediateid = ci.intermediateid
  
    COMMIT TRANSACTION  
  
    -- Step 4: Select the records from the temporary table and return them  
    SELECT ci.IntermediateUId AS ChangeImpactUId,  
    ci.ChangeSummary,   
        ci.People,  
        ci.Process,  
        ci.Technology,
		ci.EmployeeExperience,  
        ci.Leadership,  
        ci.CultureAndBehavior,  
        ci.LearningOrSkilling,  
        ci.IDE,
        ci.OpModel,  
        ci.ProcessAndProcedures,  
        ci.OrgDesign,  
        ci.RolesAndResponsibilities,  
        ci.WaysOfWorking,  
        ci.Governance,  
        ci.Sustainability , 
        ci.DataAndAnalytics,  
        ci.InsightsAndReporting,  
        ci.Security,  
        ci.SystemsAndPlatforms,  
        ci.ToolsAndTemplates,
        ci.FileProcessingDetailUId  
	 from ChangeImpactIntermediate ci
	 inner join #SelectedRecords s on s.intermediateid = ci.intermediateid
	 where ci.AIStatus = 'Processing'
  
    -- Step 5: Drop the temporary table after usage  
    DROP TABLE #SelectedRecords;  
 END  
    END TRY  
    BEGIN CATCH  
        -- Handle any errors that occur during the execution.                                                
        -- Roll back the transaction and return an error message.                                         
        PRINT 'ROLLBACK'  
        ROLLBACK TRANSACTION  
  SELECT Error_Message() AS ERROR   
    END CATCH  
END  