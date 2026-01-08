/*                                              
Procedure:          [usp_gettemplatemasterdata_v1]                                             
Create Date:        2024-03-05                                              
Author:             Micah Aves                                              
Description:        This SP will return master data for template file                                          
Call by:            Repo - [All Repos]                                              
Affected/ Used table(s):  Program                                  
     Project                                  
     level01                                  
     level02                                  
     level03                                  
     level04                                  
     ProjectLevel04Map                                  
     ProjectWorkStreamMap                                  
     Level04LocationMap                                  
     Level04Level03Map                                  
     location1                                  
     location2                                  
     location3                                  
     Client                                  
     ClientLanguageMap                                            
Used By:            Master data template sheet                                           
Usage 1:            EXEC dbo.[usp_gettemplatemasterdata]                                                 
     @Level = 'PROJECT',                                                  
     @ID = '6F5DABBA-C3FD-4EFD-9C3D-46D607B1F0E2',                                               
     @ClientID = '70247FCD-7ABC-41E2-8C33-81A8158BD714'                                          
                                          
Usage 2:            EXEC dbo.[usp_gettemplatemasterdata]                                                 
     @Level = 'PROGRAM',                                                  
     @ID = '23AF9B14-4257-46A8-BF7B-247A4BCA69AB',                                               
     @ClientID = '70247FCD-7ABC-41E2-8C33-81A8158BD714'                                           
                                                          
****************************************************************************************************                                              
SUMMARY OF CHANGES                                              
Date(yyyy-mm-dd)    Author              Comments                                              
------------------- ------------------- ------------------------------------------------------------                                              
2024-03-05          Micah Aves          Created Stored procedure                          
2024-04-29          Micah Aves          Refactor error code in stored procedure                          
2024-07-02          Aravind             Changed the response name from locationLevel2 to locationsLevel2.                        
2024-10-28   Micah Aves   Changed the response structure of BPH when no data BUG 26945                      
**************************************************************************************************                                              
*/            
/*        
select * from Project where ProgramUID ='3983DCF8-3C9A-4EA6-B08B-5D0FB9102F95'        
select * from Program where Name like '%60%'        
        
        
exec usp_gettemplatemasterdata_v1_Redesigned         
 @Level ='PROJECT',         
 @ID ='2A89DDA0-00E3-4161-AAC2-EBED02D23F23',         
 @ClientID ='11ECAE4D-FDD3-46C9-8A2E-73671E100CFE'          
        
        
 exec usp_gettemplatemasterdata_v1_Redesignedsp @Level ='PROJECT', @ID ='D12C7E7D-8539-4592-B348-8F74A3E57D5C', @ClientID ='1B81D570-E4F0-432F-AC86-DE29CF03E36A'        
        
        
        exec usp_gettemplatemasterdata_v1_Redesigned         
@Level ='PROJECT',         
@ID ='2422F3C2-F042-4D4B-8627-600A77FC8C5A',         
@ClientID ='1B81D570-E4F0-432F-AC86-DE29CF03E36A'       
                
declare @Level nvarchar(max) ='PROJECT';         
declare @ID UNIQUEIDENTIFIER ='2422F3C2-F042-4D4B-8627-600A77FC8C5A';         
declare @ClientID UNIQUEIDENTIFIER ='1B81D570-E4F0-432F-AC86-DE29CF03E36A'   ;         
  DECLARE @ActiveRowStatusId NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'                
        
                               
           SELECT DISTINCT L.Name AS Level4        ,L.Level04UId                  
                    ,   CONCAT(loc3.Name, '/', loc2.Name, '/', loc1.Name) AS lowestlocation                 
                  
     , loc1.LocationUId AS lowestlocationuid                   
       FROM Project P                        
                INNER JOIN ProjectLevel04Map PL                        
                    ON P.ProjectUID = PL.ProjectUID                        
                        AND PL.RowStatusUId = @ActiveRowStatusId                       
                        AND P.RowStatusUId = @ActiveRowStatusId                     
                INNER JOIN Level04 L                        
                    ON L.Level04UId = PL.Level04UId                        
                        AND L.RowStatusUId = @ActiveRowStatusId                      
               INNER JOIN Level04LocationHierarchyMap level04Loc        
    ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId        
    AND level04Loc.RowStatusUId = @ActiveRowStatusId        
INNER JOIN LocationHierarchy loc1        
    ON loc1.LocationUID = level04Loc.LocationUId        
    AND loc1.RowStatusUId = @ActiveRowStatusId        
    AND loc1.ClientUId = @ClientID        
    --AND loc1.Level = @LowestLocation        
LEFT JOIN LocationHierarchy loc2        
    ON loc1.ParentId = loc2.LocationUID        
    AND loc2.RowStatusUId = @ActiveRowStatusId        
    AND loc2.ClientUId = @ClientID        
LEFT JOIN LocationHierarchy loc3        
    ON loc3.ParentId = loc2.LocationUID        
    AND loc3.RowStatusUId = @ActiveRowStatusId        
    AND loc3.ClientUId = @ClientID        
WHERE loc1.Level = 3        
       SELECT DISTINCT                       
                     loc3.Name AS locationLevel2   , loc3.Level                     
                FROM Project P                        
                INNER JOIN ProjectLevel04Map PL                        
                ON P.ProjectUID = PL.ProjectUID                        
                AND PL.RowStatusUId = @ActiveRowStatusId                       
                        AND P.RowStatusUId = @ActiveRowStatusId                      
                INNER JOIN Level04 L                        
                    ON L.Level04UId = PL.Level04UId                        
                        AND L.RowStatusUId = @ActiveRowStatusId                      
                INNER JOIN Level04LocationHierarchyMap level04Loc                        
                    ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId                         
                        AND level04Loc.RowStatusUId =@ActiveRowStatusId                        
                INNER JOIN LocationHierarchy loc2                        
                    ON loc2.LocationUId = level04Loc.LocationUId                        
                        AND loc2.RowStatusUId = @ActiveRowStatusId          
              
      INNER JOIN LocationHierarchy loc3                        
                    ON loc3.LocationUId = loc2.ParentId  and loc3.Level=2                      
                        AND loc2.RowStatusUId = @ActiveRowStatusId          
    --  and loc2.Level =2              
                WHERE (                        
                        (                        
                            @Level = 'PROJECT'                        
                            AND P.ProjectUId = @ID                        
                            )                        
                        OR (                        
                            @Level = 'PROGRAM'                        
                            AND P.ProgramUId = @ID                        
                            )                        
                        )                        
                    AND P.RowStatusUId = @ActiveRowStatusId     
    --  select * from Level04LocationHierarchyMap         
 exec usp_gettemplatemasterdata_v1_Redesigned @Level ='PROJECT', @ID ='D12C7E7D-8539-4592-B348-8F74A3E57D5C', @ClientID ='1B81D570-E4F0-432F-AC86-DE29CF03E36A'          
   */        
 /*   EXEC [dbo].[usp_gettemplatemasterdata_v1_Redesigned ]                  
 @ID=N'5EE07F9F-EDB2-4F0D-8603-035250871AAD',                  
 @Level=N'PROJECT',                   
 @ClientID=N'11ECAE4D-FDD3-46C9-8A2E-73671E100CFE'                    
*/                     
/*                                              
Procedure:          [usp_gettemplatemasterdata_v1]                                             
Create Date:        2024-03-05                                              
Author:             Micah Aves                                              
Description:        This SP will return master data for template file                                          
Call by:            Repo - [All Repos]                                              
Affected/ Used table(s):  Program                                  
     Project                                  
     level01                                  
     level02                                  
     level03                                  
     level04                                  
     ProjectLevel04Map                                  
     ProjectWorkStreamMap                                  
     Level04LocationMap                                  
     Level04Level03Map                                  
     location1                                  
     location2                                  
     location3                                  
     Client                                  
     ClientLanguageMap                                            
Used By:            Master data template sheet                                           
Usage 1:            EXEC dbo.[usp_gettemplatemasterdata]                                                 
     @Level = 'PROJECT',                                                  
     @ID = '6F5DABBA-C3FD-4EFD-9C3D-46D607B1F0E2',                                               
     @ClientID = '70247FCD-7ABC-41E2-8C33-81A8158BD714'                                          
                                          
Usage 2:            EXEC dbo.[usp_gettemplatemasterdata]                                                 
     @Level = 'PROGRAM',                                                  
     @ID = '23AF9B14-4257-46A8-BF7B-247A4BCA69AB',                                               
     @ClientID = '70247FCD-7ABC-41E2-8C33-81A8158BD714'                                           
                                                          
****************************************************************************************************                                              
SUMMARY OF CHANGES                                              
Date(yyyy-mm-dd)    Author              Comments                                              
------------------- ------------------- ------------------------------------------------------------                                              
2024-03-05          Micah Aves          Created Stored procedure                          
2024-04-29          Micah Aves          Refactor error code in stored procedure                          
2024-07-02          Aravind             Changed the response name from locationLevel2 to locationsLevel2.                        
2024-10-28   Micah Aves   Changed the response structure of BPH when no data BUG 26945                      
**************************************************************************************************                                              
*/            
/*        
select * from Project where ProgramUID ='3983DCF8-3C9A-4EA6-B08B-5D0FB9102F95'        
select * from Program where Name like '%60%'        
        exec usp_gettemplatemasterdata_v1_Redesigned        
        
@Level ='PROJECT',        
        
@ID ='2422F3C2-F042-4D4B-8627-600A77FC8C5A',        
        
@ClientID ='1B81D570-E4F0-432F-AC86-DE29CF03E36A'          
                
declare              @Level nvarchar(max) ='PROJECT';        
        
declare @ID UNIQUEIDENTIFIER ='2422F3C2-F042-4D4B-8627-600A77FC8C5A';        
        
declare @ClientID UNIQUEIDENTIFIER ='1B81D570-E4F0-432F-AC86-DE29CF03E36A'   ;              
                              DECLARE @ActiveRowStatusId NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'                
        
                          SELECT STRING_AGG(cast(level04Loc1.locationLevel2 AS NVARCHAR(max)), '|')              
                                             AS level4locationLevel2                        
            FROM (                        
                SELECT DISTINCT                       
                     loc2.Name AS locationLevel2                        
                FROM Project P                        
               INNER JOIN ProjectLevel04Map PL                        
                ON P.ProjectUID = PL.ProjectUID                        
                AND PL.RowStatusUId = @ActiveRowStatusId                       
                        AND P.RowStatusUId = @ActiveRowStatusId                      
                INNER JOIN Level04 L                        
                    ON L.Level04UId = PL.Level04UId                        
                        AND L.RowStatusUId = @ActiveRowStatusId                      
                INNER JOIN Level04LocationHierarchyMap level04Loc                        
                    ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId                        
                        AND level04Loc.RowStatusUId =@ActiveRowStatusId                        
                INNER JOIN LocationHierarchy loc2                        
                    ON loc2.LocationUId = level04Loc.LocationUId                        
                        AND loc2.RowStatusUId = @ActiveRowStatusId     and loc2.Level =2              
                WHERE (                        
                        (                        
                            @Level = 'PROJECT'                        
                            AND P.ProjectUId = @ID                        
                            )                        
                        OR (                        
                            @Level = 'PROGRAM'                        
                            AND P.ProgramUId = @ID                        
                            )                        
                        )                        
                    AND P.RowStatusUId = @ActiveRowStatusId                       
                                          
                                               
                ) AS level04Loc1                
        
        
                                                               SELECT DISTINCT                       
                     loc3.Name AS locationLevel2   , loc3.Level                     
                FROM Project P                        
                INNER JOIN ProjectLevel04Map PL                        
                ON P.ProjectUID = PL.ProjectUID                        
                AND PL.RowStatusUId = @ActiveRowStatusId                       
                        AND P.RowStatusUId = @ActiveRowStatusId                      
                INNER JOIN Level04 L                        
                    ON L.Level04UId = PL.Level04UId                        
                        AND L.RowStatusUId = @ActiveRowStatusId                      
                INNER JOIN Level04LocationHierarchyMap level04Loc                        
                    ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId                         
                        AND level04Loc.RowStatusUId =@ActiveRowStatusId                        
                INNER JOIN LocationHierarchy loc2                        
                    ON loc2.LocationUId = level04Loc.LocationUId                        
                        AND loc2.RowStatusUId = @ActiveRowStatusId          
    
                                                                                          INNER JOIN LocationHierarchy loc3                        
                    ON loc3.LocationUId = loc2.ParentId  and loc3.Level=2                      
                        AND loc2.RowStatusUId = @ActiveRowStatusId          
                                                            --                           and loc2.Level =2              
                WHERE (                        
                        (                        
                            @Level = 'PROJECT'                        
                            AND P.ProjectUId = @ID                        
                            )                        
                        OR (                        
                            @Level = 'PROGRAM'                        
                            AND P.ProgramUId = @ID                        
                            )                        
                        )                        
                    AND P.RowStatusUId = @ActiveRowStatusId                       
    --  select * from Level04LocationHierarchyMap         
                         
                 */        
