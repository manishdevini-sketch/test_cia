-- =============================================       
-- Author:      Veena Gangal     
-- Create Date: 2024-03-08         
-- Description: Stored procedure to bulk upload users     
-- =============================================       
/*       
exec usp_activeordeactivateuser  @JsonCsvData =       
'[       
 {       
   "Name": "Ilhan Scheer",       
   "EnterpriseID": "ilhan.scheer",       
   "Email": "ilhan.scheer@accenture.com",       
   "Role": "Client Admin",         
   "Status": "Activate"       
 },       
 {       
   "Name": "Ansgar Nanke",       
   "EnterpriseID": "ansgar.nanke",       
   "Email": "ansgar.nanke@accenture.com",       
   "Role": "Client Admin",       
   "Status": "Activate"       
 },     
 {       
   "Name": "program viewer",       
   "EnterpriseID": "program.viewer",       
   "Role": "Program Viewer",     
   "Email": "program.viewer@test.com",     
   "Status": "Activate",     
   "Access": "View",     
   "Program": "Test Program|Second Test Program",     
   "Project": ""       
 },       
 {       
   "Name": "program editor",       
   "EnterpriseID": "program.editor",       
   "Email": "program.editor@test.com",     
   "Role": "Program Editor",       
   "Status": "Activate",     
   "Access": "Create",     
   "Program": "Test Program",     
   "Project": ""       
 },       
 {       
   "Name": "project viewer",       
   "EnterpriseID": "project.viewer",       
   "Email": "project.viewer@test.com",     
   "Role": "Project Viewer",       
   "Status": "Activate",     
   "Access": "View",     
   "Program": "",     
   "Project": "Test Project|Second Test Project"       
 },       
 {       
   "Name": "project editor",       
   "EnterpriseID": "project.editor",       
   "Email": "project.editor@test.com",     
   "Role": "Project Editor",       
   "Status": "Activate",     
   "Access": "Create",     
   "Program": "",     
   "Project": "Test Project|Third Test Project"       
 }     
]',       
@FileName = 'User_Export_21-Feb-2024_13-00.csv',     
@UserInfoUId ='63221600-7F3D-4868-A7E8-CB762F4F4846',     
@ClientUId = '70247FCD-7ABC-41E2-8C33-81A8158BD714',     
@ValidRecords = 6     
*/     
/*    
    For checking the scenario what process each user go thru    
    
     --For checking what are the process occurs    
            Select 'Existing Records'    
            Select * from #ExistingRecords    
    
                
            Select 'New Records'    
            Select * from #newRecords    
    
            Select 'Change Role Records'    
            Select * from #changeRoleRecords    
    
            Select 'Program Role Records'    
            Select * from #programRoleRecords    
    
            Select 'Project Role Records'    
            Select * from #projectRoleRecords    
    
            Select 'Project Access Records'    
            Select * from #projectAccessRecords    
    
            Select 'Program Access Records'    
            Select * from #programAccessRecords    
    
            Select 'Deactivate Records'    
            Select * from #deactivateRecords    
    
            Select 'Deactivate to Activate Records'    
            Select * from #deactivateToActiveRecords    
*/    
/****************************************************************************************************           
SUMMARY OF CHANGES           
Date(yyyy-mm-dd)    Author                     Comments           
------------------- ------------------- ------------------------------------------------------------           
2024-03-08         Veena Gangal                 Created function     
2024-04-29         Roopa Nagappa                14265- Taks 14666 Admin Repo-API & SP error code     
2024-06-19         Micah Aves                   Bug 17598 and SP enhancement    
2025-03-31		   Micah Aves					Task 37671 - User Info Template Improvements
***************************************************************************************************/     
CREATE PROCEDURE [dbo].[usp_activeordeactivateuser_v1] (   
 @JsonCsvData NVARCHAR(max),     
 @FileName NVARCHAR(256),     
 @UserInfoUId UNIQUEIDENTIFIER,     
 @ClientUId UNIQUEIDENTIFIER,     
 @ValidRecords INT     
 )     
