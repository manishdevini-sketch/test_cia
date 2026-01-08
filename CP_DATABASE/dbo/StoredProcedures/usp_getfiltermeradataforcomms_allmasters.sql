/*Procedure:        dbo.[usp_getfiltermeradataforcomms_allmasters]           
Create Date:        2025-04-08             
Author:             Khushbu            
Description:              
Call by:            Repo - [CP_Admin]              
Affected table(s):                
Used By:                          
Parameter(s):       @ID - project or program uid              
                    @Level - PROJECT or PROGRAM              
                    @clientID - client uid            
Usage:              EXEC [usp_getfiltermeradataforcomms_allmasters]             
                    @ID = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',              
                    @Level = 'PROJECT',      
                    @clientID = '1B81D570-E4F0-432F-AC86-DE29CF03E36A'           
                                    
****************************************************************************************************              
SUMMARY OF CHANGES              
Date(yyyy-mm-dd)     Author              Comments              
------------------- ------------------- ------------------------------------------------------------              
2025-04-08           Khushbu             Created SP for getting filter meta data for CI all masters               
***************************************************************************************************          
*/

/*              
  select * from Project where ProjectUID ='CDFA35FF-C564-4864-8444-6575E8748160'              
--  select * from Project where ProjectUID =''              
  select * from Program where ProgramUID ='BE1DCDB2-5E0C-4B2F-9CC7-B9741E7F548F'              
  select ProjectUID , count(ProjectUID) from Communication group by ProjectUID              
  --1B81D570-E4F0-432F-AC86-DE29CF03E36A              
                
  Exec usp_getfiltermeradataforcomms_allmasters               
  'Project' , '2422F3C2-F042-4D4B-8627-600A77FC8C5A', '1B81D570-E4F0-432F-AC86-DE29CF03E36A'              
             
          
   Exec usp_getfiltermeradataforCI_allmasters               
  'Project' , '2422F3C2-F042-4D4B-8627-600A77FC8C5A', '1B81D570-E4F0-432F-AC86-DE29CF03E36A'              
         
  Exec usp_getfiltermeradataforcomms_locations               
  'Project' , '2422F3C2-F042-4D4B-8627-600A77FC8C5A', '1B81D570-E4F0-432F-AC86-DE29CF03E36A'              
          
          
        
  Exec usp_getfiltermeradataforcomms_workstreams               
  'Project' , 'CDFA35FF-C564-4864-8444-6575E8748160', '1B81D570-E4F0-432F-AC86-DE29CF03E36A'              
                
         
   Exec getfiltermeradataforcomms               
  'Project' , '2422F3C2-F042-4D4B-8627-600A77FC8C5A', '1B81D570-E4F0-432F-AC86-DE29CF03E36A'              
  select * from Project where Name like '%60%'              
  select * from Communication where ProjectUID ='CDFA35FF-C564-4864-8444-6575E8748160'     
      
   Exec usp_getfiltermeradataforcomms_allmasters     
  'PROJECT' , '2422F3C2-F042-4D4B-8627-600A77FC8C5A', '1B81D570-E4F0-432F-AC86-DE29CF03E36A'    
  
  
  --usp_getfiltermeradataforcomms_Workstreams  
    
       
   Exec usp_getfiltermeradataforcomms_Workstreams   
  'PROJECT' , '2422F3C2-F042-4D4B-8627-600A77FC8C5A', '1B81D570-E4F0-432F-AC86-DE29CF03E36A'    
  creat  
  */