/*   EXEC [dbo].[usp_gettemplatemasterdata_v2_Redesigned ]                  
 @ID=N'2422F3C2-F042-4D4B-8627-600A77FC8C5A',                  
 @Level=N'PROJECT',                   
 @ClientID=N'1B81D570-E4F0-432F-AC86-DE29CF03E36A'                    
*/  

--select * from Program where ProgramUID ='EE264775-4E8F-4228-B7EA-9A124930D926'
CREATE PROCEDURE [dbo].[usp_gettemplatemasterdata_v2_Redesigned] @Level VARCHAR(20)                        
    , @ID UNIQUEIDENTIFIER                        
    , @ClientID UNIQUEIDENTIFIER                        
    , @restrictedUserUid UNIQUEIDENTIFIER = NULL                        
AS                        
BEGIN              
DECLARE @ActiveRowStatusId NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'                
              
    BEGIN TRY                        
        DECLARE @error VARCHAR(MAX)                      
  DECLARE @delimeter nvarchar(1)='|';                    
                        
        SET @error = dbo.fn_convert_error('422', 'Client does not exists')                        
                        
        IF EXISTS (                        
                SELECT cl.ClientUId                        
                FROM Client cl                        
                LEFT JOIN Program program                        
                    ON cl.ClientUid = program.ClientUId                        
                LEFT JOIN Project proj                        
                    ON proj.ProgramUId = program.ProgramUId                        
                WHERE cl.ClientUId = @ClientID                        
                    AND (                        
    (                        
                            @Level = 'PROJECT'                        
                            AND proj.ProjectUId = @ID                        
                            )                        
                        OR (                        
                    @Level = 'PROGRAM'                        
                            AND proj.ProgramUId = @ID                        
                            )                        
                  )                        
                )                        
            ---------------------------Query to retrieve Workstream  ---------------------------                                                           
        BEGIN                        
            DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);            
                        
            IF @restrictedUserUid IS NOT NULL                        
            BEGIN                        
                INSERT INTO @ProjectsWithAccess                        
                SELECT a.id                        
                FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a                        
            END                        
                        
            SELECT prjwsm.WorkStreamName                        
            FROM Program pgm                        
            INNER JOIN Project prj                        
                ON pgm.ProgramUId = prj.ProgramUId                        
                    AND pgm.RowStatusUId = @ActiveRowStatusId              
            LEFT OUTER JOIN ProjectWorkStreamMap prjwsm                        
                ON prjwsm.ProjectUId = prj.ProjectUId                        
                    AND prjwsm.RowStatusUId =@ActiveRowStatusId                  
            WHERE (                        
                    (                        
                        @Level = 'PROJECT'                        
                        AND prj.ProjectUId = @ID                        
                        )                        
                    OR (                        
                        @Level = 'PROGRAM'                        
                        AND prj.ProgramUId = @ID                        
                        )                        
                    )                        
                AND pgm.ClientUId = @ClientID                        
                AND pgm.RowStatusUId = @ActiveRowStatusId                       
                AND (                        
                    @restrictedUserUid IS NULL                        
                    OR (                        
                        @restrictedUserUid IS NOT NULL                        
                        AND prj.ProjectUId IN (                        
                            SELECT id                        
                            FROM @ProjectsWithAccess                        
                            )                        
                        )                        
                    )                        
                        
            ---------------------------Query to retrieve Location1 and Location2---------------------------                                           
                          
                                             SELECT L1.Name AS locationLevel1, L2.Name AS locationLevel2              
