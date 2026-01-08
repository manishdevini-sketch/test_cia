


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
2024-06-21	   Aravind                US-18298 updation of createdby/CreatedOn, modifiedby/modifiedOn fields 
2024-07-23         Rohit M	  	  US-19527 Allowed all special characters to display in reponse of SP 
2024-08-07         Aastha                 US:21907- Updated limit of Description and ContentSources from 2000 to max   
2024-09-10	       Aravind	              Bug:23905- Updated the data type of EngagementLevel from INT to FLOAT.     
***************************************************************************************************/ 

/*
exec usp_updatecommunication_v2 @inputjson = '{
    "title": "ES_COMM3_2320122-Apr19-1",
    "description": "Updated1",
    "status": "Not Started",
    "channel": "Email",
    "content": [
        "Video","Audio"
    ],
    "owner": "Max Meyer",
    "startDate": "2023-08-20",
    "endDate": "2023-12-13",
    "frequency": "Daily",
    "stakeholderIds": [
        "D22C5110-198C-4B53-B700-94507DD5F401","9DF7ACBE-82BB-49FA-BDF8-03E6163DD512"
    ],
    "changeImpactIds": ["2A63303D-736E-4C73-A7EB-19EF964AA568","66C0464F-2661-464A-90F9-3B68DD08C125"],
    "priority": "Yes",
    "approver": "ABC",
    "sender": "Sipos Veronika",
    "locations": {
        "level1Ids": ["5062FFCA-2C6B-488E-B0A8-31870E6A9CCE"],
        "level2Ids": ["54087685-9EE6-4154-A5F4-C6B7F87F6657"],
        "level3Ids": ["2FA7EEEC-75FA-4995-B458-6289F3CB0C5A","DC2951E5-3A04-492B-866B-671DE8447ACA"]
    },
    "workstreamIds": ["122A7A35-F598-43B1-8B7E-1691106A614F","E65D8879-7378-4175-9334-64D96FC2B581"],
    "legalContact": "Yes",
    "languageIds": [
        "B59B0B3B-ECC7-4041-B40C-C6DD6D2B1539"
    ],
    "contentSources": "source",
    "engagementLevel": 66,
    "createdBy": "546A3EBB-54C9-4451-B023-72984860FD17",
    "modifiedBy": "546A3EBB-54C9-4451-B023-72984860FD17"
}',  
@communicationId = "07C81847-0CC4-4AAB-8990-20614BC8A151",
@projectId='EEE860BE-31F0-4E2D-B883-6F699244AFC0'
*/

CREATE procedure [dbo].[usp_updatecommunication_v2] (@inputjson NVARCHAR(max), @communicationId uniqueidentifier, @projectId uniqueidentifier)                        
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
 DECLARE @Locations NVARCHAR(MAX)                          
 DECLARE @Workstreams NVARCHAR(MAX)                         
 DECLARE @InternalOrExternal NVARCHAR(50)                          
 DECLARE @LegalContact NVARCHAR(50)                         
 DECLARE @Languages NVARCHAR(MAX)                         
 DECLARE @EngagementLevel FLOAT                        
 DECLARE @ContentTypeUID uniqueidentifier                        
 Declare @ModifiedBy uniqueidentifier                        
 Declare @approverList NVARCHAR(max)                      
                     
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
    @ModifiedBy = modifiedBy         
         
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
 languageIds NVARCHAR(MAX) '$.languageIds'        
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
     and RowStatusUId= '00100000-0000-0000-0000-000000000000'                 
  )                        
     BEGIN                 
    SET @Error = dbo.fn_convert_error('403','Forbidden.')                     
   IF EXISTS                        
   (                        
         SELECT 1                        
   FROM communication                        
   WHERE CommunicationUID = @communicationId and projectuid = @projectId                 
   and RowStatusUId= '00100000-0000-0000-0000-000000000000'                        
   )                        
   BEGIN                        
                      
                       
     --Check if title is already not present                        
    --DECLARE @IsvalidTitle INT;                        
    --SET @IsvalidTitle = (                        
    -- SELECT Count(Title)                        
    -- FROM [dbo].[Communication]                        
    -- Where Title = @Title  and CommunicationUId != @communicationId--and ProjectUId != @projectId                        
    --)                        
    --IF @IsvalidTitle = 0                
