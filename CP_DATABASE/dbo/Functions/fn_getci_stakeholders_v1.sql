CREATE FUNCTION [dbo].[fn_getci_stakeholders_v1](@level04Ids NVARCHAR(MAX))      
RETURNS TABLE      
AS      
RETURN (      
    WITH DistinctStakeholders AS (    
        SELECT DISTINCT      
            l4.Name,      
            ci.ChangeImpactUId,      
            lpm.PersonaName      
        FROM      
            ChangeImpact ci      
            JOIN CILevel04Map cl4 ON cl4.ChangeImpactUId = ci.ChangeImpactUId      
                AND cl4.RowStatusUId = '00100000-0000-0000-0000-000000000000'      
            JOIN ProjectLevel04Map pl4 ON pl4.Level04UId = cl4.Level04UId      
                AND pl4.ProjectUId = ci.ProjectUId      
                AND pl4.RowStatusUId = '00100000-0000-0000-0000-000000000000'      
            JOIN Level04 l4 ON l4.Level04UId = pl4.Level04UId      
                AND l4.RowStatusUId = '00100000-0000-0000-0000-000000000000'      
            LEFT JOIN Level04PersonaMap lpm      
                ON pl4.ProjectLevel04MapUId = lpm.ProjectLevel04MapUId      
                AND lpm.RowStatusUId = '00100000-0000-0000-0000-000000000000'      
        WHERE (      
            (LEN(@level04Ids) > 0 AND l4.Level04UId IN (      
                SELECT value FROM STRING_SPLIT(@level04Ids, ',')      
            ))      
            OR (LEN(@level04Ids) = 0)      
        )      
    )      
    SELECT      
        ChangeImpactUId,      
    
        -- Convert Name into a JSON array (removes duplicates)    
        (SELECT DISTINCT Name      
         FROM DistinctStakeholders ds      
         WHERE ds.ChangeImpactUId = d.ChangeImpactUId      
         FOR JSON PATH) AS [Name],      
    
        -- Alternative to JSON_ARRAYAGG (for older SQL versions)    
       '[' + STRING_AGG(cast(CONCAT('"', PersonaName, '"') as nvarchar(max)), ',') + ']' AS PersonaName             
    
    FROM DistinctStakeholders d      
    GROUP BY d.ChangeImpactUId      
); 