FROM LocationHierarchy L1              
JOIN LocationHierarchy L2 ON L2.ParentID = L1.LocationUID              
WHERE L1.ClientUId = @ClientID  and    L2.ClientUId = @ClientID                   
                    AND L1.RowStatusUId = @ActiveRowStatusId                 
                                                                            AND L2.RowStatusUId = @ActiveRowStatusId AND L1.Level=1 and L2.Level=2                
                                                                             ---------------------------Query to retrieve Location2 and Location3---------------------------                                           
                         
                              SELECT L1.Name AS locationLevel2, L2.Name AS locationLevel3              
FROM LocationHierarchy L1              
JOIN LocationHierarchy L2 ON L2.ParentID = L1.LocationUID              
WHERE L1.ClientUId = @ClientID  and    L2.ClientUId = @ClientID                   
                    AND L1.RowStatusUId = @ActiveRowStatusId                 
             AND L2.RowStatusUId = @ActiveRowStatusId AND L1.Level=2 and L2.Level=3               
                                                                                         
                                            
                                            
                            
                        
            ---------------------------Query to retrieve Language---------------------------                                                               
              SELECT LanguageName AS languages                          
            FROM ClientLanguageMap                          
            WHERE ClientUId = @ClientID                          
                AND RowStatusUId = @ActiveRowStatusId                          
                          
                    
            ---------------------------Query to retrieve Level1 and Level2-------------------------------                                           
                         
                                     
                                             
                                   select L1.Name as level1 ,STRING_AGG (L2.Name ,@delimeter) as level2 from               
                                 LevelHierarchy               
                                 L1 inner join  LevelHierarchy L2              
                                 ON L2.ParentID = L1.LevelUId              
                                             WHERE  L1.ClientUId = @ClientID  and    L2.ClientUId = @ClientID                   
            AND L1.RowStatusUId = @ActiveRowStatusId                 
                                                                            AND L2.RowStatusUId = @ActiveRowStatusId AND L1.Level=1 and L2.Level=2              
                                                                     group by L1.Name              
                                                                                         
                                               
                                   select L1.Name as level2 ,STRING_AGG (L2.Name ,@delimeter) as level3 from               
                                 LevelHierarchy               
                                 L1 inner join  LevelHierarchy L2              
                                 ON L2.ParentID = L1.LevelUId              
                                             WHERE  L1.ClientUId = @ClientID  and    L2.ClientUId = @ClientID                   
            AND L1.RowStatusUId = @ActiveRowStatusId                 
                        AND L2.RowStatusUId = @ActiveRowStatusId AND L1.Level=2 and L2.Level=3              
                                                                           group by L1.Name              
                                                                                         
                                               
                                                 
                             
              
                                                
            ---------------------------Query to retrieve Level3 and Level4-------------------------------                                         
              
                                               
                                               
                                   select L1.Name as level3 ,STRING_AGG (CAST(L4.Name AS NVARCHAR(MAX)) ,@delimeter) as level4              
                                             from               
                                 LevelHierarchy               
                                 L1 inner join               
                                               
                                 Level04Level03Map L2              
                                 ON L2.Level03UId        = L1.LevelUId              
                              inner join  Level04 L4 on L4.Level04UId = L2.Level04UId              
                                 left join ProjectLevel04Map prjl4m              
                                    ON l2.Level04UId = prjl4m.Level04UId                        
                        AND prjl4m.RowStatusUId = @ActiveRowStatusId                        
                 LEFT OUTER JOIN Project prj                        
                    ON prjl4m.ProjectUId = prj.ProjectUId                        
                        AND prj.RowStatusUId = @ActiveRowStatusId                        
                         
                                             WHERE  L1.ClientUId = @ClientID                   
            AND L1.RowStatusUId = @ActiveRowStatusId                 
                                             AND L2.RowStatusUId = @ActiveRowStatusId AND L1.Level=3               
                                             and              
                                             (                           
                        (                          
                            @Level = 'PROJECT'                          
         AND prj.ProjectUId = @ID                          
                            )                          
               OR (                          
                            @Level = 'PROGRAM'                          
                            AND prj.ProgramUId = @ID                          
                            )                          
                        )               
                                                                          
                                                             AND (                          
                        @restrictedUserUid IS NULL                          
                        OR (                          
                            @restrictedUserUid IS NOT NULL                          
                            AND prj.ProjectUId IN (                          
                                SELECT id                          
                                FROM @ProjectsWithAccess                          
   )                          
                            )                          
                        )                          
                group by L1.Name              
                                                           
                                               
                                               
                                   
            ----------------------------------Query to get Persona and Level4-----------------------------------------                                           
            SELECT PersonaLevel4.PersonaName AS persona                        
                , STRING_AGG(CAST(PersonaLevel4.Level4 AS NVARCHAR(max)), @delimeter) AS level4                        
            FROM (                        
                SELECT DISTINCT L4.Name AS Level4                        
                    , LM.PersonaName AS PersonaName         
                FROM Project P                        
                INNER JOIN ProjectLevel04Map PL                        
                    ON P.ProjectUID = PL.ProjectUID                        
                        AND PL.RowStatusUId = @ActiveRowStatusId                       
                        AND P.RowStatusUId = @ActiveRowStatusId                        
                INNER JOIN Level04Level03Map L                        
                    ON L.Level04UId = PL.Level04UId                        
                        AND L.RowStatusUId =@ActiveRowStatusId               
                inner join Level04 L4 on L4.Level04UID = L.Level04UId              
                INNER JOIN Level04PersonaMap LM                        
                    ON LM.ProjectLevel04MapUId = PL.ProjectLevel04MapUID                        
                        AND LM.RowStatusUId =@ActiveRowStatusId                       
                WHERE (                        
                        (                        
      @Level = 'PROJECT'                        
                            AND p.ProjectUId = @ID                        
                            )                        
                        OR (                        
                            @Level = 'PROGRAM'                        
                            AND p.ProgramUId = @ID                        
                            )                        
     )                        
                    AND p.RowStatusUId = @ActiveRowStatusId                      
                    AND (                        
                        LM.PersonaName IS NOT NULL                        
                        AND LM.PersonaName <> ''                        
              )                        
                    AND (                        
       @restrictedUserUid IS NULL                        
                        OR (                        
                            @restrictedUserUid IS NOT NULL                        
                            AND P.ProjectUId IN (                        
                                SELECT id                        
      FROM @ProjectsWithAccess                        
                                )                        
         )                        
                        )                        
                ) AS PersonaLevel4                        
            GROUP BY PersonaLevel4.PersonaName                        
                        
            ----------------------------------Query to get ChangeImpact Data-----------------------------------------                                           
            SELECT C.Title AS changeImpacts                        
            FROM                        
             Project P                
           INNER JOIN ChangeImpact C               
                ON P.ProjectUID = C.ProjectUID                        
                    AND P.RowStatusUId = @ActiveRowStatusId                       
                    AND c.RowStatusUId =@ActiveRowStatusId                        
            WHERE (                        
                    (                        
                        @Level = 'PROJECT'                        
                        AND P.ProjectUId = @ID                  
                        )                        
                    OR (                        
                        @Level = 'PROGRAM'                        
                        AND P.ProgramUId = @ID                        
                        )                        
                    )                        
                AND (                        
                    @restrictedUserUid IS NULL                        
                    OR (                        
                        @restrictedUserUid IS NOT NULL                        
                        AND P.ProjectUId IN (                        
                            SELECT id                        
                            FROM @ProjectsWithAccess                        
                            )                        
                        )                        
                )     
    ORDER BY C.Title ASC  
                        
            ----------------------------------Query to get Channel Data-----------------------------------------                                           
            SELECT MLI.Name AS channels                        
            FROM MasterListItem mli                        
            INNER JOIN MasterList ml                        
                ON ml.MasterListUId = mli.MasterListUId                        
            WHERE ml.Name = 'Channel'                        
                AND ml.RowStatusUId = @ActiveRowStatusId                        
                AND mli.RowStatusUId = @ActiveRowStatusId                        
                        
            ----------------------------------Query to get Contenttype Data-----------------------------------------                                           
            SELECT MLI.Name AS contentType                        
            FROM MasterListItem mli                        
            INNER JOIN MasterList ml                        
                ON ml.MasterListUId = mli.MasterListUId                        
            WHERE ml.Name = 'ContentType'                        
                AND ml.RowStatusUId = @ActiveRowStatusId                        
                AND mli.RowStatusUId = @ActiveRowStatusId                        
                        
            ----------------------------------Query to get Project Dependecies-----------------------------------------                                           
            SELECT P.Name AS projectDependencies                        
            FROM project P                        
            WHERE (                        
                    (                        
                        @Level = 'PROJECT'                        
                        AND (                        
                            P.ProgramUId = (                        
                                SELECT ProgramUID                        
                                FROM Project             
                                WHERE ProjectUID = @ID                        
                                )                  
                            AND P.ProjectUID <> @ID                        
                            )                        
                        )                        
                    OR (                        
                        @Level = 'PROGRAM'                        
                        AND P.ProgramUId = @ID                        
                        )               
                    )                        
                AND P.RowStatusUId = @ActiveRowStatusId                        
                        
            ----------------------------Query to retrieve BPH1 and BPH2 data----------------------------                                           
            SELECT                       
   bph1bph2.BussinessProcessLevel1 AS businessProcessLevel1,                      
   STRING_AGG(                      
    CASE                       
     WHEN bph1bph2.BussinessProcessLevel2 IS NULL THEN ''                      
     ELSE CAST(                      
      CONCAT(                      
       bph1bph2.BussinessProcessLevel1,                       
       '/',                       
       bph1bph2.BussinessProcessLevel2                      
      ) AS NVARCHAR(MAX)                      
     )                      
    END,                       
    @delimeter                      
   ) AS businessProcessLevel2                      
  FROM (                      
   SELECT DISTINCT                       
    B1.Name AS BussinessProcessLevel1,                      
    B2.Name AS BussinessProcessLevel2                      
   FROM BusinessProcessHierarchy B1                      
   LEFT OUTER JOIN BusinessProcessHierarchy B2                      
    ON B2.ParentId = B1.BusinessProcessHierarchyId                      
    AND B2.LEVEL = 2                      
    AND B1.LEVEL = 1                      
   WHERE B1.LEVEL = 1                      
    AND B1.ClientUId = @ClientID                      
 AND B1.RowStatusUId = @ActiveRowStatusId                    
 AND B2.RowStatusUId =@ActiveRowStatusId                  
  ) AS bph1bph2                      
  GROUP BY                       
   bph1bph2.BussinessProcessLevel1;                       
                        
            ----------------------------Query to retrieve BPH2 and BPH3 data----------------------------                                           