SET @Error = dbo.fn_convert_error('409','Communication already exists')                      
 IF NOT EXISTS(                  
  SELECT 1                     
  FROM [dbo].[Communication]                        
  Where Title = @Title and CommunicationUId != @communicationId and StartDate = @StartDate and                 
  ProjectUId = @projectId and RowStatusUId= '00100000-0000-0000-0000-000000000000'                       
 )                  
    BEGIN                        
           Select @ChannelUId = mli.MasterListItemUId                        
     FROM MasterListItem mli                        
     INNER JOIN MasterList ml on ml.MasterListUId = mli.MasterListUId                         
     WHERE mli.Name = @channel and ml.Name = 'Channel'                
     and Ml.RowStatusUId= '00100000-0000-0000-0000-000000000000' AND                
     mli.RowStatusUId= '00100000-0000-0000-0000-000000000000';                        
                        
  --IF @Priority='true'                      
   --set @Priority='Yes'                      
  --else                      
   --set @Priority='No'                      
                      
  --IF @LegalContact='true'                      
   --set @LegalContact='Yes'                      
  --else if @LegalContact='false'                      
   --set @LegalContact='No'                      
                      
                       
   --declare @ApproverTempTable table (name nvarchar(50))                      
   --Insert into @ApproverTempTable SELECT value FROM OPENJSON(@inputjson, '$.approver')                          
   --Select @approverList = STRING_AGG(name,',') from @ApproverTempTable                      
                      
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
      and RowStatusUid = '00100000-0000-0000-0000-000000000000' ;                     
                       
 IF JSON_VALUE(@inputjson, '$.changeImpactIds') IS NULL                    
 BEGIN                    
  UPDATE CommCIMap                        
        SET RowStatusUid = '00200000-0000-0000-0000-000000000000',          
  ModifiedBy=@ModifiedBy,          
  ModifiedOn=GETDATE()          
  WHERE CommunicationUId = @communicationId and                    
   RowStatusUid = '00100000-0000-0000-0000-000000000000'                    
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
        SET RowStatusUid = '00200000-0000-0000-0000-000000000000',          
  ModifiedBy=@ModifiedBy,          
  ModifiedOn=GETDATE()          
        FROM CommCIMap ccm                        
       INNER JOIN @TempChangeImpact t1                        
        ON t1.CommunicationUId = ccm.CommunicationUId                        
        WHERE ccm.RowStatusUid = '00100000-0000-0000-0000-000000000000'                        
                        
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
   and ml.RowStatusUid = '00100000-0000-0000-0000-000000000000' AND                
   mli.RowStatusUid = '00100000-0000-0000-0000-000000000000'                   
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
        SET RowStatusUid = '00200000-0000-0000-0000-000000000000',          
  ModifiedBy=@ModifiedBy,          
  ModifiedOn=GETDATE()          
        FROM CommContentTypeMap ccm                       
       INNER JOIN @TempCommContentType t1                        
        ON t1.CommunicationUId = ccm.CommunicationUId                        
        WHERE ccm.RowStatusUid = '00100000-0000-0000-0000-000000000000'                        
                        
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
           ) and RowStatusUid = '00100000-0000-0000-0000-000000000000';                        
                    
 IF JSON_VALUE(@inputjson, '$.languageIds') IS NULL                    
 BEGIN                    
  UPDATE CommLanguageMap                        
        SET RowStatusUid = '00200000-0000-0000-0000-000000000000',          
  ModifiedBy=@ModifiedBy,          
  ModifiedOn=GETDATE()          
  WHERE CommunicationUId = @communicationId and                    
   RowStatusUid = '00100000-0000-0000-0000-000000000000'                    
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
     SET RowStatusUid = '00200000-0000-0000-0000-000000000000',          
  ModifiedBy=@ModifiedBy,          
  ModifiedOn=GETDATE()          
     FROM CommLanguageMap clm                        
      INNER JOIN @TempLanguage t1                        
       ON t1.CommunicationUId = clm.CommunicationUId                        
 WHERE clm.RowStatusUid = '00100000-0000-0000-0000-000000000000'                        
                        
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
      ) and RowStatusUid = '00100000-0000-0000-0000-000000000000';                 
                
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
     SET RowStatusUid = '00200000-0000-0000-0000-000000000000',          
   ModifiedBy=@ModifiedBy,          
  ModifiedOn=GETDATE()          
     FROM CommLevel04Map clm                        
      INNER JOIN @TempSHG t1                       
       ON t1.CommunicationUId = clm.CommunicationUId                        
     WHERE clm.RowStatusUid = '00100000-0000-0000-0000-000000000000'                        
                        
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
    ) and ProjectUId = @projectId and RowStatusUid = '00100000-0000-0000-0000-000000000000';                        
                         
 IF JSON_VALUE(@inputjson, '$.workstreamIds') IS NULL                    
 BEGIN                    
  UPDATE CommWorkstreamMap                        
        SET RowStatusUid = '00200000-0000-0000-0000-000000000000',          
   ModifiedBy=@ModifiedBy,          
  ModifiedOn=GETDATE()          
  WHERE CommunicationUId = @communicationId and                    
   RowStatusUid = '00100000-0000-0000-0000-000000000000'                    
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
     SET RowStatusUid = '00200000-0000-0000-0000-000000000000',          
   ModifiedBy=@ModifiedBy,          
  ModifiedOn=GETDATE()          
     FROM CommWorkstreamMap clm                        
      INNER JOIN @TempWorkstream t1           
       ON t1.CommunicationUId = clm.CommunicationUId                        
     WHERE clm.RowStatusUid = '00100000-0000-0000-0000-000000000000'                        
                        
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
  ----------------------------------------------------------------------------------------------                        
    --Check LocationUId valid or not                        
    DECLARE @IsvalidLocationIDs1 INT;                        
    DECLARE @IsvalidLocationIDs2 INT;                        
    DECLARE @IsvalidLocationIDs3 INT;                        
                          
 IF JSON_VALUE(@inputjson, '$.locations.level1Ids') IS NULL                    
 BEGIN                    
  UPDATE CommLocationMap                        
        SET RowStatusUid = '00200000-0000-0000-0000-000000000000',          
  ModifiedBy=@ModifiedBy,          
  ModifiedOn=GETDATE()          
  WHERE CommunicationUId = @communicationId and                    
   RowStatusUid = '00100000-0000-0000-0000-000000000000'                    
 END                    
                    
                    SET @Error = dbo.fn_convert_error('422','Location1 is not valid')                
                             IF((SELECT count(*) AS Location1UId                        
            FROM OPENJSON(@inputjson, '$.locations.level1Ids')) != 0)                        
          BEGIN                        
                                    SET @IsvalidLocationIDs1 = (                        
                                    SELECT Count(Location1UId)                        
                                        FROM [dbo].[Location1]                         
                                        WHERE Location1UId IN( SELECT value AS Location1UId                        
                                              FROM OPENJSON(@inputjson, '$.locations.level1Ids')                         
                                        )AND ClientUId = (SELECT ClientUId from Project where ProjectUId = @projectId                 
                                        and RowStatusUid = '00100000-0000-0000-0000-000000000000'                
                                        ) and RowStatusUid = '00100000-0000-0000-0000-000000000000')                 
                
                                         IF (@IsvalidLocationIDs1 != (SELECT count(*) AS Location1UId                        
                                            FROM OPENJSON(@inputjson, '$.locations.level1Ids')))                
                                            Throw 50000,@Error,1                          
                        
                                     END                        
                                        ELSE                        
        BEGIN                        
                                                SET @IsvalidLocationIDs1 =  1                      
                                            END                
                                    SET @Error = dbo.fn_convert_error('422','Location2 is not valid')                           
                                    IF((SELECT count(*) AS Location2UId                        
                                              FROM OPENJSON(@inputjson, '$.locations.level2Ids')) != 0)                        
            BEGIN                        
                                    SET @IsvalidLocationIDs2 = (                        
 SELECT Count(Location2UId)                        
                                        FROM [dbo].[Location2]                         
                                        WHERE Location2UId IN( SELECT value AS Location2UId                        
                                              FROM OPENJSON(@inputjson, '$.locations.level2Ids')                         
                                        ) and RowStatusUid = '00100000-0000-0000-0000-000000000000')                        
                                    END                
                                        IF (@IsvalidLocationIDs2 != (SELECT count(*) AS Location2UId                        
                                              FROM OPENJSON(@inputjson, '$.locations.level2Ids')))                
