CREATE FUNCTION [dbo].[fn_getci_location1]
(
    @location1Ids NVARCHAR(max)
)
returns TABLE
AS RETURN (
    SELECT
    string_agg(CAST(loc1.Name AS NVARCHAR(MAX)), '|') AS LocationLevel1,
    loc1.ChangeImpactUId
FROM
    (    SELECT
        DISTINCT
        l1.Name,
        ci.ChangeImpactUId
    FROM
        ChangeImpact ci
    JOIN CILocationMap ciloc ON ci.ChangeImpactUId = ciloc.ChangeImpactUId
	INNER JOIN LocationHierarchy l1 ON l1.LocationUId = ciloc.Location1UId 
    --JOIN location1 l1 ON l1.Location1UId = ciloc.Location1UId
WHERE ciloc.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    AND l1.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    AND 
    ((LEN(@location1Ids) > 0 AND l1.Name IN (
        SELECT
            value AS location1
        FROM
            STRING_SPLIT(@location1Ids, ',')
    ))
        OR (LEN(@location1Ids) = 0)
)) AS loc1
GROUP BY loc1.ChangeImpactUId
)
GO


