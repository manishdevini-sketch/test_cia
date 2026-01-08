CREATE VIEW vw_getci_stakeholdersnetural
-- Get a list of tables and views in the current database
AS
    SELECT
        shg.ChangeImpactUId AS change_impact_id,
        JSON_ARRAYAGG(
        JSON_OBJECT('name': shg.[Name])
    ) AS [Name]
    FROM
        (    SELECT
            DISTINCT
            ci4.ChangeImpactUId,
            sgn4.Name
        FROM
            ChangeImpact ci
            JOIN CILevel04Map AS ci4
            ON ci.ChangeImpactUId = ci4.ChangeImpactUId
            JOIN ProjectLevel04Map pl4
            ON pl4.Level04UId = ci4.Level04UId
                AND pl4.ProjectUId = ci.ProjectUId
            JOIN level04 sgn4
            ON sgn4.Level04UId = pl4.Level04UId
                AND pl4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
                AND sgn4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        WHERE ci4.PerceptionOfChange = 'Neutral'
            AND ci4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
) AS shg
    GROUP BY shg.ChangeImpactUId
GO