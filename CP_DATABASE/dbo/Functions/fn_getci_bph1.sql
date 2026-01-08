CREATE FUNCTION dbo.fn_getci_bph1
(
    @businessProcessLevel1Ids NVARCHAR(max)
)
returns TABLE
AS
RETURN (
        SELECT
    string_agg(CONVERT(NVARCHAR(max), bph.Name), '|') AS Name,
    ci.ChangeImpactUId
FROM
    ChangeImpact ci
    JOIN CIBPHMap cibph ON cibph.ChangeImpactUId = ci.ChangeImpactUId
        AND cibph.RowstatusUId = '00100000-0000-0000-0000-000000000000'
    JOIN BusinessProcessHierarchy bph ON bph.BusinessProcessHierarchyUId = cibph.BusinessProcessHierarchyUId
        AND bph.RowstatusUId = '00100000-0000-0000-0000-000000000000'
        AND bph.Level = 1
WHERE (
    (LEN(@businessProcessLevel1Ids) > 0 AND cibph.BusinessProcessHierarchyUId IN (
        SELECT
        value AS BusinessProcessHierarchyUId
    FROM
        STRING_SPLIT(@businessProcessLevel1Ids, ',')
    ))
    OR (LEN(@businessProcessLevel1Ids) = 0)
)
GROUP BY ci.changeimpactuid
)
GO