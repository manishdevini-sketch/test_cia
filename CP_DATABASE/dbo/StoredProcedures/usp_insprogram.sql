-- =============================================
/*
Procedure:          [usp_insprogram]
Create Date:        2023-11-2
Author:             Reshma Irkar
Description:        This SP will insert
Call by:            Repo - [CP_Admin]
*/

-- =============================================

/*
*****************************************************************************************************************  
SUMMARY OF CHANGES  
Date(yyyy-mm-dd)    Author              Comments  
------------------- ------------------- -------------------------------------------------------------------------  
2023-02-28			Rohit Mankame		US11696 implementation for key changes
2023-04-15			Roopa Nagappa		US13337 Categorization Of Programs
2023-04-17  		Roopa Nagappa		US13882 bug fix, error code for program already exist
2023-04-29  		Roopa Nagappa		US14265 task 14703 Create program api and sp error code fix
2024-07-09      Ramesh BG       US19086 changed logic for fetching start and end date from phases

*****************************************************************************************************************/

/*
exec usp_insprogram @JsonArray = '{
  
  "title": "TestProgram546",
  "description": "testDes",
  "sponsor": "testSponser",
  "leads": "lead1,lead2",
  "programType": "Managed Services Setup",
  "clientId": "0259691A-E2D1-452C-AEC4-30E01400FE7A",
  "createdBy": "69E29A78-7768-4D71-9BC4-1A18B84F294D",
  "phases": [
    {
      "name": "phase1",
      "startDate": "2023-11-10",
      "endDate": "2024-11-10",
      "milestones": [
        {
          "name": "one",
          "eventDate": "2023-11-10"
        }
      ]
    },
    {
      "name": "phase2",
      "startDate": "2023-11-10",
      "endDate": "2024-11-10",
      "milestones": [
        {
          "name": "one",
          "eventDate": "2023-11-10"
        }
      ]
    }
  ]
}'
*/




