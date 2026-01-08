

CREATE PROCEDURE [dbo].[usp_getrolesbyemailId]  
    @EmailId Nvarchar(256)  
AS      
BEGIN     
DECLARE @Active NVARCHAR(MAX) = '00100000-0000-0000-0000-000000000000';   
    SELECT *      
    FROM UserInfo ui      
    INNER JOIN UserRoleMap urm ON urm.UserInfoUId = ui.UserInfoUId      
    INNER JOIN MasterListItem mli ON mli.MasterListItemUId = urm.RoleUId      
    WHERE ui.EmailId = @EmailId and ui.RowStatusUId=@Active and urm.RowStatusUId =@Active    
END
GO

