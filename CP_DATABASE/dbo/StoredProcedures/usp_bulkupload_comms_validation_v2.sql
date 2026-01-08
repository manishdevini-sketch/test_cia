CREATE PROCEDURE [dbo].[usp_bulkupload_comms_validation_v2]                              
    (                              
    @JsonCsvData NVARCHAR(MAX),                              
    @projectUId uniqueidentifier,                              
    @UserInfoUId uniqueidentifier,                              
    @FileProcessingDetailId uniqueidentifier                              
)                              
AS                              
BEGIN                              
                             
    -- Insert statements for procedure here                                                                                          
    BEGIN TRY                                                                            
     SET NOCOUNT ON;                                                                        
  BEGIN TRANSACTION                                                                            
                                                                            
                                                                            
        Begin                              
        DECLARE @RowStatusId uniqueidentifier = '00100000-0000-0000-0000-000000000000';                              
        DECLARE @clientLabelLocation1 NVARCHAR(MAX);                              
        DECLARE @clientLabelLocation2 NVARCHAR(MAX);                              
        DECLARE @clientLabelLocation3 NVARCHAR(MAX);                             
        DECLARE @clientLabelShgLowestLoc NVARCHAR(MAX);                             
        Declare @clientLabelLevel04 NVARCHAR(MAX);                              
        DECLARE @Delimiter NVARCHAR(MAX)='|'                              
        --DECLARE #COMMS [dbo].[CommsBulkUploadTemptb]  ;   
    
                                
        declare @ShgLocCount int                            
        declare @ContentCount int                              
        declare @Level04Count int                              
        declare @clientid uniqueidentifier                              
        DECLARE @Error NVARCHAR(MAX)           
          
        select @clientid = clientUID                              
        from Program P                              
            inner join Project PR WITH (NOLOCK)                             
            on P.ProgramUId = PR.ProgramUId                              
                and PR.ProjectUID = @projectUID                              
                and PR.RowStatusUId = @RowStatusId                              
                and P.RowStatusUId = @RowStatusId                              
                              
        -----------------------------------------------------------------------------                                                          
        ---ProjectId Validation                                                          
        ----------------------------------------------------------------------------                                                          
       SET @error = dbo.fn_convert_error('422', 'ProjectId is not valid')                              
        IF @clientid IS NULL                                                                  
                THROW 50000, @error, 1;                              
                           
                                                        
        SELECT j.CommunicationUID,                              
            j.Title,                              
            j.Description,                              
            j.Status,                              
            j.Channel,                              
            j.Content,                              
            j.Level01,                              
            j.Level02,                              
            j.Level03,                              
            j.Persona,                              
            j.Level04,                              
            j.Workstreams,                          
            j.StartDate,     
            j.EndDate,                              
            j.Priority,                   
   j.Location1,                      
            j.Location2,                      
            j.Location3,                  
            j.ShgLoc,                            
            j.Changeimpacts,                              
            j.Frequency,                
         j.Owner,                              
            j.Approver,                              
            j.Sender,                              
            j.RequiresLegalPointofContact,                              
            j.InternalorExternal,                              
            j.Languages,                              
            j.ContentSources,                              
            j.EngagementLevel,                              
            j.ChannelUID,                              
            j.ErrorDescription,  
   j.ActionType  
  
   INTO #COMMS  
         FROM                              
            OPENJSON(@JsonCsvData)                                                              
                WITH                                                             
                (                                                              
                    CommunicationUId uniqueidentifier '$.ID',                                                              
               Title nvarchar(max) '$.Title',                                                          
       Description nvarchar(max) '$.Description',                       
       Status nvarchar(max) '$.Status',                                                          
       Channel nvarchar(max) '$.ChannelMedium',                                                          
       Content nvarchar(max) '$.ContentEventTypes',                                              
    Level01 nvarchar(max) '$.Level01',                                               
       Level02 nvarchar(max) '$.Level02',                                               
   Level03 nvarchar(max) '$.Level03',                                              
       Persona  NVARCHAR(MAX) '$.Persona',                                              
       Level04 nvarchar(max) '$.Level04',                                                          
       Workstreams nvarchar(max) '$.Workstreams',                                                          
       StartDate nvarchar(max) '$.StartDate',                                                          
       EndDate nvarchar(max) '$.EndDate',                                                          
       Priority nvarchar(max) '$.Priority',                     
    Location1 nvarchar(max) '$.Location1',                                                  
       Location2 nvarchar(max) '$.Location2',                                                  
       Location3 nvarchar(max) '$.Location3',                                                  
       ShgLoc nvarchar(max) '$.ShgLoc',                            
       Changeimpacts nvarchar(max) '$.ChangeImpacts',                                                          
       Frequency nvarchar(max) '$.Frequency',                
       Owner nvarchar(max) '$.Owner',                                                          
       Approver nvarchar(max) '$.Approver',                                                          
       Sender nvarchar(max) '$.SenderOrganizer',                                                          
       RequiresLegalPointofContact nvarchar(max) '$.RequiresLegalPointofContact',                                                          
       InternalorExternal nvarchar(max) '$.InternalorExternal',                                                          
       Languages NVARCHAR(MAX) '$.Languages',                                                          
       ContentSources NVARCHAR(MAX) '$.ContentSources',       
       EngagementLevel NVARCHAR(MAX) '$.EngagementLevel',                                                          
       ChannelUID uniqueidentifier '$.ChannelUID',                                                        
       ErrorDescription NVARCHAR(MAX) '$.ErrorDescription',   
    ActionType NVARCHAR(MAX) '$.ActionType'  
       ) As j            
                            
 -- DECLARE @ShgLocJSON table(Communicationid UNIQUEIDENTIFIER, Title NVarchar(MAX), shglocjson NVARCHAR(MAX));                          
 -- Insert into @ShgLocJSON (Communicationid, title, shglocjson)                          
 -- Select CommunicationUID, Title, ShgLoc                          
 -- from #COMMS                           
            
 -- DECLARE @StakeholderLocations TABLE (                           
 --  CommsUId UNIQUEIDENTIFIER,                          
 --  Title NVARCHAR(MAX),                          
 --  ShgId INT,                            
 --  LocationId UNIQUEIDENTIFIER,        
 --  Location Int        
 --);                            
                            
   --Insert into @StakeholderLocations(CommsUId,Title ,ShgId, LocationId, Location)                            
   --Select c.communicationid, c.title, Try_cast(Shglocs.shg AS INT), NULL,Try_cast(locations.value AS INT)                        
   --from @ShgLocJSON c                          
   --CROSS APPLY OpenJson(c.ShgLocJSON)                            
   --With (                            
   --  stakeholders Nvarchar(max) '$.stakeholders' AS JSON)                            
   --  As SHGtemp                            
   --CROSS APPLY OpenJson(SHGtemp.stakeholders)                            
   --With                             
   --( shg INT,                   
   --loc Nvarchar(max) AS JSON                            
   --) AS Shglocs                            
   --CROSS APPLY OpenJson(ShgLocs.loc) AS locations          
          
   --Update SL        
   --Set SL.LocationId = Lh.locationuid        
   --from @StakeholderLocations SL        
   --Join LocationHierarchy LH        
   --On SL.Location = LH.LocationId and LH.ClientUId = @clientid        
   --AND LH.rowstatusuid = @RowStatusId;        
        
        
   --------------valid project file------------------------------        
