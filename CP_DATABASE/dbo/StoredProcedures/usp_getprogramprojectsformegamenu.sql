

  
/******   
Procedure:          [dbo].[usp_getprogramprojectsformegamenu]  
Create Date:        2024-05-29  
Author:             Esakiya Palani  
Description:        Successful execution of store procedure should return all the programs and associated project details for which user has access to   
Call by:            /api/admin  
Affected table(s): 
	 Program
     Project  
     UserInfo
	 UserRoleMap
	 UserProgramMap
	 UserProjectMap
Usage:              exec [usp_getprogramprojectsformegamenu]  
                    @UserUid =  'FD645D59-67F2-4A59-9115-1362D8D28DE4'  
       
  
****************************************************************************************************  
SUMMARY OF CHANGES  
Date(yyyy-mm-dd)    Author              Comments  
------------------- ------------------- ------------------------------------------------------------  
2024-05-29          Esakiya Palani  Created SP for fetching all the programs and projects based on user uid 
2024-09-12			Aravind			24253 added program status and project status to the response
***************************************************************************************************/  
  
CREATE PROCEDURE [dbo].[usp_getprogramprojectsformegamenu]  
    @UserUid UNIQUEIDENTIFIER   
  
AS  
BEGIN  
    BEGIN TRY  

	-- program level roles
	IF EXISTS (select 1 from UserInfo ui join UserRoleMap urm on ui.UserInfoUId=urm.UserInfoUId
	 join UserProgramMap upm on urm.UserRoleMapUId=upm.UserRoleMapUId
	where ui.UserInfoUId=@UserUid)
		BEGIN

     		select prog.Name as ProgramName,prog.ProgramUid,proj.Name as ProjectName,proj.ProjectUId, prog.status as ProgramStatus, proj.status as ProjectStatus 
			from program prog left join project proj on proj.programuid=prog.programuid
			join UserProgramMap upm on upm.ProgramUId=prog.ProgramUId
			join UserRoleMap urm on urm.UserRoleMapUid=upm.UserRoleMapUId
			join UserInfo ui on ui.UserInfoUId=urm.UserInfoUId
			where prog.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and (proj.RowStatusUid='00100000-0000-0000-0000-000000000000' OR proj.RowStatusUid IS NULL)
			and upm.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and urm.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and ui.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and ui.userinfouid =@UserUid
			and upm.[view]=1
		
		END

	-- project level roles
	ELSE IF EXISTS (select 1 from UserInfo ui join UserRoleMap urm on ui.UserInfoUId=urm.UserInfoUId
	 join UserProjectMap uprm on urm.UserRoleMapUId=uprm.UserRoleMapUId
	where ui.UserInfoUId=@UserUid)
		BEGIN

			select prog.Name as ProgramName,prog.ProgramUid,proj.Name as ProjectName,proj.ProjectUId, prog.status as ProgramStatus, proj.status as ProjectStatus 
			from program prog left join project proj on proj.programuid=prog.programuid
			join UserProjectMap uprm on uprm.ProjectUId=proj.ProjectUId
			join UserRoleMap urm on urm.UserRoleMapUid=uprm.UserRoleMapUId
			join UserInfo ui on ui.UserInfoUId=urm.UserInfoUId
			where prog.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and (proj.RowStatusUid='00100000-0000-0000-0000-000000000000' OR proj.RowStatusUid IS NULL)
			and uprm.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and urm.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and ui.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and ui.userinfouid =@UserUid
			and uprm.[view]=1
           
		END

	--other level
	ELSE
		BEGIN
			select prog.Name as ProgramName,prog.ProgramUid,proj.Name as ProjectName,proj.ProjectUId, prog.status as ProgramStatus, proj.status as ProjectStatus 
			from program prog left join project proj on proj.programuid=prog.programuid
			join Client c on c.ClientUId=prog.ClientUId
			join UserRoleMap urm on urm.ClientUId=c.ClientUId
			join UserInfo ui on ui.UserInfoUId=urm.UserInfoUId
			where prog.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and (proj.RowStatusUid='00100000-0000-0000-0000-000000000000' OR proj.RowStatusUid IS NULL)
			and c.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and urm.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and ui.RowStatusUid='00100000-0000-0000-0000-000000000000'
			and ui.userinfouid =@UserUid
		END
 END TRY        
 BEGIN CATCH        
  SELECT Error_Message() AS ERROR        
 END CATCH  
END
GO

