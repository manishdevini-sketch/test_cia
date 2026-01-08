/*Procedure:        usp_admintemplatefilestatusupdate    
Create Date:        2025-03-21    
Author:             Anshul      
Description:        This SP update the status   
Call by:            Repo -[CP_Admin]        
Affected table(s):          
Used By:             Admin uploads            
    
Usage: EXEC usp_admintemplatefilestatusupdate 
@fileStatus='Seen', 
@adminFileProcessingDetailId='AF0CDAF6-D837-4681-82C2-7C59856B83E4',
@topic='ORGANIZATION'   

                              
****************************************************************************************************        
SUMMARY OF CHANGES        
Date(yyyy-mm-dd)    Author              Comments        
***************************************************************************************************/ 

CREATE PROCEDURE [dbo].[usp_admintemplatefilestatusupdate]        
(        
    @adminFileProcessingDetailUId UNIQUEIDENTIFIER,   
    @fileStatus NVARCHAR(MAX),             
    @topic NVARCHAR(MAX)      
)        
AS              
BEGIN              
    BEGIN TRY          
        BEGIN TRANSACTION;    
		DECLARE @error NVARCHAR(MAX);   
        SET @error = dbo.fn_convert_error('422', 'Data is not valid');          
          
        IF NOT EXISTS       
        (      
            SELECT 1       
            FROM AdminFileProcessingDetail WHERE AdminFileProcessingDetailUId = @adminFileProcessingDetailUId And Topic = @topic    
        )        
        THROW 50000, @error, 1;       
        -- Update the table if the status is 'seen' 		
	UPDATE AdminFileProcessingDetail
    SET Status = @fileStatus, ModifiedOn = GETDATE()
    WHERE AdminFileProcessingDetailUId = @adminFileProcessingDetailUId And Topic = @topic
			
	        -- Return data in tabular format        

	SELECT AdminFileProcessingDetailUId, Status FROM AdminFileProcessingDetail WHERE AdminFileProcessingDetailUId = @adminFileProcessingDetailUId 
	And Topic = @topic
      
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