SELECT                       
   CONCAT(                      
    bph1bph2.BussinessProcessLevel1,                       
    '/',                       
    bph1bph2.BussinessProcessLevel2                      
   ) AS businessProcessLevel2,                      
   STRING_AGG(                      
    CASE                       
     WHEN bph1bph2.BussinessProcessLevel3 IS NULL THEN ''                      
     ELSE CAST(                      
      CONCAT(                      
       bph1bph2.BussinessProcessLevel1,                       
       '/',                       
       bph1bph2.BussinessProcessLevel2,                       
       '/',                    
       bph1bph2.BussinessProcessLevel3                      
      ) AS NVARCHAR(MAX)                      
     )                      
    END,                       
    @delimeter                      
   ) AS businessProcessLevel3                      
  FROM (                      
   SELECT DISTINCT                       
    B1.Name AS BussinessProcessLevel1,                      
    B2.Name AS BussinessProcessLevel2,                      
    B3.Name AS BussinessProcessLevel3                      
   FROM BusinessProcessHierarchy B1                      
   LEFT OUTER JOIN BusinessProcessHierarchy B2                      
    ON B2.ParentId = B1.BusinessProcessHierarchyId                      
    AND B2.LEVEL = 2                      
    AND B1.LEVEL = 1                      
   LEFT OUTER JOIN BusinessProcessHierarchy B3                      
    ON B3.ParentId = B2.BusinessProcessHierarchyId                      
    AND B3.LEVEL = 3                      
    AND B2.LEVEL = 2                      
   WHERE B1.LEVEL = 1                      
    AND B1.ClientUId = @ClientID                      
  AND B1.RowStatusUId = @ActiveRowStatusId                    
 AND B2.RowStatusUId = @ActiveRowStatusId                  
 AND B3.RowStatusUId = @ActiveRowStatusId                                  
    AND B2.Name <> ''                      
  ) AS bph1bph2                      
  GROUP BY                       
   bph1bph2.BussinessProcessLevel1,                      
   bph1bph2.BussinessProcessLevel2;                      
                 
            ----------------------------Query to Level04 and Location1 data----------------------------                                           
            SELECT level04Loc1.Level4 AS level04Location                        
                , dbo.[fn_uniquewords](STRING_AGG(cast(level04Loc1.locationLevel1 AS NVARCHAR(max)), @delimeter), @delimeter) AS level04Location1                        
                , dbo.[fn_uniquewords](STRING_AGG(cast(level04Loc1.locationLevel2 AS NVARCHAR(max)), @delimeter), @delimeter) AS level04Locations2                        
                , dbo.[fn_uniquewords](STRING_AGG(cast(level04Loc1.locationLevel3 AS NVARCHAR(max)), @delimeter), @delimeter) AS level04Locations3                        
            FROM (                        
                SELECT DISTINCT L4.Name AS Level4                        
                    , loc1.LocationUId AS locationLevel1                        
                    , CASE                         
                        WHEN loc2.Name IS NOT NULL                        
                            THEN CONCAT (                        
                                    loc1.Name                        
                                    , '/'                        
                                    , loc2.Name                        
                                    )                        
                        ELSE loc2.Name                        
                        END AS locationLevel2                        
                    , CASE                         
                        WHEN loc3.Name IS NOT NULL                        
                            THEN CONCAT (                        
                                    loc1.Name                        
                                    , '/'                        
                                    , loc2.Name                        
                                     , '/'                        
                                    , loc3.Name                        
                                    )                        
                        ELSE loc3.Name                        
                        END AS locationLevel3                    
                FROM Project P                        
                INNER JOIN ProjectLevel04Map PL                        
                    ON P.ProjectUID = PL.ProjectUID                        
                        AND PL.RowStatusUId = @ActiveRowStatusId                       
                        AND P.RowStatusUId = @ActiveRowStatusId               
                                                                          
                INNER JOIN Level04Level03Map L                        
                    ON L.Level04UId = PL.Level04UId                        
                        AND L.RowStatusUId = @ActiveRowStatusId                   
                                                                                          inner join Level04 L4 on L4.Level04UId = L.Level04UId              
                                                                                             AND L4.RowStatusUId = @ActiveRowStatusId                      
                          
                INNER JOIN Level04LocationHierarchyMap level04Loc                        
                    ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId                        
                        AND level04Loc.RowStatusUId = @ActiveRowStatusId                      
                INNER JOIN LocationHierarchy loc1                        
                    ON loc1.LocationUId = level04Loc.LocationUId                        
                        AND loc1.RowStatusUId = @ActiveRowStatusId                      
                        AND loc1.ClientUId = @ClientID                 
                                                                                          and loc1.Level =1              
                LEFT JOIN LocationHierarchy loc2                        
                    ON loc2.LocationUId = level04Loc.LocationUId               
                                                                           AND loc2.ParentId =loc1.LocationUId              
                        AND loc2.RowStatusUId = @ActiveRowStatusId                
              AND loc2.ClientUId = @ClientID                 
                                                                                          and loc2.Level =2              
                LEFT JOIN LocationHierarchy loc3                        
                    ON loc3.LocationUId = level04Loc.LocationUId                        
  AND loc3.ParentId =loc3.LocationUId              
                        AND loc3.RowStatusUId = @ActiveRowStatusId                
                                                                                           AND loc3.ClientUId = @ClientID                 
                                                                                          and loc3.Level =3                  
                     WHERE (                        
                        (                        
                            @Level = 'PROJECT'                        
                            AND P.ProjectUId = @ID                        
                            )                        
                        OR (                        
                            @Level = 'PROGRAM'                        
                            AND P.ProgramUId = @ID                        
                            )                        
                        )                        
                    AND P.RowStatusUId = @ActiveRowStatusId                       
                    AND (                        
                        @restrictedUserUid IS NULL                        
                        OR (                        
                            @restrictedUserUid IS NOT NULL                        
                            AND P.ProjectUId IN (                        
                                SELECT id                        
   FROM @ProjectsWithAccess                         
                                )                        
                            )                        
                        )                        
                ) AS level04Loc1                        
            GROUP BY level04Loc1.Level4                        
                        
            ----------------------------Query to Level04 and Location2 data----------------------------                                           
            SELECT STRING_AGG(cast(level04Loc1.locationLevel2 AS NVARCHAR(max)), @delimeter)              
                                             AS level4locationLevel2                        
            FROM (                        
                SELECT DISTINCT                       
                     loc3.Name AS locationLevel2                      
                FROM Project P                        
                INNER JOIN ProjectLevel04Map PL                        
                ON P.ProjectUID = PL.ProjectUID                        
                AND PL.RowStatusUId = @ActiveRowStatusId                       
                        AND P.RowStatusUId = @ActiveRowStatusId                      
                INNER JOIN Level04 L                        
                    ON L.Level04UId = PL.Level04UId                        
                        AND L.RowStatusUId = @ActiveRowStatusId                      
                INNER JOIN Level04LocationHierarchyMap level04Loc                        
                    ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId                         
                     AND level04Loc.RowStatusUId =@ActiveRowStatusId                        
                INNER JOIN LocationHierarchy loc2                        
                    ON loc2.LocationUId = level04Loc.LocationUId                        
                        AND loc2.RowStatusUId = @ActiveRowStatusId          
                                                                                                  
                                                                                          INNER JOIN LocationHierarchy loc3                        
                    ON loc3.LocationUId = loc2.ParentId  and loc3.Level=2                      
                        AND loc2.RowStatusUId = @ActiveRowStatusId                        
                ) AS level04Loc1                        
                        
            ----------------------------Query to Level04 and Location3 data----------------------------                                           
            SELECT STRING_AGG(cast(level04Loc1.locationLevel3 AS NVARCHAR(max)), @delimeter) AS level4locationLevel3                        
            FROM (                        
                SELECT DISTINCT  loc2.Name AS locationLevel3                        
                FROM Project P                        
                INNER JOIN ProjectLevel04Map PL                        
                    ON P.ProjectUID = PL.ProjectUID                        
                        AND PL.RowStatusUId = @ActiveRowStatusId                       
                    AND P.RowStatusUId = @ActiveRowStatusId                      
                INNER JOIN Level04 L                        
                    ON L.Level04UId = PL.Level04UId                        
                        AND L.RowStatusUId = @ActiveRowStatusId                    
                INNER JOIN Level04LocationHierarchyMap level04Loc                        
                    ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId                        
                        AND level04Loc.RowStatusUId =@ActiveRowStatusId                    
                INNER JOIN LocationHierarchy loc2                        
                    ON loc2.LocationUId = level04Loc.LocationUId                        
                        AND loc2.RowStatusUId = @ActiveRowStatusId          
                                                                                                  
                                                                                          --INNER JOIN LocationHierarchy loc3                        
                          
                                                    
                WHERE (                        
                        (                        
                            @Level = 'PROJECT'                        
                            AND P.ProjectUId = @ID                        
                            )                        
                        OR (                        
                            @Level = 'PROGRAM'                        
                            AND P.ProgramUId = @ID                        
                            )                        
                        )                        
                    AND P.RowStatusUId = @ActiveRowStatusId                       
                    AND (                        
                        @restrictedUserUid IS NULL                        
         OR (                        
                            @restrictedUserUid IS NOT NULL                        
                            AND P.ProjectUId IN (                        
                                SELECT id                        
                                FROM @ProjectsWithAccess                        
                                )                        
                            )                        
                        )                        
                ) AS level04Loc1                        
           -- GROUP BY level04Loc1.Level4                    
                        
            ----------------------------Query to Level04 ----------------------------                                           
            SELECT DISTINCT level04.Name AS level04Name                        
            FROM ProjectLevel04Map prjlevel04                        
            INNER JOIN Level04 level04                        
                ON prjlevel04.Level04UId = level04.Level04UId                        
            INNER JOIN Project prj                        
                ON prjlevel04.ProjectUId = prj.ProjectUId                        
            INNER JOIN Program prog                        
                ON prj.ProgramUId = prog.ProgramUId                        
            WHERE (                        
                    (                        
                        @Level = 'PROJECT'                        
             AND prjlevel04.ProjectUId = @ID                        
                        )                        
                    OR (                        
                        @Level = 'PROGRAM'                        
                        AND prog.ProgramUId = @ID                        
                        )                        
                    )                        
                AND prjlevel04.RowStatusUId = @ActiveRowStatusId                        
                AND (                        
                    @restrictedUserUid IS NULL                        
                    OR (                        
                        @restrictedUserUid IS NOT NULL                      
                        AND prj.ProjectUId IN (            
                            SELECT id                        
                            FROM @ProjectsWithAccess                        
                            )                        
                        )                        
                    )                        
               
                      
                      
                      
                      
                      
    -----------------------------Query to Level03 List via client  id-----------------------------------------                               
        SELECT DISTINCT l3.Name AS level3List                        
            FROM LevelHierarchy l1                        
            LEFT OUTER JOIN LevelHierarchy l2                        
                ON    l2.ParentId =l1.LevelUId and                     
                     l2.RowStatusUId = @ActiveRowStatusId 
                     and l2.ClientUId = @ClientID
     and l1.Level =1 and  l2.Level =2              
            LEFT OUTER JOIN LevelHierarchy l3                      
                ON l3.ParentId = l2.LevelUId    
                and l3.clientUId = @ClientID                 
                    AND l3.RowStatusUId = @ActiveRowStatusId           
     and  L3.Level =3                  
            WHERE l1.ClientUId = @ClientID                      
                AND l1.RowStatusUId = @ActiveRowStatusId                
                      
  DECLARE @LowestLocation INT;                  
                  
              
               select @LowestLocation = max(Level) from LocationHierarchy L1  where L1.ClientUId = @ClientID               
               and L1.RowStatusUId = @ActiveRowStatusId              
              
     -- Print @LowestLocation + 'Lowestlocation'        
