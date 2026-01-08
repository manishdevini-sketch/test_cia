-- =============================================                
-- Author:  Reshma Irkar                
-- Create Date: 4/12/2023                
-- Description: Create new communication                
-- =============================================                
/****************************************************************************************************                          
SUMMARY OF CHANGES                          
Date(yyyy-mm-dd)    Author                     Comments                          
------------------- ------------------- ------------------------------------------------------------                          
2024-02-13         Esakiya     Changed channel as enum                    
2024-02-15         Esakiya     Priority and legal contact changed to 'Yes' or 'No'                  
2024-02-26         Ramesh      Removed 'Yes' or 'No' for Priority,legal contact bec it UI will send direct values                  
2024-04-18         Ramesh      Bug fix 12435         
2024-05-24         Ramesh      US-16181 key consistancy             
2024-06-21     Aravind     US-18298 updation of createdby/CreatedOn, modifiedby/modifiedOn fields         
2024-07-15         Aravind     US-20376 Updated error message                       
2024-07-23     Rohit M    US-19527 Allowed all special characters to display in reponse of SP         
2024-07-26     Rohit M     Bug-21669 Updated limit from 50 -> 2000 for content sources         
2024-08-07         Aastha      US:21907- Updated limit of Description and ContentSources from 2000 to max          
2024-09-10        Aravind    Bug:23905- Updated the data type of EngagementLevel from INT to FLOAT.
2025-03-27		Aanchal		User Story 36587: SPs Optimization for Comms (Insert/Update)
***************************************************************************************************                        
 exec usp_comms_insert @JsonArray='{
 "title":"new comms with 2 sgs",
 "description":"desc",
 "owner":"test",
 "approver":"test",
 "contentSources":"new sources..",
 "status":"In Progress",
 "channel":"Site Upload / Posting",
 "content":["Video"],
 "engagementLevel":"56",
 "sender":"test",
 "startDate":"2025-03-01T00:00:00.000Z",
 "endDate":null,
 "level04Ids":["06B572FA-A254-4E29-953D-4F44FDCEEB5C","FD119133-4973-443B-9F36-7184D7DF2548"],
 "priority":"Yes",
 "changeImpactIds":["A0CE4476-6308-4032-AD7A-1A3B6622964A"],
 "workstreamIds":["424B0BBA-E660-434C-AB1F-C047BF91F32D"],
 "internalOrExternal":"Internal",
 "legalContact":"Yes",
 "languageIds":["0965DBDC-465C-4639-B4AB-C5AFCF83958F"],
 "shgallkeys":[{"shg":"06B572FA-A254-4E29-953D-4F44FDCEEB5C","location":["F972AFCF-0D6A-4BD2-9D33-AABCC181FBC4|FC8D3656-610D-47A3-850F-9F3EB53A285B|3D28A4FE-A2B8-4EBC-87E1-51658CCEDB8D"]},{"shg":"FD119133-4973-443B-9F36-7184D7DF2548","location":["65BA016B-B0EE-4153-9515-C8CA9D5F57C5|8F299712-A3D1-478B-99BF-032C77734E2F|2BF3EA7D-54DF-45AA-B484-6CC4C419F5FD","65BA016B-B0EE-4153-9515-C8CA9D5F57C5|8F299712-A3D1-478B-99BF-032C77734E2F|F0677133-028F-4A21-8A7C-CEF73652F925","65BA016B-B0EE-4153-9515-C8CA9D5F57C5|8F299712-A3D1-478B-99BF-032C77734E2F|A3D28EEC-F4FD-43D0-8A52-E4A0DBA0F4EB"]}],
 "createdBy":"AE9B68B1-FE0C-4202-897D-1F072D59AEAF"}',
  @projectId='AF881232-A3A5-4BE1-AB72-C1BCC0145CB8'
              
select * from CommContentTypeMap where CommunicationUId='5CBEC0FD-FDE1-41C8-8ED4-BF89DF577310' and RowStatusUId='00100000-0000-0000-0000-000000000000'              
select * from CommLevel04Map where CommunicationUId='5CBEC0FD-FDE1-41C8-8ED4-BF89DF577310' and RowStatusUId='00100000-0000-0000-0000-000000000000'              
select * from CommCIMap where CommunicationUId='5CBEC0FD-FDE1-41C8-8ED4-BF89DF577310' and RowStatusUId='00100000-0000-0000-0000-000000000000'              
select * from CommLocationMap where CommunicationUId='5CBEC0FD-FDE1-41C8-8ED4-BF89DF577310' and RowStatusUId='00100000-0000-0000-0000-000000000000'              
select * from CommWorkstreamMap where CommunicationUId='5CBEC0FD-FDE1-41C8-8ED4-BF89DF577310' and RowStatusUId='00100000-0000-0000-0000-000000000000'              
select * from CommLanguageMap where CommunicationUId='5CBEC0FD-FDE1-41C8-8ED4-BF89DF577310' and RowStatusUId='00100000-0000-0000-0000-000000000000'              
              
*/          
--                 
CREATE PROCEDURE [dbo].[usp_comms_insert]                          
    (@JsonArray NVARCHAR(max),                          
    @projectId uniqueidentifier)                          
