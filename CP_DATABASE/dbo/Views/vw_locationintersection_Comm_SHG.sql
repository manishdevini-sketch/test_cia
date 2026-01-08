CREATE VIEW [dbo].[vw_locationintersection_Comm_SHG] AS
SELECT 
    cl.commlevel04MapUId AS commlevel04mapuid, 
    cil.location1uid AS location1uid, 
    cl.level04uid AS level04uid, 
    CASE 
        WHEN llm2.locationUId IS NOT NULL THEN cil.location2uid
        ELSE NULL 
	END as location2uid, 
   CASE 
        WHEN llm3.locationUId IS NOT NULL THEN cil.location3uid
        ELSE NULL 
	END as location3uid
FROM 
    commlevel04map cl
INNER JOIN 
    projectlevel04map pmap ON pmap.level04uid = cl.level04uid 
    AND pmap.rowstatusuid = '00100000-0000-0000-0000-000000000000' 
    AND cl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
INNER JOIN 
    commlocationmap cil ON cil.communicationUId = cl.communicationUId 
    AND cil.rowstatusuid = '00100000-0000-0000-0000-000000000000'
INNER JOIN 
    Level04LocationHierarchyMap llm ON llm.LocationUId = cil.Location1UId 
    AND llm.ProjectLevel04MapUId = pmap.ProjectLevel04MapUId 
    AND llm.rowstatusuid = '00100000-0000-0000-0000-000000000000'
LEFT JOIN 
	Level04LocationHierarchyMap llm2 ON llm2.LocationUId = cil.Location2UId 
    AND llm2.ProjectLevel04MapUId = pmap.ProjectLevel04MapUId 
    AND llm2.rowstatusuid = '00100000-0000-0000-0000-000000000000'
LEFT JOIN 
	Level04LocationHierarchyMap llm3 ON llm3.LocationUId = cil.Location3UId 
    AND llm3.ProjectLevel04MapUId = pmap.ProjectLevel04MapUId 
    AND llm3.rowstatusuid = '00100000-0000-0000-0000-000000000000';
GO