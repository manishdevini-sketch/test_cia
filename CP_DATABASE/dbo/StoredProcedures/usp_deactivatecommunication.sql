/*          
Procedure:          [usp_deactivatecommunication]          
Create Date:        2024-04-15          
Author:             Gaurav Bansal          
Description:        This SP will do the soft delete for given Communication Ids.          
Call by:            Repo - [CP_Communication]          
Affected table(s):           
Usage:              EXEC dbo.[usp_deactivatecommunication]          
                        @QueryType = 'SELECT' OR 'DELETE',          
                        @ids = 981C9EB7-47A9-4432-8F34-7285500D45B0, C1EA9922-27A6-404F-ADC0-9A0F73213215, .....          
        Comma separated CommunicationUIds          
                        select * from communication where projectuid='5EE07F9F-EDB2-4F0D-8603-035250871AAD'        
             .          
    EXEC [dbo].[usp_deactivatecommunication] @QueryType=N'DELETE', @ids=N'061B9724-3233-4231-9D82-024E09B1B7C3', @UserInfoUId=N'AE9B68B1-FE0C-4202-897D-1F072D59AEAF'        
****************************************************************************************************          
SUMMARY OF CHANGES          
Date(yyyy-mm-dd)    Author              Comments          
------------------- ------------------- ------------------------------------------------------------          
           
           
**************************************************************************************************          
*/          
CREATE PROCEDURE [dbo].[usp_deactivatecommunication]          
(    @QueryType NVARCHAR(MAX),          
     @ids NVARCHAR(MAX),          
     @UserInfoUId uniqueidentifier          
)          
AS          
BEGIN          
 DECLARE @SqlQuery NVARCHAR(MAX);           
 DECLARE @ActivateStatus NVARCHAR(MAX)='00100000-0000-0000-0000-000000000000'            
 DECLARE @Error NVARCHAR(MAX)      
 DECLARE @CountActiveCommunication NVARCHAR(MAX)      
 DECLARE @splitCommunication NVARCHAR(MAX)    
   
 CREATE TABLE #IdList  (CommunicationUId UNIQUEIDENTIFIER);  
   
   INSERT INTO #IdList (CommunicationUId)  
   SELECT value FROM STRING_SPLIT(@ids, ',');  
  
 SET @CountActiveCommunication = (  
                                SELECT COUNT(*)  
                                FROM communication  
                                WHERE communicationuid IN (SELECT CommunicationUId FROM #IdList)  
                                AND RowStatusUId = @ActivateStatus  
        );  
  
 SET @splitCommunication = (SELECT count(*) FROM #IdList);     
 SET @Error = dbo.fn_convert_error('403', 'Forbidden');     
   
 IF @CountActiveCommunication != @splitCommunication      
  BEGIN      
   SELECT dbo.fn_error_handler(50000, @Error) AS Error      
  END      
         
          
  IF @QueryType = 'SELECT'          
  BEGIN              
   SELECT STUFF(  
            (SELECT ', ' + CAST(CommunicationUId AS NVARCHAR(MAX))  
             FROM Communication  
             WHERE CommunicationUId IN (SELECT CommunicationUId FROM #IdList)  
             AND RowStatusUId = @ActivateStatus  
             FOR XML PATH('')), 1, 2, '') AS id;             
  END     
    
  ELSE     
  BEGIN  
    BEGIN TRY          
       BEGIN TRANSACTION;    
   
        DECLARE @Tables TABLE (TableName NVARCHAR(MAX));      
        INSERT INTO @Tables      
        VALUES ('CommCIMap'), ('CommContentTypeMap'), ('CommLanguageMap'), ('CommLocationMap'),      
               ('CommLevel04Map'), ('CommWorkstreamMap'), ('Communication');      
  
        DECLARE @Table NVARCHAR(MAX);      
        DECLARE table_cursor CURSOR FOR      
        SELECT TableName FROM @Tables;      
    
        OPEN table_cursor;      
        FETCH NEXT FROM table_cursor INTO @Table;      
    
        WHILE @@FETCH_STATUS = 0      
         BEGIN      
            DECLARE @DynamicSQL NVARCHAR(MAX);    
     
            SET @DynamicSQL = N'UPDATE ' + @Table +      
                             ' SET RowStatusUId = ''00300000-0000-0000-0000-000000000000'', ' +      
                             ' ModifiedOn = CURRENT_TIMESTAMP, ' +      
                             ' ModifiedBy = @UserInfoUId ' +      
                             ' WHERE CommunicationUId IN (SELECT CommunicationUId FROM #IdList)';      
     
            EXEC sp_executesql @DynamicSQL, N'@UserInfoUId UNIQUEIDENTIFIER, @ids NVARCHAR(MAX)', @UserInfoUId, @ids;      
    
            FETCH NEXT FROM table_cursor INTO @Table;      
         END      
    
        CLOSE table_cursor;      
        DEALLOCATE table_cursor;          
          
      COMMIT;  
    END TRY    
  
    BEGIN CATCH      
        IF @@TRANCOUNT > 0      
   
            ROLLBACK;      
        THROW;      
    END CATCH;   
  
 DROP TABLE #IdList  
  END;  
END;  
  
  
  
  