AS                                      
  BEGIN                          
    SET NOCOUNT ON                       
    BEGIN TRY                                      
      -- Begin a database transaction to ensure data consistency.                                      
          BEGIN TRANSACTION                                      
                                      
   -- Declarations for variables                                      
      DECLARE @Title NVARCHAR(240)                                      
      DECLARE @Description NVARCHAR(MAX)                                      
      DECLARE @Status NVARCHAR(50)                                      
   DECLARE @Channel NVARCHAR(50)                                      
   DECLARE @ChannelUId NVARCHAR(50)                                  
      DECLARE @Content NVARCHAR(50)                                      
      DECLARE @ContentSources NVARCHAR(MAX)                                      
      DECLARE @Owner NVARCHAR(MAX)                                      
      DECLARE @StartDate DATETIME                                      
      DECLARE @EndDate DATETIME = NULL                                      
      DECLARE @Frequency NVARCHAR(50) = NULL                                      
      DECLARE @Priority NVARCHAR(50)                                      
      DECLARE @Approver NVARCHAR(MAX) = NULL                                      
      DECLARE @Sender NVARCHAR(240)                                      
      DECLARE @InternalOrExternal NVARCHAR(50) = NULL                                      
      DECLARE @LegalContact NVARCHAR(50) = NULL                                      
      DECLARE @EngagementLevel FLOAT = NULL                                      
      DECLARE @Notes NVARCHAR(240)                                      
   Declare @CreatedBy uniqueidentifier                                      
   Declare @ModifiedBy uniqueidentifier                                     
      -- Output parameters                                      
      DECLARE @CommunicationUID UNIQUEIDENTIFIER                           
      DECLARE @Error NVARCHAR(MAX)        
   DECLARE @shgallkeys NVARCHAR(MAX)    
   DECLARE @RowStatusId NVARCHAR(255) = '00100000-0000-0000-0000-000000000000';     
                                      
      -- Extract data from the JSON input.                                      
                      
                 
  select                 
  @Title = title,                          
    @Description = description,                          
    @Status = status,                          
    @Channel = channel,                          
    @Content = content,                          
    @Owner = owner,                          
    @StartDate = startDate,                          
    @EndDate = endDate,                          
    @Frequency = frequency,                          
    @Priority = priority,                          
    @Approver = approver,                          
    @Sender = sender,                          
    @InternalOrExternal = internalOrExternal,                          
    @LegalContact = legalContact,                          
    @ContentSources = contentSources,                        
    @EngagementLevel = engagementLevel,                          
    @Notes = notes,                          
    @CreatedBy = createdBy,                          
    @ModifiedBy = modifiedBy,    
 @shgallkeys = shgallkeys    
