    
    
    
-- =============================================    
/*    
Procedure:          [usp_updateprogram]    
Create Date:        2023-11-4    
Author:             Ajay Ghanshala    
Description:        This SP will Update program    
Call by:            Repo - [CP_Admin]    
*/    
-- =============================================    
    
/*    
*****************************************************************************************************************      
SUMMARY OF CHANGES      
Date(yyyy-mm-dd)    Author              Comments      
------------------- ------------------- -------------------------------------------------------------------------      
2023-02-28   Rohit Mankame  US11696 implementation for key changes    
2023-04-15   Roopa Nagappa  US13337 Categorization Of Programs    
2024-07-09   Ramesh BG      US19086 changed logic for fetching start and end date from phases
2024-08-12   Mouli          Bug 22079,22357,22604 - resolved

*****************************************************************************************************************/    
    
/*exec usp_updateprogram @inputjson = '{    
    "programId": "0FDB888C-1B45-407C-854A-2EA8F271DEB5",     
 "title": "bug13853-test",      
 "Description": "testDes11",      
 "Sponsor": "testSponser11",      
 "leads": "lead1",      
 "programType":"Managed Services Setup",    
 "clientId": "0259691A-E2D1-452C-AEC4-30E01400FE7A",      
 "modifiedBy": "67A1544F-F38C-4A8A-84CB-0056299C1A18",      
 "status":"InProgress",    
    "phases": [{     
          
        "name": "phase11",    
        "startDate": "2023-11-01",    
        "endDate": "2023-12-01",    
        "milestones": [{     
               
            "name": "one1",    
            "eventDate": "2023-11-01"    
        }]    
    }]    
}'*/    
    
