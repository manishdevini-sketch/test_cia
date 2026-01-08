/******       
Procedure:          [dbo].[fn_projectAccessWithWrite]      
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
CREATE function [dbo].[fn_projectAccessWithWrite] (@UserUid UNIQUEIDENTIFIER)
Returns TABLE
AS
Return
(
SELECT DISTINCT a.id
FROM
    (        SELECT UserProjectMap.ProjectUId AS id
        FROM UserRoleMap
            INNER JOIN UserProjectMap
            ON UserProjectMap.UserRoleMapUId = UserRoleMap.UserRoleMapUId
        WHERE UserRoleMap.UserInfoUId = @UserUid
            AND UserProjectMap.[Create] = 1
			AND UserProjectMap.RowStatusUId='00100000-0000-0000-0000-000000000000' 
			AND UserRoleMap.RowStatusUId='00100000-0000-0000-0000-000000000000' 
 
    UNION
 
        SELECT Project.ProjectUId AS id
        FROM UserRoleMap
            INNER JOIN UserProgramMap
            ON UserProgramMap.UserRoleMapUId = UserRoleMap.UserRoleMapUId
            INNER JOIN Project
            ON Project.ProgramUId = UserProgramMap.ProgramUId
        WHERE UserRoleMap.UserInfoUId = @UserUid
            AND UserProgramMap.[Create] = 1
			AND UserProgramMap.RowStatusUId='00100000-0000-0000-0000-000000000000' 
			AND UserRoleMap.RowStatusUId='00100000-0000-0000-0000-000000000000' 
			AND Project.RowStatusUId='00100000-0000-0000-0000-000000000000' 
    )
as a
)
GO

