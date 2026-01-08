CREATE FUNCTION [dbo].[fn_getci_location3]
(
    @location3Ids NVARCHAR(max)
) returns TABLE
AS RETURN (
    SELECT
    string_agg(CAST(l3.Name AS NVARCHAR(MAX)), '|') AS LocationLevel3,
    ci.ChangeImpactUId
FROM
    ChangeImpact ci
    JOIN CILocationMap ciloc ON ci.ChangeImpactUId = ciloc.ChangeImpactUId
    INNER JOIN LocationHierarchy l3 ON l3.LocationUId = ciloc.Location3UId                      
    INNER JOIN LocationHierarchy l2 ON l2.LocationUId = l3.parentid  AND l2.RowStatusUId = '00100000-0000-0000-0000-000000000000'                   
    INNER JOIN LocationHierarchy l1 ON l1.LocationUId = l2.parentid AND l1.RowStatusUId = '00100000-0000-0000-0000-000000000000'
	--JOIN location3 l3 ON l3.Location3UId = ciloc.Location3UId
 --   JOIN location2 l2 ON l2.Location2UId = l3.Location2UId        
 --   JOIN location1 l1 ON l2.Location1UId = l1.Location1UId
	--AND l2.RowStatusUId = '00100000-0000-0000-0000-000000000000'
 --   AND l1.RowStatusUId = '00100000-0000-0000-0000-000000000000'
WHERE ciloc.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    AND l3.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    AND (
        (LEN(@location3Ids) > 0 AND l3.LocationUId IN (
            SELECT
        value AS location3
    FROM
        STRING_SPLIT(@location3Ids, ',')
        ))
    OR LEN(@location3Ids) = 0
    )
GROUP BY ci.ChangeImpactUId
)
GO


