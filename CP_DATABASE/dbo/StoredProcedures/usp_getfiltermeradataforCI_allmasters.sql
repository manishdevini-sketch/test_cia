/*Procedure:        dbo.[usp_getfiltermeradataforCI_allmasters]          
Create Date:        2025-04-07                   
Author:             Harit                  
Description:                    
Call by:                               
Affected table(s):                      
Used By:                                
Parameter(s):       @ID - project or program uid                    
                    @Level - PROJECT or PROGRAM                    
                    @clientID - client uid                  
Usage:                    exec usp_getfiltermeradataforCI_allmasters 'Program' , 'F993EADC-654E-4066-A55F-08F1958B1FBD', '221461E7-4DC6-4E8A-B21E-BD91C8532A77'          
                                          
****************************************************************************************************                    
SUMMARY OF CHANGES                    
Date(yyyy-mm-dd)     Author              Comments                    
------------------- ------------------- ------------------------------------------------------------                    
2025-04-07           Harit             Created SP for getting filter meta data for CI all masters  old SP usp_getmasterdata_v4_CI                  
***************************************************************************************************                
*/
/*    
 Exec usp_getfiltermeradataforCI_allmasters     
  'PROJECT' , '2422F3C2-F042-4D4B-8627-600A77FC8C5A', '1B81D570-E4F0-432F-AC86-DE29CF03E36A'    

  Exec usp_getfiltermeradataforCI_allmasters_khushbu     
  'PROJECT' , '2422F3C2-F042-4D4B-8627-600A77FC8C5A', '1B81D570-E4F0-432F-AC86-DE29CF03E36A'    


  */
CREATE PROCEDURE [dbo].[usp_getfiltermeradataforCI_allmasters]
    @Level nvarchar(max),
    @ID UNIQUEIDENTIFIER,
    @ClientUId UNIQUEIDENTIFIER,
    @restrictedUserUid UNIQUEIDENTIFIER = NULL