FROM OPENJSON(@JsonArray) WITH                 
(                
    title NVARCHAR(MAX) '$.title',             
    description NVARCHAR(MAX) '$.description',                
    status NVARCHAR(MAX) '$.status',                
    channel NVARCHAR(MAX) '$.channel',                
    content NVARCHAR(MAX) '$.content',                
    owner NVARCHAR(MAX) '$.owner',                
    startDate Datetime '$.startDate',                
    endDate DATEtime '$.endDate',                
    frequency NVARCHAR(MAX) '$.frequency',                
    priority NVARCHAR(MAX) '$.priority',                
    approver NVARCHAR(MAX) '$.approver',                
    sender NVARCHAR(MAX) '$.sender',                
    internalOrExternal NVARCHAR(MAX) '$.internalOrExternal',                
    legalContact NVARCHAR(MAX) '$.legalContact',                
    contentSources NVARCHAR(MAX) '$.contentSources',                
    engagementLevel FLOAT '$.engagementLevel',                
    notes NVARCHAR(MAX) '$.notes',                
    createdBy NVARCHAR(MAX) '$.createdBy',                
    modifiedBy NVARCHAR(MAX) '$.modifiedBy' ,    
 shgallkeys NVARCHAR(MAX) '$.shgallkeys' AS JSON   
)           
          
          
     DECLARE @IsvalidProject INT;                                      
  SET @IsvalidProject = (                             
   SELECT Count(ProjectUId)                          
    FROM [dbo].[Project]                          
    Where ProjectUId = @projectId                          
        and                          
      RowStatusUId= @RowStatusId                          
  )                               
                                                         
  -- If Program exists                                      
  IF @IsvalidProject = 1                                      
  BEGIN                          
        IF NOT EXISTS(                                
  SELECT 1                          
        FROM [dbo].[Communication]                          
        Where Title = @Title and ProjectUId = @projectId                     
  and StartDate = @StartDate and RowStatusUId= @RowStatusId                                     
 )                                
   BEGIN                          
            Select @ChannelUId = mli.MasterListItemUId                          
            FROM MasterListItem mli                          
                INNER JOIN MasterList ml on ml.MasterListUId = mli.MasterListUId                          
            WHERE mli.Name = @channel and ml.Name = 'Channel'                          
                and mli.RowStatusUId= @RowStatusId AND                          
                ml.RowStatusUId= @RowStatusId;         
        
        
                  --getting client UID for given project                                      
                Declare @clientid uniqueidentifier                          
                Select @clientid = Pr.ClientUId                          
                from Project P                          
                    join Program Pr on P.ProgramUId = Pr.ProgramUId                          
                where P.ProjectUId=@projectId                          
                    and P.RowStatusUId= @RowStatusId and                          
                    Pr.RowStatusUId= @RowStatusId    
                          
            DECLARE @CommunicationUIDTable TABLE                                      
     (                          
                [communicationuid] [UNIQUEIDENTIFIER],                          
                [id] [INT]                                      
     );                          
                          
                          
            ---check for invalid content        
            set @Error = dbo.fn_convert_error('422','Content is not valid')                          
            if not  exists (SELECT 1                          
            FROM OPENJSON(@JsonArray, '$.content'))                                      
      throw 50000, @Error, 1;                          
                          
                          
            -- Insert data into the communication table                                      
            INSERT INTO communication                          
                (title,                          
                description,                          
                status,                          
              channeluid,                          
                startdate,                          
                enddate,                          
                priority,                          
                frequency,                          
          owner,                          
                approver,                          
                sender,                          
                legalcontact,                          
         internalorexternal,                          
                contentsources,                          
                engagementlevel,                          
                notes,                          
                ProjectUId,                          
                CreatedBy,                          
                ModifiedBy)                          
            output      inserted.communicationuid,                                 
         inserted.communicationid                                      
      INTO @CommunicationUIDTable                          
            SELECT @Title,                          
                @Description,                          
                @Status,                          
                @ChannelUId,                          
                @StartDate,                          
                @EndDate,                          
                @Priority,                
                @Frequency,                          
                @Owner,                          
                @Approver,                          
                @Sender,                          
                @LegalContact,                          
                @InternalOrExternal,                          
                @ContentSources,                          
                @EngagementLevel,                          
                @Notes,                          
                @projectId,                          
                @CreatedBy,                          
                @CreatedBy                          
                          
                          
            DECLARE @CommUId UNIQUEIDENTIFIER;                          
                          
            SELECT @CommUId = communicationuid                          
          FROM @CommunicationUIDTable                          
                          
                          
            --Check changeImpactsID's valid or not                                      
            DECLARE @IsvalidChangeImpacts INT;                          
            SELECT @IsValidChangeImpacts = COUNT(*)                          
            FROM [dbo].[ChangeImpact]                          
            WHERE ChangeImpactUId IN (                                      
     SELECT value AS ChangeImpactUId                          
                FROM OPENJSON(@JsonArray, '$.changeImpactIds')                                      
     ) and RowStatusUId= @RowStatusId                      
  and ProjectUId = @projectId ;                          
            -- If all ChangeImpacts are valid                             
     set @Error = dbo.fn_convert_error('422','ChangeImpact is not valid')                          
            IF @IsValidChangeImpacts = (SELECT COUNT(*)                          
            FROM OPENJSON(@JsonArray, '$.changeImpactIds'))                                      
    BEGIN                          
                DECLARE @ChangeImpactUIdTable TABLE                                      
     (                          
                    [changeimpactuid] [UNIQUEIDENTIFIER]                                      
     )                          
                          
                INSERT INTO @ChangeImpactUIdTable                          
                SELECT value AS ChangeImpactUId                          
                FROM Openjson(@JsonArray, '$.changeImpactIds')                          
                          
                MERGE commcimap                                      
    using (SELECT *                          
                FROM @ChangeImpactUIdTable) AS ci                                      
      ON 1 = 0 -- Always INSERT                                      
      WHEN NOT matched THEN                          
     INSERT ( communicationuid,                                      
        changeimpactuid,createdby,modifiedby )                                      
     VALUES ( @CommUId,                              
        ci.changeimpactuid, @CreatedBy, @CreatedBy );                          
            END                                      
    ELSE                                        
     THROW 50000, @Error, 1;                          
                          
            --Check stakeholderID's valid or not                                      
                      
