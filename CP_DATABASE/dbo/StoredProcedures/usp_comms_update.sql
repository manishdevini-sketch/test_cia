    
    
    
/****************************************************************************************************        
SUMMARY OF CHANGES        
Date(yyyy-mm-dd)    Author                     Comments        
------------------- ------------------- ------------------------------------------------------------        
2023-12-01         Aravind                Created SP for updating in the communication and its mapping tables         
2024-01-24         Ajay Ghanshala         Table CommLevel04Location is replaced with CommLocationMap         
2024-02-12         Esakiya                10936 Bug fix         
2024-02-15         Esakiya                Priority and legal contact changed to 'Yes' or 'No'         
2024-02-16         Esakiya                Fix for issue - Approver,legal contact,sender,engagement level,content resources fields are not updating        
2024-02-26         Ramesh                 Removed 'Yes' or 'No' for Priority,legal contact bec it UI will send direct values      
2024-05-24         Ramesh                 US-16181 key consistancy      
2024-06-21    Aravind                US-18298 updation of createdby/CreatedOn, modifiedby/modifiedOn fields     
2024-07-23         Rohit M      US-19527 Allowed all special characters to display in reponse of SP     
2024-08-07         Aastha                 US:21907- Updated limit of Description and ContentSources from 2000 to max       
2024-09-10        Aravind               Bug:23905- Updated the data type of EngagementLevel from INT to FLOAT.         
2025-03-27		  Aanchal				User Story 36587: SPs Optimization for Comms (Insert/Update)
***************************************************************************************************/     
    
/*    
exec usp_comms_update @inputjson='{
"title":"new comms with 2 sgs_TestUpdate",
"description":"TestUpdate",
"owner":"test",
"approver":"test",
"contentSources":"new sources..",
"status":"In Progress",
"channel":"Site Upload / Posting",
"content":["Video"],
"engagementLevel":"56",
"sender":"test",
"startDate":"2025-03-25T00:00:00.000Z",
"endDate":null,
"level04Ids":["FD119133-4973-443B-9F36-7184D7DF2548"],
"priority":"Yes",
"changeImpactIds":["A0CE4476-6308-4032-AD7A-1A3B6622964A"],
"workstreamIds":["424B0BBA-E660-434C-AB1F-C047BF91F32D"],
"internalOrExternal":"Internal",
"legalContact":"Yes",
"languageIds":["0965DBDC-465C-4639-B4AB-C5AFCF83958F"],
"shgallkeys":[{"shg":"FD119133-4973-443B-9F36-7184D7DF2548","location":["65BA016B-B0EE-4153-9515-C8CA9D5F57C5|8F299712-A3D1-478B-99BF-032C77734E2F|2BF3EA7D-54DF-45AA-B484-6CC4C419F5FD","65BA016B-B0EE-4153-9515-C8CA9D5F57C5|8F299712-A3D1-478B-99BF-032C77734E2F|F0677133-028F-4A21-8A7C-CEF73652F925","65BA016B-B0EE-4153-9515-C8CA9D5F57C5|8F299712-A3D1-478B-99BF-032C77734E2F|A3D28EEC-F4FD-43D0-8A52-E4A0DBA0F4EB"]}],
"modifiedBy":"AE9B68B1-FE0C-4202-897D-1F072D59AEAF"}',
 @projectId='AF881232-A3A5-4BE1-AB72-C1BCC0145CB8', 
@communicationId = 'FED57896-114F-48B1-9A1D-047FED042938'
*/    
    
CREATE procedure [dbo].[usp_comms_update] (@inputjson NVARCHAR(max), @communicationId uniqueidentifier, @projectId uniqueidentifier)                            
As                            
BEGIN                            
BEGIN TRY                             
   BEGIN TRANSACTION;                            
                            
    DECLARE @Title NVARCHAR(240)                            
 DECLARE @Description NVARCHAR(MAX)                            
 DECLARE @Status NVARCHAR(50)                            
 DECLARE @ChannelUId NVARCHAR(50)                            
 DECLARE @Content NVARCHAR(MAX)                            
 DECLARE @Channel NVARCHAR(50)                            
 DECLARE @ContentSources NVARCHAR(MAX)                            
 DECLARE @Owner NVARCHAR(MAX)                            
 DECLARE @StartDate DATETIME           
 DECLARE @EndDate DATETIME                             
 DECLARE @Frequency NVARCHAR(50)                            
 DECLARE @StakeholderGroups NVARCHAR(MAX)                            
 DECLARE @ChangeImpacts NVARCHAR(MAX)                       
 DECLARE @Priority NVARCHAR(50)                            
 DECLARE @Approver NVARCHAR(MAX)                            
 DECLARE @Sender NVARCHAR(240)               
 DECLARE @Workstreams NVARCHAR(MAX)                             
 DECLARE @InternalOrExternal NVARCHAR(50)                              
 DECLARE @LegalContact NVARCHAR(50)                             
 DECLARE @Languages NVARCHAR(MAX)                             
 DECLARE @EngagementLevel FLOAT                            
 DECLARE @ContentTypeUID uniqueidentifier                            
 Declare @ModifiedBy uniqueidentifier                            
 Declare @approverList NVARCHAR(max)   
 DECLARE @shgallkeys NVARCHAR(MAX)  
