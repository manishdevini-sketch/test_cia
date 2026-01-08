
CREATE view [dbo].[vw_changeimpactstakeholder_To_Be_Removed] AS
SELECT ci.ChangeImpactUId, ci.Title, ci.People, ci.Process, ci.Technology, ci.StartDate, ci.EndDate, ci.RiskLevel, ci.RiskLikelihood, 
ci.ProjectUId, shg.Level04UId, shg.Name, cism.PerceptionOfChange, shg.EstimateNoOfEmployees, 
--cishgloc.Location1UId, loc1.LocationLevel1,
--cishgloc.Location2UId, loc2.LocationLevel2, cishgloc.Location3UId, loc3.LocationLevel3,
 shg.InfluenceLevel, shg.Involvement, 
shgsbamap.Level03UId FROM dbo.ChangeImpact AS ci 
INNER JOIN dbo.CILevel04Map AS cism ON ci.ChangeImpactUId = cism.ChangeImpactUId 
INNER JOIN dbo.Level04 AS shg ON cism.Level04UId = shg.Level04UId
--INNER JOIN dbo.CILevel04Location AS cishgloc ON cishgloc.Level04UId = shg.Level04UId 
INNER JOIN dbo.Level04Level03Map AS shgsbamap ON shgsbamap.Level04UId = shg.Level04UId 
--INNER JOIN dbo.Location1 AS loc1 ON loc1.Location1UId = cishgloc.Location1UId 
--INNER JOIN dbo.Location2 AS loc2 ON loc2.Location2UId = cishgloc.Location2UId 
--INNER JOIN dbo.Location3 AS loc3 ON loc3.Location3UId = cishgloc.Location3UId 
WHERE ci.[RowStatusUId] = '00100000-0000-0000-0000-000000000000' 
AND cism.[RowStatusUId] = '00100000-0000-0000-0000-000000000000'
AND shg.[RowStatusUId] = '00100000-0000-0000-0000-000000000000' 
--AND cishgloc.[RowStatusUId] = '00100000-0000-0000-0000-000000000000' 
AND shgsbamap.[RowStatusUId] = '00100000-0000-0000-0000-000000000000' 
--AND loc1.[RowStatusUId] = '00100000-0000-0000-0000-000000000000' 
--AND loc2.[RowStatusUId] = '00100000-0000-0000-0000-000000000000' 
--AND loc3.[RowStatusUId] = '00100000-0000-0000-0000-000000000000'
GO