DECLARE @IsvalidStakeholderIDs INT;                          
            SELECT @IsvalidStakeholderIDs = COUNT(*)                          
            FROM [dbo].[ProjectLevel04Map]                          
            WHERE ProjectUId = @projectId and Level04UId IN (                                      
       SELECT value AS Level04UId                          
                FROM OPENJSON(@JsonArray, '$.level04Ids')                                      
      ) and RowStatusUId = @RowStatusId;                          
            set @Error = dbo.fn_convert_error('422','Level04 is not valid')                          
                          
            print @IsvalidStakeholderIDs                          
                   
            if @IsvalidStakeholderIDs !=  (SELECT count(value) AS Level04UId                          
            FROM Openjson(@JsonArray, '$.level04Ids'))                          
            Throw 50000, @Error,1      
       
   ----------------------------------START LOCATION NEW APPROACH------------------------------------------------------    
      
   DECLARE @LowestLocation INT;                  
               
         SELECT @LowestLocation = max(Level) from LocationHierarchy L1  where L1.ClientUId = @clientid               
         and L1.RowStatusUId = @RowStatusId          
            
         DECLARE @ShgLocJSON table(Communicationid UNIQUEIDENTIFIER, Title NVarchar(MAX), shglocjson NVARCHAR(MAX));                    
         Insert into @ShgLocJSON (Communicationid, title, shglocjson)                    
         Select @CommUId, @Title, @shgallkeys                    
      
  DECLARE @StakeholderLocations TABLE (                     
   CommsUId UNIQUEIDENTIFIER,                    
   Title NVARCHAR(MAX),                    
   ShgId UNIQUEIDENTIFIER,                      
   Location1Id UNIQUEIDENTIFIER,        
   Location2Id UNIQUEIDENTIFIER,        
   Location3Id UNIQUEIDENTIFIER        
 );       
      
   Insert into @StakeholderLocations(CommsUId,Title ,ShgId, Location1Id,Location2Id,Location3Id)                      
   Select c.communicationid, c.title, Shglocs.shg,          
   CASE       
        WHEN @LowestLocation = 3 THEN TRY_CAST(PARSENAME(REPLACE(locations.value, '|', '.'), 3) AS UNIQUEIDENTIFIER)      
        WHEN @LowestLocation = 2 THEN TRY_CAST(PARSENAME(REPLACE(locations.value, '|', '.'), 2) AS UNIQUEIDENTIFIER)      
        WHEN @LowestLocation = 1 THEN TRY_CAST(PARSENAME(REPLACE(locations.value, '|', '.'), 1) AS UNIQUEIDENTIFIER)      
        ELSE NULL      
    END AS Location1Id,      
    CASE       
        WHEN @LowestLocation = 3 THEN TRY_CAST(PARSENAME(REPLACE(locations.value, '|', '.'), 2) AS UNIQUEIDENTIFIER)      
        WHEN @LowestLocation = 2 THEN TRY_CAST(PARSENAME(REPLACE(locations.value, '|', '.'), 1) AS UNIQUEIDENTIFIER)      
  ELSE NULL      
    END AS Location2Id,      
    CASE       
        WHEN @LowestLocation = 3 THEN TRY_CAST(PARSENAME(REPLACE(locations.value, '|', '.'), 1) AS UNIQUEIDENTIFIER)      
        ELSE NULL      
    END AS Location3Id      
      
   from @ShgLocJSON c                  
   CROSS APPLY OpenJson(c.ShgLocJSON)                    
   With                     
   ( shg UNIQUEIDENTIFIER,                    
   location Nvarchar(max) AS JSON                    
   ) AS Shglocs                    
   CROSS APPLY OpenJson(ShgLocs.location) AS locations     
     
                          
            -- If all Stakeholders are valid                                      
            IF  @IsvalidStakeholderIDs>0                                      
    BEGIN                          
                DECLARE @Level04MapUIdTable TABLE                                      
     (                          
                    [level04uid] [UNIQUEIDENTIFIER]                  
     )                    
                INSERT INTO @Level04MapUIdTable                          
                SELECT value AS Level04UId                          
                FROM Openjson(@JsonArray, '$.level04Ids')                          
                MERGE commlevel04map                                      
      using (SELECT *                          
                FROM @Level04MapUIdTable) AS lm                                      
      ON 1 = 0 -- Always INSERT                                      
      WHEN NOT matched THEN                                      
     INSERT ( communicationuid,                                      
        level04uid,createdby,modifiedby )                                      
     VALUES ( @CommUId,                                      
        lm.level04uid,@CreatedBy, @CreatedBy );                          
            END                        
    ELSE                                        
     THROW 50000, @Error, 1;                          
                          
            print @IsvalidStakeholderIDs                          
            --Check workstreamID's valid or not                                      
            DECLARE @IsvalidWorkstreamIDs INT;                          
            SELECT @IsvalidWorkstreamIDs = COUNT(distinct ProjectWorkStreamMapUId)                          
            FROM [dbo].[ProjectWorkStreamMap]                          
            WHERE ProjectWorkStreamMapUId IN (                                      
      SELECT value AS WorkstreamUId                          
                FROM OPENJSON(@JsonArray, '$.workstreamIds')                                      
    ) and ProjectUId = @projectId and                          
                RowStatusUId= @RowStatusId;                          
                          
            -- If all workstreams are valid                           
            set @Error = dbo.fn_convert_error('422','Workstream is not valid')                          
            IF @IsvalidWorkstreamIDs = (SELECT COUNT(*)                          
            FROM OPENJSON(@JsonArray, '$.workstreamIds'))                                      
          BEGIN                          
                print @IsvalidWorkstreamIDs                          
                DECLARE @WorkstreamMapTable TABLE                                      
     (                          
                    [workstreamuid] [UNIQUEIDENTIFIER]                                      
     )                          
                          
                INSERT INTO @WorkstreamMapTable                          
                SELECT value AS WorkstreamUId                          
                FROM Openjson(@JsonArray, '$.workstreamIds')                          
                          
     MERGE commworkstreammap                                      
      using (SELECT *                          
 FROM @WorkstreamMapTable) AS ws                                      
      ON 1 = 0 -- Always INSERT                                      
      WHEN NOT matched THEN                                      
     INSERT ( communicationuid,                                      
        workstreamuid, createdby,modifiedby )                                      
     VALUES ( @CommUId,          
        ws.workstreamuid, @CreatedBy, @CreatedBy );                          
                          
            END                                      
    ELSE                                        
     THROW 50000, @Error, 1;                          
                          
            -- Table for content type UID                                      
            DECLARE @CommContentTypeMapUIdTable TABLE                                      
     (                          
                [contenttypeuid] [UNIQUEIDENTIFIER]                              
     )                         
                          
            INSERT INTO @CommContentTypeMapUIdTable                          
            SELECT                          
                --MLItem.Name,                                      
                MLItem.masterlistitemuid                          
            FROM masterlistitem AS MLItem                          
                INNER JOIN masterlist AS ML                          
                ON MLItem.masterlistuid = ML.masterlistuid                          
            WHERE  ML.[name] = 'ContentType'                          
                AND MLItem.[name] IN (                                      
             SELECT value                          
                FROM OPENJSON(@JsonArray, '$.content')                                      
           )                          
                and ML.RowStatusUId= @RowStatusId    
                and MLItem.RowStatusUId= @RowStatusId    
            ;                          
                          
            MERGE commcontenttypemap                                      
      using (SELECT *                          
            FROM @CommContentTypeMapUIdTable) AS cc                                      
      ON 1 = 0 -- Always INSERT                                      
      WHEN NOT matched THEN                                      
     INSERT ( communicationuid,                                      
        contenttypeuid,createdby,modifiedby )                                      
     VALUES ( @CommUId,                                      
        cc.contenttypeuid, @CreatedBy, @CreatedBy );                       
                        
            --Checking whether language is valid                                      
            DECLARE @IsvalidLanguageIDs INT;                          
            SELECT @IsvalidLanguageIDs = COUNT(*)                          
            FROM [dbo].[ClientLanguageMap]                          
    WHERE ClientLanguageMapUId IN (                                      
      SELECT value AS ClientLanguageMapUId                          
                FROM OPENJSON(@JsonArray, '$.languageIds')                                      
           ) and RowStatusUId= @RowStatusId    
           and ClientUId = @clientid ;                          
            set @Error = dbo.fn_convert_error('422','Language is not valid')                          
            IF @IsvalidLanguageIDs = (SELECT COUNT(*)                          
            FROM OPENJSON(@JsonArray, '$.languageIds'))                                      
          BEGIN                          
             
     -- Table for language map UID                                      
                DECLARE @CommLanguageMapUIdTable TABLE                                      
      (                          
                    [clientlanguagemapuid] [UNIQUEIDENTIFIER]                                      
      )                          
                          
                INSERT INTO @CommLanguageMapUIdTable                          
                SELECT value AS ClientLanguageMapUId                          
                FROM Openjson(@JsonArray, '$.languageIds')                          
                          
                MERGE commlanguagemap                                      
       using (select CLtemp.ClientLanguageMapUId                          
                from @CommLanguageMapUIdTable CLtemp inner join ClientLanguageMap ClientL                          
                    on CLtemp.ClientLanguageMapUId = ClientL.ClientLanguageMapUId                          
                where ClientL.ClientUId =  @clientid) as cl                                      
       ON 1 = 0 -- Always INSERT                                      
       WHEN NOT matched THEN                                      
      INSERT ( communicationuid,                                      
         ClientLanguageMapUId, createdby,modifiedby )                                      
      VALUES ( @CommUId,                                      
         cl.ClientLanguageMapUId,@CreatedBy, @CreatedBy );                          
                          
            END                                      
    ELSE                                        
     THROW 50000, @Error, 1;                          
                          
            -- Table for location mapping for CommLocationMap   
       
                      BEGIN    
                            INSERT INTO CommLocationMap                          
                                (CommunicationUId,Location1UId,Location2UId,Location3UId,Level04UId,CommLevel04MapUId, CreatedBy, ModifiedBy)                          
 select  l1.CommsUId,l1.Location1Id,l1.location2Id,l1.location3ID,l1.ShgId,cl.commlevel04mapuid, @CreatedBy, @CreatedBy                          
                         FROM @StakeholderLocations l1                           
                                INNER JOIN Communication  c       WITH (NOLOCK)                                               
                    ON c.CommunicationUId = l1.CommsUId AND c.RowStatusUid = @RowStatusId      
                    INNER JOIN CommLevel04Map cl      
      ON cl.Level04UId = l1.ShgId      
     AND cl.CommunicationUId = l1.CommsUId      
     AND cl.RowStatusUId = @RowStatusId;                                                                                                 
                        END                                  
          
  SELECT 'Communication ' + @Title + ' is successfully created !' AS OutputMessage,                          
                    @CommUId AS id,                          
                    1 AS OutputCode                          
          
  COMMIT TRANSACTION                          
        END                                      
   ELSE                                      
     BEGIN                          
            ROLLBACK TRANSACTION                          
          
            set @Error = dbo.fn_convert_error('409','Communication already exists')                          
            select (dbo.fn_error_handler(50000,@Error)) as Error                          
        END                          
    END                                      
  ELSE                                      
    BEGIN                          
        ROLLBACK TRANSACTION                          
        set @Error = dbo.fn_convert_error('422','Project is not valid')                          
        select (dbo.fn_error_handler(50000,@Error)) as Error                          
      
    END                                  
          END TRY                                      
          BEGIN CATCH                            
-- If an error occurred, rollback the transaction.                                      
              ROLLBACK TRANSACTION                                      
      -- Return a JSON response indicating that the communication is already in the database.                                      
            select (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) as Error                                      
                                         
                                      
          END CATCH                          
END