DECLARE @RowStatusId NVARCHAR(255) = '00100000-0000-0000-0000-000000000000';   
DECLARE @inActive NVARCHAR(255) = '00200000-0000-0000-0000-000000000000';   
                         
 DECLARE @TempChangeImpact TABLE                            
 (                            
  CommunicationUID uniqueidentifier,                            
  ChangeImpactUID uniqueidentifier,                            
  title nvarchar(MAX),                            
  ClientLanguageMapUId uniqueidentifier,                            
  Level04UId uniqueidentifier                            
 );                            
 DECLARE @TempLanguage TABLE                            
 (                            
  CommunicationUID uniqueidentifier,                            
  ClientLanguageMapUId uniqueidentifier                            
 );                            
 DECLARE @TempSHG TABLE                            
 (                            
  CommunicationUID uniqueidentifier,                            
  Level04UId uniqueidentifier                            
 );                            
 DECLARE @TempWorkstream TABLE                            
 (                            
  CommunicationUID uniqueidentifier,                            
  WorkstreamUId uniqueidentifier                            
 );                            
 DECLARE @TempCommContentType TABLE                            
 (                            
  CommunicationUID uniqueidentifier,                            
  ContentTypeUID uniqueidentifier                            
 );                            
                            
    -- Parse  inputJSON                            
 select             
  @Title = title,                            
    @Description = description,                            
    @Status = status,                            
    @StartDate = startDate,                            
    @EndDate = endDate,                            
    @Priority = priority,                            
    @Frequency = frequency,                            
    @Owner = owner,                            
    @channel = channel,                            
    @content = content,                            
    @Approver = approver,                            
    @Sender = sender,                            
    @ChangeImpacts = changeImpacts,                            
    @Workstreams = workstreams,                            
    @InternalOrExternal = internalOrExternal,                            
    @LegalContact = legalContact,                            
    @Languages = languageIds,                            
    @ContentSources = contentSources,                            
    @EngagementLevel =engagementLevel,                            
    @StakeholderGroups = level04Ids,                            
    @ModifiedBy = modifiedBy,  
 @shgallkeys = shgallkeys  
 FROM OPENJSON(@inputjson) WITH (            
 title NVARCHAR(MAX) '$.title',            
    description NVARCHAR(MAX) '$.description',            
    status NVARCHAR(MAX) '$.status',            
    channel NVARCHAR(MAX) '$.channel',            
    content NVARCHAR(MAX) '$.content',            
    owner NVARCHAR(MAX) '$.owner',            
    startDate DateTIME '$.startDate',            
    endDate DATETIME '$.endDate',            
   frequency NVARCHAR(MAX) '$.frequency',            
    priority NVARCHAR(MAX) '$.priority',            
    approver NVARCHAR(MAX) '$.approver',            
    sender NVARCHAR(MAX) '$.sender',            
    internalOrExternal NVARCHAR(MAX) '$.internalOrExternal',            
 changeImpacts NVARCHAR(MAX) '$.changeImpactIds',            
    legalContact NVARCHAR(MAX) '$.legalContact',            
    contentSources NVARCHAR(MAX) '$.contentSources',           
    engagementLevel FLOAT '$.engagementLevel',            
    modifiedBy NVARCHAR(MAX) '$.modifiedBy',            
 workstreams NVARCHAR(MAX) '$.workstreamIds',            
 level04Ids NVARCHAR(MAX) '$.level04Ids',            
 languageIds NVARCHAR(MAX) '$.languageIds',  
 shgallkeys NVARCHAR(MAX) '$.shgallkeys' AS JSON     
 )            
                                              
   --check                    
    DECLARE @Error NVARCHAR(MAX)                            
                            
        SET @Error = dbo.fn_convert_error('422','Title is not valid')                    
        IF @Title=''                            
    throw 50000, @Error , 1;                  
                
        SET @Error = dbo.fn_convert_error('422','Project is not valid')                    
       IF EXISTS (                   
     SELECT 1                            
    FROM Project                            
    WHERE ProjectUId = @projectId                            
     and RowStatusUId= @RowStatusId  
  )                            
     BEGIN                     
    SET @Error = dbo.fn_convert_error('403','Forbidden.')                         
   IF EXISTS                            
   (                            
         SELECT 1                            
   FROM communication                            
   WHERE CommunicationUID = @communicationId and projectuid = @projectId                     
   and RowStatusUId= @RowStatusId  
   )                            
   BEGIN                            
                                            