AS     
BEGIN    
    BEGIN TRY    
        BEGIN TRANSACTION    
            DECLARE @error VARCHAR(MAX)    
            DECLARE @ProjectViewerRoleValue VARCHAR(max);    
            DECLARE @ProjectEditorRoleValue VARCHAR(max);    
            DECLARE @ProgramViewerRoleValue VARCHAR(max);    
            DECLARE @ProgramEditorRoleValue VARCHAR(max);    
            DECLARE @ActivateValue VARCHAR(max);    
            DECLARE @DeactivateValue VARCHAR(max);    
            DECLARE @RowStatusId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000'    
            DECLARE @RowStatusIdDeactivate UNIQUEIDENTIFIER = '00200000-0000-0000-0000-000000000000'    
            DECLARE @NumRecords INT = (    
                                SELECT COUNT(*)    
                                FROM OPENJSON(@JsonCsvData)    
                                );    
                
            SET @ProjectViewerRoleValue = 'Project Viewer';    
            SET @ProjectEditorRoleValue = 'Project Editor';    
            SET @ProgramViewerRoleValue = 'Program Viewer';    
            SET @ProgramEditorRoleValue = 'Program Editor';    
            SET @ActivateValue = 'Active';    
            SET @DeactivateValue = 'Deactive';    
    
            IF @NumRecords <> @ValidRecords     
            BEGIN     
                SET @error = dbo.fn_convert_error('422', 'Count of Records in JsonCsvData are not matching with value in ValidRecords parameter');     
    
                THROW 50000,     
                    @error,     
                    1;     
            END     
            IF NOT EXISTS (     
     SELECT 1     
     FROM Client     
     WHERE ClientUId = @ClientUId     
      AND RowStatusUId = '00100000-0000-0000-0000-000000000000'     
     )     
            BEGIN     
    SET @error = dbo.fn_convert_error('422', 'ClientId is invalid.');     
    THROW 50000,     
     @error,     
     1;     
   END     
            IF NOT EXISTS (     
      SELECT 1     
      FROM UserInfo     
      WHERE UserInfoUId = @UserInfoUId     
       AND RowStatusUId = '00100000-0000-0000-0000-000000000000'     
      )     
            BEGIN     
     SET @error = dbo.fn_convert_error('422', 'UserInfoUId is invalid.');     
     THROW 50000,     
      @error,     
      1;     
   END     
    
            IF EXISTS (     
                    SELECT 1     
                    FROM OPENJSON(@JsonCsvData) WITH (     
                            FirstName NVARCHAR(max) '$.FirstName',  
							LastName NVARCHAR(max) '$.LastName',       
                            Email NVARCHAR(max) '$.Email',     
                            ROLE NVARCHAR(max) '$.Role',     
                            STATUS NVARCHAR(max) '$.Status'     
                            )     
                    WHERE LEN(LTRIM(RTRIM(ISNULL([FirstName], '')))) = 0     
						OR LEN(LTRIM(RTRIM(ISNULL([LastName], '')))) = 0 
                        OR LEN(LTRIM(RTRIM(ISNULL([Role], '')))) = 0     
                        OR LEN(LTRIM(RTRIM(ISNULL([Status], '')))) = 0     
                        OR LEN(LTRIM(RTRIM(ISNULL([Email], '')))) = 0     
                    )     
            BEGIN     
                SET @error = dbo.fn_convert_error('422', 'Empty strings found in JSON data.');     
    
                THROW 50000,     
                    @error,     
                    1;     
            END     
    
            SELECT FirstName   
                , LastName    
                , ROLE    
                , STATUS    
                , Email    
                , Program    
                , Project    
                , Access    
                INTO #temp    
                FROM OPENJSON(@JsonCsvData) WITH (    
                    FirstName NVARCHAR(max) '$.FirstName'    
                    , LastName NVARCHAR(max) '$.LastName'    
  , Email NVARCHAR(max) '$.Email'    
                    , Program NVARCHAR(max) '$.Program'    
                    , Project NVARCHAR(max) '$.Project'    
                    , Access NVARCHAR(max) '$.Access'    
                    , ROLE NVARCHAR(max) '$.Role'    
                    , STATUS NVARCHAR(max) '$.Status'    
                    )    
    
            --Get existinga active records    
            Select DbRecords.*    
                INTO    
                #ExistingActiveRecords    
            from    
            (SELECT     
                u.UserInfoUId, 
				CASE   
					WHEN CHARINDEX(',', u.Name) > 0 THEN TRIM(SUBSTRING(u.Name, CHARINDEX(',', u.Name) + 1, LEN(u.Name)))  
					ELSE NULL  
				END AS fName, 
				 CASE   
					WHEN CHARINDEX(',', u.Name) > 0 THEN TRIM(SUBSTRING(u.Name, 1, CHARINDEX(',', u.Name) - 1)) 
					ELSE u.Name  
				END AS lName,
                m.name as Name,   
                u.EnterpriseId as EnterpriseID,    
                m.Name as ROLE,    
                STATUS = 'Active',    
                u.emailid as Email,    
                ur.UserRoleMapUId,    
                u.RowStatusUId,    
               ISNULL(STRING_AGG(CONVERT(NVARCHAR(max), ISNULL(prog.Name,null)), '|'), '') as Program,    
               ISNULL(STRING_AGG(CONVERT(NVARCHAR(max), ISNULL(proj.Name,null)), '|'),'')as Project    
            FROM UserInfo u    
            LEFT JOIN userrolemap ur    
                ON ur.userinfouid = u.userinfouid and ur.RowStatusUId = @RowStatusId    
            LEFT JOIN MasterListItem m    
                ON m.MasterListItemUId = ur.roleuid    
            LEFT JOIN MasterList ml    
                ON ml.MasterListUID = m.MasterListUID    
                    AND ML.Name = 'Roles'    
            LEFT JOIN UserProgramMap uprog     
                ON uprog.UserRoleMapUId = ur.UserRoleMapUId and uprog.RowStatusUId = @RowStatusId    
            LEFT JOIN UserProjectMap uproj    
                ON uproj.UserRoleMapUId = ur.UserRoleMapUId and uproj.RowStatusUId = @RowStatusId    
            LEFT JOIN Program prog     
                ON prog.ProgramUId = uprog.ProgramUId and prog.RowStatusUId = @RowStatusId    
            LEFT JOIN Project proj    
                ON proj.ProjectUId = uproj.ProjectUId and proj.RowStatusUId = @RowStatusId    
            WHERE u.RowStatusUId = @RowStatusId    
            GROUP By     
                u.UserInfoUId,  
				u.name,
                m.name,    
                u.EnterpriseId,    
                m.Name,    
                ur.UserRoleMapUId,    
                u.emailid,    
                u.RowStatusUId    
            ) DbRecords    
            INNER JOIN #temp JsonRecords    
                ON JsonRecords.Email = DbRecords.Email    
    
            --Get activate records on JSON data    
            Select *     
            INTO #activateRecords    
            From #temp JsonRecords    
            Where JsonRecords.STATUS =  @ActivateValue    
  
  
   --Get active records that will update the details  
   SELECT t.*  
   INTO #updateDetailsActiveRecords  
            from #activateRecords t     
            INNER join #ExistingActiveRecords subq      
            on subq.email = t.Email and subq.role = t.Role and subq.Program = t.Program and subq.Project = t.Project     
   and  (subq.fName <> t.FirstName or subq.lName <> t.LastName)  

            set @error = dbo.fn_convert_error('422', 'User already exists')      
            IF EXISTS (     
                    SELECT DISTINCT t.Email, t.Role     
                    from #activateRecords t     
     INNER join #ExistingActiveRecords subq      
     on subq.email = t.Email and subq.role = t.Role and subq.Program = t.Program and subq.Project = t.Project     
     and  subq.fName = t.FirstName and subq.lName = t.LastName      
            ) THROW 50000, @error, 1       
    
                            
                
            --Get existing records with same format on JSON data    
            Select DbRecords.*    
                INTO    
                #ExistingRecords    
            from    
            (SELECT     
                u.UserInfoUId,    
                m.name as Name,    
                u.EnterpriseId as EnterpriseID,    
                m.Name as ROLE,    
 STATUS = 'Active',    
                u.emailid as Email,    
                ur.UserRoleMapUId,    
                u.RowStatusUId,    
               STRING_AGG(CONVERT(NVARCHAR(max), ISNULL(prog.Name,null)), '|') as Program,    
               STRING_AGG(CONVERT(NVARCHAR(max), ISNULL(proj.Name,null)), '|') as Project    
            FROM UserInfo u    
            LEFT JOIN userrolemap ur    
                ON ur.userinfouid = u.userinfouid and ur.RowStatusUId = @RowStatusId    
            LEFT JOIN MasterListItem m    
                ON m.MasterListItemUId = ur.roleuid    
            LEFT JOIN MasterList ml    
                ON ml.MasterListUID = m.MasterListUID    
                    AND ML.Name = 'Roles'    
            LEFT JOIN UserProgramMap uprog     
                ON uprog.UserRoleMapUId = ur.UserRoleMapUId and uprog.RowStatusUId = @RowStatusId    
            LEFT JOIN UserProjectMap uproj    
                ON uproj.UserRoleMapUId = ur.UserRoleMapUId and uproj.RowStatusUId = @RowStatusId    
            LEFT JOIN Program prog     
                ON prog.ProgramUId = uprog.ProgramUId and prog.RowStatusUId = @RowStatusId    
            LEFT JOIN Project proj    
                ON proj.ProjectUId = uproj.ProjectUId and proj.RowStatusUId = @RowStatusId    
            -- WHERE u.RowStatusUId = @RowStatusId    
            GROUP By     
                u.UserInfoUId,    
                m.name,    
                u.EnterpriseId,    
                m.Name,    
                ur.UserRoleMapUId,    
                u.emailid,    
                u.RowStatusUId    
            ) DbRecords    
            INNER JOIN #temp JsonRecords    
                ON JsonRecords.Email = DbRecords.Email    
    
             --Get deactivate records on JSON data    
            Select JsonRecords.*,    
            uinfo.UserInfoUId,    
            urole.UserRoleMapUId     
            INTO #deactivateRecords    
            From #temp JsonRecords    
            INNER JOIN UserInfo uinfo    
                ON uinfo.EmailId = JsonRecords.Email and uinfo.RowStatusUId = @RowStatusId    
            INNER JOIN UserRoleMap urole    
                ON urole.UserInfoUId = uinfo.UserInfoUId and urole.RowStatusUId = @RowStatusId    
            Where JsonRecords.STATUS =  @DeactivateValue    
                
            set @error = dbo.fn_convert_error('422', 'New user cannot be created as a deactivate user')     
            If ((Select Count(*) from #deactivateRecords) <> (Select Count(*) from #temp t where t.STATUS = @DeactivateValue) )    
            THROW 50000, @error, 1    
    
            --Get activate records on JSON data that doesn't exists in DB    
            Select     
                NEWID() as UserInfoUId,    
                JsonRecords.* ,    
                M.MasterListItemUId as RoleUID,     
    @ClientUId AS ClientUId,    
                NEWID() as UserRoleMapUId,    
                CASE      
                    WHEN JsonRecords.Access = 'View'     
                        OR JsonRecords.Access = 'Create'     
                        THEN 1     
                    ELSE 0     
                END as 'View',     
                CASE      
                    WHEN JsonRecords.Access = 'Create'     
                        THEN 1     
                    ELSE 0    
                END as 'Create'     
            INTO #newRecords    
            From #activateRecords JsonRecords    
            LEFT JOIN #ExistingRecords DbRecords    
                ON DbRecords.Email = JsonRecords.Email    
            LEFT JOIN MasterListItem M     
                ON M.Name = JsonRecords.ROLE     
   LEFT JOIN MasterList ML     
                ON ML.MasterListUID = M.MasterListUID     
     AND ML.NAme = 'Roles'    
             WHERE DbRecords.Email IS NULL;    
    
                
            --Get activate records update exitsing record to changed role not equal to Program/Project Role    
            Select JsonRecords.*,    
            DbRecords.ROLE as previousRole,    
    DbRecords.UserRoleMapUId,    
            m.MasterListItemUId as RoleUID,    
            DbRecords.UserInfoUId,    
            NEWID() as newUserRoleMapUID    
            INTO #changeRoleRecords    
            From #activateRecords JsonRecords    
            INNER JOIN #ExistingActiveRecords DbRecords    
                ON DbRecords.Email = JsonRecords.Email and DbRecords.ROLE <> JsonRecords.ROLE    
            INNER JOIN MasterListItem m    
                ON m.Name = JsonRecords.ROLE    
            WHERE JsonRecords.ROLE NOT IN (@ProgramEditorRoleValue, @ProgramViewerRoleValue, @ProjectEditorRoleValue, @ProjectViewerRoleValue)    
    
            --Get activate records update existing record to changed role to Project Role    
            Select JsonRecords.*,    
            DbRecords.ROLE as previousRole,    
            DbRecords.UserRoleMapUId,    
            m.MasterListItemUId as RoleUID,    
            DbRecords.UserInfoUId,    
            NEWID() as newUserRoleMapUID,    
            CASE      
                WHEN JsonRecords.Access = 'View'     
                    OR JsonRecords.Access = 'Create'     
                    THEN 1     
                ELSE 0     
            END as 'View',     
            CASE      
                WHEN JsonRecords.Access = 'Create'     
                    THEN 1     
                ELSE 0    
  END as 'Create'     
            INTO #projectRoleRecords    
            From #activateRecords JsonRecords    
            INNER JOIN #ExistingActiveRecords DbRecords    
                ON DbRecords.Email = JsonRecords.Email and DbRecords.ROLE <> JsonRecords.ROLE    
            INNER JOIN MasterListItem m    
                ON m.Name = JsonRecords.ROLE    
            WHERE JsonRecords.ROLE IN (@ProjectEditorRoleValue, @ProjectViewerRoleValue)    
    
            --Get activate records update existing record to changed role to Program Role    
            Select JsonRecords.*,    
            DbRecords.ROLE as previousRole,    
            DbRecords.UserRoleMapUId,    
            m.MasterListItemUId as RoleUID,    
            DbRecords.UserInfoUId,    
            NEWID() as newUserRoleMapUID,    
            CASE      
                WHEN JsonRecords.Access = 'View'     
                    OR JsonRecords.Access = 'Create'     
                    THEN 1     
                ELSE 0     
            END as 'View',     
            CASE      
                WHEN JsonRecords.Access = 'Create'     
                    THEN 1     
                ELSE 0    
            END as 'Create'     
            INTO #programRoleRecords    
            From #activateRecords JsonRecords    
            INNER JOIN #ExistingActiveRecords DbRecords    
                ON DbRecords.Email = JsonRecords.Email and DbRecords.ROLE <> JsonRecords.ROLE    
            INNER JOIN MasterListItem m    
                ON m.Name = JsonRecords.ROLE    
            WHERE JsonRecords.ROLE IN (@ProgramEditorRoleValue, @ProgramViewerRoleValue)    
    
            --Get activate records update Project Role existing record to update Project Access    
            Select JsonRecords.*,    
            DbRecords.UserRoleMapUId,    
            DbRecords.UserInfoUId,    
            CASE      
                WHEN JsonRecords.Access = 'View'     
                    OR JsonRecords.Access = 'Create'     
                    THEN 1     
                ELSE 0     
            END as 'View',     
            CASE      
                WHEN JsonRecords.Access = 'Create'     
                    THEN 1     
                ELSE 0    
            END as 'Create'     
            INTO #projectAccessRecords    
            From #activateRecords JsonRecords    
            INNER JOIN #ExistingActiveRecords DbRecords    
                ON DbRecords.Email = JsonRecords.Email and DbRecords.ROLE = JsonRecords.ROLE    
            WHERE JsonRecords.ROLE IN (@ProjectEditorRoleValue, @ProjectViewerRoleValue)    
    
            --Get activate records update existing record to changed role to Program Role    
            Select JsonRecords.*,    
            DbRecords.UserRoleMapUId,    
            DbRecords.UserInfoUId,    
            NEWID() as newUserRoleMapUID,    
            CASE      
                WHEN JsonRecords.Access = 'View'     
                    OR JsonRecords.Access = 'Create'     
                    THEN 1     
                ELSE 0     
            END as 'View',     
            CASE      
                WHEN JsonRecords.Access = 'Create'     
                    THEN 1     
                ELSE 0    
            END as 'Create'     
            INTO #programAccessRecords    
            From #activateRecords JsonRecords    
            INNER JOIN #ExistingActiveRecords DbRecords    
                ON DbRecords.Email = JsonRecords.Email and DbRecords.ROLE = JsonRecords.ROLE    
            WHERE JsonRecords.ROLE IN (@ProgramEditorRoleValue, @ProgramViewerRoleValue)    
    
            --Get deactivate user to activate user    
            Select     
                u.UserInfoUId,    
                JsonRecords.* ,    
                M.MasterListItemUId as RoleUID,     
    @ClientUId AS ClientUId,    
                CASE WHEN ur.RoleUId is NULL    
                    THEN  NEWID()     
                ELSE ur.UserRoleMapUId    
                END as UserRoleMapUID,    
                CASE      
                    WHEN JsonRecords.Access = 'View'     
                        OR JsonRecords.Access = 'Create'     
                        THEN 1     
                    ELSE 0     
                END as 'View',     
                CASE      
                    WHEN JsonRecords.Access = 'Create'     
                        THEN 1     
                    ELSE 0    
                END as 'Create'     
            INTO #deactivateToActiveRecords    
            From #activateRecords JsonRecords    
            INNER JOIN userInfo u     
                on u.EmailId = JsonRecords.Email and u.RowStatusUId = @RowStatusIdDeactivate    
            LEFT JOIN MasterListItem M     
                ON M.Name = JsonRecords.ROLE     
            LEFT JOIN UserRoleMap ur    
                ON ur.RoleUId = m.MasterListItemUId and ur.UserInfoUId = u.UserInfoUId    
   LEFT JOIN MasterList ML     
                ON ML.MasterListUID = M.MasterListUID     
     AND ML.NAme = 'Roles'    
    
----------------------- Start New User --------------------------------------------------------------------------    
            --Insert new record to userinfo    
            INSERT INTO UserInfo (     
                UserInfoUId,    
                Name,     
                EmailId,     
                EnterpriseId,     
                CreatedBy,     
                ModifiedBy     
                )    
            SELECT     
                u.UserInfoUId,    
                CONCAT(  
				  COALESCE(u.LastName, ''),   
					CASE WHEN u.LastName IS NOT NULL AND u.FirstName IS NOT NULL THEN ', ' ELSE '' END,  
					COALESCE(u.FirstName, '')  
				),   
                u.Email,     
                NULL,    
                @UserInfoUId,     
                @UserInfoUId     
            FROM #newRecords u     
    
            --Insert new record to userrolemap    
            INSERT INTO UserRoleMap(    
                UserRoleMapUId,     
                UserInfoUId,     
                RoleUID,     
                ClientUID,     
                Createdby,     
                Modifiedby     
                )     
            SELECT    
                u.UserRoleMapUId,    
                u.UserInfoUId,    
                u.RoleUID,    
                @ClientUId,    
                @UserInfoUId,    
                @UserInfoUId    
            FROM #newRecords u    
    
            -- Split program records for each new user with Program Role    
            SELECT P.[UserInfoUID],     
                P.[UserRoleMapUId],     
                value,     
                P.[View],    
                P.[Create]     
            INTO #newProgramRecords     
            FROM #newRecords P     
            CROSS APPLY string_split(P.Program, '|')    
            WHERE TRIM(value) <> ''     
                AND (     
                    P.[ROLE] = @ProgramViewerRoleValue     
                    OR P.[ROLE] = @ProgramEditorRoleValue     
                    )     
                
            set @error = dbo.fn_convert_error('422', 'Program access given does not exists')     
            If ((Select Count(*) from #newProgramRecords) <> (Select Count(*) FROM #newProgramRecords TP     
            INNER JOIN Program P ON P.Name = trim(TP.Value)     
                AND P.clientUId = @ClientUId) )    
            THROW 50000, @error, 1    
    
            --Insert program access of Program Role from new user    
            INSERT INTO [dbo].[UserProgramMap] (     
                [ProgramUId],     
                UserRoleMapUId,     
                [CreatedBy],     
                [ModifiedBy],     
                [View],     
                [Create]     
                )     
            SELECT P.ProgramUId,     
                TP.[UserRoleMapUId],     
                @UserInfoUId,     
                @UserInfoUId,     
                TP.[View],    
                TP.[Create]    
            FROM #newProgramRecords TP     
            INNER JOIN Program P ON P.Name = trim(TP.Value)     
                AND P.clientUId = @ClientUId    
    
            --Split project records for each user with Project    
            SELECT P.[UserInfoUID],     
                P.[UserRoleMapUId],     
                value,     
                P.[View],    
                P.[Create]     
            INTO #newProjectRecords     
            FROM #newRecords P     
            CROSS APPLY string_split(P.Project, '|')     
            WHERE TRIM(value) <> ''     
                AND (     
                    P.[ROLE] = @ProjectEditorRoleValue     
                    OR P.[ROLE] = @ProjectViewerRoleValue     
                 )     
                
    
             set @error = dbo.fn_convert_error('422', 'Project access given does not exists')     
            If ((Select Count(*) from #newProjectRecords) <> (Select Count(*) FROM #newProjectRecords TP     
            INNER JOIN Project P ON P.Name = TP.Value     
            INNER JOIN Program PM ON P.ProgramUID = PM.ProgramUId     
                AND PM.clientUID = @ClientUId ))    
            THROW 50000, @error, 1    
    
            --Insert project access of Project Role from new user    
            INSERT INTO [dbo].[UserProjectMap] (     
                [ProjectUId],     
                UserRoleMapUId,     
                [CreatedBy],     
                [ModifiedBy],     
                [View],     
                [Create]     
                )     
            SELECT     
                P.ProjectUId,     
                TP.[UserRoleMapUId],     
                @UserInfoUId,     
                @UserInfoUId,     
                TP.[View],    
                TP.[Create]    
            FROM #newProjectRecords TP     
            INNER JOIN Project P ON P.Name = TP.Value     
            INNER JOIN Program PM ON P.ProgramUID = PM.ProgramUId     
                AND PM.clientUID = @ClientUId    
                
-------------------------End New User --------------------------------------------------------------------------    
    
 ----------------------Start Update existing user to change role ------------------------------------------------    
            --Updating to deactivate user role when previous role change    
            MERGE UserRoleMap As targetTbl    
                USING (Select * from #changeRoleRecords) as sourceTbl    
                    ON targetTbl.UserRoleMapUId = sourceTbl.UserRoleMapUId    
            WHEN MATCHED THEN    
                UPDATE    
                SET targetTbl.RowStatusUId = @RowStatusIdDeactivate, targetTbl.ModifiedBy = @UserInfoUId, targetTbl.ModifiedOn = GETDATE();    
    
            -- Inserting new role to the change role on existing user    
            INSERT INTO UserRoleMap(    
                UserRoleMapUId,    
                UserInfoUId,     
                RoleUID,     
                ClientUID,     
                Createdby,     
                Modifiedby     
                )     
                Select    
                sourceTbl.newUserRoleMapUId,    
                sourceTbl.UserInfoUId,    
                sourceTbl.RoleUID,    
                @ClientUId,    
                @UserInfoUId,    
                @UserInfoUId    
                from #changeRoleRecords sourceTbl    
    
            --When user change role from program role to other role    
             MERGE UserProgramMap as targetTbl    
                USING (Select * from #changeRoleRecords) as sourceTbl    
                    ON (sourceTbl.previousRole = @ProgramEditorRoleValue OR sourceTbl.previousRole = @ProgramViewerRoleValue)    
                        AND sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId    
             WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId =  @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
    
    
            --When user change role from project role to other role    
            MERGE UserProjectMap as targetTbl    
                USING (Select * from #changeRoleRecords) as sourceTbl    
                    ON (sourceTbl.previousRole = @ProjectEditorRoleValue OR sourceTbl.previousRole = @ProjectViewerRoleValue)    
                        AND sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId    
             WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId =  @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
                
----------------------End Update existing user to change role ---------------------------------------------------    
    
 ----------------------Start Update existing user from other role to Program role -------------------------------    
            --Updating to deactivate user role when previous role change    
            MERGE UserRoleMap As targetTbl    
            USING (Select * from #programRoleRecords) as sourceTbl    
                    ON targetTbl.UserRoleMapUId = sourceTbl.UserRoleMapUId    
            WHEN MATCHED THEN    
                UPDATE    
                SET targetTbl.RowStatusUId = @RowStatusIdDeactivate, targetTbl.ModifiedBy = @UserInfoUId, targetTbl.ModifiedOn = GETDATE();    
    
            MERGE UserProgramMap As targetTbl    
                USING (Select * from #programRoleRecords) as sourceTbl    
                    ON targetTbl.UserRoleMapUId = sourceTbl.UserRoleMapUId    
            WHEN MATCHED THEN    
                UPDATE    
                SET targetTbl.RowStatusUId = @RowStatusIdDeactivate, targetTbl.ModifiedBy = @UserInfoUId, targetTbl.ModifiedOn = GETDATE();    
    
            --Inserting new role to the change role on existing user    
            INSERT INTO UserRoleMap(    
                UserRoleMapUId,    
                UserInfoUId,     
                RoleUID,     
                ClientUID,     
                Createdby,     
                Modifiedby     
                )     
                Select    
                sourceTbl.newUserRoleMapUId,    
                sourceTbl.UserInfoUId,    
                sourceTbl.RoleUID,    
                @ClientUId,    
                @UserInfoUId,    
                @UserInfoUId    
                from #programRoleRecords sourceTbl    
    
            SELECT P.[UserInfoUID],     
                P.[newUserRoleMapUId],     
                value,     
                P.[View],    
                P.[Create]     
            INTO #newProgramRoleRecords     
            FROM #programRoleRecords P     
            CROSS APPLY string_split(P.Program, '|')    
            WHERE TRIM(value) <> ''    
    
            set @error = dbo.fn_convert_error('422', 'Program access given does not exists')     
            If ((Select Count(*) from #newProgramRoleRecords) <> (Select Count(*) FROM #newProgramRoleRecords TP     
            INNER JOIN Program P ON P.Name = trim(TP.Value)     
                AND P.clientUId = @ClientUId) )    
   THROW 50000, @error, 1    
    
            --Inserting program access records    
            INSERT INTO [dbo].[UserProgramMap] (     
                [ProgramUId],     
                UserRoleMapUId,     
                [CreatedBy],     
                [ModifiedBy],     
                [View],     
                [Create]     
                )     
            SELECT P.ProgramUId,     
                TP.[newUserRoleMapUId],     
                @UserInfoUId,     
                @UserInfoUId,     
                TP.[View],    
                TP.[Create]    
            FROM #newProgramRoleRecords TP     
            INNER JOIN Program P ON P.Name = trim(TP.Value)     
                AND P.clientUId = @ClientUId    
    
            --Deactivating record to UserProjectMap when previous role is Project Editor    
            MERGE UserProjectMap as targetTbl    
                USING (Select * from #programRoleRecords) as sourceTbl    
                    ON (sourceTbl.previousRole = @ProjectEditorRoleValue OR sourceTbl.previousRole = @ProjectViewerRoleValue)    
                        AND sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId    
             WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId =  @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
    
 ----------------------End Update existing user from other role to Program role ---------------------------------    
    
 ----------------------Start Update existing user from other role to Project role -------------------------------    
            MERGE UserRoleMap As targetTbl    
                USING (Select * from #projectRoleRecords) as sourceTbl    
                    ON targetTbl.UserRoleMapUId = sourceTbl.UserRoleMapUId    
            WHEN MATCHED THEN    
                UPDATE    
                SET targetTbl.RowStatusUId = @RowStatusIdDeactivate, targetTbl.ModifiedBy = @UserInfoUId, targetTbl.ModifiedOn = GETDATE();    
    
                
            MERGE UserProjectMap As targetTbl    
                USING (Select * from #projectRoleRecords) as sourceTbl    
                    ON targetTbl.UserRoleMapUId = sourceTbl.UserRoleMapUId    
            WHEN MATCHED THEN    
                UPDATE    
                SET targetTbl.RowStatusUId = @RowStatusIdDeactivate, targetTbl.ModifiedBy = @UserInfoUId, targetTbl.ModifiedOn = GETDATE();    
    
            --Inserting new role to the change role on existing user    
            INSERT INTO UserRoleMap(    
                UserRoleMapUId,    
                UserInfoUId,     
                RoleUID,     
                ClientUID,     
                Createdby,     
                Modifiedby     
                )     
                Select    
                sourceTbl.newUserRoleMapUId,    
                sourceTbl.UserInfoUId,    
                sourceTbl.RoleUID,    
                @ClientUId,    
                @UserInfoUId,    
                @UserInfoUId    
                from #projectRoleRecords sourceTbl    
    
            --Split project records for each user with Project    
            SELECT P.[UserInfoUID],     
                P.[newUserRoleMapUId],     
                value,     
                P.[View],    
                P.[Create]     
            INTO #newProjectAccessRecords     
            FROM #projectRoleRecords P     
            CROSS APPLY string_split(P.Project, '|')     
            WHERE TRIM(value) <> ''    
    
            set @error = dbo.fn_convert_error('422', 'Project access given does not exists')     
            If ((Select Count(*) from #newProjectAccessRecords) <> (Select Count(*) FROM #newProjectAccessRecords TP     
            INNER JOIN Project P ON P.Name = TP.Value     
            INNER JOIN Program PM ON P.ProgramUID = PM.ProgramUId     
                AND PM.clientUID = @ClientUId ))    
            THROW 50000, @error, 1    
                
            --Inserting program access records    
            INSERT INTO [dbo].[UserProjectMap] (     
                [ProjectUId],     
                UserRoleMapUId,     
                [CreatedBy],     
                [ModifiedBy],     
                [View],     
                [Create]     
                )     
            SELECT     
                P.ProjectUId,     
                TP.[newUserRoleMapUId],     
                @UserInfoUId,     
                @UserInfoUId,     
                TP.[View],    
                TP.[Create]    
            FROM #newProjectAccessRecords TP     
            INNER JOIN Project P ON P.Name = TP.Value     
            INNER JOIN Program PM ON P.ProgramUID = PM.ProgramUId     
                AND PM.clientUID = @ClientUId    
    
            MERGE UserProgramMap as targetTbl    
                USING (Select * from #projectRoleRecords) as sourceTbl    
                    ON (sourceTbl.previousRole = @ProgramEditorRoleValue OR sourceTbl.previousRole = @ProgramViewerRoleValue)    
                        AND sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId    
             WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId =  @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
 ----------------------End Update existing user from other role to Project role ---------------------------------    
    
 ----------------------Start updating project access records of Project role-------------------------------------    
            SELECT P.[UserInfoUID],     
                P.[UserRoleMapUId],     
                value,     
                P.[View],    
                P.[Create]     
            INTO #modifyProjectAccessRecords     
            FROM #projectAccessRecords P     
            CROSS APPLY string_split(P.Project, '|')     
            WHERE TRIM(value) <> ''    
                
            set @error = dbo.fn_convert_error('422', 'Project access given does not exists')     
            If ((Select Count(*) from #modifyProjectAccessRecords) <> (Select Count(*) FROM #modifyProjectAccessRecords TP     
            INNER JOIN Project P ON P.Name = TP.Value     
            INNER JOIN Program PM ON P.ProgramUID = PM.ProgramUId     
                AND PM.clientUID = @ClientUId ))    
            THROW 50000, @error, 1    
    
            MERGE UserProjectMap as targetTbl    
                USING (Select UP.UserRoleMapUId, UP.ProjectUId from UserProjectMap UP    
            where UP.UserRoleMapUId = (Select TOP 1 UserRoleMapUId from #modifyProjectAccessRecords)    
            and UP.ProjectUId NOT IN (Select P.ProjectUId from #modifyProjectAccessRecords TP    
            INNER JOIN Project P ON P.Name = TP.Value     
            INNER JOIN Program PM ON P.ProgramUID = PM.ProgramUId     
                AND PM.clientUID = @ClientUId) and UP.RowStatusUId  = @RowStatusId) as sourceTbl    
                    ON sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId and sourceTbl.ProjectUId = targetTbl.ProjectUId    
             WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId =  @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
                
    
            MERGE UserProjectMap as targetTbl    
                USING (Select TP.*, P.ProjectUId from #modifyProjectAccessRecords TP    
            INNER JOIN Project P ON P.Name = TP.Value     
            INNER JOIN Program PM ON P.ProgramUID = PM.ProgramUId     
                AND PM.clientUID = @ClientUId    
                                        ) as sourceTbl    
                    ON sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId and sourceTbl.ProjectUId = targetTbl.ProjectUId    
             WHEN NOT MATCHED THEN    
                INSERT (    
                    [ProjectUId],     
                    UserRoleMapUId,     
                    [CreatedBy],     
                    [ModifiedBy],     
                    [View],     
                    [Create]     
                ) VALUES (    
                    sourceTbl.ProjectUId,    
             sourceTbl.UserRoleMapUId,    
                    @UserInfoUId,    
                    @UserInfoUId,    
                    sourceTbl.[View],    
                    sourceTbl.[Create]    
                )    
                WHEN MATCHED THEN    
                UPDATE     
                SET RowStatusUId  = @RowStatusId, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
----------------------End updating project access records of Project role---------------------------------------    
    
----------------------Start updating program access records of Program role-------------------------------------    
            SELECT P.[UserInfoUID],     
                P.[UserRoleMapUId],     
                value,     
                P.[View],    
                P.[Create]     
            INTO #modifyProgramAccessRecords     
            FROM #programAccessRecords P     
            CROSS APPLY string_split(P.Program, '|')     
            WHERE TRIM(value) <> ''    
    
            set @error = dbo.fn_convert_error('422', 'Program access given does not exists')     
            If ((Select Count(*) from #modifyProgramAccessRecords) <> (Select Count(*) FROM #modifyProgramAccessRecords TP     
            INNER JOIN Program P ON P.Name = trim(TP.Value)     
                AND P.clientUId = @ClientUId) )    
            THROW 50000, @error, 1    
    
            MERGE UserProgramMap as targetTbl    
                USING    
                 (    
                        
                    Select UP.UserRoleMapUId, UP.ProgramUId from UserProgramMap UP    
                    where UP.UserRoleMapUId = (Select TOP 1 UserRoleMapUId from #modifyProgramAccessRecords)    
                    and UP.ProgramUId NOT IN (Select PM.ProgramUId from #modifyProgramAccessRecords TP    
                    INNER JOIN Program PM ON PM.Name = TP.Value     
                        AND PM.clientUID = @ClientUId)    
                    and UP.RowStatusUId = @RowStatusId    
                ) as sourceTbl    
                    ON sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId and sourceTbl.ProgramUId = targetTbl.ProgramUId    
             WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId =  @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
                    
            MERGE UserProgramMap as targetTbl    
                USING (Select TP.*, P.ProgramUId from #modifyProgramAccessRecords TP    
            INNER JOIN Program P ON P.Name = TP.Value    
                AND P.clientUID = @ClientUId    
                                        ) as sourceTbl    
                    ON sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId and sourceTbl.ProgramUId = targetTbl.ProgramUId    
             WHEN NOT MATCHED THEN    
                INSERT (    
                    [ProgramUId],     
                    UserRoleMapUId,     
                    [CreatedBy],     
                    [ModifiedBy],     
                    [View],     
                    [Create]     
                ) VALUES (    
                    sourceTbl.ProgramUId,    
                    sourceTbl.UserRoleMapUId,    
                    @UserInfoUId,    
                    @UserInfoUId,    
                    sourceTbl.[View],    
                    sourceTbl.[Create]    
                )    
            WHEN MATCHED THEN    
                UPDATE     
                SET RowStatusUId  = @RowStatusId, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
                
----------------------End updating program access records of Program role-------------------------------------    
    
----------------------Start Deactivate the existing user------------------------------------------------------    
    
            MERGE UserInfo as targetTbl    
                USING (Select * from  #deactivateRecords) sourceTbl    
            ON targetTbl.UserInfoUId = sourceTbl.UserInfoUId    
            WHEN MATCHED THEN    
                UPDATE    
         SET RowStatusUId = @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
    
            MERGE UserRoleMap targetTbl    
                USING (Select * from  #deactivateRecords) sourceTbl    
            ON targetTbl.UserRoleMapUId = sourceTbl.UserRoleMapUId    
            WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId = @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
    
            MERGE UserProgramMap targetTbl    
                USING (Select * from  #deactivateRecords) sourceTbl    
            ON targetTbl.UserRoleMapUId = sourceTbl.UserRoleMapUId    
            WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId = @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
                
            MERGE UserProjectMap targetTbl    
                USING (Select * from  #deactivateRecords) sourceTbl    
            ON targetTbl.UserRoleMapUId = sourceTbl.UserRoleMapUId    
            WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId = @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
    
----------------------End Deactivate the existing user--------------------------------------------------------    
    
----------------------Start activating deactivate user--------------------------------------------------------    
    
            --Activating UserInfo    
            MERGE UserInfo targetTbl    
                USING (Select * from #deactivateToActiveRecords) sourceTbl    
            ON targetTbl.UserInfoUId = sourceTbl.UserInfoUId    
            WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId = @RowStatusId, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
    
            --Activating UserRole    
            MERGE UserRoleMap targetTbl    
                USING (Select * from #deactivateToActiveRecords) sourceTbl    
            ON targetTbl.UserRoleMapUId = sourceTbl.UserRoleMapUId    
            WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId = @RowStatusId, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE()    
            WHEN NOT MATCHED THEN    
                INSERT(    
                    UserRoleMapUId,    
                    UserInfoUId,     
                    RoleUID,     
                    ClientUID,     
                    Createdby,     
                    Modifiedby     
                ) VALUES(    
                    sourceTbl.UserRoleMapUId,    
     sourceTbl.UserInfoUId,    
                    sourceTbl.RoleUId,    
                    @ClientUID,    
                    @UserInfoUId,    
                    @UserInfoUId    
                );    
                
    
            --Spliting values of Project    
            SELECT P.[UserInfoUID],     
                P.[UserRoleMapUId],     
                value,     
                P.[View],    
                P.[Create]     
            INTO #activateProjectAccessRecords     
            FROM #deactivateToActiveRecords P     
            CROSS APPLY string_split(P.Project, '|')     
            WHERE TRIM(value) <> ''    
            AND (     
                    P.[ROLE] = @ProjectEditorRoleValue     
                    OR P.[ROLE] = @ProjectViewerRoleValue     
                    )     
    
    
            --Activating UserProjectMap when it is ProjectRole    
            MERGE UserProjectMap as targetTbl    
                USING (Select TP.*, P.ProjectUId from #activateProjectAccessRecords TP    
            INNER JOIN Project P ON P.Name = TP.Value     
            INNER JOIN Program PM ON P.ProgramUID = PM.ProgramUId     
                AND PM.clientUID = @ClientUId    
            INNER JOIN UserProjectMap UP ON UP.UserRoleMapUId = TP.UserRoleMapUId and UP.ProjectUId = P.ProjectUId    
                                        ) as sourceTbl    
                    ON sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId and sourceTbl.ProjectUId <> targetTbl.ProjectUId    
             WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId =  @RowStatusId, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
    
    
            MERGE UserProjectMap as targetTbl    
                USING (Select TP.*, P.ProjectUId from #activateProjectAccessRecords TP    
            INNER JOIN Project P ON P.Name = TP.Value     
            INNER JOIN Program PM ON P.ProgramUID = PM.ProgramUId     
                AND PM.clientUID = @ClientUId    
                                        ) as sourceTbl    
                    ON sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId and sourceTbl.ProjectUId = targetTbl.ProjectUId    
             WHEN NOT MATCHED THEN    
                INSERT (    
                    [ProjectUId],     
                    UserRoleMapUId,     
                    [CreatedBy],     
                    [ModifiedBy],     
                    [View],     
                    [Create]     
                ) VALUES (    
                    sourceTbl.ProjectUId,    
                    sourceTbl.UserRoleMapUId,    
                    @UserInfoUId,    
                    @UserInfoUId,    
                    sourceTbl.[View],    
                    sourceTbl.[Create]    
                );    
    
            --Activating UserProgramMap when it is ProgramRole    
    
            SELECT P.[UserInfoUID],     
                P.[UserRoleMapUId],     
                value,     
                P.[View],    
                P.[Create]     
            INTO #activateProgramAccessRecords     
            FROM #deactivateToActiveRecords P     
            CROSS APPLY string_split(P.Program, '|')     
            WHERE TRIM(value) <> ''    
             AND (     
                    P.[ROLE] = @ProgramEditorRoleValue     
                    OR P.[ROLE] = @ProgramViewerRoleValue     
                    )     
    
            MERGE UserProgramMap as targetTbl    
                USING    
                 (    
                    Select TP.*, P.ProgramUId from #activateProgramAccessRecords TP    
                    INNER JOIN Program P ON P.Name = TP.Value    
                    INNER JOIN UserProgramMap UP ON UP.UserRoleMapUId = TP.UserRoleMapUId AND UP.ProgramUId = P.ProgramUId    
                    AND P.clientUID = @ClientUId    
                ) as sourceTbl    
                    ON sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId and sourceTbl.ProgramUId <> targetTbl.ProgramUId    
             WHEN MATCHED THEN    
                UPDATE    
                SET RowStatusUId =  @RowStatusIdDeactivate, ModifiedBy = @UserInfoUId, ModifiedOn = GETDATE();    
                
            MERGE UserProgramMap as targetTbl    
                USING (Select TP.*, P.ProgramUId from #activateProgramAccessRecords TP    
            INNER JOIN Program P ON P.Name = TP.Value    
                AND P.clientUID = @ClientUId    
                                        ) as sourceTbl    
                    ON sourceTbl.UserRoleMapUId = targetTbl.UserRoleMapUId and sourceTbl.ProgramUId = targetTbl.ProgramUId    
             WHEN NOT MATCHED THEN    
                INSERT (    
                    [ProgramUId],     
                    UserRoleMapUId,     
                    [CreatedBy],     
                    [ModifiedBy],     
                    [View],     
                    [Create]     
                ) VALUES (    
                    sourceTbl.ProgramUId,    
                    sourceTbl.UserRoleMapUId,    
                    @UserInfoUId,    
                    @UserInfoUId,    
                    sourceTbl.[View],    
                    sourceTbl.[Create]    
                );    
    
----------------------End activating activate user------------------------------------------------------------    
  
----------------------Start updating details for activate user -----------------------------------------------  
  
  
UPDATE u  
SET u.Name = CONCAT(  
  COALESCE(t.LastName, ''),   
    CASE WHEN t.LastName IS NOT NULL AND t.FirstName IS NOT NULL THEN ', ' ELSE '' END,  
    COALESCE(t.FirstName, '')  
)  
FROM UserInfo u  
INNER JOIN #updateDetailsActiveRecords t ON u.EmailId = t.Email;  
----------------------End updating details for activaate user-------------------------------------------------  
    
---------------------Start inserting the data in history table-----------------------------------------------           
     INSERT INTO BulkHistory (     
      ClientUId,     
      FileName,     
      Type,     
      TransactionType,     
      RecordsCount,     
      STATUS,     
      CreatedBy     
      )     
     VALUES (     
      @clientUID,     
      @FileName,     
      'User',     
      'Upload',     
      @ValidRecords,     
      'SUCCESS',     
      @UserInfoUId     
      )                    
           
     ----End inserting the data in history table------           
     SELECT TRY_CAST((     
        SELECT 'Success!' AS OutputMessage,     
         1 AS OutputCode     
        FOR JSON PATH     
        ) AS VARCHAR(MAX)) AS Output_JSON     
     
 COMMIT TRANSACTION       
-- ----------------------End inserting the data in history table-----------------------------------------------    
    END TRY    
    BEGIN CATCH    
        -- Handle any errors that occur during the execution.             
        -- Roll back the transaction and return an error message.             
        PRINT 'ROLLBACK'    
    
        ROLLBACK TRANSACTION;    
        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error    
    END CATCH    
END
GO