CREATE PROCEDURE [dbo].[usp_updateprogram] @inputjson NVARCHAR(max)    
As    
BEGIN    
    BEGIN TRY    
        BEGIN TRANSACTION;    
        DECLARE @Active NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'; 
		DECLARE @InActive NVARCHAR(MAX) ='00200000-0000-0000-0000-000000000000';
        DECLARE @ProgramUID uniqueidentifier    
        DECLARE @RowStatus NVARCHAR(MAX)    
        DECLARE @Name NVARCHAR(MAX)    
        DECLARE @Description NVARCHAR(MAX)    
        DECLARE @Sponsor NVARCHAR(MAX)    
        DECLARE @ProgramLead NVARCHAR(MAX)    
        DECLARE @StartDate DateTime    
        DECLARE @EndDate DateTime    
        DECLARE @ModifiedBy uniqueidentifier    
        DECLARE @ClientUID uniqueidentifier    
        DECLARE @ProgramType NVARCHAR(MAX)    
        DECLARE @Status NVARCHAR(MAX)    
    
  DECLARE @Error NVARCHAR(MAX)    
    
        DECLARE @UpdatePhase table    
        (    
            [programphaseUID] uniqueidentifier NULL,    
            [phasedescription] nvarchar(max) NULL,    
            [startDate] datetime NULL,    
            [endDate] datetime NULL,    
            [milestoneUID] uniqueidentifier NULL,    
            [milestone] nvarchar(max) NULL,    
            [milestonedate] datetime NULL,    
            [validDate] int null    
        );    
    
        SELECT @ProgramUID = JSON_VALUE(@inputjson, '$.programId'),    
               @Name = JSON_VALUE(@inputjson, '$.title'),    
               @Description = JSON_VALUE(@inputjson, '$.description'),    
               @Sponsor = JSON_VALUE(@inputjson, '$.sponsor'),    
               @ProgramLead = JSON_VALUE(@inputjson, '$.leads'),    
               @ProgramType = JSON_VALUE(@inputjson, '$.programType'),    
               @ModifiedBy = JSON_VALUE(@inputjson, '$.modifiedBy'),    
               @ClientUID = JSON_VALUE(@inputjson, '$.clientId'),    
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
		

        Declare @StatusFinal NVARCHAR(MAX)    
        DECLARE @EndDateOnly DATE = @EndDate    
        DECLARE @TodayDateOnly DATE = GETDATE()    
        SET @StatusFinal = CASE    
                               WHEN @Status = 'Draft' THEN    
                                   'Draft'    
                               ELSE    
                                   CASE    
                                       WHEN @EndDateOnly IS NOT NULL THEN    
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
      
  SET @Error = dbo.fn_convert_error('422', 'ProgramId is not valid')    
        IF EXISTS    
        (    
            SELECT 1    
            FROM Program    
            WHERE ProgramUId = @ProgramUID    
                  and ClientUId = @ClientUID    
                  and RowStatusUId = @Active    
        )    
        BEGIN    
   SET @Error = dbo.fn_convert_error('409', 'Program Name already exists')    
            IF NOT EXISTS    
            (    
                SELECT 1    
                FROM Program    
                WHERE Name = @Name    
                      AND ClientUId = @ClientUID    
                      AND RowStatusUId = @Active    
                      and ProgramUId <> @ProgramUID    
            )    
            BEGIN    
    
                UPDATE Program    
                SET Name = ISNULL(@Name, Name),    
                    Description = CASE    
                                      WHEN    
                                      (    
                                          SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] = 'description'    
                                      ) = 1 THEN    
                                          @Description    
                                      ELSE    
                                          Description    
                                  END,    
                    Sponsor = CASE    
                                  WHEN    
                                  (    
                                      SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] = 'sponsor'    
                                  ) = 1 THEN    
                                      @Sponsor    
                                  ELSE    
                                      Sponsor    
                              END,    
                    ProgramLead = CASE    
                                      WHEN    
                                      (    
                                          SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] = 'leads'    
                                      ) = 1 THEN    
                                          @ProgramLead    
                                      ELSE    
                                          ProgramLead    
                                  END,    
                    Status = @StatusFinal,    
                    ProgramType = ISNULL(@ProgramType, ProgramType),    
                    ModifiedBy = ISNULL(@ModifiedBy, ModifiedBy),    
                    ModifiedOn = GetDate()    
                WHERE ProgramUId = @ProgramUID    
                   and RowStatusUId = @Active    
    
                --update program overview details      
                UPDATE ProgramOverviewDetails    
                SET CompletionStatus = @StatusFinal, ModifiedOn = GetDate()    
                WHERE ProgramUId = @ProgramUID    
                      and RowStatusUId = @Active    
    
                IF json_query(@inputjson, '$.phases') IS NOT NULL    
                BEGIN    
                    DECLARE @ProgramPhaseUID uniqueidentifier;    
                    insert into @UpdatePhase    
                    (    
                        programphaseUID,    
                        phasedescription,    
                        startDate,    
                        endDate,    
                        milestoneUID,    
                        milestone,    
                        milestonedate    
                    )    
                    SELECT CAST(JSON_Value(c.value, '$.id') as varchar(max)) as programphaseUID,    
                           CAST(JSON_Value(c.value, '$.name') as varchar(max)) as phasedescription,    
                           try_convert(datetime, left(JSON_Value(c.value, '$.startDate'), 23)) as startDate,    
                           try_convert(datetime, left(JSON_Value(c.value, '$.endDate'), 23)) as endDate,    
                           CAST(JSON_Value(p.value, '$.id') as varchar(max)) as milestoneUID,    
                           CAST(JSON_Value(p.value, '$.name') as varchar(max)) as milestone,    
                           try_convert(datetime, left(JSON_Value(p.value, '$.eventDate'), 23)) as milestonedate    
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
    
     SET @Error = dbo.fn_convert_error('422', 'Start dates greater than end dates')    
                    IF @isValidDate >= 1    
      THROW 50000, @Error, 1;    
       
    
                    -- check if PhaseUID exist or not        
     SET @Error = dbo.fn_convert_error('422', 'Phase Id is not valid')    
                    IF EXISTS    
                    (    
                        SELECT 1    
                        FROM @UpdatePhase AS U    
                        WHERE U.programphaseUID IS NOT NULL    
                              AND NOT EXISTS    
                        (    
                            SELECT 1    
                            FROM ProgramPhaseMap AS M    
                            WHERE M.ProgramPhaseUId = U.programphaseUID 
							and M.ProgramUId = @ProgramUID
                                  and M.RowStatusUId = @Active    
                        )    
                    )    
      THROW 50000, @Error, 1;    
        
    
                    -- check if ProgramPhaseMilestoneUId doesnot exists       
     SET @Error = dbo.fn_convert_error('422', 'Milestone Id is not valid')    
                    IF EXISTS    
                    (    
                        SELECT 1    
                        FROM @UpdatePhase AS U    
                        WHERE U.milestoneUID IS NOT NULL    
                              AND NOT EXISTS    
                        (    
                            SELECT 1    
                            FROM ProgramPhaseMilestone AS M  
							Join ProgramPhaseMap as pm on pm.ProgramPhaseUId = m.ProgramPhaseUId
                            WHERE M.ProgramPhaseMilestoneUId = U.milestoneUID 
							and pm.ProgramUId = @ProgramUID
							and pm.RowStatusUId = @Active
                                  and M.RowStatusUId = @Active
								  
                        )    
                    )    
      THROW 50000, @Error, 1;    
    
                    -- a temporary table "NewProgramPhase"        
                    DECLARE @NewProgramPhase table    
                    (    
                        [ProgramPhaseUID] [uniqueidentifier],    
                        [ID] [int],    
                        phasedescription nvarchar(max)    
                    );    
    
                    -- update Phases if we have ID otherwise Insert        
                    MERGE ProgramPhaseMap AS target    
                    USING    
                    (    
                        select distinct    
                            programphaseUID,    
                            phasedescription,    
                            startDate,    
                            endDate    
                        from @UpdatePhase    
                    ) J    
                    ON target.ProgramPhaseUId = J.programphaseUID    
                    WHEN MATCHED and target.RowStatusUId = @Active THEN    
                        UPDATE SET ProgramPhaseUId = target.ProgramPhaseUId,    
                                   PhaseDescription = ISNULL(J.phasedescription, target.PhaseDescription),    
                                   StartDate = ISNULL(J.startDate, target.StartDate),    
                                   EndDate = ISNULL(J.endDate, target.EndDate),    
                                   ModifiedBy = @ModifiedBy,    
                                   ModifiedOn = GETDATE();    
    
    
                    --adding new Phase for given PROGRAM        
                    MERGE ProgramPhaseMap AS target    
                    USING    
                    (    
                        select distinct    
                            programphaseUID,    
                            phasedescription,    
                            startDate,    
                            endDate    
                        from @UpdatePhase    
                    ) J    
                    ON target.ProgramPhaseUId = J.programphaseUID    
                    WHEN NOT MATCHED BY TARGET AND J.programphaseUID IS NULL THEN    
                        INSERT    
                        (    
                            PhaseDescription,    
                            StartDate,    
                     EndDate,    
                            ProgramUId,    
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
                         @ProgramUId,    
                         @ModifiedBy,    
                         GETDATE(),    
                         @Active,    
                         '00000000-0000-0000-0000-000000000000',    
                         @ModifiedBy    
                        )    
                    OUTPUT INSERTED.ProgramPhaseUId,    
                           INSERTED.ProgramPhaseId,    
                           J.phasedescription    
                    INTO @NewProgramPhase;    
    
                    UPDATE U    
                    SET U.programphaseUID = N.ProgramPhaseUID    
                    FROM @UpdatePhase AS U    
                        INNER JOIN @NewProgramPhase AS N    
                            ON N.phasedescription = U.phasedescription;    
    
    
    
                    --inserting or updating Milestone        
                    IF EXISTS    
                    (    
                        SELECT 1    
                        from @UpdatePhase    
                        where milestone is not null    
                              OR milestoneUID is not null    
                    )    
                    BEGIN    

					 select us.* 
						into #probtable
						 from @UpdatePhase as us 
						 join ProgramPhaseMilestone AS ppm
						 on ppm.MilestoneTitle = us.milestone 
						 and ppm.MilestoneDate=us.milestonedate
						 join ProgramPhaseMap as pm
						 on pm.ProgramPhaseUId = ppm.ProgramPhaseUId
						 where us.milestoneUID is null 
						 and ppm.RowStatusUId like @Active
						 and pm.RowStatusUId = @Active 
						 and pm.ProgramUId=@ProgramUID

						

						 SELECT up.*
						 into #ProgramPhaseMilestone
						FROM @UpdatePhase AS up
						LEFT JOIN #probtable AS pt ON
						up.milestone = pt.milestone AND
						up.milestonedate = pt.milestonedate
						WHERE pt.milestone IS NULL AND pt.milestonedate IS NULL;

    
                        MERGE ProgramPhaseMilestone AS target    
                        USING    
                        (    
                            select *    
                            from @UpdatePhase    
                            where milestone is not null    
                                  and milestonedate is not null    
                        ) AS UpdatePhase    
                        ON target.ProgramPhaseMilestoneUId = UpdatePhase.milestoneUID    
                        WHEN MATCHED and target.RowStatusUId = @Active THEN    
                            UPDATE SET ProgramPhaseUID = ISNULL(UpdatePhase.programphaseUID, target.ProgramPhaseUId),    
                                       MilestoneTitle = ISNULL(UpdatePhase.milestone, target.MilestoneTitle),    
                                       MilestoneDate = ISNULL(UpdatePhase.milestonedate, target.MilestoneDate),    
                                       ModifiedOn = GETDATE(),    
                                       ModifiedBy = @ModifiedBy ;