if @LowestLocation =3        
Begin        
                                   
           SELECT DISTINCT L.Name AS Level4        ,L.Level04UId                
                    ,   CONCAT(loc3.Name, '/', loc2.Name, '/', loc1.Name) AS lowestlocation                 
                  
     , loc1.LocationId AS lowestlocationuid   ,         
   CONCAT(loc3.LocationId, '|', loc2.LocationId, '|', loc1.LocationId) AS allLocationUId           
       FROM Project P                        
                INNER JOIN ProjectLevel04Map PL                        
                    ON P.ProjectUID = PL.ProjectUID                        
                        AND PL.RowStatusUId = @ActiveRowStatusId                       
                        AND P.RowStatusUId = @ActiveRowStatusId                  
                INNER JOIN Level04 L                        
                    ON L.Level04UId = PL.Level04UId                        
                        AND L.RowStatusUId = @ActiveRowStatusId                      
               INNER JOIN Level04LocationHierarchyMap level04Loc        
    ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId        
    AND level04Loc.RowStatusUId = @ActiveRowStatusId        
INNER JOIN LocationHierarchy loc1        
    ON loc1.LocationUID = level04Loc.LocationUId        
    AND loc1.RowStatusUId = @ActiveRowStatusId        
    AND loc1.ClientUId = @ClientID        
    AND loc1.Level = @LowestLocation        
