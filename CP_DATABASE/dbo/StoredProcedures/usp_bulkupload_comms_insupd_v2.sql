CREATE PROCEDURE [dbo].[usp_bulkupload_comms_insupd_v2]                                                    
( 
 @FileProcessingDetailId uniqueidentifier,                    
 @projectUID uniqueidentifier,                    
 @UserInfoUId uniqueidentifier,                    
 @FileName NVARCHAR(256),                    
 @createdBy uniqueidentifier                                        
)                                                    
AS                                                    
BEGIN                                                    
                                                  
    -- Insert statements for procedure here                                                                  
BEGIN TRY                                                    
                                                    
  BEGIN TRANSACTION                   
  SET NOCOUNT ON;                                                 
                                                    
                                                    
       Begin      

       DECLARE @RowStatusId NVARCHAR(255) = '00100000-0000-0000-0000-000000000000';                 
       DECLARE @InActive NVARCHAR(36) = '00200000-0000-0000-0000-000000000000'; 
	   
	    DECLARE @error VARCHAR(MAX)                          
            DECLARE @creatorName VARCHAR(MAX)                
   DECLARE @Delimiter VARCHAR(1)='|'   

            SET @error = 'No data found!'                          
              IF (SELECT COUNT(1) FROM fileprocessingdetail WHERE fileprocessingdetailuid = @FileProcessingDetailId ) != 1                    
    THROW 50000, @error, 1;                    

   SET @error = 'Project not found!'                          
            IF (SELECT COUNT(1) FROM project WHERE projectuid = @projectUID) != 1                    
    THROW 50000, @error, 1; 

	SET @creatorName =                          
            (                          
    SELECT Name from UserInfo where UserInfoUId = @UserInfoUId                          
            ) 
			
	  DECLARE @clientid UNIQUEIDENTIFIER                          
            DECLARE @programuid UNIQUEIDENTIFIER                        
           --- DECLARE @ActiveRowStatusId as nvarchar(max) = '00100000-0000-0000-0000-000000000000'                          
                          
            SELECT @clientid = clientUID                          
           FROM Program P                          
                INNER JOIN Project PR                          
                    ON P.ProgramUId = PR.ProgramUId                          
                       AND PR.ProjectUID = @ProjectUID                          
                          
            SELECT @programuid = programuid                          
            FROM Project PR                          
            WHERE PR.Projectuid = @ProjectUID 

                                                     
   --     declare @clientid uniqueidentifier                                        
   --DECLARE @Error NVARCHAR(MAX)                       
   --DECLARE @Delimiter NVARCHAR(MAX)='|'                  
   DECLARE @TransactionUID UNIQUEIDENTIFIER;                       
   SET @TransactionUID = NEWID();                     
     select @clientid = clientUID                                                    
            from Program P                                                    
                inner join Project PR                                                    
                    on P.ProgramUId = PR.ProgramUId                                                    
                       and PR.ProjectUID = @projectUID                                          
                       and PR.RowStatusUId = @RowStatusId                                         
                       and P.RowStatusUId = @RowStatusId                              
-----------------------------------------------------------------------------                                  
 ---ProjectId Validation                                  
 ----------------------------------------------------------------------------                                  
                                            
   SET @error = dbo.fn_convert_error('422', 'ProjectId is not valid')                                          
            IF @clientid = NULL                                          
                THROW 50000, @error, 1; 
				
--WHERE j.FileProcessingDetailUId = @FileProcessingDetailId 
                               
