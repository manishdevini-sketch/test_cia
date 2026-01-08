


CREATE PROCEDURE [dbo].[usp_getchannalandcontentmasterdata]        
        
AS        
BEGIN  
DECLARE @Active NVARCHAR(36) ='00100000-0000-0000-0000-000000000000'     
    BEGIN TRY      
        --Begin a database transaction to ensure data consistency.        
        BEGIN TRANSACTION;
		BEGIN
		
	
		select Mli.Name as ChannelName from MasterList as Ml INNER JOIn
		MasterListItem as Mli on 
		ml.MasterListUId=mli.MasterListUId
		where ml.Name='Channel' and
		ml.RowStatusUId=@Active and
		mli.RowStatusUId=@Active
		
		select Mli.Name as ContentType from MasterList as Ml INNER JOIn
		MasterListItem as Mli on 
		ml.MasterListUId=mli.MasterListUId
		where ml.Name='ContentType' and
		ml.RowStatusUId=@Active and
		mli.RowStatusUId=@Active

		END
		commit
		
	END TRY
 BEGIN CATCH      
            
        PRINT 'ROLLBACK'      
        ROLLBACK TRANSACTION      
              
             
                   SELECT 'Error occured while Fecthing data! ' + ERROR_MESSAGE() AS OutputMessage,      
                          0 AS OutputCode      
      
    END CATCH      
END
GO

