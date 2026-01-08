CREATE FUNCTION [dbo].[fn_deletestakeholder_impactedCIorComms] (
    @stakeholderId UNIQUEIDENTIFIER
    , @projectId UNIQUEIDENTIFIER
    , @flag NVARCHAR(MAX)
    )
RETURNS NVARCHAR(max)
AS
BEGIN
    DECLARE @RowStatusUId UNIQUEIDENTIFIER;
    DECLARE @impactedIds NVARCHAR(MAX);

    SET @RowStatusUId = '00100000-0000-0000-0000-000000000000'

    IF (@flag = 'change impact')
    BEGIN
        Select @impactedIds = (Select String_agg(Cast(ci.ChangeImpactUid AS NVARCHAR(max)), ',') from (
        Select  
        COUNT(*) as CILevel04Count,
        cilevel04.ChangeImpactUId,
        ci.Title
        from CILevel04Map cilevel04 
        INNER JOIN ChangeImpact ci on ci.ChangeImpactUId = cilevel04.ChangeImpactUId and ci.RowStatusUId = @RowStatusUId
        where cilevel04.ChangeImpactUId IN (Select cilevel04.ChangeImpactUId as id
        from ProjectLevel04Map prjlevel04 
        INNER JOIN Level04 level04 ON level04.Level04UId = prjlevel04.Level04UId and level04.RowStatusUId = @RowStatusUId 
        INNER JOIN CILevel04Map cilevel04 ON cilevel04.Level04UId = level04.Level04UId and cilevel04.RowStatusUId = @RowStatusUId 
        INNER JOIN ChangeImpact ci ON ci.ChangeImpactUId = cilevel04.ChangeImpactUId and ci.RowStatusUId = @RowStatusUId 
        WHERE prjlevel04.Level04UId = @stakeholderId 
        and prjlevel04.ProjectUId = @projectId 
        and prjlevel04.RowStatusUId = @RowStatusUId )
        and cilevel04.RowStatusUId = @RowStatusUId 
        GROUP BY  cilevel04.ChangeImpactUId, ci.Title) ci
        where ci.CILevel04Count = 1)
    END
    ELSE
    BEGIN

    SELECT @impactedIds = (Select String_agg(Cast(comm.CommunicationUId AS NVARCHAR(max)), ',') from (Select  
    COUNT(*) as CommLevel04Count,
    commlevel04.CommunicationUId,
    comm.Title
    from CommLevel04Map commlevel04
    INNER JOIN Communication comm ON comm.CommunicationUId = commlevel04.CommunicationUId and comm.RowStatusUId = @RowStatusUId
    where commlevel04.CommunicationUId IN (Select commlevel04.CommunicationUId as id
    from ProjectLevel04Map prjlevel04 
    INNER JOIN Level04 level04 ON level04.Level04UId = prjlevel04.Level04UId and level04.RowStatusUId = @RowStatusUId 
    INNER JOIN CommLevel04Map commlevel04 ON commlevel04.Level04UId = level04.Level04UId and commlevel04.RowStatusUId = @RowStatusUId 
    INNER JOIN Communication comm ON comm.CommunicationUId = commlevel04.CommunicationUId and comm.RowStatusUId = @RowStatusUId 
    WHERE prjlevel04.Level04UId = @stakeholderId 
    and prjlevel04.ProjectUId = @projectId 
    and prjlevel04.RowStatusUId = @RowStatusUId)
    and commlevel04.RowStatusUId = @RowStatusUId 
    GROUP BY commlevel04.CommunicationUId, comm.Title) comm
    WHERE comm.CommLevel04Count = 1)
    END
    RETURN @impactedIds
END
GO