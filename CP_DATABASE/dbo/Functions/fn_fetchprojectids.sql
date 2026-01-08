CREATE FUNCTION [dbo].[fn_fetchprojectids]
(
    @userinfouid NVARCHAR(max),
    @programuid NVARCHAR(max)
)

returns NVARCHAR(max)
AS
BEGIN
    DECLARE @projectIds NVARCHAR(max);
    DECLARE @roleName NVARCHAR(max);
    DECLARE @UserRoleMapUID UNIQUEIDENTIFIER
    DECLARE @activeStatus NVARCHAR(max) = '00100000-0000-0000-0000-000000000000'

    SELECT @roleName = mlm.NAME,
           @UserRoleMapUID = urm.userrolemapuid
    FROM userrolemap AS urm
        INNER JOIN masterlistitem AS mlm
            ON mlm.masterlistitemuid = urm.roleuid
               AND mlm.rowstatusuid = @activeStatus
        INNER JOIN userinfo ui
            ON ui.userinfouid = urm.userinfouid
               AND ui.rowstatusuid = @activeStatus
    WHERE urm.rowstatusuid = @activeStatus
          AND ui.userinfouid = @userinfouid

    IF (@roleName = 'Project Editor' OR @roleName = 'Project Viewer')
    BEGIN
        SELECT @projectIds = String_agg(Cast(userprojectmap.projectuid AS NVARCHAR(max)), ',')
        FROM userprojectmap
        WHERE userrolemapuid = @UserRoleMapUID
              AND projectuid IN (
                                    SELECT projectuid
                                    FROM project
                                    WHERE programuid = @programuid
                                          AND rowstatusuid = @activeStatus
                                )
              AND rowstatusuid = @activeStatus
    END
    ELSE
    BEGIN
        SELECT @projectIds =
        (
            SELECT String_agg(Cast(projectuid AS NVARCHAR(max)), ',')
            FROM project
            WHERE programuid = @programuid
                  AND rowstatusuid = @activeStatus
        )
    END
    RETURN @projectIds;
END
GO

