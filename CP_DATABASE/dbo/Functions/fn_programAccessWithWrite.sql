/******       
Procedure:          [dbo].[fn_programAccessWithWrite]      
Create Date:        2024-03-08     
Author:             Samuel May      
Description:        
Call by:            Repo - [CP_DATABASE]    
 
****************************************************************************************************      
SUMMARY OF CHANGES      
Date(yyyy-mm-dd)    Author                     Comments      
------------------- ------------------- ------------------------------------------------------------      
2024-03-08         Samuel May                   Created function
2024-03-27         Roopa Nagappa                Fixes for defect-13348
***************************************************************************************************/
CREATE function [dbo].[fn_programAccessWithWrite] (@UserUid UNIQUEIDENTIFIER)
Returns TABLE
AS
Return
(
SELECT UserProgramMap.ProgramUId as id
FROM UserInfo
    INNER JOIN UserRoleMap
    ON UserRoleMap.UserInfoUId = UserInfo.UserInfoUId
    INNER JOIN UserProgramMap
    ON UserProgramMap.UserRoleMapUId = UserRoleMap.UserRoleMapUId
WHERE UserInfo.UserInfoUId = @UserUid
    AND UserProgramMap.[Create] = 1
	AND UserInfo.RowStatusUId='00100000-0000-0000-0000-000000000000' 
	AND UserRoleMap.RowStatusUId='00100000-0000-0000-0000-000000000000' 
	AND UserProgramMap.RowStatusUId='00100000-0000-0000-0000-000000000000' 
)
GO


