CREATE VIEW [dbo].[vw_getci_projectdependencies]
AS
    SELECT
        deps.ChangeImpactUId,
        STRING_AGG(CONVERT(NVARCHAR(max), deps.dependency),';' ) AS projectDependencies
    FROM
        (
    SELECT
            DISTINCT
            ChangeImpactUId,
            p.ProjectUId,
            p.name AS dependency
        FROM
            ChangeImpact AS ci
            INNER JOIN project AS p
            ON p.projectuid IN (SELECT
                    d.value AS projectuid
                FROM
                    string_split(replace(ci.ProjectDependencies,' ',''),';') AS d)
                AND p.rowstatusuid='00100000-0000-0000-0000-000000000000'
) AS deps
    GROUP BY ChangeImpactUId