  
  
/*  
Procedure:          [usp_getbulkhistory_v3]  
Create Date:        2025-02-20  
Author:             SHIFAN KHAN	  
Description:        This SP will do the fetch data based on type, ProjectId  
Call by:            All Bulkupload and bulkdownload APIs  
Affected table(s):  bulkhistory  
Used By:            All Bulkupload and bulkdownload APIs  
Usage1:              EXEC dbo.[usp_getbulkhistory_v3]  
      @Type='ChangeImpact', @ProjectId='7FB7E882-2F45-47B4-A09B-041C0F6242C2', @ClientId=null  
  
Usage2:              EXEC dbo.[usp_getbulkhistory_v3]  
      @Type='Language', @ProjectId=null, @ClientId='7FB7E882-2F45-47B4-A09B-041C0F6242C2'  
                          
****************************************************************************************************  
SUMMARY OF CHANGES  
Date(yyyy-mm-dd)    Author              Comments  
------------------- ------------------- ------------------------------------------------------------  
2025-02-20          Shifan Khan       Need emailID in upload download details API   
   
   
**************************************************************************************************  
*/  
CREATE PROCEDURE [dbo].[usp_getbulkhistory_v3]    
(       
     @Type NVARCHAR(MAX),  
  @ProjectId uniqueidentifier,  
  @ClientId uniqueidentifier  
)    
AS    
BEGIN    
 BEGIN TRY    
        -- Start the transaction    
        BEGIN TRANSACTION;    
----------------------------TransactionType = Upload------------------------  
  SELECT TOP(1)     
   b.Type as type,     
   b.FileName as fileName,     
   u.name as lastModifiedBy,     
   b.CreatedOn as lastModifiedOn,    
   b.Status as status,    
   b.TransactionType as transactionType ,
   u.EmailId as emailId
  FROM BulkHistory b    
  INNER JOIN UserInfo u on u.userinfoUId = b.CreatedBy     
  WHERE b.TransactionType = 'Upload' and b.Status = 'SUCCESS' AND  
 (  
 (   
  @ProjectId IS NOT NULL   
  AND @ClientId IS NULL  
  AND b.ProjectUId = @ProjectId   
  AND b.Type=@Type  
  AND @Type IN('ChangeImpact', 'Communication', 'Stakeholder')        
    )   
 OR   
 (  
  @ProjectId IS NULL  
  AND @ClientId IS NOT NULL  
  AND b.ClientUId = @ClientId  
  AND b.Type=@Type   
  AND @Type NOT IN ('ChangeImpact', 'Communication', 'Stakeholder', 'ClientConsent')  
 )  
 OR   
 (  
  @ProjectId IS NULL  
  AND @ClientId IS NULL  
  AND b.Type=@Type   
  AND @Type IN ('ClientConsent')  
 )  
)  
   and b.RowStatusUId='00100000-0000-0000-0000-000000000000'    
   and u.RowStatusUId='00100000-0000-0000-0000-000000000000'    
  order by b.CreatedOn desc    
    
  -----------------------------------TransactionType = Download----------------------------  
   SELECT TOP(1)     
   b.Type as type,     
   b.FileName as fileName,  
   u.name as lastModifiedBy,     
   b.CreatedOn as lastModifiedOn ,    
   b.Status as status,    
   b.TransactionType as transactionType,
   u.EmailId as emailId
  FROM BulkHistory b    
  INNER JOIN UserInfo u on u.userinfoUId = b.CreatedBy     
  WHERE b.TransactionType = 'Download' and b.Status = 'SUCCESS' AND  
(  
 (    
  @ProjectId IS NOT NULL   
  AND @ClientId IS NULL  
  AND b.ProjectUId = @ProjectId   
  AND b.Type=@Type  
  AND @Type IN('ChangeImpact', 'Communication', 'Stakeholder')            
    )   
 OR   
 (  
  @ProjectId IS NULL  
  AND @ClientId IS NOT NULL  
  AND b.ClientUId = @ClientId  
  AND b.Type=@Type  
  AND @Type NOT IN ('ChangeImpact', 'Communication', 'Stakeholder', 'ClientConsent')  
 )  
 OR   
 (  
  @ProjectId IS NULL  
  AND @ClientId IS NULL  
  AND b.Type=@Type  
  AND @Type IN ('ClientConsent')  
 )  
)  
   and b.RowStatusUId='00100000-0000-0000-0000-000000000000'    
   and u.RowStatusUId='00100000-0000-0000-0000-000000000000'    
  order by b.CreatedOn desc    
     
    
        COMMIT;    
    END TRY    
    BEGIN CATCH       
        ROLLBACK TRANSACTION    
  SELECT Error_Message() AS ERROR       
    END CATCH;    
END;
GO