INSERT into ValidCOMMLocationHierarchy (                            
CommunicationUId ,                          
Title ,                            
Description ,                            
Status ,                            
Channel ,                            
Content ,                            
Level04 ,                            
Workstreams ,                            
StartDate ,                            
EndDate ,                            
Priority ,                            
ShgLoc,              
Changeimpacts ,                            
Frequency ,      
Owner ,                            
Approver ,                            
Sender ,                            
RequiresLegalPointofContact ,                            
InternalorExternal ,                            
Languages ,                            
ContentSources ,                            
Persona ,                            
EngagementLevel ,                            
ChannelUID ,                            
ErrorDescription ,                       
TransactionUID)                                  
SELECT j.CommunicationUID,              
j.Title,                                      
j.Description,            
j.Status,                                      
j.Channel,                                      
j.Content,                                      
j.[Level4] as Level04,                                      
j.Workstreams,                   
j.StartDate,                                  
j.EndDate,                                  
j.Priority,                                  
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
j.Persona,                                  
NULLIF(j.EngagementLevel,'' ) AS EngagementLevel,                                  
j.ChannelUID,                                  
j.ErrorDescription,                
@TransactionUID
FROM [CommsIntermediate]    j                      
WHERE j.FileProcessingDetailUId = @FileProcessingDetailId    and j.IsDataProcessed = 'N'             
	 
     
                
    Declare @MasterTableUID uniqueidentifier;                   
            Select @MasterTableUID = MasterListUId                                                    
            from MasterList                                 
            where Name = 'Channel' AND                                          
            RowStatusUId=@RowStatusId                                                  
                                                    
            declare @ChannelUID uniqueidentifier;                                                    
                                                                        
            update c                                                    
            set c.ChannelUID = M.MasterListItemUId                                                    
            FRom ValidCOMMLocationHierarchy c   WITH (NOLOCK)                                                 
               INNER join MasterListItem M     WITH (NOLOCK)                                     
                    on M.NAme = c.Channel                          
                       and M.MasterListUId = @MasterTableUID                                          
                       and M.RowStatusUId=@RowStatusId                  
                       AND c.TransactionUID=@TransactionUID                         
                                                  
                                                    
                           
            MERGE Communication AS target                                                    
            USING                                                    
            (select * from ValidCOMMLocationHierarchy WHERE TransactionUID=@TransactionUID) c                                                    
            ON target.CommunicationUId = c.CommunicationUID                                                    
            WHEN MATCHED and target.RowStatusUId = @RowStatusId THEN                                                    
                UPDATE SET target.Title = c.Title,                                                    
                           target.Description = c.Description,                                                    
                           target.Status = c.Status,                                                    
                           target.ChannelUId = c.ChannelUID,                                                    
                           target.StartDate = c.StartDate,                                                    
                           target.EndDate = CASE WHEN c.EndDate = '' THEN NULL ELSE c.EndDate END,                                                  
         target.Priority = c.Priority,                                
                           target.Frequency = c.Frequency,                                                    
                           target.Owner = c.Owner,                                                    
                           target.Approver = c.Approver,                                                    
                           target.Sender = c.Sender,                                                    
                           target.LegalContact = c.RequiresLegalPointofContact,                                                    
                           target.InternalOrExternal = c.InternalOrExternal,                                                    
                           target.ContentSources = c.ContentSources,                                                    
                           target.EngagementLevel = c.EngagementLevel,                                                    
         target.ProjectUId = @projectUId,                                                    
                           target.CreatedBy = @UserInfoUId,                                                    
                           target.ModifiedBy = @UserInfoUId,                                                    
                           target.ModifiedOn = GetDate()                                     
            WHEN NOT MATCHED THEN                                                    
                INSERT                                                    
                (                                  
                    [Title],                                                    
                    [Description],                                                    
                    [Status],                                                    
                    [ChannelUId],                                                    
[StartDate],                                                    
                    [EndDate],                                                    
                    [Priority],                                                    
                    [Frequency],                                                    
                    [Owner],                                     
                    [Approver],                                                    
                    [Sender],                                                   
                    [LegalContact],                                                  
                    [InternalOrExternal],                                                    
                    [ContentSources],                                            
                    [EngagementLevel],                    
                    [ProjectUId],                                                    
                    [CreatedBy],                                                    
                    [ModifiedBy]                                                    
  )                                                    
                VALUES                        
                (c.Title,                                                    
                 c.Description,                                                    
                 c.Status,                                                    
                 c.ChannelUID,                                                    
                 c.StartDate,                                                    
                 CASE WHEN c.EndDate = '' THEN NULL ELSE c.EndDate END,                                                  
                 c.Priority,                                                    
                 c.Frequency,                                                    
                 c.Owner,                                                    
                 c.Approver,                                                    
                 c.Sender,                                                    
                 c.RequiresLegalPointofContact,                                                 
                 c.InternalOrExternal,                                                    
                 c.ContentSources,                                                    
                 c.EngagementLevel,                                                 
                 @projectUId,                                                    
                 @UserInfoUId,                                                    
                 @UserInfoUId                                                    
                );                                       
                                                    
                                             
                                                    
            update c                                                    
            set c.CommunicationUId = CM.CommunicationUID                                                    
            FROM ValidCOMMLocationHierarchy c    WITH (NOLOCK)                                                
              INNER  join Communication CM     WITH (NOLOCK)                                               
                    on CM.Title = c.Title        
                       and CM.ProjectUId = @projectUId                  
                       and CM.StartDate = c.StartDate                                          
        and CM.RowStatusUId=@RowStatusId                  
        AND c.TransactionUID=@TransactionUID                                        
                                                
            --------------------------------------------------------------------------------------------------------                                                                      
            -- CommLevel04Map SOFT DELETE                                                               
            ----------------------------------------------------------------------------------------------------------                                                                
                              
            UPDATE CommLevel04Map                                                    
            SET RowStatusUid = @InActive                                                    
            FROM CommLevel04Map cilm WITH (NOLOCK)                                                   
                INNER JOIN ValidCOMMLocationHierarchy c1    WITH (NOLOCK)                                      
               ON c1.CommunicationUId = cilm.CommunicationUId                                                    
            where cilm.RowStatusUid = @RowStatusId  AND c1.TransactionUID=@TransactionUID                                                  
            --------------------------------------------------------------------------------------------------------                                                                      
            --MAPPING CommLevel04Map TABLE INSERT BEGIN                                                    
 --           ----------------------------------------------------------------------------------------------------------                                                                    
  DECLARE @LowestLocation INT;                  
                  
              
               select @LowestLocation = max(Level) from LocationHierarchy L1  where L1.ClientUId = @ClientID               
               and L1.RowStatusUId = @RowStatusId          
            
            
  DECLARE @ShgLocJSON table(Communicationid UNIQUEIDENTIFIER, Title NVarchar(MAX), shglocjson NVARCHAR(MAX));                  
  Insert into @ShgLocJSON (Communicationid, title, shglocjson)                  
  Select CommunicationUID, Title, ShgLoc                  
  from ValidCOMMLocationHierarchy                   
                         
            
  DECLARE @StakeholderLocations TABLE (                     
   CommsUId UNIQUEIDENTIFIER,                    
   Title NVARCHAR(MAX),                    
   ShgId INT,                      
   Location1Id UNIQUEIDENTIFIER,        
   Location2Id UNIQUEIDENTIFIER,        
   Location3Id UNIQUEIDENTIFIER,    
   Location1 INT NULL,    
   Location2 INT NULL,    
   Location3 INT NULL   
 );                      
  
  
   Insert into @StakeholderLocations(CommsUId,Title ,ShgId, Location1Id,Location2Id,Location3Id,Location3,Location2,Location1)                      
   Select c.communicationid, c.title, Shglocs.shg,NULL,NULL,NULL,          
    CASE WHEN @LowestLocation = 3 THEN TRY_CAST(locations.value AS INT) END AS Location3Id,     CASE WHEN @LowestLocation = 2 THEN TRY_CAST(locations.value AS INT) END AS Location2Id,     CASE WHEN @LowestLocation = 1 THEN TRY_CAST(locations.value AS INT
) END AS Location1Id           
        
   from @ShgLocJSON c                    
   CROSS APPLY OpenJson(c.ShgLocJSON)                      
   With (                      
     stakeholders Nvarchar(max) '$.stakeholders' AS JSON)                      
     As SHGtemp                      
   CROSS APPLY OpenJson(SHGtemp.stakeholders)                      
   With                       
   ( shg INT,                      
   loc Nvarchar(max) AS JSON                      
   ) AS Shglocs                   
   CROSS APPLY OpenJson(ShgLocs.loc) AS locations     
     
   IF(@LowestLocation = 3) BEGIN      UPDATE sl     SET sl.Location2 = lh2.locationid,     sl.Location1 =lh1.locationid   FROM @StakeholderLocations sl   INNER JOIN locationhierarchy lh3 on lh3.locationid = sl.location3 and lh3.level = 3 and lh3.RowStatusUId = @RowStatusId       INNER JOIN locationhierarchy lh2 on lh3.parentId = lh2.locationUId and lh2.level = 2 and lh2.RowStatusUId = @RowStatusId       INNER JOIN locationhierarchy lh1 on lh2.parentId = lh1.locationUId and lh1.level = 1 and lh1.RowStatusUId = @RowStatusId     END   IF(@LowestLocation = 2) BEGIN      UPDATE sl     SET sl.Location1 =lh1.locationid   FROM @StakeholderLocations sl   INNER JOIN locationhierarchy lh2 on lh2.locationid = sl.location2 and lh2.level = 2 and lh2.RowStatusUId = @RowStatusId       INNER JOIN locationhierarchy lh1 on lh2.parentId = lh1.locationUId and lh1.level = 1 and lh1.RowStatusUId = @RowStatusId     END  
  
       
   Update SL    
   Set     
   SL.Location1Id = LH1.locationuid,    
   SL.Location2Id = LH2.locationuid,    
   SL.Location3Id = LH3.locationuid    
   FROM @StakeholderLocations SL    
   LEFT JOIN LocationHierarchy LH1 On SL.Location1 = LH1.LocationId    
   and LH1.ClientUId = @ClientID    
   and LH1.RowStatusUId = @RowStatusId    
    and LH1.Level = 1    
   LEFT JOIN LocationHierarchy LH2 On SL.Location2 = LH2.LocationId    
   and LH2.ClientUId = @ClientID    
   and LH2.RowStatusUId = @RowStatusId    
   and LH2.Level = 2    
   LEFT JOIN LocationHierarchy LH3 On SL.Location3 = LH3.LocationId    
   and LH3.ClientUId = @ClientID    
   and LH3.RowStatusUId = @RowStatusId    
   and LH3.Level = 3    
  
             
            insert into dbo.CommLevel04Map                                                    
  (                                                    
                CommunicationUId,                                                    
                Level04UId,                                                    
                CreatedBy,                                                    
                ModifiedBy,                                                    
                CreatedOn                                                    
            )                                                    
            select distinct                                                    
                CommsUId,                                                    
                l4.Level04UId,                                                    
                @UserInfoUId,                                                    
                @UserInfoUId,                                                    
                GETDATE()                                                    
            from @StakeholderLocations sl JOIN Level04 l4 ON sl.ShgId = l4.Level04Id AND l4.RowStatusUId = @RowStatusId                                                 
			
			--------------------------------------------------------------------------------------------------------                                                                      
            --CommWorkstreamMap Soft DELETE                                                               
            ----------------------------------------------------------------------------------------------------------                                                                  
            UPDATE CommWorkstreamMap                                                    
            SET RowStatusUid = @InActive                                                    
            FROM CommWorkstreamMap ciws  WITH (NOLOCK)                                                  
                INNER JOIN ValidCOMMLocationHierarchy t1   WITH (NOLOCK)                                                 
                    ON t1.CommunicationUId = ciws.CommunicationUId                                       
            where ciws.RowStatusUid = @RowStatusId  AND t1.TransactionUID=@TransactionUID ;                                                    
                                                    
                                                    
            --------------------------------------------------------------------------------------------------------                                                                      
            --MAPPING CommWorkstreamMap TABLE INSERT BEGIN                                           
            ----------------------------------------------------------------------------------------------------------                                                                
            SELECT C.CommunicationUId,                                   
                   Title,             
                   P.ProjectWorkStreamMapUId,                                                    
                   trim(value) as value                                                    
            into #workstreams                                                    
            FROM ValidCOMMLocationHierarchy C    WITH (NOLOCK)                                                
                CROSS APPLY STRING_SPLIT(WorkStreams, @Delimiter)                                       
                INNER JOIN dbo.ProjectWorkStreamMap P WITH (NOLOCK)                                                   
                    on P.ProjectUId = @projectUId                                                    
                       and trim(value) = trim(P.WorkStreamName)                
    and P.rowstatusuid = @RowStatusId AND C.TransactionUID=@TransactionUID                                    
                                                    
            insert into dbo.CommWorkstreamMap                                                    
            (                                                    
                CommunicationUId,                                                    
                WorkstreamUId,                                                    
                CreatedBy,                                                    
                ModifiedBy,                                                    
                CreatedOn                                       
            )                                                    
            select distinct                                                    
                CommunicationUId,                                            
                ProjectWorkStreamMapUId,                                                    
                @UserInfoUId,                                                    
                @UserInfoUId,                                                    
                GETDATE()                                                    
      from #workstreams                                                    
   
            --------------------------------------------------------------------------------------------------------                                                                      
            --CommCIMap SOFT DELETE                                                                      
            ----------------------------------------------------------------------------------------------------------                                                                
            UPDATE CommCIMap                                                    
            SET RowStatusUid = @InActive                                                    
            FROM CommCIMap ccm       WITH (NOLOCK)                                             
                INNER JOIN ValidCOMMLocationHierarchy t1     WITH (NOLOCK)                                               
                    ON t1.CommunicationUId = ccm.CommunicationUId                                                    
     where ccm.RowStatusUid = @RowStatusId      AND t1.TransactionUID=@TransactionUID            
                                                    
                                                    
            --------------------------------------------------------------------------------------------------------                                                                      
            --MAPPING CommCIMap TABLE INSERT BEGIN                                                                     
            ---------------------------------------------------------------------------------------------------                                                              
            SELECT C.CommunicationUId,                                                    
                   trim(value) as CI                                                    
            into #ChangeImpacts           
            FROM ValidCOMMLocationHierarchy C        WITH (NOLOCK)                                            
                CROSS APPLY STRING_SPLIT(Changeimpacts, @Delimiter)                                      
                WHERE  C.TransactionUID=@TransactionUID   AND Len(TRIM(value)) > 0                         
                                          
                                                          
                                    
                                                    
            insert into CommCIMap                         
            (                                                    
                CommunicationUId,                                                    
    ChangeImpactUId,                                     
                CreatedBy,                                                    
                ModifiedBy                                                    
            )                                                    
            Select C.CommunicationUId,                                                    
                   CI.ChangeImpactUId,                                                    
                   @UserInfoUId,                                                    
                   @UserInfoUId                                                    
            from #ChangeImpacts C                                                    
                inner join ChangeImpact CI                                                    
                  on CI.Title = C.CI      and CI.projectuid = @projectUId                   
                  AND CI.RowStatusUid = @RowStatusId                                          
                                                    
            --------------------------------------------------------------------------------------------------------                                                                      
            --CommLanguageMap SOFT DELETE                                                               
            ----------------------------------------------------------------------------------------------------------                          
            UPDATE CommLanguageMap                                                    
            SET RowStatusUid = @InActive                                                    
            FROM CommLanguageMap clm     WITH (NOLOCK)                                               
                INNER JOIN ValidCOMMLocationHierarchy t1   WITH (NOLOCK)                                                 
                    ON t1.CommunicationUId = clm.CommunicationUId                                                    
            where clm.RowStatusUid = @RowStatusId AND t1.TransactionUID=@TransactionUID                                           
                                                    
                                                    
     --------------------------------------------------------------------------------------------------------                        
            --MAPPING CommLanguageMap TABLE INSERT BEGIN                                                                     
            ---------------------------------------------------------------------------------------------------                                                              
            SELECT C.CommunicationUId,                                                    
                   trim(value) as language                                                    
            into #language                                                    
            FROM ValidCOMMLocationHierarchy C  WITH (NOLOCK)                                                  
         CROSS APPLY STRING_SPLIT(Languages, @Delimiter)                    
         WHERE C.TransactionUID=@TransactionUID                                      
                                          
                                    
                                            
            insert into CommLanguageMap                                   
            (                                                  
                CommunicationUId,                                                    
                ClientLanguageMapUId,                                                    
    CreatedBy,                                                    
                ModifiedBy                                                    
            )                                                    
            Select l.CommunicationUId,                                                    
                   CL.ClientLanguageMapUId,                                                    
                   @UserInfoUId,                                                    
       @UserInfoUId                                                    
            from #language l                                                    
                INNER JOIN ClientLanguageMap CL    WITH (NOLOCK)                                                
                    on trim(CL.LanguageName) = trim(l.language)                
     and CL.clientuid = @clientid  AND                                          
     CL.RowStatusUid = @RowStatusId                                      
                                                    
                                                             
   --------------------------------------------------------------------------------------------------------                                                                      
            --CommLocationMap SOFT DELETE                                                               
            ----------------------------------------------------------------------------------------------------------                                                                
    UPDATE CommLocationMap                                                    
            SET RowStatusUid = @InActive                                                    
            FROM CommLocationMap clm    WITH (NOLOCK)                                                
                INNER JOIN ValidCOMMLocationHierarchy t1   WITH (NOLOCK)                                                 
                    ON t1.CommunicationUId = clm.CommunicationUId                                                    
            where clm.RowStatusUid = @RowStatusId AND t1.TransactionUID=@TransactionUID                                                  
            --------------------------------------------------------------------------------------------------------                                                                      
            --createLocations -- CommLevel04Location TABLE INSERT BEGIN                               
            ----------------------------------------------------------------------------------------------------------                                                                
                                           
       print 'REINSERT'                                                    
            INSERT INTO CommLocationMap                                           
            (                                                    
                CommunicationUID,                                                    
                Location1UId,        
    Location2UId,      
    Location3UId,      
    Level04UId,    
    CommLevel04MapUId,    
                CreatedBy,                                                    
     ModifiedBy                                                    
            )                                            
            select distinct                
                l1.CommsUId,                                                    
                l1.Location1Id,        
    l1.location2Id,      
    l1.location3ID,      
    l4.Level04UId,    
 cl.commlevel04mapuid,    
                @UserInfoUId,                                                    
                @UserInfoUId                                                    
            FROM @StakeholderLocations l1  
   JOIN Level04 l4 ON l1.ShgId = l4.Level04Id AND l4.RowStatusUId = @RowStatusId  
             INNER JOIN Communication  c       WITH (NOLOCK)                                             
                    ON c.CommunicationUId = l1.CommsUId AND c.RowStatusUid = @RowStatusId    
                    INNER JOIN CommLevel04Map cl    
     ON cl.Level04UId = l4.Level04UId    
     AND cl.CommunicationUId = l1.CommsUId    
     AND cl.RowStatusUId = @RowStatusId;                                                                                               
                               
							   

            -------------------------------------------------------------------------------------------------------                                                                      
            --CommContentTypeMap SOFT DELETE                                                               
            ----------------------------------------------------------------------------------------------------------                                                                
            UPDATE CommContentTypeMap                                                    
            SET RowStatusUid = @InActive                                                    
            FROM CommContentTypeMap clm                                                    
   INNER JOIN ValidCOMMLocationHierarchy t1                                                    
             ON t1.CommunicationUId = clm.CommunicationUId                                                    
            where clm.RowStatusUid = @RowStatusId    AND t1.TransactionUID=@TransactionUID                                                
            --------------------------------------------------------------------------------------------------------                                                                      
            --createContentIds -- CommContentTypeMap TABLE INSERT BEGIN                                                                    
      ----------------------------------------------------------------------------------------------------------                                                                
                                                                       
                                                    
                                                    
            Select @MasterTableUID = MasterListUId                                                    
            from MasterList                                   
            where Name = 'ContentType' AND                                          
             RowStatusUid = @RowStatusId                                                                       
                                  
            SELECT C.CommunicationUId,                                                    
                   trim(value) as ListItem,                                                    
                   @MasterTableUID as MasterTableUID                                                    
            into #content                                                    
            FROM ValidCOMMLocationHierarchy C   WITH (NOLOCK)                                                 
                CROSS APPLY STRING_SPLIT(Content, @Delimiter)                  
                WHERE C.TransactionUID=@TransactionUID   AND LEN(TRIM(value)) >0                                                 
                                         
                                                    
            insert into CommContentTypeMap                                                    
            (                                                    
                CommunicationUId,                                                    
                ContentTypeUId,                                                    
                CreatedBy,                                                    
                ModifiedBy                                                    
            )                                 
            Select C.CommunicationUId,                               
                   M.MasterListItemUId,                                                    
                   @UserInfoUId,                                                    
                   @UserInfoUId                                                    
            from ValidCOMMLocationHierarchy C                                                    
                inner join #content CS                                
                    on C.CommunicationUId = CS.CommunicationUId                                                    
                inner join MasterListItem M                                                    
  on M.MasterListUId = CS.MasterTableUID                                                    
                       and M.Name = CS.ListItem  and                                          
                    M.RowStatusUid = @RowStatusId  AND  C.TransactionUID=@TransactionUID                                                 
                          
            --------------------------------------------------------------------------------------------------------                                                                      
            --createContentIds -- CommContentTypeMap TABLE INSERT END                                                             
            ----------------------------------------------------------------------------------------------------------                                                              
                                                                             
            commit TRANSACTION                                                    
                                                    
            select 'Success' as success                                                    
                                                    
                                                               
            INSERT INTO BulkHistory                                                    
            (                                                    
                ClientUId,                                      
                ProgramUId,                                                    
                ProjectUId,                                                    
                FileName,                                                    
                Type,                                                    
                TransactionType,                                                    
                RecordsCount,                                                    
                Status,                                                    
                CreatedBy                        
            )                                                    
            SELECT pr.ClientUId,                                                    
                   Pr.ProgramUId,                                                    
                   projectUId = @projectUId,                                                    
                   FileName = @FileName,                                                    
              Type = 'Communication',                                                    
                   TransactionType = 'Upload',                 
                   RecordsCount = (select count(1) from ValidCOMMLocationHierarchy),                                                 
                   Status = 'SUCCESS',                                                
                   CreatedBy = @UserInfoUId                                            
            From Project P                                                    
                LEFT JOIN Program Pr                                                    
                    on Pr.ProgramUId = P.ProgramUId                                                    
      and Pr.RowStatusUId = @RowStatusId                                                    
            WHERE P.ProjectUId = @projectUId                                              
                  and P.RowStatusUId = @RowStatusId                                         
        ----End inserting the data in history table------                                   
                                
                              
     update FileProcessingDetail                                  
   SET SuccessRecordsCount =(select count(1) from ValidCOMMLocationHierarchy),                                  
   ModifiedOn = Getdate()                                  
   where FileProcessingDetailUId = @FileProcessingDetailId  ;                    
        Truncate table ValidCOMMLocationHierarchy;                    
     
	 
	 UPDATE CommsIntermediate                          
            SET IsDataProcessed = 'Y'                          
            WHERE FileProcessingDetailUId = @FileProcessingDetailId 
        end                                 
                                
                                     
    END TRY                                                    
    BEGIN CATCH                                                    
                                                                
        PRINT 'ROLLBACK'                                                    
                                              
        ROLLBACK                                                   
        PRINT ERROR_MESSAGE()                                          
                                         
        select (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) AS Error                                                    
                                                    
    End CATCH                                                    
                                                    
END