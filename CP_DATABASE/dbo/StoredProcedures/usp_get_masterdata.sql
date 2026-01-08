/*                                                
Procedure:          [usp_get_masterdata]                                               
Create Date:        2025-04-16                                                
Author:             Neeraj Kumar                                                
Description:        This SP will return Workstream,Locations,Languages and Level data for provided client / enterprise level                                             
Call by:            Repo - [CP_Admin]                                                
                                         
Used By:            Change Impact Page                                                
Usage 1:            EXEC dbo.[usp_get_masterdata]@Level = 'PROGRAM',
@ID ='3983DCF8-3C9A-4EA6-B08B-5D0FB9102F95',
@ClientID = '1B81D570-E4F0-432F-AC86-DE29CF03E36A',
@workstreams='true'
@location1='true',
@languages='true',
@level01='true',
@personas='true',
@projectDependencies='true',
@channels='true',
@changeImpacts='true',
@contentTypes='true',
@businessProcessHierarchy1='true',
@level01ByClient='true',
@level04Mapping='true'

****************************************************************************************************                                                
SUMMARY OF CHANGES                                                
Date(yyyy-mm-dd)    Author              Comments                                                
------------------- ------------------- ------------------------------------------------------------                                                
2025-04-16          Neeraj Kumar        Managed Columns                        
**************************************************************************************************                                                
*/

CREATE PROCEDURE [dbo].[usp_get_masterdata]
    @Level varchar(20),
    @ID uniqueidentifier,
    @ClientID uniqueidentifier,
    @restrictedUserUid UNIQUEIDENTIFIER = NULL,
	@workstreams bit='false',
	@location1 bit='false',
	@languages bit='false',
	@level01 bit='false',
	@personas bit='false',
	@projectDependencies bit='false',
	@channels bit='false',
	@changeImpacts bit='false',
	@contentTypes bit='false',
	@businessProcessHierarchy1 bit='false',
	@level01ByClient bit='false',
	@level04Mapping bit='false'
