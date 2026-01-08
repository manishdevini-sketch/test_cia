/*
Procedure:          [usp_getpreviousuploads]
Create Date:        2025-02-24
Author:             Shifan Khan
Description:        This SP fetches the list of previous uploads based on Type and ProjectId
Call by:            All APIs needing previous upload details
Affected table(s):  bulkhistory
Used By:            All APIs needing previous upload details
Usage1:              EXEC dbo.[usp_getpreviousuploads]
                      @Type='STAKEHOLDER', @ProjectId='F42E82BA-99B9-4207-80FA-0BF39F1062C9'
*/

CREATE PROCEDURE [dbo].[usp_getpreviousuploads]
(
    @Type NVARCHAR(MAX),  
    @ProjectId UNIQUEIDENTIFIER
)
AS
BEGIN
    BEGIN TRY
        -- Start the transaction
        BEGIN TRANSACTION;
        
        -- Fetch all previous uploads based on the provided parameters
        SELECT TOP 3  
            b.Type AS type,     
            b.FileName AS fileName,     
            u.name AS userName,     
            b.CreatedOn AS lastModifiedOn,    
            b.Status AS status,    
            b.TransactionType AS transactionType,
            u.EmailId AS emailId
        FROM BulkHistory b    
        INNER JOIN UserInfo u ON u.userinfoUId = b.CreatedBy     
        WHERE b.TransactionType = 'Upload' 
            AND b.Status = 'SUCCESS' 
            AND b.ProjectUId = @ProjectId  
            AND b.Type = @Type
            AND b.RowStatusUId = '00100000-0000-0000-0000-000000000000'    
            AND u.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        ORDER BY b.CreatedOn DESC;  -- Order by the latest first
        
        COMMIT;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION
        SELECT ERROR_MESSAGE() AS ERROR;
    END CATCH;
END;
GO