create procedure [dbo].[usp_getfiltermeradataforcomms_allmasters]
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

    SELECT c.communicationuid as CommunicationUId,
           p.projectuid,
           p.Name
    INTO #communication
    FROM project P
        INNER JOIN communication C
            ON c.projectuid = p.projectuid
               AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
    WHERE (
              (
                  @Level = 'PROJECT'
                  AND p.projectuid = @ID
              )
              OR (
                     @Level = 'PROGRAM'
                     AND p.programuid = @ID
                 )
          )
          AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'


    SELECT c.ChangeImpactUID
    INTO #changeimpact
    FROM project P
        INNER JOIN changeimpact C
            ON c.projectuid = p.projectuid
               AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
               and c.ChangeImpactStatus <> 'Descoped'
    WHERE (
              (
                  @Level = 'PROJECT'
                  AND p.projectuid = @ID
              )
              OR (
                     @Level = 'PROGRAM'
                     AND p.programuid = @ID
                 )
          )
          AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'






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
        SELECT DISTINCT
            l01.LevelUId as level01uid,
            l01.NAME AS level01name,
            l02.LevelUId as level02uid,
            l02.NAME AS level02name,
            l03.LevelUId as level03uid,
            l03.NAME AS level03name,
            l04.level04uid,
            l04.NAME AS level04name
        FROM #communication comm
            INNER JOIN commlevel04map cl04
                ON comm.communicationuid = cl04.communicationuid
            --  AND comm = '00100000-0000-0000-0000-000000000000'          
            INNER JOIN level04 l04
                ON l04.level04uid = cl04.level04uid
                   AND l04.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN level04level03map l04l03m
                ON l04l03m.level04uid = l04.level04uid
                   AND l04l03m.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN LevelHierarchy l03
                ON l03.LevelUId = l04l03m.level03uid
                   AND l03.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN LevelHierarchy l02
                ON l03.ParentId = l02.LevelUId
                   AND l02.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN LevelHierarchy l01
                ON l02.ParentId = l01.LevelUId
                   AND l01.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND cl04.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        GROUP BY l01.LevelUId,
                 l01.NAME,
                 l02.LevelUId,
                 l02.NAME,
                 l03.LevelUId,
                 l03.NAME,
                 l04.level04uid,
                 l04.NAME
    ) AS sourcetable UNPIVOT(leveluid FOR leveltype IN(level01uid, level02uid, level03uid, level04uid)) AS unpivotedtable
        LEFT JOIN LevelHierarchy lvl1
            ON lvl1.LevelUId = unpivotedtable.leveluid
        LEFT JOIN LevelHierarchy lvl2
            ON lvl2.LevelUId = unpivotedtable.leveluid
        LEFT JOIN LevelHierarchy lvl3
            ON lvl3.LevelUId = unpivotedtable.leveluid
        LEFT JOIN level04 lvl4
            ON lvl4.level04uid = unpivotedtable.leveluid




    SELECT distinct
        cilmap.Location1UId,
        cilmap.Location2UId,
        cilmap.Location3UId
    into #alllocation
    FROM #communication comm
        inner join CommCIMap CM
            on CM.CommunicationUId = comm.CommunicationUId
               and CM.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        inner join #changeimpact c
            on c.ChangeImpactUId = cm.ChangeImpactUId
        INNER JOIN commlocationmap cilmap
            ON cilmap.communicationuid = comm.CommunicationUId
               AND cilmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'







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
               loc1.name locationlevel1,
               loc2.LocationUId location2uid,
               loc2.Name locationlevel2,
               loc3.LocationUId location3uid,
               loc3.NAme locationlevel3
        FROM #alllocation cilmap
            INNER JOIN LocationHierarchy loc1
                ON loc1.LocationUId = cilmap.location1uid
                   AND loc1.clientuid = @clientId
                   AND loc1.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            LEFT JOIN LocationHierarchy loc2
                ON loc2.LocationUId = cilmap.location2uid
                   --  AND        loc2.location1uid = loc1.location1uid              
                   AND loc2.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            LEFT JOIN LocationHierarchy loc3
                ON loc3.LocationUId = cilmap.location3uid
                   --  AND        loc3.location2uid = loc2.location2uid              
                   and loc3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
    ) AS sourcetable UNPIVOT(locationuid FOR locationtype IN(location1uid, location2uid, location3uid)) AS unpivotedtable
        LEFT JOIN LocationHierarchy loc1
            ON loc1.LocationUId = unpivotedtable.locationuid
        --          loc1.location1uid = unpivotedtable.locationuid              
        LEFT JOIN LocationHierarchy loc2
            ON loc2.LocationUId = unpivotedtable.locationuid
        LEFT JOIN LocationHierarchy loc3
            ON loc3.LocationUId = unpivotedtable.locationuid





    SELECT DISTINCT
        pwsmap.projectworkstreammapuid AS id,
        CASE
            WHEN @Level = 'PROJECT' THEN
                pwsmap.workstreamname
            WHEN @Level = 'PROGRAM' THEN
                Concat(comm.NAME, ' -> ', pwsmap.workstreamname)
        END AS name
    FROM #communication comm
        left join CommCIMap CM
            on CM.CommunicationUId = comm.CommunicationUId
               and CM.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        left join #changeimpact c
            on c.ChangeImpactUId = cm.ChangeImpactUId
        INNER JOIN commworkstreammap comwsmap
            ON comm.communicationuid = comwsmap.communicationuid
               AND comwsmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        INNER JOIN projectworkstreammap pwsmap
            ON pwsmap.projectworkstreammapuid = comwsmap.workstreamuid
               AND pwsmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
               AND pwsmap.projectuid = comm.projectuid
               AND pwsmap.projectworkstreammapuid IS NOT NULL
    GROUP BY pwsmap.projectworkstreammapuid,
             pwsmap.workstreamname,
             comm.NAME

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
    FROM #communication comm
        left JOIN commcimap commci
            ON comm.communicationuid = commci.communicationuid
        --               AND comm.rowstatusuid = '00100000-0000-0000-0000-000000000000'              
        left join #changeimpact c
            on c.ChangeImpactUId = commci.ChangeImpactUId
        left JOIN cibphmap cib
            ON cib.changeimpactuid = commci.changeimpactuid
               AND cib.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        INNER JOIN businessprocesshierarchy bph
            ON bph.businessprocesshierarchyuid = cib.businessprocesshierarchyuid
               AND bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'
               AND bph.clientuid = @clientId
               AND commci.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        LEFT JOIN BusinessProcessHierarchy level12
            ON bph.ParentId = level12.BusinessProcessHierarchyId
               --   AND level12.Level = 2    
               AND level12.RowStatusUId LIKE '%01%'
        LEFT JOIN BusinessProcessHierarchy level2
            ON level12.ParentId = level2.BusinessProcessHierarchyId
               --    AND level2.Level = 1      
               AND level2.RowStatusUId LIKE '%01%'

end