--DECLARE @projectCount INT;        
--SELECT shgloc.Title, pmp.projectuid        
--INTO #shgProjectCheck        
--from @StakeholderLocations shgloc        
--JOIN Level04 l4 ON l4.Level04Id = shgloc.ShgId AND l4.rowstatusuid = @RowStatusId       
--LEFT JOIN projectlevel04map pmp on pmp.level04uid = l4.Level04UId  AND pmp.rowstatusuid = @RowStatusId         
        
---- First, check if more than one distinct project exists        
--IF (        
--    (SELECT COUNT(DISTINCT projectuid) FROM #shgProjectCheck) > 1        
--    OR        
--    (        
--        (SELECT COUNT(DISTINCT projectuid) FROM #shgProjectCheck) = 1 AND        
--        (SELECT TOP 1 projectuid FROM #shgProjectCheck) != @projectUId        
--    )        
--)        
--BEGIN        
--    UPDATE t        
--    SET t.ErrorDescription = 'This file is for a different project. Please upload the correct one.'        
--    FROM #COMMS AS t        
--    JOIN #shgProjectCheck AS i        
--        ON t.Title = i.Title;        
--END        
IF (     1=1   
        --(SELECT COUNT(DISTINCT projectuid) FROM #shgProjectCheck) = 1 AND        
        --(SELECT TOP 1 projectuid FROM #shgProjectCheck) = @projectUId        
)        
   BEGIN                        
        ----------------------------------------------------------------------------                                      
        ---- clientlabels storing in variables                                                          
        -----------------------------------------------------------------------------                                                          
                                       
  --  SELECT                            
  --  @clientLabelLocation1 = MAX(CASE WHEN Field = 'Location1' THEN LabelName END),                              
  --           @clientLabelLocation2 = MAX(CASE WHEN Field = 'Location2' THEN LabelName END),                              
  --           @clientLabelLocation3 = MAX(CASE WHEN Field = 'Location3' THEN LabelName END),                             
  --          @clientLabelLevel04 = MAX(CASE WHEN Field = 'Level04' THEN LabelName END)      
  --      FROM ClientLabelMap WITH (NOLOCK)                           
  --      WHERE clientuid = @clientid                              
  --          AND rowstatusuid = @RowStatusId;                           
  --SET @clientLabelShgLowestLoc = COALESCE(@clientLabelLocation3, @clientLabelLocation2, @clientLabelLocation1, 'Lowest Location');                        
       -----------------------------------------------------------------------------                                                          
        ---Level04 Validation                                                          
        ----------------------------------------------------------------------------                                                 
                              
UPDATE t                               
  SET t.ErrorDescription = ISNULL(t.ErrorDescription, '') +                                                           
              CASE                                                           
                  WHEN t.ErrorDescription IS NOT NULL AND t.ErrorDescription <> ''  THEN ', ' + ISNULL(@clientLabelLevel04, 'Level04') + ' value '                                                          
  ELSE ISNULL(@clientLabelLevel04, 'Level04') + '  value '                                                          
              END + invalid.invalidLevel04s + ' is invalid.'                                                          
  FROM #COMMS AS t                                                          
  CROSS APPLY (                                                          
  SELECT STRING_AGG(s.value, ' ,') AS invalidLevel04s                              
        FROM string_split(t.Level04, @Delimiter) s                              
        LEFT JOIN Level04 l4                              
        ON l4.name = s.value                              
        LEFT join ProjectLevel04Map as plm                              
        on plm.Level04UId=l4.Level04UId                              
             and plm.ProjectUId = @projectUID                              
             and plm.RowStatusUId = @RowStatusId                              
             and l4.RowStatusUId = @RowStatusId                              
             WHERE l4.Name IS NULL                                                          
  ) AS invalid                                                
  WHERE  invalid.invalidLevel04s IS NOT NULL;                              
                            
----------------------------------------------------------------------------                                              
 ---Location Validations                                              
 ----------------------------------------------------------------------------                             
 --select g.*,l4.level04uid , plm.level04uid as id,plm.projectlevel04mapuid ,llc.LocationUID                                     
 --into #level04main                                          
 --from @StakeholderLocations g           
 --left join level04 as l4                                          
 -- on l4.level04id = g.shgid                 
 -- and l4.rowstatusuid = @RowStatusId                            
 --  left join projectlevel04map as plm                                          
 --  on plm.level04uid = l4.level04uid                                          
 --   and plm.projectuid = @projectUID                                          
 --   and plm.rowstatusuid  = @RowStatusId                                          
 --   AND l4.level04uid is not null and plm.projectlevel04mapuid is not null                            
 --left join level04locationhierarchymap as llc                                          
 --   on llc.projectlevel04mapuid = plm.projectlevel04mapuid                                          
 --   and llc.rowstatusuid  = @RowStatusId                          
 --AND g.LocationId=llc.LocationUId;                            
                          
--SELECT                               
--    ld.CommsUId,                                        
--    ld.title, -- Assuming Title is a column of #level04main                               
--    ld.LocationId AS invalidnames  , lh.Name as invalidlocations                                     
-- into #InvalidLocations                                      
--FROM #level04main ld                                          
--LEFT JOIN #level04main valid                                          
--    ON valid.locationUid = ld.locationUid                           
--Join LocationHierarchy lh                          
--ON lh.LocationUId = ld.LocationId         
--and lh.ClientUId = @clientid        
--and lh.RowStatusUId = @RowStatusId                       
--WHERE valid.locationUid IS NULL                          
--;                               
                                    
--UPDATE t                                          
--SET t.ErrorDescription = ISNULL(t.ErrorDescription, '') +                              
--              CASE                                          
--                  WHEN t.ErrorDescription IS NOT NULL AND t.ErrorDescription <> ''                                           
--                  THEN ', ' + @clientLabelShgLowestLoc + ' value '                                          
--                  ELSE @clientLabelShgLowestLoc + ' value '                                          
--              END + invalid.invalid_locations + ' is invalid.'                                                    
--FROM #COMMS AS t                                          
--CROSS APPLY (                                          
--    -- Step 4: Aggregate DISTINCT invalid locations                                          
--    SELECT STRING_AGG(invalidlocations, ' ,') AS invalid_locations                                          
--    FROM (                                          
--        SELECT DISTINCT invalidlocations                                           
--        FROM #InvalidLocations invalid                                          
--        WHERE invalid.Title = t.Title                                          
--    ) AS distinct_invalids                                          
--) AS invalid                                          
--WHERE invalid.invalid_locations IS NOT NULL;                                          
                              
           ;                   
        -----------------------------------------------------------------------------                                                          
        ---Workstreams Validation                                                          
   ----------------------------------------------------------------------------                                                          
                              
        UPDATE ci                                                          
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                                           
              CASE                                                           
                  WHEN ci.ErrorDescription IS NOT NULL AND ci.ErrorDescription <> '' THEN ', Workstreams value '                                                           
                  ELSE 'Workstreams value '                                                           
              END + invalid.invalidWorkstreams + ' is invalid.'FROM #COMMS AS ci                                                          
CROSS APPLY (                                                          
SELECT STRING_AGG(s.value, ' ,') AS invalidWorkstreams                              
            FROM string_split(ci.Workstreams, @Delimiter) s                              
                Left join ProjectWorkStreamMap as pw                   
                on s.value= pw.WorkStreamName                              
                    and pw.projectuid= @projectUId                           
                    and pw.rowstatusuid = @RowStatusId                              
            WHERE pw.WorkStreamName IS NULL                                                          
)AS invalid                                                          
WHERE (ci.Workstreams IS NOT NULL AND ci.Workstreams <> '')                        
            AND invalid.invalidWorkstreams IS NOT NULL;                              
                              
        -----------------------------------------------------------------------------                                     
        ---Channel Validation                                                          
        ----------------------------------------------------------------------------                                                          
                              
                              
        update t  SET                 
       t.ErrorDescription = ISNULL(t.ErrorDescription, '') + 'Channel is invalid. '                    
           FRom #COMMS AS t                                                                       
           where t.Channel not in (select MI.Name                              
        from MasterListItem MI join MasterList ML                              
            on ML.MasterListUId=Mi.MasterListUId and ML.Name='Channel' and MI.rowstatusuid like '%001%' and ML.rowstatusuid like '%001%')                              
           
                              
        ---------------------------------------------------------------------------                                                          
        ---Content Validation                                                          
        -------------------------------------------------------------------------                                                          
                              
                              
                              
        update t  SET t.ErrorDescription = ISNULL(t.ErrorDescription, '') + 'ContentType is invalid. '                                                          
        from #COMMS as t cross apply string_split(t.Content,@Delimiter)                                                          
            where value not in (select MI.Name                              
        from MasterListItem MI join MasterList ML                              
            on ML.MasterListUId=Mi.MasterListUId and ML.Name='ContentType' and MI.rowstatusuid like '%001%' and ML.rowstatusuid like '%001%')                              
                              
                       
                              
                              
                              
                              
        ---------------------------------------------------------------------------------                                                          
        --Language Validation                                                          
        ---------------------------------------------------------------------------------                                                         
                              
        UPDATE ci                                                          
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                
              CASE                                    
                  WHEN ci.ErrorDescription IS NOT NULL AND ci.ErrorDescription <> '' THEN ', Language value '                                                           
                  ELSE 'Language value '                                                           
              END + invalid.invalidLanguages + ' is invalid.'FROM #COMMS AS ci                                                          
CROSS APPLY (                                     
SELECT STRING_AGG(s.value, ' ,') AS invalidLanguages                              
            FROM string_split(ci.Languages, @Delimiter) s                              
                Left join ClientLanguageMap as cl                              
                on s.value= cl.LanguageName                              
                    and cl.ClientUId= @clientid                              
                    and cl.RowStatusUId = @RowStatusId                              
            WHERE cl.LanguageName IS NULL                                                       
)AS invalid                            
WHERE (ci.Languages IS NOT NULL AND ci.Languages <> '')                              
            AND invalid.invalidLanguages IS NOT NULL;                              
                              
                              
                              
        ---------------------------------------------------------------------------------                                                          
        --Changeimpacts Validation                                                          
        ---------------------------------------------------------------------------------                                                          
                        
                              
        UPDATE ci                                                          
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                                   
              CASE                                                           
                  WHEN ci.ErrorDescription IS NOT NULL AND ci.ErrorDescription <> '' THEN ', Changeimpacts value '                                                           
                  ELSE 'Changeimpacts value '                                                           
              END + invalid.invalidChangeimpacts + ' is invalid.'FROM #COMMS AS ci                                              
CROSS APPLY (                                                          
SELECT STRING_AGG(s.value, ' ,') AS invalidChangeimpacts                              
            FROM string_split(ci.Changeimpacts, @Delimiter) s                              
                Left join ChangeImpact as c                              
                on s.value= c.Title                              
                    and c.projectuid= @projectUId                              
                    and c.rowstatusuid = @RowStatusId                              
            WHERE c.Title IS NULL                                                          
)AS invalid                                                          
WHERE (ci.Changeimpacts IS NOT NULL AND ci.Changeimpacts <> '')                              
            AND invalid.invalidChangeimpacts IS NOT NULL;                              
                              
                              
    end                                                         
       END                                                 
    SELECT *                              
        FROM #COMMS                              
        WHERE (ErrorDescription IS NULL OR ErrorDescription = '')    
    
  --Put data in intermediate table  
  DECLARE @CountInvalid INT = (SELECT COUNT(*) from #COMMS WHERE ErrorDescription IS NOT NULL AND ErrorDescription <> '');  
  IF (@CountInvalid = 0)  
  BEGIN  
   INSERT INTO [dbo].[CommsIntermediate](  
    FileProcessingDetailUId,  
    ActionType,  
    CommunicationUID,  
    Title,  
    Description,  
    Status,  
    Channel,  
    Content,  
    Level1,  
    Level2,  
    Level3,  
    Level4,  
    Persona,  
    Workstreams,  
    StartDate,  
    EndDate,  
    Priority,  
    LocationsLevel1,  
    LocationsLevel2,  
    LocationsLevel3,  
    ShgLoc,  
    Changeimpacts,  
    Frequency,  
    Owner,                            
    Approver,                           
    Sender,                          
    RequiresLegalPointofContact,                           
    InternalorExternal,                           
    Languages,                           
    ContentSources,                          
    EngagementLevel,                           
    ChannelUID,                           
    ErrorDescription,  
    ProjectUId,  
    IsSPError,  
    IsDataProcessed,  
    CreatedBy,  
    CreatedOn,  
    ModifiedBy,  
    ModifiedOn)    SELECT   
   @FileProcessingDetailId,  
   j.ActionType,  
   j.CommunicationUID,   
            j.Title,                              
            j.Description,                              
            j.Status,                              
            j.Channel,                              
            j.Content,                              
            j.Level01,                              
            j.Level02,                
            j.Level03,                                                        
            j.Level04,                              
   j.Persona,    
            j.Workstreams,                              
            j.StartDate,                              
   j.EndDate,                              
            j.Priority,                   
   j.Location1,                      
            j.Location2,                      
            j.Location3,                      
            j.ShgLoc,                              
            j.Changeimpacts,                              
            j.Frequency,               
            j.Owner,                              
            j.Approver,                              
            j.Sender,                              
            j.RequiresLegalPointofContact,                            
            j.InternalorExternal,                              
            j.Languages,                              
            j.ContentSources,                              
            j.EngagementLevel,  
   j.ChannelUID,  
            j.ErrorDescription,  
   @projectUId,  
   '',  
   'N',  
   @UserInfoUId,            
            GETDATE() AS CreatedOn,            
            @UserInfoUId,            
            GETDATE() AS ModifiedOn  
   FROM #COMMS j  
  END  
                                              
  -- Step 4: Return validation errors                                                            
                                                                                         
            SELECT ' ' as CommunicationUID,                              
            j.Title,                              
            j.Description,                              
            j.Status,                              
            j.Channel,                              
            j.Content,                              
            j.Level01,                              
            j.Level02,                
            j.Level03,                              
            j.Persona,                              
            j.Level04,                              
            j.Workstreams,                              
            j.StartDate,                              
        j.EndDate,                              
            j.Priority,                   
   j.Location1,                      
            j.Location2,                      
            j.Location3,                      
            j.ShgLoc,                              
            j.Changeimpacts,                              
            j.Frequency,               
            j.Owner,                              
            j.Approver,                              
            j.Sender,                              
            j.RequiresLegalPointofContact,                            
            j.InternalorExternal,                              
            j.Languages,                              
            j.ContentSources,                              
            j.EngagementLevel,                              
            j.ErrorDescription                              
        FROM #COMMS  as j                              
        WHERE (j.ErrorDescription IS NOT NULL AND j.ErrorDescription <> '')  
   
                                                       
 Update FileProcessingDetail set                                                          
FailedRecordsCount = (select count(*)                              
    from #COMMS                              
    where  ErrorDescription is not null ),                 
TotalNumberOfRecords=(select count(*)                              
    from #COMMS),                                                    
SuccessRecordsCount = 0,                                                
ModifiedOn = GETDATE()                                                          
where FileProcessingDetailUId = @FileProcessingDetailId                                                      
        commit TRANSACTION;                                                                
                                                                    
                                                              
 Drop table IF EXISTS #level04main                                     
 Drop table IF EXISTS #InvalidLocations          
                                                            
    END TRY                                                                
    BEGIN CATCH                                                                     
                                                                            
        -- Handle any errors that occur during the execution.                                                                                          
        -- Roll back the transaction and return an error message.                                                                                          
        PRINT 'ROLLBACK'                                                                            
        --ROLLBACK TRANSACTION                                                                   
        ROLLBACK                                                                           
        PRINT ERROR_MESSAGE()                                                           
        --PRINT dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())                                                                  
        select (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) AS Error                                                                            
                                                                            
    End CATCH                              
                              
END
GO