AS
BEGIN
    BEGIN TRY
        DECLARE @ProjectsWithAccess TABLE (id uniqueidentifier);
        DECLARE @Rowstatusuid uniqueidentifier = '00100000-0000-0000-0000-000000000000'
        IF @restrictedUserUid IS NOT NULL
        BEGIN
            INSERT INTO @ProjectsWithAccess
            select a.id
            from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a
        END
        IF EXISTS (SELECT ClientUId FROM Client WHERE ClientUId = @ClientID)
        ---------------------------Query to retrieve Workstream  ---------------------------                                                
        BEGIN
		  if (@workstreams='true') 
		  BEGIN
            SELECT prjwsm.ProjectWorkStreamMapUId,prjwsm.WorkStreamName FROM Program pgm
                LEFT OUTER JOIN Project prj ON pgm.ProgramUId = prj.ProgramUId AND pgm.RowStatusUId = @Rowstatusuid
                LEFT OUTER JOIN ProjectWorkStreamMap prjwsm ON prjwsm.ProjectUId = prj.ProjectUId  AND prjwsm.RowStatusUId = @Rowstatusuid
            WHERE (   
			           (@Level = 'PROJECT'  AND prj.ProjectUId = @ID) OR (@Level = 'PROGRAM' AND prj.ProgramUId = @ID)
                  )
                  AND pgm.ClientUId = @ClientID AND pgm.RowStatusUId = @Rowstatusuid
                  AND (
                          @restrictedUserUid IS NULL OR (
                                 @restrictedUserUid IS NOT NULL
                                 AND prj.ProjectUId IN (select id from @ProjectsWithAccess )
                         )
                      )
             END
            ---------------------------Query to retrieve Location---------------------------   
			if(@location1='true')
			BEGIN
			 
            SELECT loc1.LocationUId AS Location1UId,loc1.Name AS LocationLevel1,loc2.LocationUId AS Location2UId,loc2.Name AS LocationLevel2,
                   loc3.LocationUId AS Location3UId,loc3.Name AS LocationLevel3  FROM Project prj
                inner join Program pr ON prj.ProgramUId = pr.ProgramUId and pr.RowStatusUId = @Rowstatusuid
                left join LocationHierarchy loc1  ON loc1.ClientUId = pr.ClientUId AND loc1.ClientUId = @ClientID and loc1.RowStatusUId = @Rowstatusuid
                LEFT JOIN LocationHierarchy loc2  ON loc1.LocationUId = loc2.ParentId AND loc2.ClientUId = @ClientID  AND loc2.rowstatusuid = @Rowstatusuid and loc2.level = '2'
                LEFT JOIN LocationHierarchy loc3  ON loc2.LocationUId = loc3.ParentId AND loc3.ClientUId = @ClientID  AND loc3.rowstatusuid = @Rowstatusuid and loc3.level = '3'
            WHERE (
                      ( @Level = 'PROJECT' AND prj.ProjectUId = @ID and prj.RowStatusUId = @Rowstatusuid )
                      OR (@Level = 'PROGRAM' AND prj.ProgramUId = @ID and prj.RowStatusUId = @Rowstatusuid)
                  )
                  AND ( @restrictedUserUid IS NULL  OR (
                                 @restrictedUserUid IS NOT NULL AND prj.ProjectUId IN (select id from @ProjectsWithAccess)
                          )
                      )
            group by loc1.LocationUId,loc1.Name,loc2.LocationUId,loc2.Name,loc3.LocationUId,loc3.Name
			END

            ---------------------------Query to retrieve Language--------------------------- 
			 if (@languages='true') 
			 BEGIN
               SELECT ClientLanguageMapUId,LanguageName FROM ClientLanguageMap WHERE ClientUId = @ClientID AND RowStatusUId = @Rowstatusuid
			 END
			 
			 ---------------------------Query to retrieve Level-------------------------------           
			if(@level01='true')
			BEGIN
            SELECT l1.LevelUId as Level01UId,l1.Name AS Level1,l2.LevelUId as Level02UId, l2.Name AS Level2,
                   l3.LevelUId as Level03UId,
                   l3.Name AS Level3,
                   l4.Level04UId,
                   l4.Name AS Level4,
                   LM.PersonaName as name,
                   LM.Level04PersonaMapUId as personaId
            FROM LevelHierarchy l1
                INNER JOIN program p
                    on p.ClientUId = l1.ClientUId
                       AND p.RowStatusUId = @Rowstatusuid
                       and l1.Level = '1'
                INNER join project prj
                    on p.ProgramUId = prj.ProgramUId
                       AND prj.RowStatusUId = @Rowstatusuid
                LEFT OUTER JOIN ProjectLevel04Map prjl4m
                    ON prjl4m.projectuid = prj.projectuid
                       AND prjl4m.RowStatusUId = @Rowstatusuid
                LEFT OUTER JOIN LevelHierarchy l2
                    ON l1.LevelUId = l2.ParentId
                       and l2.Level = '2'
                       and l1.Level = '1'
					   and l2.ClientUId = @ClientID
                       AND l2.RowStatusUId = @Rowstatusuid
                LEFT OUTER JOIN LevelHierarchy l3
                    ON l2.LevelUId = l3.ParentId
                       and l3.Level = '3'
                       and l2.Level = '2'
					   and l3.ClientUId = @ClientID
                       AND l3.RowStatusUId = @Rowstatusuid
                LEFT OUTER JOIN Level04Level03Map l4l3m
                    ON l3.LevelUId = l4l3m.Level03UId
                       AND l4l3m.level04uid = prjl4m.level04uid
                       AND l4l3m.RowStatusUId = @Rowstatusuid
                LEFT OUTER JOIN level04 l4
                    ON l4.Level04UId = l4l3m.Level04UId
                       AND l4.RowStatusUId = @Rowstatusuid
                LEFT OUTER JOIN Level04PersonaMap LM
                    on LM.ProjectLevel04MapUId = prjl4m.ProjectLevel04MapUID
                       and LM.RowStatusUId = @Rowstatusuid
            WHERE (
                      (
                          @Level = 'PROJECT'
                          AND (
                                  prj.ProjectUId = @ID
                                  OR prj.ProjectUId IS NULL
                              )
                      )
                      OR (
                             @Level = 'PROGRAM'
                             AND (
                                     prj.ProgramUId = @ID
                                     OR prj.ProgramUId IS NULL
                                 )
                         )
                  )
                  AND l1.ClientUId = @ClientID
                  AND l1.RowStatusUId = @Rowstatusuid
                  AND (
                          @restrictedUserUid IS NULL
                          OR (
                                 @restrictedUserUid IS NOT NULL
                                 AND prj.ProjectUId IN (
                                                           select id from @ProjectsWithAccess
                                                       )
                             )
                      )
			END
            ----------------------------------Query to get Persona Data-----------------------------------------  
			if(@personas='true')
			BEGIN	
			 select P.Name as ProjectName,P.ProjectUId,L.Name as Level04,L.Level04UId,LM.PersonaName as PersonaName,LM.Level04PersonaMapUId
            from Project P inner join ProjectLevel04Map PL on P.ProjectUID = PL.ProjectUID and PL.RowStatusUId = @Rowstatusuid and P.RowStatusUId = @Rowstatusuid
                inner join Level04 L on L.Level04UId = PL.Level04UId and L.RowStatusUId = @Rowstatusuid inner join Level04PersonaMap LM
                    on LM.ProjectLevel04MapUId = PL.ProjectLevel04MapUID and LM.RowStatusUId = @Rowstatusuid
            WHERE (
                      (@Level = 'PROJECT' AND P.ProjectUId = @ID)  OR (@Level = 'PROGRAM' AND P.ProgramUId = @ID)
                  )
                  AND (
                          @restrictedUserUid IS NULL OR (@restrictedUserUid IS NOT NULL AND P.ProjectUId IN (select id from @ProjectsWithAccess)
                             )
                      )
			 
			END          

            ----------------------------------Query to get ChangeImpact Data-----------------------------------------          
			if(@changeImpacts='true')
			BEGIN

            select P.Name as ProjectName,
                   P.ProjectUId,
                   C.ChangeImpactUId,
                   C.Title,
                   C.ChangeImpactStatus
            from ChangeImpact C
                left join Project P
                    on P.ProjectUID = C.ProjectUID
                       AND P.RowStatusUId = @Rowstatusuid
                       and c.RowStatusUId = @Rowstatusuid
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
                                                         select id from @ProjectsWithAccess
                                                     )
                             )
                      )

			END

            ----------------------------------Query to get Channel Data-----------------------------------------                        Select mli.MasterListItemUId AS ChannelUID,                              
            if(@channels='true')
			BEGIN
				Select mli.MasterListItemUId AS ChannelUID, MLI.Name As ChannelName FROM MasterListItem mli
					INNER JOIN MasterList ml on ml.MasterListUId = mli.MasterListUId
				WHERE ml.Name = 'Channel' and ml.RowStatusUId = @Rowstatusuid  and mli.RowStatusUId = @Rowstatusuid
			END

            ----------------------------------Query to get Contenttype Data-----------------------------------------  

			if(@contentTypes='true')
			BEGIN
				Select mli.MasterListItemUId AS ContenttypeUID,MLI.Name AS ContentTypeName FROM MasterListItem mli
					INNER JOIN MasterList ml on ml.MasterListUId = mli.MasterListUId WHERE ml.Name = 'ContentType'
                  and ml.RowStatusUId = @Rowstatusuid and mli.RowStatusUId = @Rowstatusuid
			END


            ----------------------------------Query to get Project Dependecies-----------------------------------------  
			if(@projectDependencies='true')
			BEGIN
				select P.Name,P.ProjectUId AS ProjectDependencies FROM project AS p JOIN program AS pr ON p.programuid = pr.programuid
						   AND pr.RowStatusUId = @Rowstatusuid
				WHERE p.programuid = (
					SELECT CASE WHEN @Level = 'PROJECT' THEN (SELECT programuid FROM project WHERE projectuid = @ID) ELSE @ID END
				)
					  AND P.RowStatusUId = @Rowstatusuid AND P.ProjectUId != @ID
					  AND (
							  @restrictedUserUid IS NULL OR (
									 @restrictedUserUid IS NOT NULL
									 AND p.ProjectUId IN (select id from @ProjectsWithAccess )
								 )
						  )
		   END

            ----------------------------Query to retrieve BPH data----------------------------                                
			if(@businessProcessHierarchy1='true')
			BEGIN
            SELECT B1.Name BussinessProcessLevel1,
                   B2.Name BussinessProcessLevel2,
                   B3.Name BussinessProcessLevel3,
                   B1.BusinessProcessHierarchyUId BussinessProcessLevel1UId,
                   B2.BusinessProcessHierarchyUId BussinessProcessLevel2UId,
                   B3.BusinessProcessHierarchyUId BussinessProcessLevel3UId
            FROM BusinessProcessHierarchy B1
                left outer join BusinessProcessHierarchy B2
                    on B2.ParentId = B1.BusinessProcessHierarchyId
                       and B2.Level = 2
                       and B1.Level = 1
                       and B2.ClientUId = @ClientID
                left outer join BusinessProcessHierarchy B3
                    on B3.ParentId = B2.BusinessProcessHierarchyId
                       and B3.Level = 3
                       and B2.Level = 2
                       and B3.ClientUId = @ClientID
            WHERE B1.Level = 1
                  and B1.ClientUId = @ClientID
                  AND B1.RowStatusUId = @Rowstatusuid
			END

            ---------------------------Query to retrieve l1,l2,l3 at client level--------------                            
			if(@level01ByClient='true')
			BEGIN
            SELECT l1.Name AS organization,
                   l1.LevelUId as organizationUId,
                   l2.Name AS businessArea,
                   l2.LevelUId as businessAreaUId,
                   l3.Name AS subbusinessArea,
                   l3.LevelUId as subbusinessAreaUId
            FROM LevelHierarchy l1
                LEFT OUTER JOIN LevelHierarchy l2
                    ON l1.LevelUId = l2.ParentId
                       and l1.Level = 1
                       and l2.Level = 2
                       AND l2.RowStatusUId = @Rowstatusuid
                LEFT OUTER JOIN LevelHierarchy l3
                    ON l2.LevelUId = l3.ParentId
                       and l2.Level = 2
                       and l3.Level = 3
                       AND l3.RowStatusUId = @Rowstatusuid
            WHERE l1.ClientUId = @ClientID
                  AND l1.RowStatusUId = @Rowstatusuid
                  and l1.Level = 1
            order by l1.name,
                     l2.name,
                     l3.name;
		   END
            ---------------------------Query to retrieve stakeholder mappings---------------------------                          
			if(@level04Mapping='true')
			BEGIN
				Declare @LowestLocation int;
				select @LowestLocation = max(Level)
				from LocationHierarchy
				where ClientUId = @ClientID
				if @LowestLocation = 3
				Begin
					with cte
					as (SELECT '' as projectworkstreammapuid,
							   '' as WorkStreamName,
							   '' as bphId,
							   '' as bphName,
							   '' as bphLevel,
							   '' as clientuid,
							   L.Level04uid as Level04uid,
							   L.Name as l04Name,
							   loc1.LocationUId as Location1UId,
							   loc1.Name as LocationLevel1,
							   loc2.LocationUId as Location2UId,
							   CASE
								   WHEN loc2.LocationUId IS NOT NULL THEN
									   CONCAT(loc1.name, ' -> ', loc2.Name)
								   ELSE
									   loc2.Name
							   END AS locationlevel2,
							   loc3.LocationUId as Location3UId,
							   CASE
								   WHEN loc3.LocationUId IS NOT NULL THEN
									   CONCAT(loc1.Name, ' -> ', loc2.Name, ' -> ', loc3.Name)
								   ELSE
									   loc3.Name
							   END AS locationlevel3
						FROM Project P
							INNER JOIN ProjectLevel04Map PL
								ON P.ProjectUID = PL.ProjectUID
								   AND PL.RowStatusUId = @Rowstatusuid
								   AND P.RowStatusUId = @Rowstatusuid
							INNER JOIN Level04 L
								ON L.Level04UId = PL.Level04UId
								   AND L.RowStatusUId = @Rowstatusuid
							INNER JOIN Level04LocationHierarchyMap level04Loc
								ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId
								   AND level04Loc.RowStatusUId = @Rowstatusuid
							INNER JOIN LocationHierarchy loc3
								ON loc3.LocationUID = level04Loc.LocationUId
								   AND loc3.RowStatusUId = @Rowstatusuid
								   AND loc3.ClientUId = @ClientID
								   AND loc3.Level = @LowestLocation
							LEFT JOIN LocationHierarchy loc2
								ON loc2.LocationUId = loc3.ParentId
								   AND loc2.RowStatusUId = @Rowstatusuid
								   AND loc2.ClientUId = @ClientID
							LEFT JOIN LocationHierarchy loc1
								ON loc1.LocationUId = loc2.ParentId
								   AND loc1.RowStatusUId = @Rowstatusuid
								   AND loc1.ClientUId = @ClientID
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
					   )
					SELECT TRY_CAST(
						   (
							   SELECT distinct
								   cte.l04Name,
								   cte.Level04uid,
								   cte.projectworkstreammapuid,
								   cte.WorkStreamName,
								   cte.Location1UId,
								   cte.LocationLevel1,
								   cte.Location2UId,
								   cte.LocationLevel2,
								   cte.Location3UId,
								   cte.LocationLevel3,
								   cte.bphName,
								   cte.bphId,
								   cte.bphLevel
							   from cte
							   FOR JSON PATH
						   ) AS NVARCHAR(MAX)) AS shgMappings;
				END
				else if @LowestLocation = 2
				Begin
					with cte
					as (SELECT '' as projectworkstreammapuid,
							   '' as WorkStreamName,
							   '' as bphId,
							   '' as bphName,
							   '' as bphLevel,
							   '' as clientuid,
							   L.Level04uid as Level04uid,
							   L.Name as l04Name,
							   loc1.LocationUId as Location1UId,
							   loc1.Name as LocationLevel1,
							   loc2.LocationUId as Location2UId,
							   CASE
								   WHEN loc2.LocationUId IS NOT NULL THEN
									   CONCAT(loc1.name, ' -> ', loc2.Name)
								   ELSE
									   loc2.Name
							   END AS locationlevel2,
							   null Location3UId,
							   null locationlevel3
						FROM Project P
							INNER JOIN ProjectLevel04Map PL
								ON P.ProjectUID = PL.ProjectUID
								   AND PL.RowStatusUId = @Rowstatusuid
								   AND P.RowStatusUId = @Rowstatusuid
							INNER JOIN Level04 L
								ON L.Level04UId = PL.Level04UId
								   AND L.RowStatusUId = @Rowstatusuid
							INNER JOIN Level04LocationHierarchyMap level04Loc
								ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId
								   AND level04Loc.RowStatusUId = @Rowstatusuid
							INNER JOIN LocationHierarchy loc2
								ON loc2.LocationUID = level04Loc.LocationUId
								   AND loc2.RowStatusUId = @Rowstatusuid
								   AND loc2.ClientUId = @ClientID
								   AND loc2.Level = @LowestLocation
							LEFT JOIN LocationHierarchy loc1
								ON loc1.LocationUId = loc2.ParentId
								   AND loc1.RowStatusUId = @Rowstatusuid
								   AND loc1.ClientUId = @ClientID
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
					   )
					SELECT TRY_CAST(
						   (
							   SELECT distinct
								   cte.l04Name,
								   cte.Level04uid,
								   cte.projectworkstreammapuid,
								   cte.WorkStreamName,
								   cte.Location1UId,
								   cte.LocationLevel1,
								   cte.Location2UId,
								   cte.LocationLevel2,
								   cte.Location3UId,
								   cte.LocationLevel3,
								   cte.bphName,
								   cte.bphId,
								   cte.bphLevel
							   from cte
							   FOR JSON PATH
						   ) AS NVARCHAR(MAX)) AS shgMappings;
				END
				else if @LowestLocation = 1
				Begin
					with cte
					as (SELECT '' as projectworkstreammapuid,
							   '' as WorkStreamName,
							   '' as bphId,
							   '' as bphName,
							   '' as bphLevel,
							   '' as clientuid,
							   L.Level04uid as Level04uid,
							   L.Name as l04Name,
							   loc1.LocationUId as Location1UId,
							   loc1.Name as LocationLevel1,
							   null Location2UId,
							   null locationlevel2,
							   null Location3UId,
							   null locationlevel3
						FROM Project P
							INNER JOIN ProjectLevel04Map PL
								ON P.ProjectUID = PL.ProjectUID
								   AND PL.RowStatusUId = @Rowstatusuid
								   AND P.RowStatusUId = @Rowstatusuid
							INNER JOIN Level04 L
								ON L.Level04UId = PL.Level04UId
								   AND L.RowStatusUId = @Rowstatusuid
							INNER JOIN Level04LocationHierarchyMap level04Loc
								ON level04Loc.ProjectLevel04MapUId = PL.ProjectLevel04MapUId
								   AND level04Loc.RowStatusUId = @Rowstatusuid
							INNER JOIN LocationHierarchy loc1
								ON loc1.LocationUID = level04Loc.LocationUId
								   AND loc1.RowStatusUId = @Rowstatusuid
								   AND loc1.ClientUId = @ClientID
								   AND loc1.Level = @LowestLocation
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
					   )
					SELECT TRY_CAST(
						   (
							   SELECT distinct
								   cte.l04Name,
								   cte.Level04uid,
								   cte.projectworkstreammapuid,
								   cte.WorkStreamName,
								   cte.Location1UId,
								   cte.LocationLevel1,
								   cte.Location2UId,
								   cte.LocationLevel2,
								   cte.Location3UId,
								   cte.LocationLevel3,
								   cte.bphName,
								   cte.bphId,
								   cte.bphLevel
							   from cte
							   FOR JSON PATH
						   ) AS NVARCHAR(MAX)) AS shgMappings;
				END
				ELSE
				BEGIN
					--Invalid client                                                  
					SELECT '404' as ERROR
				END
			END
        END
    END TRY
    BEGIN CATCH

        SELECT ERROR_MESSAGE() AS Error
    END CATCH
END
GO


