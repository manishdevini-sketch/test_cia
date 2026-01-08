CREATE FUNCTION dbo.fn_deletestakeholoder_impactedLocationsCI    
(      
    @stakehoderId UNIQUEIDENTIFIER,      
    @projectId UNIQUEIDENTIFIER,      
 @activeRowStatusUId UNIQUEIDENTIFIER, 
 @changeImpactIds VARCHAR(MAX)
)      
RETURNS TABLE      
AS      
RETURN      
(      
    SELECT 
		DISTINCT
        cil.ChangeImpactUId,       
        cil.Level04UId,       
        cil.Location1UId,       
        cil.Location2UId,       
        cil.Location3UId      
    FROM ChangeImpact Ci inner join CILocationMap CIL on ci.ChangeImpactUId = CIL.ChangeImpactUId    
 and ci.RowStatusUId =@activeRowStatusUId and CIL.RowStatusUId =@activeRowStatusUId    
 and CIL.Level04UId =@stakehoderId and ci.ProjectUId =@projectId    
 where ci.ChangeImpactUId IN (
 SELECT TRIM(value) AS Value
    FROM STRING_SPLIT(@changeImpactIds, ',')
    WHERE TRIM(value) <> '')
)