LEFT JOIN LocationHierarchy loc2        
    ON loc2.LocationUId = loc1.ParentId        
    AND loc2.RowStatusUId = @ActiveRowStatusId        
    AND loc2.ClientUId = @ClientID        
LEFT JOIN LocationHierarchy loc3        
    ON loc3.LocationUId = loc2.ParentId        
    AND loc3.RowStatusUId = @ActiveRowStatusId        
    AND loc3.ClientUId = @ClientID        
        
 INNER JOIN Project prj                        
                ON PL.ProjectUId = prj.ProjectUId                        
            INNER JOIN Program prog                        
                ON prj.ProgramUId = prog.ProgramUId                        
            WHERE  loc1.Level = @LowestLocation and        
 (                        
                    (                        
                        @Level = 'PROJECT'                        
             AND PL.ProjectUId = @ID                        
                        )                        
                    OR (                        
                        @Level = 'PROGRAM'                        
                        AND prog.ProgramUId = @ID                        
                        )        
                    )                        
                AND PL.RowStatusUId = @ActiveRowStatusId                        
                AND (                        
                    @restrictedUserUid IS NULL                        
                    OR (                        
                        @restrictedUserUid IS NOT NULL                      
                        AND prj.ProjectUId IN (                        
                            SELECT id                        
                            FROM @ProjectsWithAccess                        
            )                        
                                                
                    )           
     )        