as
BEGIN

    DECLARE @PROJECTSWITHACCESS TABLE (id UNIQUEIDENTIFIER);

    IF @restrictedUserUid IS NOT NULL
    BEGIN
        INSERT INTO @ProjectsWithAccess
        SELECT a.id
        FROM [dbo].[Fn_projectaccesswithread](@restrictedUserUid) AS a
    END

    IF NOT EXISTS (SELECT 1 FROM client WHERE clientuid = @ClientUId)
        THROW 50000, 'Invalid clientid provided.', 1;

    IF EXISTS (SELECT 1 WHERE @level NOT IN ( 'PROJECT', 'PROGRAM' ))
        THROW 50000, 'Invalid level provided.', 1;

    BEGIN TRY
        BEGIN TRANSACTION

        DECLARE @ActiveRowUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';
        DECLARE @SP_type nvarchar(30) = 'changeimpact';

        ---------------------------------------------CI, Project fetching---------------------------------------------------------------------------          

        SELECT DISTINCT
            ci.changeimpactuid,
            prj.projectuid,
            prj.NAME
        into #level04uid_info_ci
        FROM Project AS prj
            INNER JOIN changeimpact ci
                ON prj.ProjectUId = ci.ProjectUId
                   AND ci.RowStatusUId = @ActiveRowUId
                   and ci.ChangeImpactStatus <> 'Descoped'
        WHERE prj.RowStatusUId = @ActiveRowUId
              and (
                      (
                          @Level = 'PROJECT'
                          AND prj.projectuid = @ID
                      )
                      OR (
                             @Level = 'PROGRAM'
                             AND prj.programuid = @ID
                         )
                  );




        ---------------------------------------------Level Details Fetching---------------------------------------------------------------------------          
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
            FROM #level04uid_info_ci LCI
                INNER JOIN cilocationmap Cil04
                    on Cil04.changeimpactuid = LCI.changeimpactuid
                       and Cil04.rowstatusuid = @ActiveRowUId
                INNER JOIN level04 l04
                    ON l04.level04uid = Cil04.level04uid
                       AND l04.rowstatusuid = @ActiveRowUId
                INNER JOIN level04level03map l04l03m
                    ON l04l03m.level04uid = l04.level04uid
                       AND l04l03m.rowstatusuid = @ActiveRowUId
                INNER JOIN LevelHierarchy l03
                    ON l03.LevelUId = l04l03m.level03uid
                       AND l03.rowstatusuid = @ActiveRowUId
                INNER JOIN LevelHierarchy l02
                    ON l03.ParentId = l02.LevelUId
                       AND l02.rowstatusuid = @ActiveRowUId
                INNER JOIN LevelHierarchy l01
                    ON l02.ParentId = l01.LevelUId
                       AND l01.rowstatusuid = @ActiveRowUId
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


        ---------------------------------------------Level 04 and Location Fetching-------------------------------------------------------------------            
        select distinct
            Cil04.Location1UId,
            Cil04.Location2UId,
            Cil04.Location3UId
        into #alllocations
        from #level04uid_info_ci LCI
            INNER JOIN cilocationmap Cil04
                on Cil04.changeimpactuid = LCI.changeimpactuid
                   and Cil04.rowstatusuid = @ActiveRowUId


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
            SELECT DISTINCT
                loc1.LocationUId location1uid,
                loc1.name locationlevel1,
                loc2.LocationUId location2uid,
                loc2.Name locationlevel2,
                loc3.LocationUId location3uid,
                loc3.NAme locationlevel3
            FROM #alllocations as Cil04
                left join LocationHierarchy loc1
                    on loc1.LocationUId = Cil04.Location1UId
                       and loc1.level = 1
                       and loc1.RowStatusUId = @ActiveRowUId
                left join LocationHierarchy loc2
                    on loc2.LocationUId = Cil04.Location2UId
                       and loc2.parentid = loc1.LocationUId
                       and loc2.level = 2
                       and loc2.RowStatusUId = @ActiveRowUId
                left join LocationHierarchy loc3
                    on loc3.LocationUId = Cil04.Location3UId
                       and loc3.parentid = loc2.LocationUId
                       and loc3.level = 3
                       and loc3.RowStatusUId = @ActiveRowUId
            where loc1.ClientUId = @ClientUId
        ) AS sourcetable UNPIVOT(locationuid FOR locationtype IN(location1uid, location2uid, location3uid)) AS unpivotedtable
            LEFT JOIN LocationHierarchy loc1
                ON loc1.LocationUId = unpivotedtable.locationuid
            LEFT JOIN LocationHierarchy loc2
                ON loc2.LocationUId = unpivotedtable.locationuid
            LEFT JOIN LocationHierarchy loc3
                ON loc3.LocationUId = unpivotedtable.locationuid


        ---------------------------------------------------Workstream Fetching-------------------------------------------------------------------          

        SELECT distinct
            pwsmap.projectworkstreammapuid AS id,
            CASE
                WHEN @Level = 'PROJECT' THEN
                    pwsmap.workstreamname
                WHEN @Level = 'PROGRAM' THEN
                    Concat(LCI.NAME, ' -> ', pwsmap.workstreamname)
            END AS name
        FROM #level04uid_info_ci LCI
            INNER JOIN ciworkstreammap ciwsmap
                on ciwsmap.changeimpactuid = LCI.changeimpactuid
                   and ciwsmap.rowstatusuid = @ActiveRowUId
            INNER JOIN ProjectWorkstreammap pwsmap
                on pwsmap.projectworkstreammapuid = ciwsmap.workstreamuid
                   and pwsmap.rowstatusuid = @ActiveRowUId
                   and pwsmap.projectuid = LCI.projectuid
        GROUP BY pwsmap.projectworkstreammapuid,
                 pwsmap.workstreamname,
                 LCI.NAME;

        ---------------------------------------------------BPH Fetching-------------------------------------------------------------------------          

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
        FROM #level04uid_info_ci LCI
            INNER JOIN cibphmap cib
                ON cib.changeimpactuid = LCI.changeimpactuid
                   AND cib.rowstatusuid = @ActiveRowUId
            INNER JOIN businessprocesshierarchy bph
                ON bph.businessprocesshierarchyuid = cib.businessprocesshierarchyuid
                   AND bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   --    AND bph.clientuid = @clientId        
                   AND bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            LEFT JOIN BusinessProcessHierarchy level12
                ON bph.ParentId = level12.BusinessProcessHierarchyId
                   --   AND level12.Level = 2    
                   AND level12.RowStatusUId LIKE '%01%'
            LEFT JOIN BusinessProcessHierarchy level2
                ON level12.ParentId = level2.BusinessProcessHierarchyId
                   --    AND level2.Level = 1      
                   AND level2.RowStatusUId LIKE '%01%'
        where bph.ClientUId = @ClientUId;


        COMMIT;
    END TRY
    BEGIN CATCH

        -- Handle any errors that occur during the execution.                                                          
        -- Roll back the transaction and return an error message.                  
        -- No data found.                

        PRINT 'ROLLBACK'
        ROLLBACK TRANSACTION

        DECLARE @err_msg AS NVARCHAR(MAX);
        DECLARE @err_msg_details AS NVARCHAR(MAX);


        DECLARE @FailedID AS NVARCHAR(MAX) = @ID;
        DECLARE @FailedClientUId AS NVARCHAR(MAX) = @ClientUId;

        SET @err_msg
            = 'No Data Found. CI Get Filter Meta data Error faced for ID :' + @FailedID + 'For Level ' + @Level
              + 'For Client ' + @FailedClientUId;

        set @err_msg_details = @err_msg + CHAR(13) + CHAR(10) + ERROR_MESSAGE();

        select (dbo.fn_error_handler(ERROR_NUMBER(), @err_msg_details)) AS Error

    End CATCH

end;