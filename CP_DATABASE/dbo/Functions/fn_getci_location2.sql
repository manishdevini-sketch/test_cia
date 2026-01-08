CREATE FUNCTION [dbo].[fn_getci_location2]
(
    @location2Ids NVARCHAR(max)
) returns TABLE
AS RETURN (
    SELECT
    string_agg(CAST(loc2.Name AS NVARCHAR(MAX)), '|') AS LocationLevel2,
    loc2.ChangeImpactUId
FROM
    (    SELECT
        DISTINCT
        l2.Name,
        ci.ChangeImpactUId
    FROM
        ChangeImpact ci
    JOIN CILocationMap ciloc ON ci.ChangeImpactUId = ciloc.ChangeImpactUId
	INNER JOIN LocationHierarchy l2 ON l2.LocationUId = ciloc.Location2UId                    
    INNER JOIN LocationHierarchy l1 ON l1.LocationUId = l2.parentid AND l1.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    --JOIN location2 l2 ON l2.Location2UId = ciloc.Location2UId
    --JOIN location1 l1 ON l2.Location1UId = l1.Location1UId
     AND l1.RowStatusUId = '00100000-0000-0000-0000-000000000000'
WHERE ciloc.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    AND l2.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    AND 
    ((LEN(@location2Ids) > 0 AND l2.Name IN (
        SELECT
            value AS location2
        FROM
            STRING_SPLIT(@location2Ids, ',')
    ))
        OR (LEN(@location2Ids) = 0)
)) AS loc2
GROUP BY loc2.ChangeImpactUId
)
GO