END        
        
else if @LowestLocation =2        
        
Begin        
        
SELECT DISTINCT         
    L.Name AS Level4,        
    L.Level04UId,        
    CONCAT(loc2.Name, '/', loc1.Name) AS lowestlocation  ,        
     loc1.LocationId AS lowestlocationuid  ,        
   CONCAT(loc2.LocationId, '|', loc1.LocationId) AS allLocationUId           
         
        
FROM Project P        
INNER JOIN ProjectLevel04Map PL        
    ON P.ProjectUID = PL.ProjectUID        
    AND PL.RowStatusUId = @ActiveRowStatusId        
    AND P.RowStatusUId = @ActiveRowStatusId        
INNER JOIN Level04 L        
    ON L.Level04UId = PL.Level04UId        
    AND L.RowStatusUId = @ActiveRowStatusId        
INNER JOIN Level04LocationHierarchyMap level04Loc        
    ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId        
    AND level04Loc.RowStatusUId = @ActiveRowStatusId        
INNER JOIN LocationHierarchy loc1        
    ON loc1.LocationUID = level04Loc.LocationUId        
    AND loc1.RowStatusUId = @ActiveRowStatusId        
    AND loc1.ClientUId = @ClientID        
    AND loc1.Level = @LowestLocation        
LEFT JOIN LocationHierarchy loc2        
    ON loc2.LocationUId = loc1.ParentId        
    AND loc2.RowStatusUId = @ActiveRowStatusId        
    AND loc2.ClientUId = @ClientID        