SET @Error = dbo.fn_convert_error('409','Communication already exists')                          
 IF NOT EXISTS(                      
  SELECT 1                         
  FROM [dbo].[Communication]                            
  Where Title = @Title and CommunicationUId != @communicationId and StartDate = @StartDate and                     
  ProjectUId = @projectId and RowStatusUId= @RowStatusId  
 )                      
    BEGIN                            
           Select @ChannelUId = mli.MasterListItemUId                            
     FROM MasterListItem mli                            
     INNER JOIN MasterList ml on ml.MasterListUId = mli.MasterListUId                             
     WHERE mli.Name = @channel and ml.Name = 'Channel'                    
     and Ml.RowStatusUId= @RowStatusId AND                    
     mli.RowStatusUId= @RowStatusId;                            
                          
     -- Update the 'communication' table                            
     UPDATE communication                            
     SET Title = ISNULL(@Title, Title),                            
      Description = ISNULL(@Description, Description),                            
      Status = ISNULL(@Status, Status),                            
      StartDate = ISNULL(@StartDate, StartDate),                            
      EndDate = CASE                         
   WHEN (SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] ='endDate')=1 THEN @EndDate                         
   WHEN endDate IS NULL THEN NULL                        
   else EndDate end ,                           
      Priority = ISNULL(@Priority, Priority),                            
      Frequency = CASE                         
   WHEN (SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] ='frequency')=1 THEN @Frequency                         
   WHEN frequency IS NULL THEN NULL                        
   else Frequency end,                             
      Owner = CASE                 
           WHEN (SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] ='owner') = 1 THEN @Owner                         
   WHEN owner IS NULL THEN NULL                         
           ELSE Owner                         
       END,                           
   Approver = CASE                         
   WHEN (SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] ='approver')=1  THEN @Approver                        
   WHEN approver IS NULL THEN NULL                        
   else Approver                         
  end,                        
   Sender = ISNULL(@Sender,Sender),                          
   LegalContact = CASE                         
  WHEN (SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] ='legalContact')=1 THEN @LegalContact                         
  WHEN legalContact IS NULL THEN NULL                        
  else LegalContact end,                          
   InternalOrExternal = CASE                         
   WHEN (SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] ='internalOrExternal')=1 THEN @InternalOrExternal                         
   WHEN internalOrExternal IS NULL THEN NULL                        
   else InternalOrExternal end,                          
   ContentSources =CASE                         
   WHEN (SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] ='contentSources')=1 THEN @ContentSources                        
   WHEN contentSources IS NULL THEN NULL                        
   else ContentSources end,                          
   EngagementLevel = CASE                         
   WHEN (SELECT 1 FROM OPENJSON(@inputjson) WHERE [key] ='engagementLevel')=1 THEN @EngagementLevel                         
   WHEN engagementLevel IS NULL THEN NULL                        
   else EngagementLevel end,                          
  ChannelUId = ISNULL(@ChannelUId, ChannelUId),                            
      ModifiedBy = @ModifiedBy,                            
      ModifiedOn = GETDATE()                            
     WHERE CommunicationUID = @communicationId;                           
                            
                            
  ----------------------------------------------------------------------------------------------------------                            
     --Check changeImpactsID's valid or not                            
     DECLARE @IsvalidChangeImpacts INT;                            
                            
     SELECT @IsValidChangeImpacts = COUNT(*)         
      FROM [dbo].[ChangeImpact]                             
      WHERE ChangeImpactUId IN (                            
       SELECT value AS ChangeImpactUId                            
       FROM OPENJSON(@inputjson, '$.changeImpactIds')                            
      ) and ProjectUId = @projectId                    
      and RowStatusUid = @RowStatusId ;                         
                           
 IF JSON_VALUE(@inputjson, '$.changeImpactIds') IS NULL                        
 BEGIN                        
  UPDATE CommCIMap                            
        SET RowStatusUid = @inActive,              
  ModifiedBy=@ModifiedBy,              
  ModifiedOn=GETDATE()              
  WHERE CommunicationUId = @communicationId and                        
   RowStatusUid = @RowStatusId                        
 END                        
                        
     SET @Error = dbo.fn_convert_error('422','ChangeImpact is not valid')                        
     IF @IsValidChangeImpacts = (SELECT COUNT(*) FROM OPENJSON(@inputjson, '$.changeImpactIds'))                            
     BEGIN                            
      INSERT INTO @TempChangeImpact                            
      (                            
       CommunicationUID,                            
       ChangeImpactUID                            
      )                        
      SELECT @communicationId,                            
          x.[value] CI                            
      FROM OPENJSON(@inputjson, '$.changeImpactIds') x                            
                            
        UPDATE CommCIMap                            
        SET RowStatusUid = @inActive,              
  ModifiedBy=@ModifiedBy,              
  ModifiedOn=GETDATE()              
        FROM CommCIMap ccm                            
       INNER JOIN @TempChangeImpact t1                            
        ON t1.CommunicationUId = ccm.CommunicationUId                            
        WHERE ccm.RowStatusUid = @RowStatusId  
                            
      INSERT INTO CommCIMap                            
       (                            
        CommunicationUId,                            
        ChangeImpactUId,              
  CreatedBy,ModifiedBy              
       )                            
       SELECT C.CommunicationUId,                            
           C.ChangeImpactUId, @ModifiedBy,@ModifiedBy                            
       FROM @TempChangeImpact C                            
     END                            
     ELSE                              
      THROW 50000, @Error, 1;                            
  -------------------------------------------------------------------------------------------------                            
 DECLARE @ContentTypeTable TABLE (Name NVARCHAR(255));                          
    INSERT INTO @ContentTypeTable (Name)                          
    SELECT value                          
    FROM OPENJSON(@inputjson, '$.content') ;                          
                          
 DECLARE @ContentTypeIdsTable TABLE (ContentTypeUId NVARCHAR(255));                          
 INSERT INTO @ContentTypeIdsTable SELECT MasterListItemUId                          
   FROM MasterListItem mli                            
     INNER JOIN MasterList ml on ml.MasterListUId = mli.MasterListUId                            
  where ml.Name = 'ContentType' and mli.Name in (select  Name from @ContentTypeTable)                          
   and ml.RowStatusUid = @RowStatusId AND                    
   mli.RowStatusUid = @RowStatusId  
     --update CommContentTypeMap                            
      INSERT INTO @TempCommContentType                            
      (                            
       CommunicationUID,                            
   ContentTypeUID                            
      )                            
     SELECT @communicationId,                            
          C.ContentTypeUId                            
       FROM @ContentTypeIdsTable C                           
                            
     UPDATE CommContentTypeMap                            
        SET RowStatusUid = @inActive,              
  ModifiedBy=@ModifiedBy,              
  ModifiedOn=GETDATE()              
        FROM CommContentTypeMap ccm                           
       INNER JOIN @TempCommContentType t1                            
        ON t1.CommunicationUId = ccm.CommunicationUId                            
        WHERE ccm.RowStatusUid = @RowStatusId  
                            
     INSERT INTO CommContentTypeMap                            
       (         
        CommunicationUId,                            
        ContentTypeUId,CreatedBy,ModifiedBy                            
       )                            
       SELECT C.CommunicationUID,                            
           C.ContentTypeUID,@ModifiedBy,@ModifiedBy                            
       FROM @TempCommContentType C                            
  ---------------------------------------------------------------------------------------------                            
                            
    --Checking whether language is valid                            
    DECLARE @IsvalidLanguageIDs INT;                            
                            
       SELECT @IsvalidLanguageIDs = COUNT(*)                            
       FROM [dbo].[ClientLanguageMap]                            
       WHERE ClientLanguageMapUId IN (                            
      SELECT value AS ClientLanguageMapUId                            
        FROM OPENJSON(@inputjson, '$.languageIds')                            
           ) and RowStatusUid = @RowStatusId;                            
                        
 IF JSON_VALUE(@inputjson, '$.languageIds') IS NULL                        
 BEGIN                        
  UPDATE CommLanguageMap                            
        SET RowStatusUid = @inActive,              
  ModifiedBy=@ModifiedBy,              
  ModifiedOn=GETDATE()              
  WHERE CommunicationUId = @communicationId and                        
   RowStatusUid = @RowStatusId                        
 END                        
                    
    SET @Error = dbo.fn_convert_error('422','LanguageId is not valid')                        
    IF @IsvalidLanguageIDs = (SELECT COUNT(*) FROM OPENJSON(@inputjson, '$.languageIds'))                            
          BEGIN                            
     --update comm language map                          
     INSERT INTO @TempLanguage                            
     (                            
      CommunicationUID,                            
      ClientLanguageMapUId                            
     )                            
     SELECT @communicationId,                            
         x.[value] CI                            
     FROM OPENJSON(@inputjson, '$.languageIds') x                            
                            
     UPDATE CommLanguageMap                            
     SET RowStatusUid = @inActive,              
  ModifiedBy=@ModifiedBy,              
  ModifiedOn=GETDATE()              
     FROM CommLanguageMap clm                            
      INNER JOIN @TempLanguage t1                            
       ON t1.CommunicationUId = clm.CommunicationUId                            
 WHERE clm.RowStatusUid = @RowStatusId  
                            
     INSERT INTO CommLanguageMap                            
     (                            
      CommunicationUId,                            
      ClientLanguageMapUId,CreatedBy,ModifiedBy                            
     )                            
     SELECT Com.CommunicationUId,                            
         Com.ClientLanguageMapUId, @ModifiedBy,@ModifiedBy                            
     FROM @TempLanguage Com                            
    END                            
    ELSE                              
     THROW 50000, @Error, 1;                            
  --------------------------------------------------------------------------------------------------                            
                            
    --Check stakeholderID's valid or not                            
                             
    DECLARE @IsvalidStakeholderIDs INT;                            
                            
       SELECT @IsvalidStakeholderIDs = COUNT(*)                            
    FROM [dbo].[ProjectLevel04Map]                
    WHERE ProjectUId = @projectId and Level04UId IN (                            
       SELECT value AS Level04UId FROM OPENJSON(@inputjson, '$.level04Ids')                            
      ) and RowStatusUid = @RowStatusId;                     
                    
   SET @Error = dbo.fn_convert_error('422','Level04 is not valid')                           
    -- If all Stakeholders are valid                            
       IF @IsvalidStakeholderIDs = (SELECT COUNT(*) FROM OPENJSON(@inputjson, '$.level04Ids'))                            
    BEGIN                            
     --  Update the CommLevel04Map                            
     INSERT INTO @TempSHG                            
     (                            
      CommunicationUID,                            
      Level04UId                            
     )                            
     SELECT @communicationId,                            
         x.[value] CI                            
     FROM OPENJSON(@inputjson, '$.level04Ids') x                            
                            
     UPDATE CommLevel04Map                            
     SET RowStatusUid = @inActive,              
   ModifiedBy=@ModifiedBy,              
  ModifiedOn=GETDATE()              
     FROM CommLevel04Map clm                            
      INNER JOIN @TempSHG t1                           
       ON t1.CommunicationUId = clm.CommunicationUId                            
     WHERE clm.RowStatusUid = @RowStatusId  
                            
     INSERT INTO CommLevel04Map                            
     (                            
      CommunicationUId,                            
      Level04UId, CreatedBy, ModifiedBy                            
     )                            
     SELECT Com.CommunicationUId,                            
         Com.Level04UId, @ModifiedBy, @ModifiedBy                            
     FROM @TempSHG Com                            
    END                            
    ELSE                              
     THROW 50000, @Error, 1;                            
  -----------------------------------------------------------------------------------------------------                            
    --Check workstreamID's valid or not                            
    DECLARE @IsvalidWorkstreamIDs INT;             
    SELECT @IsvalidWorkstreamIDs = COUNT(distinct ProjectWorkStreamMapUId)                            
    FROM [dbo].[ProjectWorkStreamMap]                            
    WHERE ProjectWorkStreamMapUId IN (                            
      SELECT value AS WorkstreamUId                            
      FROM OPENJSON(@inputjson, '$.workstreamIds')                            
    ) and ProjectUId = @projectId and RowStatusUid = @RowStatusId;                            
                             
 IF JSON_VALUE(@inputjson, '$.workstreamIds') IS NULL                        
 BEGIN                        
  UPDATE CommWorkstreamMap                            
        SET RowStatusUid = @inActive,              
   ModifiedBy=@ModifiedBy,              
  ModifiedOn=GETDATE()              
  WHERE CommunicationUId = @communicationId and                        
   RowStatusUid = @RowStatusId  
 END                     
    SET @Error = dbo.fn_convert_error('422','Workstream is not valid')                       
    -- If all workstreams are valid                            
          IF @IsvalidWorkstreamIDs = (SELECT COUNT(*) FROM OPENJSON(@inputjson, '$.workstreamIds'))                            
          BEGIN            
     --CommWorkstreamMap                            
     INSERT INTO @TempWorkstream                            
     (                            
      CommunicationUID,                            
      WorkstreamUId                            
     )                           
     SELECT @communicationId,                            
         x.[value] CI                            
     FROM OPENJSON(@inputjson, '$.workstreamIds') x                            
                            
     UPDATE CommWorkstreamMap                            
     SET RowStatusUid = @inActive,              
   ModifiedBy=@ModifiedBy,              
  ModifiedOn=GETDATE()              
     FROM CommWorkstreamMap clm                            
      INNER JOIN @TempWorkstream t1               
       ON t1.CommunicationUId = clm.CommunicationUId                            
     WHERE clm.RowStatusUid = @RowStatusId  
                            
     INSERT INTO CommWorkstreamMap                            
     (                            
      CommunicationUId,                            
      WorkstreamUId,CreatedBy,ModifiedBy                            
     )                            
     SELECT Com.CommunicationUId,                            
         Com.WorkstreamUId, @ModifiedBy, @ModifiedBy                            
     FROM @TempWorkstream Com                            
    END                            
    ELSE                              
     THROW 50000, @Error, 1;                            
   ----------------------------------START LOCATION NEW APPROACH------------------------------------------------------      
         --getting client UID for given project                                        
                Declare @clientid uniqueidentifier                            
                Select @clientid = Pr.ClientUId                            
                from Project P                            
                    join Program Pr on P.ProgramUId = Pr.ProgramUId                            
                where P.ProjectUId=@projectId                            
                    and P.RowStatusUId= @RowStatusId and                            
                    Pr.RowStatusUId= @RowStatusId      
                 
   DECLARE @LowestLocation INT;                    
                 
         SELECT @LowestLocation = max(Level) from LocationHierarchy L1  where L1.ClientUId = @clientid                 
         and L1.RowStatusUId = @RowStatusId            
              
         DECLARE @ShgLocJSON table(Communicationid UNIQUEIDENTIFIER, Title NVarchar(MAX), shglocjson NVARCHAR(MAX));                      
         Insert into @ShgLocJSON (Communicationid, title, shglocjson)                      
         Select @communicationId, @Title, @shgallkeys                      
        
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
  
 BEGIN                        
  UPDATE CommLocationMap                            
        SET RowStatusUid = @inActive,              
  ModifiedBy=@ModifiedBy,              
  ModifiedOn=GETDATE()              
  WHERE CommunicationUId = @communicationId and                        
   RowStatusUid = @RowStatusId  
 END                        
                                        --reinsert records                            
                                        INSERT INTO CommLocationMap(CommunicationUId,Location1UId,Location2UId,Location3UId,Level04UId,CommLevel04MapUId, CreatedBy, ModifiedBy)                            
                                        select  l1.CommsUId,l1.Location1Id,l1.location2Id,l1.location3ID,l1.ShgId,cl.commlevel04mapuid, @ModifiedBy, @ModifiedBy              
                                         FROM @StakeholderLocations l1                             
                                INNER JOIN Communication  c       WITH (NOLOCK)                                                 
                    ON c.CommunicationUId = l1.CommsUId AND c.RowStatusUid = @RowStatusId        
                    INNER JOIN CommLevel04Map cl        
      ON cl.Level04UId = l1.ShgId        
     AND cl.CommunicationUId = l1.CommsUId        
     AND cl.RowStatusUId = @RowStatusId;                                                                                                   
                                    END                            
       SELECT 'Communication '+CAST(@Title AS NVARCHAR(MAX)) +'  is successfully updated!' AS OutputMessage,                            
         @communicationId as CommunicationUID,                            
         200 AS OutputCode                
     COMMIT TRANSACTION                            
    END                            
   END                                                     
END TRY                            
BEGIN CATCH                            
  ROLLBACK;                            
       select (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) as Error                            
END CATCH                            
END