THROW 50000,@Error,1                       
                                        ELSE                        
                                            BEGIN                        
                                                SET @IsvalidLocationIDs2 =  1                        
                                            END                 
                
                                      SET @Error = dbo.fn_convert_error('422','Location3 is not valid')            
                                    IF((SELECT count(*) AS Location3UId                        
                                              FROM OPENJSON(@inputjson, '$.locations.level3Ids')) != 0)                        
                                        BEGIN                        
                                    SET @IsvalidLocationIDs3 = (                        
                                    SELECT Count(Location3UId)                        
                                        FROM [dbo].[Location3]                         
                                        WHERE Location3UId IN( SELECT value AS Location3UId                        
                                              FROM OPENJSON(@inputjson, '$.locations.level3Ids')                         
                                        ) and RowStatusUid = '00100000-0000-0000-0000-000000000000')                 
                
                                        If(@IsvalidLocationIDs3 != (SELECT count(*) AS Location3UId                
                                              FROM OPENJSON(@inputjson, '$.locations.level3Ids')) )                
             Throw 50000,@Error,1                       
                                        END                        
                                        ELSE                        
                                            BEGIN                        
                                                SET @IsvalidLocationIDs3 =  1                        
                                            END                 
                
                                    SET @Error = dbo.fn_convert_error('422','Provide valid locations')                
                                    IF (@IsvalidLocationIDs1 > 0 AND @IsvalidLocationIDs2 > 0 AND @IsvalidLocationIDs3 > 0)                          
                                    BEGIN                        
                                          SELECT l1.*,loc1.Location1UId into #location1 from                            
                                             (SELECT value                        
                                              FROM OPENJSON(@inputjson, '$.locations.level1Ids')) l1                            
                                             inner join location1 loc1                            
                         on l1.value=loc1.Location1UId                
                                             and loc1.RowStatusUid = '00100000-0000-0000-0000-000000000000' ;                        
                        
                        
                                         select l2.*,loc2.Location1UId into #location2 from                            
                                      (SELECT value                         
                                                 FROM OPENJSON(@inputjson, '$.locations.level2Ids')) l2                            
                                         inner join location2 loc2                            
                                         on l2.value=loc2.Location2UId                 
                                         and loc2.RowStatusUid = '00100000-0000-0000-0000-000000000000';                        
                                                             
                                          select l3.*,loc3.Location2UId into #location3 from                            
                                         (SELECT value                         
                                                 FROM OPENJSON(@inputjson, '$.locations.level3Ids')) l3                          
                                         inner join location3 loc3                          
                                         on l3.value=loc3.Location3UId                 
                and loc3.RowStatusUid = '00100000-0000-0000-0000-000000000000';                        
                        
                                           
                                                                
    --soft delete existing records                        
                                        UPDATE CommLocationMap                        
                                        SET RowStatusUid = '00200000-0000-0000-0000-000000000000',            
          ModifiedBy=@ModifiedBy,          
          ModifiedOn=GETDATE()                            
                                        FROM CommLocationMap comlm                        
                                        where comlm.RowStatusUid = '00100000-0000-0000-0000-000000000000'                        
                                              and comlm.CommunicationUId = @communicationId                        
                        
                        
                                                                                
                                        --reinsert records                        
                                        INSERT INTO CommLocationMap(CommunicationUId,Location1UId,Location2UId,Location3UId, CreatedBy, ModifiedBy)                          
                                        select  @communicationId, l1.value as location1uid, l2.value  as location2uid,l3.value as location3uid , @ModifiedBy, @ModifiedBy          
                                         FROM #location1 l1                              
                  left outer join #location2 l2                              
                                                    ON l2.Location1UId = l1.value                            
                                                left outer join #location3 l3                              
                                                    ON l3.Location2UId = l2.value ;                        
                        
                                    END                        
                                    ELSE                                
                                        THROW 50000, @Error, 1;                        
                        
           SELECT TRY_CAST(                        
      (                        
       SELECT 'Communication '+CAST(@Title AS NVARCHAR(MAX)) +'  is successfully updated!' AS OutputMessage,                        
         @communicationId as CommunicationUID,                        
         200 AS OutputCode                        
         FOR JSON PATH                        
      ) AS NVARCHAR(MAX)) AS Output_JSON                        
     COMMIT TRANSACTION                        
                        
                             
    END                        
    ELSE                        
     throw 50000, @Error, 1;                        
   END                  
   ELSE                         
    throw 50000, @Error, 1;                        
  END                        
  ELSE                        
     throw 50000, @Error, 1;                             
END TRY                        
BEGIN CATCH                        
  ROLLBACK;                        
       select (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) as Error                        
END CATCH                        
END
GO