Merge ProgramPhaseMilestone As target  
      using (select * from #ProgramPhaseMilestone  
      where milestone is not null      
                       and milestonedate is not null   
      ) as UpdatePhase on target.MilestoneTitle = UpdatePhase.milestone	
	  and target.rowstatusuid=@Active
	  and target.MilestoneDate = UpdatePhase.milestonedate 
	  and target.programphaseUID = UpdatePhase.programphaseUID
	  when matched  
	  then
	  UPDATE SET ProgramPhaseUID = ISNULL(UpdatePhase.programphaseUID, target.ProgramPhaseUId),      
                                       MilestoneTitle = ISNULL(UpdatePhase.milestone, target.MilestoneTitle),      
                                       MilestoneDate = ISNULL(UpdatePhase.milestonedate, target.MilestoneDate),      
                                       ModifiedOn = GETDATE(),      
                                       ModifiedBy = @ModifiedBy 
                        WHEN NOT MATCHED  Then  
                            INSERT      
                            (      
                                MilestoneTitle,      
                                ProgramPhaseUId,      
                                MilestoneDate,      
                                CreatedBy,      
                                ModifiedBy,      
                                RowStatusUId,      
                                CorrelationUId      
                            )      
                            VALUES      
                            (UpdatePhase.milestone,      
                             UpdatePhase.programphaseUID,      
                             UpdatePhase.milestonedate,      
                             @ModifiedBy,      
                             @ModifiedBy,      
                             @Active,      
                             '00000000-0000-0000-0000-000000000000'      
							);   
    
                    END    
    
                    UPDATE ProgramPhaseMap    
                    SET RowStatusUId = @InActive,  
      ModifiedBy = @ModifiedBy,    
                        ModifiedOn = GETDATE()  
                    WHERE ProgramPhaseUId NOT IN (    
                                                     select ProgramPhaseUId from @UpdatePhase    
                                                 )    
                          and ProgramUId = @ProgramUID    
    
                    UPDATE ProgramPhaseMilestone    
                    SET RowStatusUId = @InActive,  
      ModifiedBy = @ModifiedBy,    
                        ModifiedOn = GETDATE()  
                    WHERE ProgramPhaseMilestoneUId NOT IN (    
                                                              select milestoneUID from @UpdatePhase where milestone is not null    
                                                          )    
                          and ProgramPhaseUId in (    
                                                     select distinct ProgramPhaseUId from @UpdatePhase    
                                                 )    
                END    
                IF    
 (    
                    Select count(p.milestone) from @UpdatePhase p    
                ) = 0    
                BEGIN    
                    UPDATE ProgramPhaseMilestone    
                    SET RowStatusUId = @InActive,    
                        ModifiedBy = @ModifiedBy,    
                        ModifiedOn = GETDATE()    
                    WHERE ProgramPhaseUID in (    
                                                 select distinct ProgramPhaseUID from @UpdatePhase    
                                             )    
                END    
    
    
                SELECT TRY_CAST(    
                       (    
                           SELECT 'Program with ProgramId ' + CAST(@ProgramUId AS NVARCHAR(MAX))    
                                  + ' is successfully updated!' AS OutputMessage,    
                                  @ProgramUId as programId,    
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