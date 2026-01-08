/*Procedure:        usp_admintemplatefileupload    
Create Date:        2025-03-21
Author:             Anshul      
Description:        This SP update the status
Call by:            Repo - [CP_Admin]        
Affected table(s):          
Used By:            Admin uploads         
    
Usage:   				
EXEC [usp_admintemplatefileupload]  
@jsonData='{
"clientId":"11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",
"status":"Draft",
"fileName": "New Project cat_20-Mar-2025_15-21.csv",
"adminFileProcessingDetailId": ""
"errorFileName": ""
}',
@topic='ORGANIZATION',
@userInfoUId='C1EC855E-1DEB-4C1D-8BF8-E9911A2C6CB6'
                              
****************************************************************************************************        
SUMMARY OF CHANGES        
Date(yyyy-mm-dd)    Author              Comments        
***************************************************************************************************/ 

CREATE PROCEDURE [dbo].[usp_admintemplatefileupload]        
(        
    @jsonData NVARCHAR(MAX),        
    @topic NVARCHAR(MAX),        
    @userInfoUId UNIQUEIDENTIFIER      
)        
AS              
BEGIN              
    BEGIN TRY          
        BEGIN TRANSACTION;        
      
        DECLARE @status NVARCHAR(MAX);      
        DECLARE @adminfileprocessingId UNIQUEIDENTIFIER = NULL;       
        DECLARE @error NVARCHAR(MAX);   
		DECLARE @errorFileName NVARCHAR(MAX); 
		Declare @clientId NVARCHAR(MAX); 
		DECLARE @InsertedAdminFileProcessingDetailUIds TABLE (AdminFileProcessingDetailUid UNIQUEIDENTIFIER);
        Declare @ActiveId NVARCHAR(MAX)='00100000-0000-0000-0000-000000000000' ; 

        SELECT *        
        INTO #main         
        FROM OPENJSON(@jsonData)        
        WITH        
        (      
            clientUId UNIQUEIDENTIFIER '$.clientId',          
            fileName NVARCHAR(MAX) '$.fileName',        
            status NVARCHAR(MAX) '$.status',        
            AdminFileProcessingDetailUId NVARCHAR(MAX) '$.adminFileProcessingDetailId',  
			ErrorFileName NVARCHAR(MAX) '$.errorFileName'  
        );        
      
        SELECT @status = status,      
               @adminfileprocessingId = AdminFileProcessingDetailUId,  
			   @errorFileName = ErrorFileName,
			   @clientId=  clientUId
        FROM #main;      
      
        SET @error = dbo.fn_convert_error('422', 'ProjectId or clientId is not valid');          
          
        IF NOT EXISTS       
        (      
            SELECT 1       
            FROM #main AS m        
            JOIN Client AS cl ON cl.clientuid = m.clientUId                
            WHERE cl.RowStatusUId = @ActiveId       
        )        
        THROW 50000, @error, 1;       

        -- Insert into FileProcessingDetail regardless of status   
  IF @status = 'Draft'  
  BEGIN  

   SET @error = dbo.fn_convert_error('422', 'The file is already present in InProgress status. Please wait while we process the existing file.'); 
  if EXISTS (Select top 1 * from adminfileprocessingdetail 
		where ClientUId = @clientId 
		and status!='Completed' and status != 'Failed' and status != 'Seen'  
		and CreatedBy=@userInfoUId and topic = @topic)
		THROW 50000, @error, 1;   

        INSERT INTO AdminFileProcessingDetail         
        (Topic, ClientUId, FileName, Status, CreatedBy,ProgressIndicator) 
		OUTPUT INSERTED.AdminFileProcessingDetailUid INTO @InsertedAdminFileProcessingDetailUIds (AdminFileProcessingDetailUid)
        SELECT         
            @topic,        
            clientUId,         
            fileName,        
            'InProgress',        
            @userInfoUId,'Uploading'        
        FROM #main;   
  END  
      
        -- Update the table if the status is 'Processing'    
    UPDATE AdminFileProcessingDetail 
	SET 
    Status = @status,
    ModifiedBy = @userInfoUId,
    ModifiedOn = GETDATE(),
    errorfile = CASE WHEN @status = 'Failed' THEN @errorFileName ELSE errorfile END
	WHERE AdminFileProcessingDetailUId = @adminfileprocessingId
	AND (@status IN ('InProgress', 'Completed', 'Failed'));   
      
		
	        -- Return data in tabular format
        IF @status = 'Draft'   
        BEGIN  
            SELECT AdminFileProcessingDetailUid as adminFileProcessingDetailId FROM @InsertedAdminFileProcessingDetailUIds;  
        END  
        ELSE   
        BEGIN  
            SELECT 'Updated the record' AS message;  
        END;
      
        COMMIT TRANSACTION;             
    END TRY              
    BEGIN CATCH              
        -- Handle any errors that occur during the execution.                                              
        -- Roll back the transaction and return an error message.                                              
        PRINT 'ROLLBACK';              
        ROLLBACK TRANSACTION;              
        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error;              
    END CATCH;              
END;
GO

