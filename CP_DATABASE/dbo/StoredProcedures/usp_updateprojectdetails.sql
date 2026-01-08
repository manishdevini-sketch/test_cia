-- =============================================
/*
Procedure:          [usp_updateprojectdetails]
Create Date:        2023-11-07
Author:             Veena Gangal
Description:        This SP will Update project
Call by:            Repo - [CP_Admin]
*/

-- =============================================

/*exec usp_updateprojectdetails @inputjson = '{  
  "status": "Draft",      
  "title": "Demoo_24",      
  "description": "test",      
  "leads": "name 1; name 2",        
  "modifiedBy": "A3FB0FE7-2F7C-42A6-88A2-658ECD7DAF3D",      
  "workstreams": [{      
      "id":"DD4C691D-3E18-4D26-A68C-E3FA97DEE09E",
      "name": "ws2795656",      
      "identityLead": "ILead723demo1233"      
    }],      
  "phases": [{      
	  "id":"AE77DE83-6242-47CF-85A6-C6BCC187F316",      
      "name": "demo_15",      
      "startDate": "2023-11-01",      
      "endDate": "2023-11-02",      
      "milestones": [{      
          "id":"E52B5044-56BF-43D4-866B-E7A5E3D12563",
          "name": "milest_17956",      
          "eventDate": "2023-11-01"      
			}]      
    }]      
}',      
@programUId='23AF9B14-4257-46A8-BF7B-247A4BCA69AB',      
@projectUId = 'D513400F-9072-48B6-9230-4F47DD12D855'  


**********************************************************************************************************        
SUMMARY OF CHANGES        
Date(yyyy-mm-dd)    Author              Comments        
------------------- ------------------- ------------------------------------------------------------------        
2024-04-10			Anshul Gupta	13332, 13335 make milestones and workstream optional
2024-06-10          Aravind                    16495 updated date validation  
2024-06-18          Aravind        18349 Removed date validation
2024-06-27          Anshul         US16907 updated 409 when name is duplicate
2024-07-09          Ramesh BG       US19086 changed logic for fetching start and end date from phases
2024-08-12          Mouli          Bug 22079,22357,22604 - resolved 
2025-04-23          Shifan Khan      workstream be created without workstream lead       

*/


