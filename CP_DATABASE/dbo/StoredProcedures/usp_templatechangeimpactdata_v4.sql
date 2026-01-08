/**                  
 Procedure:  [dbo].[usp_templatechangeimpactdata_v4]                                
 Created Date:                     
 Author:     Khushbu               
 Description:                     
 Call By:       Repo - [CP_ChangeImpact]                                  
 Execution:   EXEC [usp_templatechangeimpactdata_v4]  
                @Id='2422F3C2-F042-4D4B-8627-600A77FC8C5A', @Level = 'PROJECT',               
                @userinfouid ='1C0643F6-4CF1-4752-A455-717A07B19A0F'                    
****************************************************************************************************                    
SUMMARY OF CHANGES                    
Date   Author              Comments                    
------------------- ------------------- ------------------------------------------------------------                    
2025-05-28   Khushbu   SP Created             
***************************************************************************************************                 
**/
CREATE PROCEDURE [dbo].[usp_templatechangeimpactdata_v4]
    @Id UNIQUEIDENTIFIER,
    @Level NVARCHAR(max),
    @UserInfoUId UNIQUEIDENTIFIER,
    @restrictedUserUid UNIQUEIDENTIFIER = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @error VARCHAR(MAX)
        DECLARE @Delimiter VARCHAR(1) = '|'
        Declare @ActiveRowStatusUID UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000'
        --Checking UserInfoUId                              
        SET @error = dbo.fn_convert_error('422', 'Provide valid user')

        IF
        (
            SELECT count(userInfo.userInfoUID)
            FROM UserInfo userInfo
                INNER JOIN UserRoleMap rolemap
                    ON rolemap.UserInfoUId = userInfo.UserInfoUId
                       AND rolemap.RowStatusUId = @ActiveRowStatusUID
            WHERE userInfo.userInfoUId = @UserInfoUId
                  AND userInfo.RowStatusUId = @ActiveRowStatusUID
        ) = 0
            THROW 50000, @error, 1;
        DECLARE @clientuid UNIQUEIDENTIFIER

        SET @clientuid =
        (
            SELECT rolemap.clientuid
            FROM UserInfo userInfo
                INNER JOIN UserRoleMap rolemap
                    ON rolemap.UserInfoUId = userInfo.UserInfoUId
                       AND rolemap.RowStatusUId = @ActiveRowStatusUID
            WHERE userInfo.userInfoUId = @UserInfoUId
                  AND userInfo.RowStatusUId = @ActiveRowStatusUID
        )

        PRINT @clientuid

        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);

        IF @restrictedUserUid IS NOT NULL
        BEGIN
            INSERT INTO @ProjectsWithAccess
            SELECT a.id
            FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a
        END

        SELECT chi.changeimpactUID,
               value,
               p.name
        INTO #projectdependencies
        FROM Changeimpact chi
            CROSS APPLY STRING_SPLIT(ProjectDependencies, @Delimiter)
            INNER JOIN Project p
                ON TRY_CAST(value AS UNIQUEIDENTIFIER) = p.ProjectUID
                   AND p.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Program PG
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
                   AND PG.ClientUId = @clientuid
        WHERE value IS NOT NULL
              AND chi.ProjectUId = @Id
              AND value <> ''

        SELECT CI.ChangeImpactUId AS change_impact_id,
               ISNULL([dbo].[fn_DistinctWords](string_agg(CAST(B1.Name AS NVARCHAR(max)), @Delimiter)), null) AS ProcessLevel1
        INTO #BPH1
        FROM Program PG
            INNER JOIN Project p
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
            inner join ChangeImpact CI
                ON p.ProjectUID = CI.ProjectUId
                   AND p.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN CIBPHMap AS Bph
                ON CI.ChangeImpactUID = Bph.ChangeImpactUId
                   AND CI.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN BusinessProcessHierarchy AS B1
                ON bph.BusinessProcessHierarchyUId = B1.BusinessProcessHierarchyUId
                   AND B1.LEVEL = 1
                   AND bph.RowStatusUId = @ActiveRowStatusUID
                   AND B1.RowStatusUId = @ActiveRowStatusUID
                   AND B1.ClientUId = @clientuid
        WHERE (
                  (
                      p.ProjectUId = @ID
                      AND @Level = 'PROJECT'
                  )
                  OR (
                         PG.ProgramUId = @ID
                         AND @Level = 'PROGRAM'
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     SELECT id FROM @ProjectsWithAccess
                                                 )
                         )
                  )
        GROUP BY CI.ChangeImpactUId

        SELECT CI.ChangeImpactUId AS change_impact_id,
               ISNULL([dbo].[fn_DistinctWords](string_agg(   CAST(CASE
                                                                      WHEN B1.Name IS NOT NULL THEN
                                                                          CONCAT(B2.Name, '/', B1.Name)
                                                                      ELSE
                                                                          NULL
                                                                  END AS NVARCHAR(MAX)),
                                                             @Delimiter
                                                         )
                                              ),
                      null
                     ) AS ProcessLevel2
        INTO #BPH2
        FROM Program PG
            INNER JOIN Project p
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
            inner join ChangeImpact CI
                ON p.ProjectUID = CI.ProjectUId
                   AND p.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN CIBPHMap AS Bph
                ON CI.ChangeImpactUID = Bph.ChangeImpactUId
                   AND CI.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN BusinessProcessHierarchy AS B1
                ON bph.BusinessProcessHierarchyUId = B1.BusinessProcessHierarchyUId
                   AND B1.LEVEL = 2
                   AND bph.RowStatusUId = @ActiveRowStatusUID
                   AND B1.RowStatusUId = @ActiveRowStatusUID
                   AND B1.ClientUId = @clientuid
            LEFT JOIN BusinessProcessHierarchy AS B2
                ON B1.ParentId = B2.BusinessProcessHierarchyId
                   AND B2.LEVEL = 1
                   AND B2.RowStatusUId = @ActiveRowStatusUID
        WHERE (
                  (
                      p.ProjectUId = @ID
                      AND @Level = 'PROJECT'
                  )
                  OR (
                         PG.ProgramUId = @ID
                         AND @Level = 'PROGRAM'
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     SELECT id FROM @ProjectsWithAccess
                                                 )
                         )
                  )
        GROUP BY CI.ChangeImpactUId

        SELECT CI.ChangeImpactUId AS change_impact_id,
               ISNULL([dbo].[fn_DistinctWords](string_agg(   CAST(CASE
                                                                      WHEN B1.Name IS NOT NULL THEN
                                                                          CONCAT(B3.Name, '/', B2.Name, '/', B1.Name)
                                                                      ELSE
                                                                          NULL
                                                                  END AS NVARCHAR(MAX)),
                                                             @Delimiter
                                                         )
                                              ),
                      null
                     ) AS ProcessLevel3
        INTO #BPH3
        FROM Program PG
            INNER JOIN Project p
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
            inner join ChangeImpact CI
                ON p.ProjectUID = CI.ProjectUId
                   AND p.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN CIBPHMap AS Bph
                ON CI.ChangeImpactUID = Bph.ChangeImpactUId
                   AND CI.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN BusinessProcessHierarchy AS B1
                ON bph.BusinessProcessHierarchyUId = B1.BusinessProcessHierarchyUId
                   AND B1.LEVEL = 3
                   AND bph.RowStatusUId = @ActiveRowStatusUID
                   AND B1.RowStatusUId = @ActiveRowStatusUID
                   AND B1.ClientUId = @clientuid
            LEFT JOIN BusinessProcessHierarchy AS B2
                ON B1.ParentId = B2.BusinessProcessHierarchyId
                   AND B2.LEVEL = 2
                   AND B2.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN BusinessProcessHierarchy AS B3
                ON B2.ParentId = B3.BusinessProcessHierarchyId
                   AND B3.LEVEL = 1
                   AND B3.RowStatusUId = @ActiveRowStatusUID
        WHERE (
                  (
                      p.ProjectUId = @ID
                      AND @Level = 'PROJECT'
                  )
                  OR (
                         PG.ProgramUId = @ID
                         AND @Level = 'PROGRAM'
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     SELECT id FROM @ProjectsWithAccess
                                                 )
                         )
                  )
        GROUP BY CI.ChangeImpactUId

        -- print getdate()                                             
        SELECT ci1.ChangeImpactUId AS change_impact_id,
               ISNULL([dbo].[fn_DistinctWords](string_agg(CAST(sgn1.name AS NVARCHAR(MAX)), @Delimiter)), null) AS PerceptionofChangePositive
        --   sgn1.Level04UId AS stakeholder_id                                             
        INTO #pocp
        FROM CILevel04Map AS ci1
            INNER JOIN Level04 AS sgn1
                ON sgn1.Level04UId = ci1.Level04UId
                   AND sgn1.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN ProjectLevel04Map PM
                ON PM.Level04UId = sgn1.Level04UId
                   AND PM.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Project p
                ON p.ProjectUID = PM.ProjectUId
                   AND p.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Program PG
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
        WHERE (
                  (
                      p.ProjectUId = @ID
                      AND @Level = 'PROJECT'
                  )
                  OR (
                         PG.ProgramUId = @ID
                         AND @Level = 'PROGRAM'
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     SELECT id FROM @ProjectsWithAccess
                                                 )
                         )
                  )
              AND ci1.PerceptionOfChange = 'Positive'
              AND ci1.RowStatusUId = @ActiveRowStatusUID
        GROUP BY ci1.ChangeImpactUId

        SELECT ci2.ChangeImpactUId AS change_impact_id,
               ISNULL([dbo].[fn_DistinctWords](string_agg(CAST(sgn2.Name AS NVARCHAR(MAX)), @Delimiter)), null) AS PerceptionofChangeNegative
        INTO #pocn
        FROM CILevel04Map AS ci2
            INNER JOIN Level04 AS sgn2
                ON sgn2.Level04UId = ci2.Level04UId
                   AND sgn2.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN ProjectLevel04Map PM
                ON PM.Level04UId = sgn2.Level04UId
                   AND PM.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Project p
                ON p.ProjectUID = PM.ProjectUId
                   AND p.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Program PG
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
        WHERE (
                  (
                      p.ProjectUId = @ID
                      AND @Level = 'PROJECT'
                  )
                  OR (
                         PG.ProgramUId = @ID
                         AND @Level = 'PROGRAM'
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     SELECT id FROM @ProjectsWithAccess
                                                 )
                         )
                  )
              AND ci2.PerceptionOfChange = 'Negative'
              AND ci2.RowStatusUId = @ActiveRowStatusUID
        GROUP BY ci2.ChangeImpactUId

        SELECT ci3.ChangeImpactUId AS change_impact_id,
               ISNULL([dbo].[fn_DistinctWords](string_agg(CAST(sgn3.Name AS NVARCHAR(MAX)), @Delimiter)), null) AS PerceptionofChangeNeutral
        INTO #pocnt
        FROM CILevel04Map AS ci3
            INNER JOIN Level04 AS sgn3
                ON sgn3.Level04UId = ci3.Level04UId
                   AND sgn3.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN ProjectLevel04Map PM
                ON PM.Level04UId = sgn3.Level04UId
                   AND PM.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Project p
                ON p.ProjectUID = PM.ProjectUId
            INNER JOIN Program PG
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
        WHERE ci3.PerceptionOfChange = 'Neutral'
              AND ci3.RowStatusUId = @ActiveRowStatusUID
              AND (
                      (
                          p.ProjectUId = @ID
                          AND @Level = 'PROJECT'
                      )
                      OR (
                             PG.ProgramUId = @ID
                             AND @Level = 'PROGRAM'
                         )
                  )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     SELECT id FROM @ProjectsWithAccess
                                                 )
                         )
                  )
              AND p.RowStatusUId = @ActiveRowStatusUID
        GROUP BY ci3.ChangeImpactUId

        --    select * from ##pocnt                                          
        --  print getdate()                  

        Declare @lowestlocation int;
        Select @lowestlocation = max(Level)
        from LocationHierarchy
        where ClientUId = @clientuid
        SELECT ci.ChangeImpactUId,
               [dbo].[fn_DistinctWords](cast((TRIM(REPLACE(
                                                              (string_agg(CAST(L1.Name AS NVARCHAR(MAX)), @Delimiter)),
                                                              CHAR(13) + CHAR(10),
                                                              ''
                                                          )
                                                  )
                                             ) AS VARCHAR(max))
                                       ) AS Location1,
               [dbo].[fn_DistinctWords](TRIM(REPLACE(
                                                        (string_agg(   CAST(CASE
                                                                                WHEN L2.Name IS NOT NULL THEN
                                                                                    CONCAT(L1.Name, '/', L2.Name)
                                                                                ELSE
                                                                                    NULL
                                                                            END AS NVARCHAR(MAX)),
                                                                       @Delimiter
                                                                   )
                                                        ),
                                                        CHAR(13) + CHAR(10),
                                                        ''
                                                    )
                                            )
                                       ) AS Location2,
               [dbo].[fn_DistinctWords](TRIM(REPLACE(
                                                        (string_agg(
                                                                       CAST(CASE
                                                                                WHEN L3.Name IS NOT NULL THEN
                                                                                    CONCAT(
                                                                                              L1.Name,
                                                                                              '/',
                                                                                              L2.Name,
                                                                                              '/',
                                                                                              L3.Name
                                                                                          )
                                                                                ELSE
                                                                                    NULL
                                                                            END AS NVARCHAR(MAX)),
                                                                       @Delimiter
                                                                   )
                                                        ),
                                                        CHAR(13) + CHAR(10),
                                                        ''
                                                    )
                                            )
                                       ) AS Location3
        INTO #locationtemp
        FROM ChangeImpact ci
            INNER JOIN Project P
                ON P.ProjectUID = ci.ProjectUId
                   AND P.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Program Pg
                ON Pg.ProgramUId = P.ProgramUId
                   AND Pg.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN CILocationMap cil
                ON cil.ChangeImpactUId = ci.ChangeImpactUId
                   AND cil.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN LocationHierarchy L1
                ON L1.LocationUId = cil.Location1UId
                   AND L1.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN LocationHierarchy L2
                ON L2.LocationUId = cil.Location2UId
                   AND L2.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN LocationHierarchy L3
                ON L3.LocationUId = cil.Location3UId
                   AND L3.RowStatusUId = @ActiveRowStatusUID
        WHERE (
                  (
                      ci.ProjectUId = @ID
                      AND @Level = 'PROJECT'
                  )
                  OR (
                         Pg.ProgramUId = @ID
                         AND @Level = 'PROGRAM'
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND ci.ProjectUId IN (
                                                      SELECT id FROM @ProjectsWithAccess
                                                  )
                         )
                  )
        GROUP BY ci.ChangeImpactUId



        Begin




            SELECT ci.ChangeImpactUId,
                   --  cil.Level04UId AS shg,     
                   case
                       when @lowestlocation = 1 then
                           lh1.LocationId
                       when @lowestlocation = 2 then
                           lh2.LocationId
                       when @lowestlocation = 3 then
                           lh3.LocationId
                   end LocationUId
            INTO #shglocationtemp
            FROM ChangeImpact ci
                inner join CILocationMap cil
                    on cil.ChangeImpactUId = ci.ChangeImpactUId
                       AND cil.RowStatusUId = @ActiveRowStatusUID
                INNER JOIN LocationHierarchy lh1
                    on lh1.locationuid = cil.Location1UId
                       AND lh1.Level = 1
                       AND lh1.RowStatusUId = @ActiveRowStatusUID
                LEFT JOIN LocationHierarchy lh2
                    on lh2.locationuid = cil.Location2UId
                       AND lh2.Level = 2
                       AND lh2.RowStatusUId = @ActiveRowStatusUID
                LEFT JOIN LocationHierarchy lh3
                    on lh3.locationuid = cil.Location3UId
                       AND lh3.Level = 3
                       AND lh3.RowStatusUId = @ActiveRowStatusUID
                INNER JOIN Project P
                    ON P.ProjectUID = ci.ProjectUId
                       AND P.RowStatusUId = @ActiveRowStatusUID
                INNER JOIN Program Pg
                    ON Pg.ProgramUId = P.ProgramUId
                       AND Pg.RowStatusUId = @ActiveRowStatusUID
            WHERE (
                      (
                          ci.ProjectUId = @ID
                          AND @Level = 'PROJECT'
                      )
                      OR (
                             Pg.ProgramUId = @ID
                             AND @Level = 'PROGRAM'
                         )
                  )
                  AND (
                          @restrictedUserUid IS NULL
                          OR (
                                 @restrictedUserUid IS NOT NULL
                                 AND ci.ProjectUId IN (
                                                          SELECT id FROM @ProjectsWithAccess
                                                      )
                             )
                      )
        --    GROUP BY ci.ChangeImpactUId , cil.Level04UId                        



        end



        SELECT ci4.ChangeImpactUId AS change_impact_id,
               ISNULL([dbo].[fn_DistinctWords](string_agg(CAST(sgn4.Name AS NVARCHAR(MAX)), @Delimiter)), null) AS PerceptionofChangeTBD
        INTO #poctb
        FROM CILevel04Map AS ci4
            INNER JOIN Level04 AS sgn4
                ON sgn4.Level04UId = ci4.Level04UId
                   AND sgn4.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN ProjectLevel04Map PM
                ON PM.Level04UId = sgn4.Level04UId
                   AND PM.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Project p
                ON p.ProjectUID = PM.ProjectUId
                   AND p.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Program PG
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
        WHERE (
                  (
                      @Level = 'PROJECT'
                      AND p.ProjectUId = @ID
                  )
                  OR (
                         @Level = 'PROGRAM'
                         AND PG.ProgramUId = @ID
                     )
              )
              AND ci4.PerceptionOfChange = 'TBD'
              AND ci4.RowStatusUId = @ActiveRowStatusUID
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     SELECT id FROM @ProjectsWithAccess
                                                 )
                         )
                  )
        GROUP BY ci4.ChangeImpactUId

        SELECT ciws.ChangeImpactUId AS change_impact_id,
               [dbo].[fn_DistinctWords](STRING_AGG(CAST(ws.WorkStreamName AS NVARCHAR(MAX)), @Delimiter)) AS workstream_name
        INTO #workstream
        FROM CIWorkstreamMap AS ciws
            INNER JOIN ProjectWorkStreamMap AS ws
                ON ws.ProjectWorkStreamMapUId = ciws.WorkstreamUId
                   AND ws.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Project p
                ON p.ProjectUID = ws.ProjectUId
                   AND p.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Program PG
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
        WHERE (
                  (
                      @Level = 'PROJECT'
                      AND p.ProjectUId = @ID
                  )
                  OR (
                         @Level = 'PROGRAM'
                         AND PG.ProgramUId = @ID
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     SELECT id FROM @ProjectsWithAccess
                                                 )
                         )
                  )
              AND ciws.RowStatusUId = @ActiveRowStatusUID
        GROUP BY ciws.ChangeImpactUId


        SELECT cii.ChangeImpactUId AS change_impact_id,
               [dbo].[fn_DistinctWords](STRING_AGG(CAST(i.name AS NVARCHAR(MAX)), @Delimiter)) AS intervention_name
        INTO #assignedIntervention
        FROM ciinterventionmap AS cii
            INNER JOIN intervention AS i
                ON i.interventionUId = cii.interventionUid
                   AND i.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN changeimpact c
                ON c.ChangeImpactUId = cii.changeImpactUid
                   AND c.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Project p
                ON p.ProjectUID = c.ProjectUId
                   AND p.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Program PG
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
        WHERE (
                  (
                      @Level = 'PROJECT'
                      AND p.ProjectUId = @ID
                  )
                  OR (
                         @Level = 'PROGRAM'
                         AND PG.ProgramUId = @ID
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     SELECT id FROM @ProjectsWithAccess
                                                 )
                         )
                  )
              AND cii.RowStatusUId = @ActiveRowStatusUID
        GROUP BY cii.ChangeImpactUId

        SELECT ci.ChangeImpactUId,
               [dbo].[fn_DistinctWords](string_agg(CAST(shgN.Name AS NVARCHAR(MAX)), @Delimiter)) AS Level04,
               [dbo].[fn_DistinctWords](string_agg(CAST(l4p.personaname AS NVARCHAR(MAX)), @Delimiter)) AS personaName
        INTO #shg
        FROM ChangeImpact AS ci
            INNER JOIN CILevel04Map AS ciShg
                ON ci.ChangeImpactUId = ciShg.ChangeImpactUId
                   AND ciShg.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Level04 AS shgN
                ON shgN.Level04UId = ciShg.Level04UId
                   AND shgN.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN ProjectLevel04Map PM
                ON PM.Level04UId = shgN.Level04UId
                   AND PM.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Project p
                ON p.ProjectUID = PM.ProjectUId
                   AND p.RowStatusUId = @ActiveRowStatusUID
            INNER JOIN Program PG
                ON PG.ProgramUId = P.ProgramUId
                   AND PG.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN level04personamap l4p
                on l4p.ProjectLevel04MapUId = PM.ProjectLevel04MapUId
                   AND l4p.RowStatusUId = @ActiveRowStatusUID
        WHERE (
                  (
                      @Level = 'PROJECT'
                      AND p.ProjectUId = @ID
                  )
                  OR (
                         @Level = 'PROGRAM'
                         AND PG.ProgramUId = @ID
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     SELECT id FROM @ProjectsWithAccess
                                                 )
                         )
                  )
        GROUP BY ci.ChangeImpactUId

        PRINT 'Final'

        SELECT ci.ChangeImpactUId AS ChangeImpactID,
               'CI-' + CONCAT(REPLICATE('0', 4 - LEN(ci.ChangeImpactId)), ci.ChangeImpactId) AS ImpactID,
               'No change' as ActionType,
               ci.title AS Title,
               ci.ChangeSummary AS ChangeSummary,
               ci.CurrentState AS CurrentState,
               ci.FutureState AS FutureState,
               ci.OWNER AS OWNER,
               NULL AS Level01,
               NULL AS Level02,
               NULL AS Level03,
               NULL AS Persona,
               shgN.Level04 AS Level04,
               pocP.PerceptionofChangePositive,
               pocN.PerceptionofChangeNegative,
               pocNt.PerceptionofChangeNeutral,
               CASE
                   WHEN (ci.People = 0) THEN
                       'No Impact'
                   WHEN (ci.People = 1) THEN
                       'Very Low'
                   WHEN (ci.People = 2) THEN
                       'Low'
                   WHEN (ci.People = 3) THEN
                       'Medium'
                   WHEN (ci.People = 4) THEN
                       'High'
                   WHEN (ci.People = 5) THEN
                       'Very High'
               END AS DegreeofImpactPeople,
               dbo.fn_get_impactScale(cat.CultureBehaviorChange) as CultureBehaviorChange,
               dbo.fn_get_impactScale(cat.EmployeeExperience) as EmployeeExperience,
               dbo.fn_get_impactScale(cat.IDE) as IDE,
                dbo.fn_get_impactScale(cat.Leadership) as Leadership,
               dbo.fn_get_impactScale(cat.LearningSkilling) as LearningSkilling,
               CASE
                   WHEN (ci.Process = 0) THEN
                       'No Impact'
                   WHEN (ci.Process = 1) THEN
                       'Very Low'
                   WHEN (ci.Process = 2) THEN
                       'Low'
                   WHEN (ci.Process = 3) THEN
                       'Medium'
                   WHEN (ci.Process = 4) THEN
                       'High'
                   WHEN (ci.Process = 5) THEN
                       'Very High'
               END AS DegreeofImpactProcess,
               dbo.fn_get_impactScale(cat.Governance) as Governance,
               dbo.fn_get_impactScale(cat.OpModel) as OpModel,
               dbo.fn_get_impactScale(cat.OrgDesign) as OrgDesign,
               dbo.fn_get_impactScale(cat.ProcessProcedures) as ProcessProcedures,
               dbo.fn_get_impactScale(cat.RolesResponsibilities) as RolesResponsibilities,
               dbo.fn_get_impactScale(cat.Sustainability) as Sustainability,
               dbo.fn_get_impactScale(cat.WorkingWays) as WorkingWays,
               CASE
                   WHEN (ci.Technology = 0) THEN
                       'No Impact'
                   WHEN (ci.Technology = 1) THEN
                       'Very Low'
                   WHEN (ci.Technology = 2) THEN
                       'Low'
                   WHEN (ci.Technology = 3) THEN
                       'Medium'
                   WHEN (ci.Technology = 4) THEN
                       'High'
                   WHEN (ci.Technology = 5) THEN
                       'Very High'
               END AS DegreeofImpactTechnology,
               dbo.fn_get_impactScale(cat.DataAnalytics) as DataAnalytics,
               dbo.fn_get_impactScale(cat.InsightsReporting) as InsightsReporting,
               dbo.fn_get_impactScale(cat.Security) as Security,
               dbo.fn_get_impactScale(cat.SystemPlatform) as SystemPlatform,
               dbo.fn_get_impactScale(cat.ToolsTemplate) as ToolsTemplate,
               ISNULL(FORMAT(ci.StartDate, 'MM/dd/yyyy'), '') AS StartDate,
               ISNULL(FORMAT(ci.EndDate, 'MM/dd/yyyy'), '') AS EndDate,
               ci.ChangeImpactStatus as ChangeImpactStatus,
               ci.ChangeImpactState as ChangeImpactState,
               ci.RiskLevel AS RiskLevel,
               ci.RiskLikelihood AS RiskLikelihood,
               intr.intervention_name as AssignedInterventions,
               [dbo].[fn_DistinctWords](TRIM(lt.Location1)) AS Location1,
               [dbo].[fn_DistinctWords](TRIM(lt.Location2)) AS Location2,
               [dbo].[fn_DistinctWords](TRIM(lt.location3)) AS Location3,
               ProcessLevel1,
               ProcessLevel2,
               ProcessLevel3,
               ISNULL(wrkstrm.workstream_name, null) AS Workstreams,
               ISNULL(string_agg(CAST(pd.Name AS NVARCHAR(MAX)), @Delimiter), null) AS ProjectDependencies,
               ci.Notes AS Notes,
               ISNUll(cat.AIGeneratedFields, '') AS AIGeneratedFields
        FROM ChangeImpact AS ci
            INNER JOIN Project prj
                ON prj.ProjectUId = ci.ProjectUId
            LEFT JOIN ChangeImpactSubCategoriesScores cat
                on ci.ChangeImpactUId = cat.ChangeImpactUId
                   AND cat.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN #projectdependencies pd
                ON pd.ChangeImpactUId = ci.ChangeImpactUId
            LEFT JOIN #workstream AS wrkstrm
                ON wrkstrm.change_impact_id = ci.ChangeImpactUId
            INNER JOIN #shg AS shgN
                ON ci.ChangeImpactUId = shgN.ChangeImpactUId
            LEFT JOIN #assignedIntervention as intr
                ON intr.change_impact_id = ci.ChangeImpactUId
            LEFT JOIN #locationtemp lt
                ON lt.ChangeImpactUId = ci.ChangeImpactUId
            LEFT JOIN #pocp pocP
                ON pocP.change_impact_id = ci.ChangeImpactUId --  AND pocP.stakeholder_id = shgN.Level04UId                                               
            LEFT JOIN #pocn pocN
                ON pocN.change_impact_id = ci.ChangeImpactUId --  AND pocN.stakeholder_id = shgN.Level04UId                                               
            LEFT JOIN #pocnt pocNt
                ON pocNt.change_impact_id = ci.ChangeImpactUId -- AND pocNt.stakeholder_id = shgN.Level04UId                                               
            LEFT JOIN #poctb pocTb
                ON pocTb.change_impact_id = ci.ChangeImpactUId -- AND pocTb.stakeholder_id = shgN.Level04UId                                               
            LEFT OUTER JOIN #BPH1 B1
                ON B1.change_impact_id = ci.ChangeImpactUId
            LEFT OUTER JOIN #BPH2 B2
                ON B2.change_impact_id = ci.ChangeImpactUId
            LEFT OUTER JOIN #BPH3 B3
                ON B3.change_impact_id = ci.ChangeImpactUId
        WHERE (
                  (
                      prj.ProjectUId = @Id
                      AND ci.RowStatusUId = @ActiveRowStatusUID
                      AND @Level = 'PROJECT'
                  )
                  OR (
                         prj.ProgramUId = @Id
                         AND ci.RowStatusUId = @ActiveRowStatusUID
                         AND @Level = 'PROGRAM'
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND prj.ProjectUId IN (
                                                       SELECT id FROM @ProjectsWithAccess
                                                   )
                         )
                  )
        GROUP BY ci.People,
                 ci.Process,
                 ci.Technology,
                 ci.ChangeImpactUId,
                 ci.ChangeImpactId,
                 ci.Title,
                 ci.StartDate,
                 ci.ChangeSummary,
                 ci.CurrentState,
                 ci.FutureState,
                 ci.OWNER,
                 ci.EndDate,
                 ci.RiskLevel,
                 ci.RiskLikelihood,
                 ci.Notes,
                 wrkstrm.workstream_name,
                 lt.Location1,
                 lt.Location2,
                 lt.Location3,
                 pocN.PerceptionofChangeNegative,
                 pocP.PerceptionofChangePositive,
                 pocNT.PerceptionofChangeNeutral,
                 PerceptionofChangeTBD,
                 ProcessLevel1,
                 ProcessLevel2,
                 ProcessLevel3,
                 shgN.Level04,
                 cat.CultureBehaviorChange,
                 cat.DataAnalytics,
                 cat.EmployeeExperience,
                 cat.Governance,
                 cat.IDE,
                 cat.InsightsReporting,
                 cat.Leadership,
                 cat.LearningSkilling,
                 cat.OpModel,
                 cat.OrgDesign,
                 cat.ProcessProcedures,
                 cat.RolesResponsibilities,
                 cat.Security,
                 cat.Sustainability,
                 cat.SystemPlatform,
                 cat.ToolsTemplate,
                 cat.WorkingWays,
                 cat.AIGeneratedFields,
                 ci.ChangeImpactStatus,
                 ci.ChangeImpactState,
                 intr.intervention_name
        ORDER BY ci.ChangeImpactUId DESC;



        select *
        from #shglocationtemp
        order by ChangeImpactUId
        INSERT INTO BulkHistory
        (
            ClientUId,
            ProgramUId,
            ProjectUID,
            FileName,
            Type,
            TransactionType,
            RecordsCount,
            Status,
            CreatedBy
        )
        SELECT pr.ClientUId,
               Pr.ProgramUId,
               p.projectUId,
               FileName = null,
               Type = 'ChangeImpact',
               TransactionType = 'Download',
               count(c.ChangeImpactUId) as RecordsCount,
               Status = 'SUCCESS',
               CreatedBy = @UserInfoUId
        From Project p
            INNER JOIN Program Pr
                on Pr.ProgramUId = p.ProgramUId
                   and Pr.RowStatusUId = @ActiveRowStatusUID
            LEFT JOIN ChangeImpact c
                ON p.ProjectUId = c.ProjectUId
                   and c.RowStatusUId = @ActiveRowStatusUID
        WHERE (
                  (
                      p.ProjectUId = @Id
                      AND p.RowStatusUId = @ActiveRowStatusUID
                      AND @Level = 'PROJECT'
                  )
                  OR (
                         p.ProgramUId = @Id
                         AND p.RowStatusUId = @ActiveRowStatusUID
                         AND @Level = 'PROGRAM'
                     )
              )
              AND (
                      @restrictedUserUid IS NULL
                      OR (
                             @restrictedUserUid IS NOT NULL
                             AND p.ProjectUId IN (
                                                     select id from @ProjectsWithAccess
                                                 )
                         )
                  )
        group by pr.ClientUId,
                 Pr.ProgramUId,
                 p.projectUId

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;

        SELECT error = (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE()))
    END CATCH;
END;