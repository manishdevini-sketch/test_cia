/*      
Procedure:          [usp_getusertablepreferences]      
Create Date:        2025-01-28      
Author:             Ramesh Ganiger  
Description:        This API will be used to fetch UserTablePreferences 
Call by:            Repo - [CP_Communication,CP_ChangeImpact,CP_Stakeholder]      
Affected table(s):  UserTablePreferences    
Usage:              EXEC usp_getusertablepreferences 
                    @UserInfoUId='8BF207C5-3C33-419E-9BBE-05E738AF3C3F', 
                    @TableName='Test1', @Level='PROGRAM'
****************************************************************************************************      
SUMMARY OF CHANGES      
Date(yyyy-mm-dd)    Author              Comments      
------------------- ------------------- ------------------------------------------------------------      
2025-01-28          Ramesh Ganiger      Initial version       
**************************************************************************************************      
*/      
CREATE PROCEDURE [dbo].[usp_getusertablepreferences]    
    @UserInfoUId UNIQUEIDENTIFIER,    
    @TableName NVARCHAR(255),    
    @Level NVARCHAR(255)  
AS    
BEGIN    
    SET NOCOUNT ON;    
    
    SELECT     
        [Columns]    
    FROM     
        [dbo].[UserTablePreferences]    
    WHERE     
        [UserInfoUId] = @UserInfoUId    
        AND [TableName] = @TableName  AND [Level] = @Level    
  AND [RowStatusUId] = '00100000-0000-0000-0000-000000000000';    
END;