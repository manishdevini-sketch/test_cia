/******                      
Procedure:          [dbo].[usp_updatedraftfilestatustoprocessing_v1]    
Create Date:        2024-11-26                   
Author:             Nidhi Jawa                   
Description:        This SP is used for returning draft file details & update status to Processing of oldest draft file             
Call by:            Repo - [CP_ChangeImpact]                   
  
Usage:                                 
exec [usp_updatedraftfilestatustoprocessing_v1]   
SELECT * FROM cifileprocessingdetail  
****************************************************************************************************                     
SUMMARY OF CHANGES                     
Date(yyyy-mm-dd)    Author                     Comments                     
------------------- ------------------- ------------------------------------------------------------                     
2024-12-18          Nidhi Jawa              Created new sp    
***************************************************************************************************/  
CREATE PROCEDURE [dbo].[usp_updatedraftfilestatustoprocessing_v1]  
AS  
BEGIN  
    --SET NOCOUNT ON                                                  
    BEGIN TRY  
        BEGIN TRANSACTION  
  
        BEGIN  
  
            -- Declare a temporary table to store the CTE results  
            CREATE TABLE #DraftRecords  
            (  
                FileProcessingDetailId INT,  
                CreationDate DateTime  
            );  
  
            -- Insert the results of the CTE into the temporary table  
            INSERT INTO #DraftRecords  
            (  
                FileProcessingDetailId,  
                CreationDate  
            )  
            SELECT FileProcessingDetailId,  
                   CreatedOn  
            FROM CIFileProcessingDetail  
            WHERE status = 'Draft';  
  
            -- Update status to 'Processing' for the oldest draft records  
            UPDATE CIFileProcessingDetail  
            SET status = 'Processing'  
            WHERE FileProcessingDetailId = (  
                                                 SELECT TOP 1 FileProcessingDetailId FROM #DraftRecords ORDER BY CreationDate ASC
                                             );  
  
            COMMIT TRANSACTION  
  
            -- Check for the updated records (for debugging)  
            SELECT ClientUId AS clientId,  
                   ProjectUId AS projectId,  
                   FileName AS filepath,  
                   FileProcessingDetailUId AS fileProcessingDetailId,  
                   FileProcessingDetailId AS id  
            FROM CIFileProcessingDetail  
            WHERE FileProcessingDetailId = (  
                                                 SELECT TOP 1 FileProcessingDetailId FROM #DraftRecords ORDER BY CreationDate ASC
                                             );  
  
            -- Clean up the temporary table  
            DROP TABLE #DraftRecords;  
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