CREATE PROCEDURE [dbo].[usp_insprogram] (@JsonArray NVARCHAR(MAX))      
AS      
BEGIN      
    -- SET NOCOUNT ON added to prevent extra result sets from      
    -- interfering with SELECT statements.      
    --  SET NOCOUNT ON      
    BEGIN TRY      
        -- Begin a database transaction to ensure data consistency.      
        BEGIN TRANSACTION      
     -- Declare variables to hold extracted data from the JSON input.      
        DECLARE @CreatedBy uniqueidentifier;      
        DECLARE @RowStatusUID uniqueidentifier;      
        DECLARE @ClientUID uniqueidentifier;    
      
        DECLARE @Name NVARCHAR(MAX)      
        DECLARE @Description NVARCHAR(MAX)      
        DECLARE @Sponsor NVARCHAR(MAX)      
        DECLARE @ProgramLead NVARCHAR(MAX)      
		DECLARE @ProgramType NVARCHAR(MAX)      
		DECLARE @StartDate DATETIME          
        DECLARE @EndDate DATETIME          
        DECLARE @Status NVARCHAR(MAX)        
		DECLARE @StatusFinal NVARCHAR(MAX)    
        DECLARE @error VARCHAR(MAX)      
    
      
  -- Extract data from the JSON input.      
        SELECT @Name = JSON_VALUE(@JsonArray, '$.title'),      
               @Description = JSON_VALUE(@JsonArray, '$.description'),      
               @Sponsor = JSON_VALUE(@JsonArray, '$.sponsor'),      
      @ProgramLead = JSON_VALUE(@JsonArray, '$.leads'),      
      @ProgramType= JSON_VALUE(@JsonArray, '$.programType'),      
               @CreatedBy = JSON_VALUE(@JsonArray, '$.createdBy'),      
               @ClientUID = JSON_VALUE(@JSONArray, '$.clientUId'),      
      @Status = JSON_VALUE(@JSONArray,'$.status')
	  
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
    
      
  DECLARE @EndDateOnly DATE = @EndDate      
  DECLARE @TodayDateOnly DATE = GETDATE()                   
      
        SET @StatusFinal = CASE       
            WHEN @Status = 'Draft' THEN 'Draft'      
            ELSE       
                CASE       
                    WHEN @EndDateOnly IS NOT NULL THEN       
                        CASE       
                            WHEN @EndDateOnly < @TodayDateOnly THEN 'Completed'      
       WHEN @EndDateOnly >= @TodayDateOnly THEN 'InProgress'      
                        END      
                    ELSE 'InProgress'      
                END      
        END      
       
    
        DECLARE @ProgramUIDTable table      
        (      
            [ProgramUID] [uniqueidentifier],      
            [ID] [int]      
        );      
      
  -- Check if a program with the same name and client ID already exists.      
        DECLARE @Variable1 INT      
        SET @Variable1 =      
        (      
            SELECT Count(Name)      
            FROM [dbo].[Program]      
            Where Name = @Name      
                  and ClientUId = @ClientUID      
        )      
      
  -- If the program does not already exist, insert it into the Program table.      
        IF @Variable1 = 0      
        BEGIN      
      
            -- Insert program details into the Program table.      
            INSERT INTO Program      
            (      
                Name,      
                Description,      
                Sponsor,      
                ProgramLead,      
    ProgramType,      
                ClientUId,      
    Status,      
                CreatedBy,      
                CreatedOn,  
    modifiedBy  
            )      
            OUTPUT INSERTED.ProgramUId,      
                   INSERTED.ProgramID      
            into @ProgramUIDTable      
            SELECT @Name,      
                   @Description,      
                   @Sponsor,      
                   @ProgramLead,      
       @ProgramType,      
                   @ClientUID,      
       @StatusFinal,       
                   @CreatedBy,      
                   getdate(),   
       @CreatedBy  
      
      
            -- Retrieve the ProgramUId of the newly inserted program.      
            DECLARE @ProgramUId uniqueidentifier;      
      
            SELECT @ProgramUId = ProgramUId      
            from @ProgramUIDTable      
      
   -- Extract and insert phase and milestone details into the tables.      
            declare @Phase [dbo].[Phase]      
      
      
         
   insert into @Phase (phasedescription,startDate,endDate,milestone,milstonedate)      
   SELECT CAST(JSON_Value(c.value, '$.name') as varchar(max)) as phasedescription,      
     JSON_Value(c.value, '$.startDate') as startDate,      
     JSON_Value(c.value, '$.endDate') as endDate,      
     CAST(JSON_Value(p.value, '$.name') as varchar(max)) as milestone,      
     CAST(JSON_Value(p.value, '$.eventDate') as varchar(max)) as milstonedate      
   FROM OPENJSON(@JsonArray, '$.phases') as c      
    OUTER APPLY OPENJSON(c.value, '$.milestones') as p      
         
      
      
     DECLARE @MyPhaseIds table      
            (      
                [ProgramPhaseUID] [uniqueidentifier],      
                [ID] [int],      
                PhaseDescription NVARCHAR(MAX),      
                startdate datetime ,      
    enddate datetime      
            );      
            DECLARE @MyTableVar table      
            (      
                [ProgramPhaseUID] [uniqueidentifier],      
                [ID] [int],      
                milestone NVARCHAR(MAX),      
                milestonedate datetime      
            );      
      
            MERGE ProgramPhaseMap      
            USING      
            (select distinct phaseDescription,      
                 startdate,      
                 enddate from @Phase) AS J      
            ON 1 = 0 -- Always INSERT      
            WHEN NOT MATCHED THEN      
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
                 @CreatedBy,      
                 GETDATE(),      
                 '00100000-0000-0000-0000-000000000000',      
                 '00000000-0000-0000-0000-000000000000',      
                 @CreatedBy      
                )      
            OUTPUT INSERTED.ProgramPhaseUId,      
                   INSERTED.ProgramPhaseId,      
       J.PhaseDescription ,      
                   J.startdate,      
                   J.enddate      
  INTO @MyPhaseIds;      
        
        
   Insert into @MyTableVar      
   select      
   PID.ProgramPhaseUID ,      
   PID.ID ,      
   P.milestone ,      
   P.milstonedate      
   from @Phase P inner join @MyPhaseIds PId on       
   P.phaseDescription= PId.PhaseDescription and      
   P.startdate =PId.startdate and P.enddate =PId.enddate      
   where P.milestone is not null and P.milstonedate is not null      
      
   INSERT INTO ProgramPhaseMilestone      
   (      
    MilestoneTitle,      
    ProgramPhaseUId,      
    MilestoneDate,      
    CreatedBy,      
    ModifiedBy,      
    RowStatusUId,      
    CorrelationUId      
   )      
   select milestone,      
     ProgramPhaseUID,      
     milestonedate,      
     @CreatedBy,      
     @CreatedBy,      
     '00100000-0000-0000-0000-000000000000',      
     '00000000-0000-0000-0000-000000000000'      
   from @MyTableVar      
      
 IF((SELECT Name from MasterListItem m join UserRoleMap u on m.MasterListItemUId=u.RoleUId      
  where u.UserInfoUId=@CreatedBy       
  and m.RowStatusUId='00100000-0000-0000-0000-000000000000'       
  and u.RowStatusUId='00100000-0000-0000-0000-000000000000')='Program Editor')      
 BEGIN      
  Insert into UserProgramMap (UserRoleMapUId,      
         ProgramUId,      
         CreatedBy,      
         ModifiedBy,      
         [View],      
         [Create])       
        Values (      
        (select UserRoleMapUId from UserRoleMap       
         where UserInfoUId=@CreatedBy       
         and RowStatusUId='00100000-0000-0000-0000-000000000000'),      
        @ProgramUId,      
        @CreatedBy,      
        @CreatedBy,1,1)      
 END      
      
            SELECT TRY_CAST(      
                   (      
                       SELECT 'Program is successfully created!' AS OutputMessage,      
                              @ProgramUId as programId,      
                              1 AS OutputCode      
                       FOR JSON PATH      
                   ) AS VARCHAR(MAX)) AS Output_JSON      
      
      
   -- Commit the transaction.      
            commit TRANSACTION      
        END      
        ELSE      
          BEGIN      
        -- If the program already exists, roll back the transaction.      
              ROLLBACK TRANSACTION      
    -- Return a JSON response indicating that the program is already in the database.                   
                 
           SET @error = dbo.fn_convert_error('409','Program already exist')     
              select (dbo.fn_error_handler(50000, @error)) as error    
          END      
    END TRY      
   BEGIN CATCH      
        -- Handle any errors that occur during the execution.            
        -- Roll back the transaction and return an error message.            
        PRINT 'ROLLBACK'      
        ROLLBACK TRANSACTION      
         select (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) as error    
    END CATCH      
END
GO