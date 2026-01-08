/*      
Procedure:          [usp_upsertusertablepreferences]      
Create Date:        2025-01-24      
Author:             Ramesh Ganiger  
Description:        This API will be used to Create/Update UserTablePreferences 
Call by:            Repo - [CP_Admin]      
Affected table(s):  UserTablePreferences    
Usage:              EXEC [dbo].[usp_upsertusertablepreferences] 
                    @userInfoUId='8BF207C5-3C33-419E-9BBE-05E738AF3C3F', 
                    @tableName='Test1',
                    @level='PROGRAM' or 'PROJECT',
                    @columns='{"columns":[{"name":"Name","visible":true,"order":1},{"name":"Description","visible":true,"order":2}]}'
****************************************************************************************************      
SUMMARY OF CHANGES      
Date(yyyy-mm-dd)    Author              Comments      
------------------- ------------------- ------------------------------------------------------------      
2025-01-24          Ramesh Ganiger      Initial version       
**************************************************************************************************      
*/      
CREATE PROCEDURE [dbo].[usp_upsertusertablepreferences]  
    @UserInfoUId UNIQUEIDENTIFIER,  
    @TableName NVARCHAR(255),  
    @Columns NVARCHAR(MAX),  
    @Level NVARCHAR(255)  
AS  
BEGIN  
    SET NOCOUNT ON;  
  
    -- Declare a variable to store the error  
    DECLARE @Error NVARCHAR(MAX);  
  
    -- Start a transaction  
    BEGIN TRANSACTION;  
  
    BEGIN TRY  
        -- Check if the UserInfoUId exists in the UserInfo table  
        DECLARE @IsvalidUser INT;  
        SET @IsvalidUser =  
        (  
            SELECT 1  
            FROM [dbo].[UserInfo]  
            WHERE UserInfoUId = @UserInfoUId  
                  AND RowStatusUId = '00100000-0000-0000-0000-000000000000'  
        )  
        IF @IsvalidUser = 1  
        BEGIN  
            -- Merge logic for upsert operation  
            MERGE INTO [dbo].[UserTablePreferences] AS target  
            USING  
            (  
                VALUES  
                    (@UserInfoUId, @TableName, @Level)  
            ) AS source (UserInfoUId, TableName, Level)  
            ON target.UserInfoUId = source.UserInfoUId  
               AND target.TableName = source.TableName
			    AND target.Level = source.Level  
            WHEN MATCHED THEN  
                UPDATE SET target.Columns = @Columns,  
                           target.Level = @Level,  
                           target.ModifiedBy = @UserInfoUId,  
                           target.ModifiedOn = GETDATE()  
            WHEN NOT MATCHED THEN  
                INSERT  
                (  
                    UserInfoUId,  
                    TableName,  
                    Columns,  
                    Level,  
                    CreatedBy,  
                    ModifiedBy  
                )  
                VALUES  
                (@UserInfoUId, @TableName, @Columns, @Level, @UserInfoUId, @UserInfoUId);  
  
            -- Return success message  
            SELECT TRY_CAST(  
                   (  
                       SELECT 'Table Preference is successfully saved !' AS OutputMessage,  
                              1 AS OutputCode  
                       FOR JSON PATH  
                   ) AS NVARCHAR(MAX)) AS Output_JSON;  
  
            -- Commit the transaction if no errors occur  
            COMMIT TRANSACTION;  
        END  
        ELSE  
        BEGIN  
            ROLLBACK TRANSACTION  
            SET @Error = dbo.fn_convert_error('422', 'UserInfoUId is not valid')  
            SELECT (dbo.fn_error_handler(50000, @Error)) as Error  
        END  
    END TRY  
    BEGIN CATCH  
        -- Rollback the transaction if an error occurs  
        ROLLBACK TRANSACTION;  
        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) as Error  
    END CATCH  
END  