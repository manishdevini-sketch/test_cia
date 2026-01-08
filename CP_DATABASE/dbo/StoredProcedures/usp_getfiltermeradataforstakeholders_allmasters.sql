/*Procedure:        dbo.[usp_getfiltermeradataforstakeholders_allmasters]               
Create Date:        2025-04-08                 
Author:             Khushbu                
Description:                  
Call by:            Repo - [CP_Admin]                  
Affected table(s):                    
Used By:                              
Parameter(s):       @ID - project or program uid                  
                    @Level - PROJECT or PROGRAM                  
                    @ClientUId - client uid                
Usage:              EXEC [usp_getfiltermeradataforstakeholders_allmasters]                 
                    @ID = 'AF6688D3-83CF-4A74-9263-8590E68DD581',                  
                    @Level = 'PROJECT',          
                    @ClientId = '1B81D570-E4F0-432F-AC86-DE29CF03E36A'               
                                        

                                        select 
                                        * from Project where NAme like  '%60%'
****************************************************************************************************                  
SUMMARY OF CHANGES                  
Date(yyyy-mm-dd)     Author              Comments                  
------------------- ------------------- ------------------------------------------------------------                  
2025-04-08           Khushbu             Created SP for getting filter meta data for CI all masters                   
***************************************************************************************************              
*/

CREATE procedure usp_getfiltermeradataforstakeholders_allmasters
    @Level nvarchar(max),
    @ID UNIQUEIDENTIFIER,
    @clientID UNIQUEIDENTIFIER,
    @restrictedUserUid UNIQUEIDENTIFIER = NULL
