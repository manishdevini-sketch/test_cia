/*  
 exec usp_insproject @JsonArray ='{  
  "status": "Draft", // status field is optional and only Draft is the valid status  
  "title": "ST_2029", 
  "createdBy" : "EB10427D-B85A-43CC-A8BA-B69F32DA872A",
  "description": "string",  
  "leads": "name 1; name 2",    
  "workstreams": [{  
      "name": "Opera1",  
      "identityLead": "ABC"  
    }],  
  "phases": [{  
     "name": "Phase1",  
     "startDate": "2022-11-15T12:30:00.000Z",  
     "endDate": "2023-11-10T12:30:00.000Z",  
     "milestones": [{  
         "name": "one1",  
         "eventDate": "2023-11-10T12:30:00.000Z"  
       }]  
   },  
   {  
     "name": "Phase2",  
     "startDate": "2022-11-15T12:30:00.000Z",  
     "endDate": "2023-10-10T12:30:00.000Z",  
     "milestones": null
   }]  
}',  
@programUId='23AF9B14-4257-46A8-BF7B-247A4BCA69AB'  
  
**********************************************************************************************************        
SUMMARY OF CHANGES        
Date(yyyy-mm-dd)    Author              Comments        
------------------- ------------------- ------------------------------------------------------------------        
2023-11-17          Esakiya Palani  Bug-9157-Status is an optional field and Draft is the only valid status    
2024-01-31          Esakiya Palani  Integration issue-  inserted created by modified by value    
2024-02-26          Roopa Nagappa   Property name changes for US 11400 - sprint 17  
2024-04-02          Roopa Nagappa   Response code changes for defect 13473 - sprint 20
2024-04-10			Anshul Gupta	13332, 13335 make milestones and workstream optional
2024-06-10          Aravind                    16495 updated date validation  
2024-06-18          Aravind         18349 Removed date validation
2024-06-27          Anshul          US16907 updated 409 when name is duplicate
2024-07-09          Ramesh BG       US19086 changed logic for fetching start and end date from phases
2025-04-23          Shifan Khan      workstream be created without workstream lead
*/  
  