CREATE PROCEDURE [dbo].[usp_updateprojectdetails]
(
    @inputjson NVARCHAR(MAX),
    @programUId uniqueidentifier,
    @projectUId uniqueidentifier
)
As
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;

        declare @clientid uniqueidentifier

        set @clientid =
        (
            select TOP 1
                clientUID
            from Program P
                inner join Project PR
                    on P.ProgramUId = PR.ProgramUId
            where PR.RowstatusUid = '00100000-0000-0000-0000-000000000000'
                  AND P.RowStatusUId = '00100000-0000-0000-0000-000000000000'
                  AND P.ProgramUId = @programUId
        )

        DECLARE @RowStatusActiveUId NVARCHAR(50) = '00100000-0000-0000-0000-000000000000'
        DECLARE @RowStatusInactiveUId NVARCHAR(50) = '00200000-0000-0000-0000-000000000000'
        DECLARE @RowStatus NVARCHAR(MAX)
        DECLARE @Name NVARCHAR(MAX)
        DECLARE @ProjectDescription NVARCHAR(MAX)
        DECLARE @ChangeManagementLeads NVARCHAR(MAX)
        DECLARE @StartDate DATETIME
        DECLARE @EndDate DATETIME
        DECLARE @Status NVARCHAR(MAX)
        DECLARE @Error NVARCHAR(MAX)
        DECLARE @ModifiedBy uniqueidentifier
        DECLARE @UpdatePhase table
        (
            [projectPhaseUID] [uniqueidentifier] NULL,
            [phaseDescription] [nvarchar](max) NULL,
            [startDate] [datetime] NULL,
            [endDate] [datetime] NULL,
            [milestoneUID] [uniqueidentifier] NULL,
            [milestone] [nvarchar](max) NULL,
            [milestoneDate] [datetime] NULL,
            [validDate] int NULL
        );

        SELECT @RowStatus = JSON_VALUE(@inputjson, '$.RowStatusUId'),
               @Name = JSON_VALUE(@inputjson, '$.title'),
               @ProjectDescription = JSON_VALUE(@inputjson, '$.description'),
               @ChangeManagementLeads = JSON_VALUE(@inputjson, '$.leads'),
               @ModifiedBy = JSON_VALUE(@inputjson, '$.modifiedBy'),
               @Status = JSON_VALUE(@inputjson, '$.status')

        --Table to insert start and end date
		DECLARE @PhaseDate [dbo].[Phase]
		INSERT INTO @PhaseDate
		(
			startDate,
			endDate
		)
		SELECT try_convert(datetime, left(JSON_Value(pd.value, '$.startDate'), 23)) AS startDate,
				try_convert(datetime, left(JSON_Value(pd.value, '$.endDate'), 23)) AS endDate
		FROM OPENJSON(@inputjson, '$.phases') AS pd

		-- Find the minimum startDate, maximum endDate
		SELECT @StartDate = MIN(startDate),
				@EndDate = MAX(endDate)
		FROM @PhaseDate;

        SET @Error = dbo.fn_convert_error('409', 'Project title already exists')
        IF EXISTS
        (
            SELECT 1
            FROM PROJECT
            WHERE ProjectUId != @ProjectUID
                  AND ProgramUId = @programUId
                  AND Name = @Name
                  AND RowStatusUId = @RowStatusActiveUId
        )
            THROW 50000, @Error, 1;
        ELSE
            SET @Error = dbo.fn_convert_error('422', 'ProgramId is not valid')

        IF EXISTS
        (
            SELECT 1
            FROM Program
            WHERE ProgramUId = @programUId
                  and RowStatusUId = @RowStatusActiveUId
        )
        BEGIN
            SET @Error = dbo.fn_convert_error('422', 'ProjectId is not valid')
            print @Error
            IF EXISTS
            (
                SELECT 1
                FROM Project
                WHERE ProjectUId = @ProjectUID
                      and ProgramUId = @programUId
                      and RowStatusUId = @RowStatusActiveUId
            )
            BEGIN
                DECLARE @isValidProjectDate BIT = 1;
                SELECT @isValidProjectDate = CASE
                                                 WHEN CAST(@StartDate AS DATETIME) > CAST(@EndDate AS DATETIME) THEN
                                                     0
                                                 ELSE
                                                     @isValidProjectDate
                                             END
                SET @Error = dbo.fn_convert_error('422', 'Project start date should be less than end date')
                IF @isValidProjectDate = 0
                    THROW 50000, @Error, 1;

                Declare @StatusFinal NVARCHAR(MAX)
                DECLARE @EndDateOnly DATE = @EndDate
                DECLARE @TodayDateOnly DATE = GETDATE()
                SET @StatusFinal = CASE
                                       WHEN @Status = 'Draft' THEN
                                           'Draft'
                                       ELSE
                                           CASE
                                               WHEN @EndDate IS NOT NULL THEN
                                                   CASE
                                                       WHEN @EndDateOnly < @TodayDateOnly THEN
                                                           'Completed'
                                                       WHEN @EndDateOnly >= @TodayDateOnly THEN
                                                           'InProgress'
                                                   END
                                               ELSE
                                                   'InProgress'
                                           END
                                   END

                UPDATE Project
                SET Name = ISNULL(@Name, Name),
                    ProjectDescription = CASE
                                             WHEN
                                             (
                                                 SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] = 'description'
                                             ) = 1 THEN
                                                 @ProjectDescription
                                             ELSE
                                                 ProjectDescription
                                         END,
                    ChangeManagementLeads = CASE
                                                WHEN
                                                (
                                                    SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] = 'leads'
                                                ) = 1 THEN
                                                    @ChangeManagementLeads
                                                ELSE
                                                    ChangeManagementLeads
                                            END,
                    ModifiedBy = ISNULL(@ModifiedBy, ModifiedBy),
                    Status = @StatusFinal,
                    StartDate = ISNULL(@StartDate, StartDate),
                    EndDate = ISNULL(@EndDate, EndDate),
                    ModifiedOn = GetDate()
                WHERE ProjectUId = @ProjectUID
                      and RowStatusUId = @RowStatusActiveUId

                --------------------------------workstreams details ------------------------------          
                IF json_query(@inputjson, '$.workstreams') IS NULL
                BEGIN
                    UPDATE ProjectWorkStreamMap
                    SET RowStatusUId = @RowStatusInactiveUId,
                        ModifiedBy = @ModifiedBy,
                        ModifiedOn = GETDATE()
                    where ProjectUId = @projectUId
                END

                IF json_query(@inputjson, '$.workstreams') IS NOT NULL
                BEGIN
                    DECLARE @WsDetailTable table
                    (
                        [ProjectWorkStreamMapUId] [uniqueidentifier] NULL,
                        [WorkstreamName] NVARCHAR(MAX),
                        [IdentityLead] NVARCHAR(MAX) NULL
                    )
                    INSERT INTO @WsDetailTable
                    SELECT JSON_Value(w.value, '$.id') as ProjectWorkStreamMapUId,
                           JSON_Value(w.value, '$.name') as WorkstreamName,
                            NULLIF(LTRIM(RTRIM(JSON_Value(w.value, '$.identityLead'))), '') AS IdentityLead
                    FROM OPENJSON(@inputjson, '$.workstreams') as w

                    ---validation for adding new workstream Name         
                    SET @Error = dbo.fn_convert_error('409', 'Workstream already exists')
                    IF EXISTS
                    (
                        select WorkStreamName
                        from ProjectWorkStreamMap
                        where WorkStreamName in (
                                                    SELECT WorkstreamName
                                                    FROM @WsDetailTable
                                                    WHERE ProjectWorkStreamMapUId IS NULL
                                                )
                              AND projectUId = @projectUId
                              and RowStatusUId = @RowStatusActiveUId
                    )
                        THROW 50000, @Error, 1;

                    ---check if ProjectWorkStreamMapUId exist or not         
                    SET @Error = dbo.fn_convert_error('422', 'Workstream Id is not valid')
                    IF EXISTS
                    (
                        SELECT 1
                        FROM @WsDetailTable AS ws
                        WHERE ws.ProjectWorkStreamMapUId IS NOT NULL
                              AND NOT EXISTS
                        (
                            SELECT 1
                            FROM ProjectWorkStreamMap AS M
                            WHERE M.ProjectWorkStreamMapUId = ws.ProjectWorkStreamMapUId
                                  and ProjectUId = @projectUId
                                  and RowStatusUId = @RowStatusActiveUId
                        )
                    )
                        THROW 50000, @Error, 1;

                    ---if ProjectWorkStreamMapUId present in existing table but not in input JSON(soft delete)                  
                    IF EXISTS
                    (
                        SELECT 1
                        FROM ProjectWorkStreamMap AS M
                        WHERE M.ProjectWorkStreamMapUId IS NOT NULL
                              AND NOT EXISTS
                        (
                            SELECT 1
                            FROM @WsDetailTable AS pl
                            WHERE pl.ProjectWorkStreamMapUId = M.ProjectWorkStreamMapUId
                        )
                    )
                    BEGIN
                        UPDATE ProjectWorkStreamMap
                        SET RowStatusUId = @RowStatusInactiveUId,
                            ModifiedBy = @ModifiedBy,
                            ModifiedOn = GETDATE()
                        where ProjectUId = @projectUId
                              and ProjectWorkStreamMapUId in (
                                                                 SELECT M.ProjectWorkStreamMapUId
                                                                 FROM ProjectWorkStreamMap M
                                                                     LEFT JOIN @WsDetailTable pl
                                                                         ON pl.ProjectWorkStreamMapUId = M.ProjectWorkStreamMapUId
                                                                 WHERE M.ProjectUId = @projectUId
                                                                       AND pl.ProjectWorkStreamMapUId IS NULL
                                                             );

                    END;

                    MERGE ProjectWorkStreamMap AS target
                    USING
                    (
                        select distinct
                            ProjectWorkStreamMapUId,
                            WorkstreamName,
                            IdentityLead
                        from @WsDetailTable
                    ) J
                    ON target.ProjectWorkStreamMapUId = J.ProjectWorkStreamMapUId
                    WHEN MATCHED and target.RowStatusUId = @RowStatusActiveUId THEN
                        UPDATE SET ProjectWorkStreamMapUId = target.ProjectWorkStreamMapUId,
                                   WorkStreamName = ISNULL(J.WorkstreamName, target.WorkStreamName),
                                   IdentityLead = J.IdentityLead,
                                   ModifiedOn = GetDate(),
                                   ModifiedBy = @ModifiedBy;

                    MERGE ProjectWorkStreamMap AS target
                    USING
                    (
                        select distinct
                            ProjectWorkStreamMapUId,
                            WorkstreamName,
                            IdentityLead
                        from @WsDetailTable
                    ) J
                    ON target.ProjectWorkStreamMapUId = J.ProjectWorkStreamMapUId
                    WHEN NOT MATCHED BY TARGET AND J.ProjectWorkStreamMapUId IS NULL THEN
                        INSERT
                        (
                            ProjectUId,
                            WorkstreamName,
                            IdentityLead,
                            CreatedBy,
                            ModifiedBy,
                            ModifiedOn
                        )
                        VALUES
                        (@ProjectUID, J.WorkstreamName, J.IdentityLead, @ModifiedBy, @ModifiedBy, GETDATE());
                END

                ---------------------------------------------phase details--------------------------------          


                IF json_query(@inputjson, '$.phases') IS NOT NULL
                BEGIN
                    DECLARE @ProjectPhaseUID uniqueidentifier;

                    insert into @UpdatePhase
                    (
                        projectPhaseUID,
                        phasedescription,
                        startDate,
                        endDate,
                        milestoneUID,
                        milestone,
                        milestonedate
                    )
                    SELECT CAST(JSON_Value(c.value, '$.id') as varchar(max)) as projectPhaseUID,
                           CAST(JSON_Value(c.value, '$.name') as varchar(max)) as phaseDescription,
                           CAST(JSON_Value(c.value, '$.startDate') as DATETIME) as startDate,
                           CAST(JSON_Value(c.value, '$.endDate') as DATETIME) as endDate,
                           CAST(JSON_Value(p.value, '$.id') as varchar(max)) as milestoneUID,
                           CAST(JSON_Value(p.value, '$.name') as varchar(max)) as milestone,
                           CAST(JSON_Value(p.value, '$.eventDate') as varchar(max)) as milestoneDate
                    FROM OPENJSON(@inputjson, '$.phases') as c
                        OUTER APPLY OPENJSON(c.value, '$.milestones') as p

                    -- validate start date should be less than end date                  
                    DECLARE @isValidDate INT = 0;
                    update @UpdatePhase
                    set validDate = CASE
                                        WHEN CAST(startdate AS DATETIME) > CAST(enddate AS DATETIME) THEN
                                            0
                                        ELSE
                                            1
                                    end
                    FROM @UpdatePhase;

                    select @isValidDate = count(validDate)
                    from @UpdatePhase
                    where validDate = 0

                    SET @Error = dbo.fn_convert_error('422', ' Start dates greater than end dates')
                    IF @isValidDate >= 1
                        THROW 50000, @Error, 1;


                    -- check if PhaseUID exist or not       
                    SET @Error = dbo.fn_convert_error('422', 'Phase Id is not valid')
                    IF EXISTS
                    (
                        SELECT 1
                        FROM @UpdatePhase AS U
                        WHERE U.projectphaseUID IS NOT NULL
                              AND NOT EXISTS
                        (
                            SELECT 1
                            FROM ProjectPhaseMap AS M
                            WHERE M.ProjectPhaseUId = U.projectPhaseUID
                                  and ProjectUId = @projectUId
                                  and RowStatusUId = @RowStatusActiveUId
                        )
                    )
                        THROW 50000, @Error, 1;



                    -- check if ProjectPhaseMilestoneUId doesnot exists        
                    SET @Error = dbo.fn_convert_error('422', 'Milestone Id is not valid')
                    IF EXISTS
                    (
                        SELECT 1
                        FROM @UpdatePhase AS U
                        WHERE U.milestoneUID IS NOT NULL
                              AND NOT EXISTS
                        (
                            SELECT 1
                            FROM ProjectPhaseMilestone AS M
                                JOIN ProjectPhaseMap as PP
                                    ON PP.ProjectPhaseUId = M.ProjectPhaseUId
                                JOIN Project P
                                    ON P.ProjectUId = PP.ProjectUId
                                JOIN Program PG
                                    ON PG.ProgramUId = P.ProgramUId
                                       AND PG.ClientUId = @clientid
                            WHERE M.ProjectPhaseMilestoneUId = U.milestoneUID
                                  and M.RowStatusUId = @RowStatusActiveUId
                                  and PP.RowStatusUId = @RowStatusActiveUId
                                  and P.RowStatusUId = @RowStatusActiveUId
                                  and PG.RowStatusUId = @RowStatusActiveUId
                        )
                    )
                        THROW 50000, @Error, 1;



                    -- a temporary table "NewProjectPhase"                  
                    DECLARE @NewProjectPhase table
                    (
                        [ProjectPhaseUID] [uniqueidentifier],
                        [ID] [int],
                        phasedescription nvarchar(max)
                    );

                    MERGE ProjectPhaseMap AS target
                    USING
                    (
                        select distinct
                            projectphaseUID,
                            phasedescription,
                            startDate,
                            endDate
                        from @UpdatePhase
                    ) J
                    ON target.ProjectPhaseUId = J.projectphaseUID
                    WHEN MATCHED and target.RowStatusUId = @RowStatusActiveUId THEN
                        UPDATE SET ProjectPhaseUId = target.ProjectPhaseUId,
                                   PhaseDescription = ISNULL(J.phasedescription, target.PhaseDescription),
                                   StartDate = ISNULL(J.startDate, target.StartDate),
                                   EndDate = ISNULL(J.endDate, target.EndDate),
                                   ModifiedBy = @ModifiedBy,
                                   ModifiedOn = GetDate();

                    --adding new Phase for given PROJECT                  
                    MERGE ProjectPhaseMap AS target
                    USING
                    (
                        select distinct
                            projectphaseUID,
                            phasedescription,
                            startDate,
                            endDate
                        from @UpdatePhase
                    ) J
                    ON target.ProjectPhaseUId = J.projectphaseUID
                    WHEN NOT MATCHED BY TARGET AND J.projectphaseUID IS NULL THEN
                        INSERT
                        (
                            PhaseDescription,
                            StartDate,
                            EndDate,
                            ProjectUId,
                            CreatedBy,
                            CreatedOn,
                            RowStatusUId,
                            CorrelationUId,
                            ModifiedBy
                        )
                        VALUES
                        (J.phaseDescription,
                         J.startdate,
                         J.enddate,
                         @projectUId,
                         @ModifiedBy,
                         GETDATE(),
                         @RowStatusActiveUId,
                         '00000000-0000-0000-0000-000000000000',
                         @ModifiedBy
                        )
                    OUTPUT INSERTED.ProjectPhaseUId,
                           INSERTED.ProjectPhaseId,
                           J.phasedescription
                    INTO @NewProjectPhase;

                    UPDATE U
                    SET U.projectphaseUID = N.ProjectPhaseUID
                    FROM @UpdatePhase AS U
                        INNER JOIN @NewProjectPhase AS N
                            ON N.phasedescription = U.phasedescription;

                    ----------adding milestone          

                    IF EXISTS
                    (
                        SELECT 1
                        from @UpdatePhase
                        where milestone is not null
                              OR milestoneUID is not null
                    )
                    BEGIN

						select us.*
						into #projectMilestone
						from @UpdatePhase as us
						join ProjectPhaseMilestone as ppm
						on us.milestone = ppm.MilestoneTitle and
						us.milestoneDate = ppm.milestonedate
						join ProjectPhaseMap as pm
						on pm.projectphaseuid=ppm.projectphaseuid
						where us.milestoneUID is null and
						pm.projectuid = @projectUId and
						ppm.rowstatusuid='00100000-0000-0000-0000-000000000000' and
						pm.rowstatusuid='00100000-0000-0000-0000-000000000000'

						 SELECT up.*
						 into #ProjectPhaseMilestone
						FROM @UpdatePhase AS up
						LEFT JOIN #projectMilestone AS pt ON
						up.milestone = pt.milestone AND
						up.milestonedate = pt.milestonedate
						WHERE pt.milestone IS NULL AND pt.milestonedate IS NULL;
						

						
                        --inserting or updating Milestone                  
                        MERGE ProjectPhaseMilestone AS target
                        USING
                        (
                            select *
                            from @UpdatePhase
                            where milestone is not null
                                  and milestonedate is not null
                        ) AS UpdatePhase
                        ON target.ProjectPhaseMilestoneUId = UpdatePhase.milestoneUID
                        WHEN MATCHED and target.RowStatusUId = @RowStatusActiveUId THEN
                            UPDATE SET ProjectPhaseUID = UpdatePhase.projectphaseUID,
                                       MilestoneTitle = UpdatePhase.milestone,
                                       MilestoneDate = UpdatePhase.milestonedate,
                                       ModifiedOn = GETDATE(),
                                     ModifiedBy = @ModifiedBy;

						Merge ProjectPhaseMilestone As target
						using (select * from #ProjectPhaseMilestone
						where milestone is not null    
                                  and milestonedate is not null) as UpdatePhase
						 on target.MilestoneTitle = UpdatePhase.milestone	
						and target.rowstatusuid='00100000-0000-0000-0000-000000000000'
							and target.MilestoneDate = UpdatePhase.milestonedate and
							target.ProjectPhaseUID=UpdatePhase.projectphaseUID
						 WHEN MATCHED THEN
                            UPDATE SET ProjectPhaseUID = UpdatePhase.projectphaseUID,
                                       MilestoneTitle = UpdatePhase.milestone,
                                       MilestoneDate = UpdatePhase.milestonedate,
                                       ModifiedOn = GETDATE(),
                                       ModifiedBy = @ModifiedBy
                        WHEN NOT MATCHED THEN
                            INSERT
                            (
                                MilestoneTitle,
                                ProjectPhaseUId,
                                MilestoneDate,
                                CreatedBy,
                                ModifiedBy,
                                RowStatusUId,
                                CorrelationUId
                            )
                            VALUES
                            (UpdatePhase.milestone,
                             UpdatePhase.projectphaseUID,
                             UpdatePhase.milestonedate,
                             @ModifiedBy,
                             @ModifiedBy,
                             @RowStatusActiveUId,
                             '00000000-0000-0000-0000-000000000000'
                            );


                    END
                    UPDATE ProjectPhaseMilestone
                    SET RowStatusUId = @RowStatusInactiveUId,
                        ModifiedOn = GETDATE(),
                        ModifiedBy = @ModifiedBy
                    WHERE ProjectPhaseUId IN (
                                                 SELECT projectphaseuid
                                                 FROM ProjectPhaseMap
                                                 WHERE ProjectPhaseUId NOT IN (
                                                                                  SELECT ProjectPhaseUId FROM @UpdatePhase
                                                                              )
                                             )

                    UPDATE ProjectPhaseMap
                    SET RowStatusUId = @RowStatusInactiveUId,
                        ModifiedOn = GETDATE(),
                        ModifiedBy = @ModifiedBy
                    WHERE ProjectPhaseUId NOT IN (
                                                     select ProjectPhaseUId from @UpdatePhase
                                                 )
                          and ProjectUId = @projectUId

                    UPDATE ProjectPhaseMilestone
                    SET RowStatusUId = @RowStatusInactiveUId,
                        ModifiedOn = GETDATE(),
                        ModifiedBy = @ModifiedBy
                    WHERE ProjectPhaseMilestoneUId NOT IN (
                                                              select ProjectPhaseMilestoneUId
                                                              from ProjectPhaseMilestone
                                                              where MilestoneTitle in (
                                                                                          select milestone from @UpdatePhase where milestone is not null
                                                                                      )
                                                                    And RowStatusUId = @RowStatusActiveUId
                                                          )
                          and ProjectPhaseUId in (
                                                     select distinct ProjectPhaseUId from @UpdatePhase
                                                 )

                END

                IF
                (
                    Select count(p.milestone) from @UpdatePhase p
                ) = 0
                BEGIN
                    UPDATE ProjectPhaseMilestone
                    SET RowStatusUId = @RowStatusInactiveUId,
                        ModifiedBy = @ModifiedBy,
                        ModifiedOn = GETDATE()
                    WHERE ProjectPhaseUId in (
                                                 select distinct ProjectPhaseUId from @UpdatePhase
                                             )
                END



                SELECT TRY_CAST(
                       (
                           SELECT 'Project is successfully updated!' AS OutputMessage,
                                  @projectUId as ProjectUID,
                                  1 AS OutputCode
                           FOR JSON PATH
                       ) AS VARCHAR(MAX)) AS Output_JSON

                COMMIT;
            END
            ELSE
                throw 50000, @Error, 1;
        END
        ELSE
            throw 50000, @Error, 1;
    END TRY
    BEGIN CATCH
        ROLLBACK;
        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) as Error
    END CATCH

END
GO