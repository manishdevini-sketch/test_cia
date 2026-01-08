CREATE FUNCTION dbo.fn_getci_workstreams(@workstreamIds NVARCHAR(max))
returns TABLE
AS
RETURN (
    SELECT
    ciws.ChangeImpactUId AS change_impact_id,
    STRING_AGG(CAST(ws.WorkStreamName AS NVARCHAR(MAX)), '|') AS workstream_name
FROM
    CIWorkstreamMap AS ciws
    JOIN ProjectWorkStreamMap AS ws ON ws.ProjectWorkStreamMapUId = ciws.WorkstreamUId
        AND ciws.RowStatusUId = '00100000-0000-0000-0000-000000000000'
WHERE ws.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    AND (
        (LEN(@workstreamIds) > 0 AND ws.ProjectWorkstreamMapUId IN (
            SELECT
        value AS ProjectWorkstreamMapUId
    FROM
        STRING_SPLIT(@workstreamIds, ',')
        ))
    OR (LEN(@workstreamIds) = 0)
    )
GROUP BY ciws.ChangeImpactUId
);
GO