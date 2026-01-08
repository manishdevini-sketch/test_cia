CREATE FUNCTION dbo.fn_getci_stakeholders(@level04Ids NVARCHAR(max))
returns TABLE
AS
RETURN (
        SELECT
    JSON_ARRAYAGG(
        JSON_OBJECT('name': shg.[Name])
    ) AS [Name],
    shg.ChangeImpactUId
FROM
    (    SELECT
        DISTINCT
        l4.Name,
        ci.ChangeImpactUId
    FROM
        ChangeImpact ci
        JOIN CILevel04Map cl4 ON cl4.ChangeImpactUId = ci.ChangeImpactUId
            AND cl4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        JOIN ProjectLevel04Map pl4 ON pl4.Level04UId = cl4.Level04UId
            AND pl4.ProjectUId = ci.ProjectUId
            AND pl4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        JOIN Level04 l4 ON l4.Level04UId = pl4.Level04UId
            AND l4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    WHERE (
    (LEN(@level04Ids) > 0 AND l4.Level04UId IN (
        SELECT
            value AS Level04UId
        FROM
            STRING_SPLIT(@level04Ids, ',')
    ))
        OR (LEN(@level04Ids) = 0)
)) AS shg
GROUP BY shg.ChangeImpactUId
);
GO