as
Begin
    DECLARE @PROJECTSWITHACCESS TABLE (id UNIQUEIDENTIFIER);

    IF @restrictedUserUid IS NOT NULL
    BEGIN
        INSERT INTO @ProjectsWithAccess
        SELECT a.id
        FROM [dbo].[Fn_projectaccesswithread](@restrictedUserUid) AS a
    END
    IF NOT EXISTS (SELECT 1 FROM client WHERE clientuid = @clientId)
        THROW 50000, 'Invalid clientid provided.', 1;
    IF EXISTS (SELECT 1 WHERE @level NOT IN ( 'PROJECT', 'PROGRAM' ))
        THROW 50000, 'Invalid level provided.', 1;


    Declare @LowestLocation int;
    select @LowestLocation = max(Level)
    from LocationHierarchy
    where clientuid = @clientID


    BEGIN
        ----------------------------------collected all Stakeholders--------------------------                


        SELECT c.changeimpactUID,
               prj.projectuid
        INTO #changeimpact
        FROM project Prj
            INNER JOIN ChangeImpact C
                ON c.projectuid = prj.projectuid
                   AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   and c.ChangeImpactStatus <> 'Descoped'
        WHERE (
                  (
                      @Level = 'PROJECT'
                      AND prj.projectuid = @ID
                  )
                  OR (
                         @Level = 'PROGRAM'
                         AND prj.programuid = @ID
                     )
              )
              AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND prj.projectuid IN (
                                                       SELECT id FROM @ProjectsWithAccess
                                                   )
                         )
                  )
              AND prj.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        --ORDER BY   modifiedon DESC ;                  





        SELECT DISTINCT
            unpivotedtable.leveluid AS id,
            CASE unpivotedtable.leveltype
                WHEN 'Level01UId' THEN
                    1
                WHEN 'Level02UId' THEN
                    2
                WHEN 'Level03UId' THEN
                    3
                WHEN 'Level04UId' THEN
                    4
            END AS level,
            CASE unpivotedtable.leveltype
                WHEN 'Level01UId' THEN
                    lvl1.NAME
                WHEN 'Level02UId' THEN
                    Concat(unpivotedtable.level01name, ' -> ', unpivotedtable.level02name)
                WHEN 'Level03UId' THEN
                    Concat(
                              unpivotedtable.level01name,
                              ' -> ',
                              unpivotedtable.level02name,
                              ' -> ',
                              unpivotedtable.level03name
                          )
                WHEN 'Level04UId' THEN
                    Concat(
                              unpivotedtable.level01name,
                              ' -> ',
                              unpivotedtable.level02name,
                              ' -> ',
                              unpivotedtable.level03name,
                              ' -> ',
                              unpivotedtable.level04name
                          )
            END AS name
        FROM
        (
            SELECT distinct l01.LevelUId level01uid,
                   l01.NAME AS level01name,
                   l02.LevelUId level02uid,
                   l02.NAME AS level02name,
                   l03.LevelUId as level03uid,
                   l03.NAME AS level03name,
                   l04.level04uid,
                   l04.NAME AS level04name
            FROM
            (
                Select distinct
                    l04.level04uid,
                    l04.NAME
                from level04 l04
                    inner JOIN projectlevel04map pl04map
                        ON l04.Level04uid = pl04map.Level04UID
                           AND pl04map.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                           AND l04.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                    INNER JOIN project AS prj
                        ON prj.projectuid = pl04map.projectuid
                WHERE (
                          (prj.projectuid = @ID)
                          OR (prj.programuid = @ID)
                      )
                      AND prj.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            ) l04
                inner JOIN level04level03map l04l03m
                    ON l04l03m.level04uid = l04.level04uid
                       AND l04l03m.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                inner JOIN LevelHierarchy l03 
                    ON l03.leveluid = l04l03m.level03uid  AND l03.clientuid = @clientId
                       AND l03.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                inner JOIN LevelHierarchy l02
                    ON l02.leveluid = l03.ParentId AND l02.clientuid = @clientId
                       AND l02.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                inner JOIN LevelHierarchy l01
                    ON l01.leveluid = l02.ParentId AND l01.clientuid = @clientId
                       AND l01.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            GROUP BY l01.leveluid,
                     l01.NAME,
                     l02.leveluid,
                     l02.NAME,
                     l03.leveluid,
                     l03.NAME,
                     l04.level04uid,
                     l04.NAME
        ) AS sourcetable UNPIVOT(leveluid FOR leveltype IN(level01uid, level02uid, level03uid, level04uid)) AS unpivotedtable
            LEFT JOIN LevelHierarchy lvl1
                ON lvl1.leveluid = unpivotedtable.leveluid
            LEFT JOIN LevelHierarchy lvl2
                ON lvl2.leveluid = unpivotedtable.leveluid
            LEFT JOIN LevelHierarchy lvl3
                ON lvl3.leveluid = unpivotedtable.leveluid
            LEFT JOIN level04 lvl4
                ON lvl4.level04uid = unpivotedtable.leveluid




        ----------------------------------collected all locations--------------------------                

        SELECT DISTINCT
            unpivotedtable.locationuid AS id,
            CASE unpivotedtable.locationtype
                WHEN 'location1uid' THEN
                    1
                WHEN 'location2uid' THEN
                    2
                WHEN 'location3uid' THEN
                    3
            END AS level,
            CASE unpivotedtable.locationtype
                WHEN 'location1uid' THEN
                    loc1.Name
                WHEN 'location2uid' THEN
                    Concat(unpivotedtable.locationlevel1, ' -> ', unpivotedtable.locationlevel2)
                WHEN 'location3uid' THEN
                    Concat(
                              unpivotedtable.locationlevel1,
                              ' -> ',
                              unpivotedtable.locationlevel2,
                              ' -> ',
                              unpivotedtable.locationlevel3
                          )
            END AS name
        FROM
        (
            SELECT loc1.LocationUId location1uid,
                   loc1.Name locationlevel1,
                   loc2.LocationUId location2uid,
                   loc2.Name locationlevel2,
                   loc3.LocationUId location3uid,
                   loc3.NAme locationlevel3
            FROM program AS pr
                INNER JOIN project AS prj
                    ON pr.clientuid = @clientId
                       AND pr.programuid = prj.programuid
                inner join projectlevel04map pmap
                    ON prj.projectuid = pmap.projectuid
                       AND prj.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                       AND pmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                INNER JOIN Level04LocationHierarchyMap l04map
                    ON l04map.projectlevel04mapuid = pmap.projectlevel04mapuid
                       AND l04map.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                inner JOIN LocationHierarchy loc3
                    ON loc3.locationuid = l04map.locationuid
                       AND loc3.clientuid = @clientId
                       AND loc3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                LEFT JOIN LocationHierarchy loc2
                    ON loc3.ParentId = loc2.locationuid
                       AND loc2.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                LEFT JOIN LocationHierarchy loc1
                    ON loc2.ParentId = loc1.locationuid
                       AND loc1.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            WHERE (
                      (
                          @Level = 'PROJECT'
                          AND prj.projectuid = @ID
                      )
                      OR (
                             @Level = 'PROGRAM'
                             AND prj.programuid = @ID
                         )
                  )
                  AND pmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        ) AS sourcetable UNPIVOT(locationuid FOR locationtype IN(location1uid, location2uid, location3uid)) AS unpivotedtable
            LEFT JOIN LocationHierarchy loc1
                ON loc1.locationuid = unpivotedtable.locationuid
            LEFT JOIN LocationHierarchy loc2
                ON loc2.locationuid = unpivotedtable.locationuid
            LEFT JOIN LocationHierarchy loc3
                ON loc3.locationuid = unpivotedtable.locationuid




        ----------------------------------collected all workstreams--------------------------                
        SELECT pwsmap.projectworkstreammapuid AS id,
               CASE
                   WHEN @Level = 'PROJECT' THEN
                       pwsmap.workstreamname
                   WHEN @Level = 'PROGRAM' THEN
                       Concat(prj.NAME, ' -> ', pwsmap.workstreamname)
               END AS name
        FROM #changeimpact C
            inner join cilevel04map cilmap
                on cilmap.ChangeImpactUId = C.ChangeImpactUId
            INNER JOIN projectlevel04map plmap
                ON plmap.level04uid = cilmap.level04uid
                   AND plmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN ciworkstreammap ciwsmap
                ON ciwsmap.changeimpactuid = cilmap.changeimpactuid
                   AND ciwsmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN projectworkstreammap pwsmap
                ON pwsmap.projectworkstreammapuid = ciwsmap.workstreamuid
                   AND pwsmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND pwsmap.projectuid = plmap.projectuid
            INNER JOIN project AS prj
                ON prj.projectuid = plmap.projectuid
                   AND prj.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND cilmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND pwsmap.projectworkstreammapuid IS NOT NULL
        GROUP BY pwsmap.projectworkstreammapuid,
                 pwsmap.workstreamname,
                 prj.NAME

        ---------------------------collected all business process data--------------------------                

        SELECT DISTINCT
            bph.businessprocesshierarchyuid AS id,
            CASE
                WHEN bph.Level = 3 THEN
                    CONCAT(level2.Name, ' -> ', level12.Name, ' -> ', bph.Name)
                WHEN bph.Level = 2 THEN
                    CONCAT(level12.Name, ' -> ', bph.Name)
                ELSE
                    bph.Name
            END AS name,
            bph.level AS level
        FROM #changeimpact C
            inner join cilevel04map cilmap
                on cilmap.ChangeImpactUId = c.ChangeImpactUId
                   and cilmap.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            INNER JOIN projectlevel04map plmap
                ON plmap.level04uid = cilmap.level04uid
                   AND plmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN cibphmap cib
                ON cib.changeimpactuid = cilmap.changeimpactuid
                   AND cib.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN businessprocesshierarchy bph
                ON bph.businessprocesshierarchyuid = cib.businessprocesshierarchyuid
                   AND bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND bph.clientuid = @clientId
            --  AND commci.rowstatusuid = '00100000-0000-0000-0000-000000000000'        
            LEFT JOIN BusinessProcessHierarchy level12
                ON bph.ParentId = level12.BusinessProcessHierarchyId
                   --   AND level12.Level = 2    
                   AND level12.RowStatusUId LIKE '%01%'
            LEFT JOIN BusinessProcessHierarchy level2
                ON level12.ParentId = level2.BusinessProcessHierarchyId
                   --    AND level2.Level = 1      
                   AND level2.RowStatusUId LIKE '%01%'
            INNER JOIN project AS prj
                ON prj.projectuid = plmap.projectuid
                   AND prj.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND cilmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
    end
end