CREATE PROCEDURE [dbo].[usp_insproject]  
(  
    @JsonArray NVARCHAR(MAX),  
    @programUId uniqueidentifier  
)  
AS  
BEGIN  
    -- SET NOCOUNT ON added to prevent extra result sets from        
    -- interfering with SELECT statements.        
    --  SET NOCOUNT ON        
    BEGIN TRY  
        -- Begin a database transaction to ensure data consistency.        
        BEGIN TRANSACTION  
        -- Declare variables to hold extracted data from the JSON input.        
        DECLARE @Name NVARCHAR(MAX)  
        --DECLARE @ProgramUId NVARCHAR(MAX)        
        DECLARE @ProjectDescription NVARCHAR(MAX)  
        DECLARE @ChangeManagementLeads NVARCHAR(MAX)  
        DECLARE @StartDate DATETIME  
        DECLARE @EndDate DATETIME  
        DECLARE @Status NVARCHAR(MAX)  
        DECLARE @CreatedBy uniqueidentifier  
        DECLARE @Error NVARCHAR(MAX)  
        DECLARE @RowStatusActiveUId NVARCHAR(50) = '00100000-0000-0000-0000-000000000000'  
  
		--Table to insert start and end date
		DECLARE @PhaseDate [dbo].[Phase]
		INSERT INTO @PhaseDate
		(
			startDate,
			endDate
		)
		SELECT try_convert(datetime, left(JSON_Value(pd.value, '$.startDate'), 23)) AS startDate,
				try_convert(datetime, left(JSON_Value(pd.value, '$.endDate'), 23)) AS endDate
		FROM OPENJSON(@JsonArray, '$.phases') AS pd

		-- Find the minimum startDate, maximum endDate
		SELECT @StartDate = MIN(startDate),
				@EndDate = MAX(endDate)
		FROM @PhaseDate;

		-- Output the result
		--SELECT @StartDate AS minStartDate,
		--		@EndDate AS maxEndDate;

        -- Extract data from the JSON input.        
        SELECT @Name = JSON_VALUE(@JsonArray, '$.title'),  
               --@ProgramUId = JSON_VALUE(@JSONArray, '$.programUId'),        
               @ProjectDescription = JSON_VALUE(@JsonArray, '$.description'),  
               @ChangeManagementLeads = JSON_VALUE(@JsonArray, '$.leads'),    
               @Status = JSON_VALUE(@JsonArray, '$.status'),  
               @CreatedBy = JSON_VALUE(@JsonArray, '$.createdBy')  
			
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
  
  
        DECLARE @IsvalidProgram INT;  
        SET @IsvalidProgram =  
        (  
            SELECT Count(Name)  
            FROM [dbo].[Program]  
            Where ProgramUId = @ProgramUId  
                  and Rowstatusuid = '00100000-0000-0000-0000-000000000000'  
        )  
  
        -- If Program exists        
        IF @IsvalidProgram = 1  
        BEGIN  
            DECLARE @ProjectUIDTable table  
            (  
                [ProjectUID] [uniqueidentifier],  
                [ProjectID] [int]  
            );  
  
            -- Check if a project with the same name and ProjectUId already exists.        
            DECLARE @Variable1 INT  
            SET @Variable1 =  
            (  
                SELECT Count(Name)  
                FROM [dbo].[Project]  
                Where Name = @Name  
                      and ProgramUId = @ProgramUId  
                      and Rowstatusuid = '00100000-0000-0000-0000-000000000000'  
            )  
  
            -- If the project does not already exist, insert it into the project table.        
            IF @Variable1 = 0  
            BEGIN  
                DECLARE @isValidProjectDate BIT = 1;  
                SELECT @isValidProjectDate = CASE  
                                                 WHEN CAST(@StartDate AS DATETIME) > CAST(@EndDate AS DATETIME) THEN  
                                                     0  
                                                 ELSE  
                                                     @isValidProjectDate  
                                             END  
                print @isValidProjectDate  
                set @Error = dbo.fn_convert_error('422', 'Project start date should be less than end date')  
                IF @isValidProjectDate = 0  
                    THROW 50000, @Error, 1;  
  
                -- Insert project details into the project table.        
                INSERT INTO [Project]  
                (  
                    Name,  
                    ProgramUId,  
                    ProjectDescription,  
                    ChangeManagementLeads,  
                    EndDate,  
                    StartDate,  
                    Status,  
                    CreatedBy,  
                    ModifiedBy  
                )  
                OUTPUT INSERTED.ProjectUId,  
                       INSERTED.ProjectID  
                into @ProjectUIDTable  
                SELECT @Name,  
                       @ProgramUId,  
                       @ProjectDescription,  
                       @ChangeManagementLeads,  
                       @EndDate,  
                       @StartDate,  
                       @StatusFinal,  
                       @CreatedBy,  
                       @CreatedBy  
  
  
                -- Retrieve the ProjectUId of the newly inserted project.        
                DECLARE @ProjectUId uniqueidentifier;  
                DECLARE @ProjectId int;  
  
                SELECT @ProjectUId = ProjectUId,  
                       @ProjectId = ProjectID  
                from @ProjectUIDTable  
  
                --Extract and insert workstream details into ProjectWorkStreamMap table.        
                If JSON_Query(@JsonArray, '$.workstreams') is not Null  
                BEGIN  
                    DECLARE @WsDetailTable table  
                    (  
                        [WSName] NVARCHAR(MAX),  
                       [IdentityLead] NVARCHAR(MAX) NULL,  
                        [CreatedBy] NVARCHAR(MAX),  
                        [ModifiedBy] NVARCHAR(MAX)  
                    )  
                    INSERT INTO @WsDetailTable  
                    SELECT JSON_Value(w.value, '$.name') as workstreamname,  
                           NULLIF(LTRIM(RTRIM(JSON_Value(w.value, '$.identityLead'))), '') as IdentityLead,  
                           @CreatedBy as CreatedBy,  
                           @CreatedBy as ModifiedBy  
                    FROM OPENJSON(@JsonArray, '$.workstreams') as w  
  
                    MERGE ProjectWorkStreamMap  
                    USING  
                    (select * from @WsDetailTable) AS ws  
                    ON 1 = 0 -- Always INSERT        
                    WHEN NOT MATCHED THEN  
                        INSERT  
                        (  
                            ProjectUId,  
                            WorkStreamName,  
                            IdentityLead,  
                            CreatedBy,  
                            ModifiedBy  
                        )  
                        VALUES  
                        (@ProjectUId, ws.WSName, ws.IdentityLead, @CreatedBy, @CreatedBy);  
                END  
                -- Extract and insert phase and milestone details into the tables.        
  
                declare @Phase [dbo].[Phase]  
  
                insert into @Phase  
                (  
                    phaseDescription,  
                    startdate,  
                    enddate,  
                    milestone,  
                    milstonedate  
                )  
                SELECT CAST(JSON_Value(c.value, '$.name') as varchar(max)) as phasedescription,  
                       try_convert(datetime, left(JSON_Value(c.value, '$.startDate'), 23)) as startdate,  
                       try_convert(datetime, left(JSON_Value(c.value, '$.endDate'), 23)) as enddate,  
                       CAST(JSON_Value(p.value, '$.name') as varchar(max)) as milestone,  
                       try_convert(datetime, left(JSON_Value(p.value, '$.eventDate'), 23)) as milstonedate  
                FROM OPENJSON(@JsonArray, '$.phases') as c  
                    OUTER APPLY OPENJSON(c.value, '$.milestones') as p  
  
                ------------------------validate start and end date between program-------------------------    
                --     DECLARE @programStartDate DATETIME      
                -- SELECT TOP 1 @programStartDate = startdate FROM programphasemap WHERE programuid = @programUId and rowstatusuid=@RowStatusActiveUId ORDER BY startdate ASC    
  
                -- DECLARE @programEndDate DATETIME      
                -- SELECT TOP 1 @programEndDate = endDate FROM programphasemap WHERE programuid = @programUId and rowstatusuid=@RowStatusActiveUId ORDER BY endDate DESC    
  
                -- DECLARE @isValidDate1 INT    
                -- SET @isValidDate1 = 0;                    --   SET @Error = dbo.fn_convert_error('422', 'Date should be between the program start and end date')    
                -- IF EXISTS (SELECT 1 FROM @Phase WHERE CONVERT(DATETIME, startdate, 100) < @programStartDate OR CONVERT(DATETIME, enddate, 100) > @programEndDate)    
                --     THROW 50000, @Error, 1;    
  
  
  
                --------------------------------------------------------------------------------    
  
                -- validate start date should be less than end date                     
  
                DECLARE @isValidDate INT = 0;  
                update @Phase  
                set validdate = CASE  
                                    WHEN CAST(startdate AS DATETIME) > CAST(enddate AS DATETIME) THEN  
                                        0  
                                    ELSE  
                                        1  
                                end  
                FROM @Phase;  
                select @isValidDate = count(validdate)  
                from @Phase  
                where validdate = 0  
                set @Error = dbo.fn_convert_error('422', ' Start date should be less than end date')  
                IF @isValidDate >= 1  
                    THROW 50000, @Error, 1;  
  
                DECLARE @MyPhaseIds table  
                (  
                    [ProgramPhaseUID] [uniqueidentifier],  
                    [ID] [int],  
                    PhaseDescription NVARCHAR(MAX),  
                    startdate datetime,  
                    enddate datetime  
                );  
                DECLARE @MyTableVar table  
                (  
                    [ProjectPhaseUID] [uniqueidentifier],  
                    [ProjectPhaseId] [int],  
                    milestone NVARCHAR(MAX),  
                    milestonedate datetime  
                );  
  
  
                MERGE ProjectPhaseMap  
                USING  
                (select distinct phaseDescription, startdate, enddate from @Phase) AS J  
                ON 1 = 0 -- Always INSERT        
                WHEN NOT MATCHED THEN  
                    INSERT  
                    (  
                        PhaseDescription,  
                        StartDate,  
                        EndDate,  
                        ProjectUId,  
                        CreatedBy,  
                        ModifiedBy  
                    )  
                    VALUES  
                    (J.phaseDescription, J.startdate, J.enddate, @ProjectUId, @CreatedBy, @CreatedBy)  
                OUTPUT INSERTED.ProjectPhaseUId,  
                       INSERTED.ProjectPhaseId,  
                       J.PhaseDescription,  
                       J.startdate,  
                       J.enddate  
                INTO @MyPhaseIds;  
  
  
                Insert into @MyTableVar  
                select PId.ProgramPhaseUID,  
                       PId.ID,  
                       P.milestone,  
                       P.milstonedate  
                from @Phase P  
                    inner join @MyPhaseIds PId  
                        on P.phaseDescription = PId.PhaseDescription  
                           and P.startdate = PId.startdate  
                           and P.enddate = PId.enddate  
                where P.milestone is not null  
                      and P.milstonedate is not null  
  
  
  
                INSERT INTO ProjectPhaseMilestone  
                (  
                    MilestoneTitle,  
                    ProjectPhaseUId,  
                    MilestoneDate,  
                    CreatedBy,  
                    ModifiedBy  
                )  
                select milestone,  
                       ProjectPhaseUID,  
                       milestonedate,  
                       @CreatedBy,  
                       @CreatedBy  
                from @MyTableVar  
  
  
                IF (  
                   (  
                       SELECT Name  
                       from MasterListItem m  
                           join UserRoleMap u  
                         on m.MasterListItemUId = u.RoleUId  
                       where u.UserInfoUId = @CreatedBy  
                       and u.Rowstatusuid = '00100000-0000-0000-0000-000000000000'
                       and m.Rowstatusuid = '00100000-0000-0000-0000-000000000000'  
                   ) = 'Project Editor'  
                   )  
                BEGIN  
                    Insert into UserProjectMap  
                    (  
                        UserRoleMapUId,  
                        ProjectUId,  
                        CreatedBy,  
                        ModifiedBy,  
                        [View],  
                        [Create]  
                    )  
                    Values  
                    (  
                        (  
                            select UserRoleMapUId from UserRoleMap where UserInfoUId = @CreatedBy  
                             and Rowstatusuid = '00100000-0000-0000-0000-000000000000'  
                        ),  
                        @ProjectUId,  
                        @CreatedBy,  
                        @CreatedBy,  
                        1,  
                        1  
                    )  
                END  
  
                SELECT TRY_CAST(  
                       (  
                           SELECT @ProjectId AS projectId,  
                                  @Name AS name,  
                                  @ProjectUId as projectUId,  
                                  1 AS OutputCode  
                           FOR JSON PATH  
                       ) AS VARCHAR(MAX)) AS Output_JSON  
  
  
                -- Commit the transaction.        
                commit TRANSACTION  
            END  
            ELSE  
            BEGIN  
                -- If the project already exists, roll back the transaction.        
                ROLLBACK TRANSACTION  
                -- Return a JSON response indicating that the project is already in the database.        
  
                set @Error = dbo.fn_convert_error('409', ' Project already present in DB')  
                select (dbo.fn_error_handler(50000, @Error)) as Error  
            END  
        END  
        ELSE  
        BEGIN  
            -- If the program does not exists, roll back the transaction.        
            ROLLBACK TRANSACTION  
            -- Return a JSON response indicating that the program is not in the database.        
  
            set @Error = dbo.fn_convert_error('422', 'ProgramId is not valid')  
            select (dbo.fn_error_handler(50000, @Error)) as Error  
        END  
    END TRY  
    BEGIN CATCH  
  
        -- Handle any errors that occur during the execution.        
        -- Roll back the transaction and return an error message.        
        ROLLBACK TRANSACTION  
  
        select (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) as Error  
  
    End CATCH  
END  
GO