INNER JOIN Project prj                        
                ON PL.ProjectUId = prj.ProjectUId                        
            INNER JOIN Program prog                        
                ON prj.ProgramUId = prog.ProgramUId                        
            WHERE  loc2.Level = 1 and        
 (           
                    (                        
                        @Level = 'PROJECT'                        
             AND PL.ProjectUId = @ID                        
                        )                        
                    OR (                        
                        @Level = 'PROGRAM'                        
                        AND prog.ProgramUId = @ID                        
                        )                        
                    )                        
                AND PL.RowStatusUId = @ActiveRowStatusId                        
                AND (                        
                    @restrictedUserUid IS NULL                        
                    OR (                        
                        @restrictedUserUid IS NOT NULL                      
                        AND prj.ProjectUId IN (                        
                            SELECT id                        
                            FROM @ProjectsWithAccess                        
                            )                        
                                                
                    )           
     )End        
else        
        
Begin        
        
  SELECT DISTINCT L.Name AS Level4        ,L.Level04UId                
                    , loc1.Name AS lowestlocation          
     , loc1.LocationId AS lowestlocationuid          
     , loc1.LocationId AS allLocationUId                 
       FROM Project P                      
                INNER JOIN ProjectLevel04Map PL                      
                    ON P.ProjectUID = PL.ProjectUID                      
                        AND PL.RowStatusUId = @ActiveRowStatusId                     
                        AND P.RowStatusUId = @ActiveRowStatusId                   
                INNER JOIN Level04 L                      
                    ON L.Level04UId = PL.Level04UId                      
                        AND L.RowStatusUId = @ActiveRowStatusId                    
                INNER JOIN Level04LocationHierarchyMap level04Loc                      
                    ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId                      
                        AND level04Loc.RowStatusUId = @ActiveRowStatusId                   
                INNER JOIN LocationHierarchy loc1                      
                    ON loc1.LocationUID = level04Loc.LocationUId                      
                        AND loc1.RowStatusUId = @ActiveRowStatusId                   
                       AND loc1.ClientUId = @ClientID              
INNER JOIN Project prj                        
                ON PL.ProjectUId = prj.ProjectUId                        
            INNER JOIN Program prog                        
                ON prj.ProgramUId = prog.ProgramUId                        
            WHERE  loc1.Level = @LowestLocation and        
 (                        
                    (                        
                        @Level = 'PROJECT'                        
             AND PL.ProjectUId = @ID                        
                        )                        
                    OR (                        
                        @Level = 'PROGRAM'                        
                        AND prog.ProgramUId = @ID                        
                        )                        
                    )                        
                AND PL.RowStatusUId = @ActiveRowStatusId                        
                AND (                        
                    @restrictedUserUid IS NULL                        
                    OR (                        
                        @restrictedUserUid IS NOT NULL                      
                        AND prj.ProjectUId IN (                        
                            SELECT id                        
                            FROM @ProjectsWithAccess                        
                            )                        
                                                
                    )           
     )End        
    

        
              
              if @LowestLocation =1        
     Begin        
           SELECT Loc1.LocationId  AS LocationUId                   
                    , Loc1.Name AS lowestlocation         
     , Loc1.LocationId AS locationsids          
       FROM  LocationHierarchy loc1                        
                        where loc1.RowStatusUId = @ActiveRowStatusId                     
                       AND loc1.ClientUId = @ClientID                
                                                                                               
 and loc1.Level = @LowestLocation              
End        
else if @LowestLocation =2        
Begin        
 SELECT    Loc2.LocationId AS LocationUId                    
                    , concat(Loc1.Name ,'/' , Loc2.Name) AS lowestlocation           
     ,concat(Loc1.LocationId ,'/' , Loc2.LocationId) AS locationsids         
       FROM  LocationHierarchy loc1         
    inner join LocationHierarchy loc2 on loc2.ParentId =loc1.LocationUId     and loc2.ClientUId = @ClientID   
       where loc1.RowStatusUId = @ActiveRowStatusId   and loc2.RowStatusUId = @ActiveRowStatusId                  
      AND loc1.ClientUId = @ClientID                
                                                                                               
 and loc2.Level = @LowestLocation              
End        
  else if @LowestLocation =3        
Begin        
 SELECT Loc3.LocationId as LocationUId                 
                    , concat(Loc1.Name ,'/' , Loc2.Name ,'/' , Loc3.Name) AS lowestlocation          
          ,concat(Loc1.LocationId ,'|' , Loc2.LocationId ,'|' , Loc3.LocationId ) AS locationsids         
        
       FROM  LocationHierarchy loc1         
    inner join LocationHierarchy loc2 on loc2.ParentId =loc1.LocationUId    and loc2.ClientUId = @ClientID   
        inner join LocationHierarchy loc3 on loc3.ParentId =loc2.LocationUId   and loc3.ClientUId = @ClientID     
        
       where loc1.RowStatusUId = @ActiveRowStatusId and loc2.RowStatusUId = @ActiveRowStatusId             
    and loc3.RowStatusUId = @ActiveRowStatusId        
      AND loc1.ClientUId = @ClientID                
                                                                  and loc3.Level = @LowestLocation              
End                   
                     
   END                        
        ELSE                        
            --Invalid client                        
            THROW 50000                        
                , @error                        
                , 1                        
    END TRY                        
                        
    BEGIN CATCH                        
        select error = (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE()))                        
    END CATCH                        
END