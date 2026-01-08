/******                                            
Usage:                                                       
exec [usp_changeimpactbulkuploadbyschedular_opt]                                                 
  @FileProcessingDetailUId ='312F976E-D5EC-40DE-B02B-122DE87CA672' ,                      
 @projectUID ='CDFA35FF-C564-4864-8444-6575E8748160',                      
 @UserInfoUId ='4F0F4821-3CCB-4C8D-BD54-8659E19A7866',                      
 @FileName ='ChangeImpacts_1000 Comms Project with multiple values_30-Apr-2025_10-23-19.csv',                      
 @createdBy ='4F0F4821-3CCB-4C8D-BD54-8659E19A7866',                            
 @ValidRecords =2   
     
 EXEC [dbo].[usp_changeimpactbulkuploadbyschedular_opt] @FileProcessingDetailUId=N'0532C59C-FB49-4739-8B08-DF88FBFEF51E', @projectUID=N'28665933-4819-4111-AEB5-8297593066AA', @UserInfoUId=N'47CB3309-42FF-4AD9-B445-EDB6ADF6956E', @FileName=N'ChangeImpac  
ts_Transformation Program_04-Apr-2025_12-44-01.csv', @createdBy=N'47CB3309-42FF-4AD9-B445-EDB6ADF6956E', @ValidRecords=4    
****************************************************************************************************                                           
SUMMARY OF CHANGES                                           
Date(yyyy-mm-dd)    Author                     Comments                                           
------------------- ------------------- ------------------------------------------------------------                                           
2024-11-26          Nidhi Jawa              Created new sp                          
***************************************************************************************************/                          
CREATE PROCEDURE [dbo].[usp_changeimpactbulkuploadbyschedular_opt]                       
(                                          
 @FileProcessingDetailUId uniqueidentifier ,                      
 @projectUID uniqueidentifier,                      
 @UserInfoUId uniqueidentifier,                      
 @FileName NVARCHAR(256),                      
 @createdBy uniqueidentifier,                            
 @ValidRecords INT                       
)                       
AS                            
BEGIN         
  
 DECLARE @ActiveRowStatusId as nvarchar(max) ='00100000-0000-0000-0000-000000000000'              
  DECLARE @InactiveRowStatusId as nvarchar(max) = '00200000-0000-0000-0000-000000000000'              
    --SET NOCOUNT ON                                                                        
    BEGIN TRY                            
        BEGIN TRANSACTION                            
                            
        BEGIN                            
                            
            DECLARE @error VARCHAR(MAX)                            
            DECLARE @creatorName VARCHAR(MAX)                  
   DECLARE @Delimiter VARCHAR(1)='|'                
            SET @error = 'No data found!'                            
              IF (SELECT COUNT(1) FROM cifileprocessingdetail WHERE fileprocessingdetailuid = @FileProcessingDetailUId and FileName = @FileName) != 1                      
    THROW 50000, @error, 1;                      
                          
   SET @error = 'Project not found!'                            
            IF (SELECT COUNT(1) FROM project WHERE projectuid = @projectUID) != 1                      
    THROW 50000, @error, 1;    

    ----update filestatus to readytoupload in cifileprocessingdetail table 
	UPDATE CIFileProcessingDetail                              
            SET Status = 'ReadyForUpload',                           
                ModifiedOn = GetDate()                              
            WHERE FileProcessingDetailUId = @FileProcessingDetailUId;  
     -------------------------------------------------------------------------                   
                      
                            
            SET @creatorName =                            
            (                            
    SELECT Name from UserInfo where UserInfoUId = @UserInfoUId                            
            )                            
                            
           /* DECLARE @JsonCsvData NVARCHAR(MAX);                            
            -- Assign the result of the SELECT query to the variable @JsonCsvData                            
            SET @JsonCsvData = TRY_CAST(                            
                           (          
                                   SELECT *            
        FROM ChangeImpactIntermediate                            
                                   WHERE FileProcessingDetailUId =@FileProcessingDetailUId                  
                                AND IsValidRecord = 'Y'                  
       AND (ErrorDescription is null   OR ErrorDescription = ''  )            
                                    FOR JSON PATH                            
                               ) AS NVARCHAR(MAX));     */                       
                        
            ------------------------------------bulk upload ---------------------------------------------                            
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
                        
            SELECT TRY_CONVERT(UNIQUEIDENTIFIER, j.ChangeImpactUID) AS ChangeImpactUID,                            
                   j.Title AS Title,                            
                   j.ChangeSummary AS Summary,                            
                   j.CurrentState AS CurrentState,                            
                   j.FutureState AS FutureState,                            
                   j.Owner AS OWNER,                            
                   j.Level4 AS SHG,                            
                   j.PerceptionofChangePositive AS PerceptionofChangePositive,                            
                   j.PerceptionofChangeNegative AS PerceptionofChangeNegative,                            
                   j.PerceptionofChangeNeutral AS PerceptionofChangeNeutral,                            
                   j.People AS People,                            
                   j.Technology AS Technology,                            
                   j.Process AS Process,                            
                   j.StartDate AS StartDate,                            
                   CASE                            
                       WHEN j.EndDate = '' THEN                            
                           NULL                            
                       ELSE                            
                           j.EndDate                            
                   END AS EndDate,                            
                   j.RiskLevel AS RiskLevel,                            
                   j.RiskLikelihood AS RiskLikelihood,                            
                   j.LocationsLevel1 AS Country,                            
                   j.LocationsLevel2 AS Region,                            
                   j.LocationsLevel3 AS Site,                  
                   j.BusinessProcessLevel1 AS ProcessLevel1,                            
                   j.BusinessProcessLevel2 AS ProcessLevel2,                            
                   j.BusinessProcessLevel3 AS ProcessLevel3,                            
                   j.Workstreams AS Workstreams,                            
                   j.ProjectDependencies AS ProjectDependencies,                            
                   j.Notes AS Notes,                            
                   j.EmployeeExperience AS EmployeeExperience,                            
                   j.Leadership AS Leadership,                            
                   j.CultureAndBehavior AS CultureAndBehavior,                            
                   j.LearningOrSkilling AS LearningOrSkilling,                            
                   j.IDE AS IDE,                            
                   j.DataAndAnalytics AS DataAndAnalytics,                            
                   j.InsightsAndReporting AS InsightsAndReporting,                            
                   j.Security AS Security,                            
                   j.SystemsAndPlatforms AS SystemsAndPlatforms,                            
                   j.ToolsAndTemplates AS ToolsAndTemplates,                            
                   j.OpModel AS OpModel,                            
                   j.ProcessAndProcedures AS ProcessAndProcedures,                            
                   j.OrgDesign AS OrgDesign,                            
                   j.RolesAndResponsibilities AS RolesAndResponsibilities,                            
                   j.WaysOfWorking AS WaysOfWorking,                            
                   j.Governance AS Governance,                            
                   j.Sustainability AS Sustainability,                  
                   j.AIGeneratedFields as AIGeneratedFields,    
       j.ChangeImpactStatus as ChangeImpactStatus,
       j.ChangeImpactState as ChangeImpactState,
                   j.AssignedInterventions as AssignedInterventions,        
                  j.ShgLoc as ShgLoc             
            INTO #CI                            
   FROM ChangeImpactIntermediate    j                        
        WHERE j.FileProcessingDetailUId =@FileProcessingDetailUId                  
                AND j.IsValidRecord = 'Y'                  
       AND (j.ErrorDescription is null   OR j.ErrorDescription = ''  )       
    
                   
            -----------------------------PROJECT ID VALIDATION CHECK--------------------------------------------------------                                        
            SELECT DISTINCT                            
                l1.value                            
            INTO #tempLevel04Names                            
            FROM                            
            (                            
                SELECT trim(value) AS value                            
      FROM #CI                            
                    CROSS APPLY STRING_SPLIT(SHG, @Delimiter)                            
                WHERE trim(value) <> ''                            
            ) l1;                            
                            
                              
          ------------------------------------------------                                             
                            
            ----------------validate date range----------------------------------------------                                  
            -------------------------------------------------------------------------------------------                                  
            MERGE ChangeImpact AS target                            
            USING                            
            (SELECT ci.* FROM #CI AS ci) t                            
            ON target.ChangeImpactUID = t.ChangeImpactUID                            
            WHEN MATCHED AND target.RowStatusUId = @ActiveRowStatusId THEN                            
                UPDATE SET target.Title = t.Title,                            
                           target.ChangeSummary = t.Summary,                            
                       target.CurrentState = t.CurrentState,                            
                           target.FutureState = t.FutureState,                            
                           target.OWNER = t.OWNER,                            
                           target.StartDate = t.StartDate,                
                           target.EndDate = t.EndDate,                            
                           target.RiskLevel = t.RiskLevel,                            
                           target.RiskLikelihood = t.RiskLikelihood,                            
                           target.ProjectDependencies =                            
                           (                            
    SELECT STRING_AGG(CAST(projectuid AS VARCHAR(MAX)), @Delimiter)                            
                               FROM project p                            
                                   JOIN Program pg                            
                                       ON pg.programuid = p.programuid                            
                                          AND pg.programuid = @programuid                            
                                          AND pg.clientuid = @clientid                 
                               WHERE p.name IN (                            
                                                   SELECT value FROM STRING_SPLIT(t.ProjectDependencies, @Delimiter)                            
                                     )                            
                           ),                            
                           target.Notes = t.Notes,                            
                           target.People = t.People,                            
                           target.Process = t.Process,                            
                           target.Technology = t.Technology,  
         target.ChangeImpactStatus = t.ChangeImpactStatus,
         target.ChangeImpactState = t.ChangeImpactState,                                  
                           target.ProjectUId = @projectUID,
                           target.Modifiedon = GetDate(),                            
                           target.ModifiedBy = @UserInfoUId                            
            WHEN NOT MATCHED THEN                            
 INSERT                            
                (                            
                    Title,                            
                    ChangeSummary,                            
                    CurrentState,                            
                    FutureState,                            
                    OWNER,                            
                    StartDate,                            
                    EndDate,                            
                    RiskLevel,                            
                    RiskLikelihood,                            
                    ProjectDependencies,                            
                    Notes,                            
                    People,                            
                    Process,                            
                    Technology,                            
                    ProjectUId,                            
                    creator,                            
                    CreatedBy,                            
                    ModifiedBy,  
     ChangeImpactStatus,
     ChangeImpactState  
                )                            
                VALUES                            
                (   t.Title,                            
                    t.Summary,                            
                    t.CurrentState,                            
                    t.FutureState,                            
                    t.OWNER,                            
                    t.StartDate,                            
                    t.EndDate,                            
                    t.RiskLevel,                            
                    t.RiskLikelihood,                            
                            
                    -- t.CIProjectDependenciesValue,                                                
                    (                            
                        SELECT STRING_AGG(CAST(projectuid AS VARCHAR(MAX)), @Delimiter)                            
                        FROM project p                            
                            JOIN Program pg                            
               ON pg.programuid = p.programuid                            
                                   AND pg.programuid = @programuid                            
                                   AND pg.clientuid = @clientid                           
                        WHERE p.name IN (                            
                                            SELECT value FROM STRING_SPLIT(t.ProjectDependencies, @Delimiter)                            
                                        )                            
                    ),                            
                    t.Notes,                            
                    t.People,                            
                    t.Process,                            
                    t.Technology,                       
                    @projectUID,                            
                    @creatorName,                            
                    @UserInfoUId,                            
                    @UserInfoUId,  
     t.ChangeImpactStatus,
     t.ChangeImpactState
       );                            
                            
            UPDATE t                            
            SET t.ChangeImpactUID = c.ChangeImpactUId                            
            FROM #CI t                            
                JOIN ChangeImpact c                            
                    ON c.title = t.Title                            
                       AND c.RowStatusUId = @ActiveRowStatusId                            
                       AND c.projectUId = @projectUID                
                            
                                           
                 
                -------------------------------------Restore exisiting AIGeneratedFieldsColor              
            UPDATE #CI                              
            SET AIGeneratedFields =               
    CASE               
     WHEN ciws.AIGeneratedFields IS NOT NULL AND t1.AIGeneratedFields IS NOT NULL              
     THEN CONCAT(ciws.AIGeneratedFields, '|', t1.AIGeneratedFields)              
     WHEN ciws.AIGeneratedFields IS NOT NULL AND t1.AIGeneratedFields IS NULL              
     THEN ciws.AIGeneratedFields              
     ELSE t1.AIGeneratedFields              
    END              
   FROM #CI t1              
                INNER JOIN ChangeImpactSubCategoriesScores ciws                             
                    ON t1.ChangeImpactUID = ciws.ChangeImpactUId                              
            where ciws.RowStatusUid = @ActiveRowStatusId              
            ----------------------------------------------------------------------------------------------------------                                                             
            ----SOFT DELETE DATA FROM MAPPING TABLES START                                                            
            ----------------------------------------------------------------------------------------------------------                                      
            UPDATE ChangeImpactSubCategoriesScores                            
            SET RowStatusUid = @InactiveRowStatusId,                            
                ModifiedOn = GETDATE(),                            
                ModifiedBy = @UserInfoUId                            
            FROM ChangeImpactSubCategoriesScores ciws                            
                INNER JOIN #CI t1                            
                    ON t1.ChangeImpactUID = ciws.ChangeImpactUId                            
            where ciws.RowStatusUid = @ActiveRowStatusId                            
                            
            UPDATE CIWorkstreamMap                            
            SET RowStatusUid = @InactiveRowStatusId,                            
                ModifiedOn = GETDATE(),                            
                ModifiedBy = @UserInfoUId                            
            FROM CIWorkstreamMap ciws                            
                INNER JOIN #CI t1                            
                    ON t1.ChangeImpactUID = ciws.ChangeImpactUId                            
            where ciws.RowStatusUid = @ActiveRowStatusId                            
                            
            UPDATE CILevel04Map                            
            SET RowStatusUid = @InactiveRowStatusId,                            
                ModifiedOn = GETDATE(),                            
                ModifiedBy = @UserInfoUId                            
            FROM CILevel04Map cilm                            
                INNER JOIN #CI t1                            
                    ON t1.ChangeImpactUID = cilm.ChangeImpactUId                            
            where cilm.RowStatusUid = @ActiveRowStatusId                            
                            
            UPDATE CILocationMap                            
            SET RowStatusUid = @InactiveRowStatusId,                            
      ModifiedOn = GETDATE(),                            
                ModifiedBy = @UserInfoUId                            
            FROM CILocationMap cilm                            
                INNER JOIN #CI t1                            
                    ON t1.ChangeImpactUID = cilm.ChangeImpactUId                            
            where cilm.RowStatusUid = @ActiveRowStatusId                            
                            
            UPDATE CIBPHMap                            
            SET RowStatusUid = @InactiveRowStatusId,                            
                ModifiedOn = GETDATE(),                            
                ModifiedBy = @UserInfoUId                            
            FROM CIBPHMap cibm                            
                INNER JOIN #CI t1                            
                    ON t1.ChangeImpactUID = cibm.ChangeImpactUId                            
            where cibm.RowStatusUid = @ActiveRowStatusId           
           
        
    UPDATE ciinterventionmap                        
            SET RowStatusUid = '00200000-0000-0000-0000-000000000000',                        
                ModifiedOn = GETDATE(),                        
                ModifiedBy = @UserInfoUId                        
            FROM ciinterventionmap ciws                        
                INNER JOIN #CI t1                        
                    ON t1.ChangeImpactUID = ciws.ChangeImpactUId                        
            where ciws.RowStatusUid = '00100000-0000-0000-0000-000000000000'         
        
            
   -------------------------------------mapping assigned interventions--------------------------        
   SELECT         
    ChangeImpactUId,         
    value        
   INTO #ciAssignedIntervention        
   FROM         
    #CI        
   CROSS APPLY         
    STRING_SPLIT(AssignedInterventions, @Delimiter);        
        
   INSERT INTO ciinterventionmap        
   (        
   ChangeImpactUId,        
   InterventionUId,        
   CreatedBy,                        
            ModifiedBy          
   )        
   SELECT c.ChangeImpactUId,        
   i.InterventionUId,        
   @UserInfoUId,        
   @UserInfoUId        
   FROM #ciAssignedIntervention c        
   INNER JOIN intervention i on i.Name = c.value and  i.rowstatusuid ='00100000-0000-0000-0000-000000000000'        
                            
                            
            ----------------------------------------------------------------------------------------------------------                                                                          
            ----MAPPING WORKSTREAMS TABLE INSERT BEGIN                                                                          
            ------------------------------------------------------------------------------------------------------------                                                                          
            SELECT title,                            
                   value                            
            INTO #workstreams                            
            FROM #CI                            
                CROSS APPLY STRING_SPLIT(workstreams, @Delimiter);             
                            
            --REINSERT                                                                               
            INSERT INTO CIWorkstreamMap                            
  (                            
     ChangeImpactUId,                            
                WorkstreamUId,                            
                CreatedBy,                            
                ModifiedBy                            
            )                            
            SELECT c.ChangeImpactUId,                            
                   ProjectWorkStreamMapUId,                            
                   @UserInfoUId,                            
                   @UserInfoUId                            
            FROM #workstreams w1                            
   INNER JOIN ProjectWorkStreamMap w                            
                    ON w1.value = w.WorkStreamName                            
                       AND w.RowStatusUId = @ActiveRowStatusId                            
                INNER JOIN changeimpact c                            
                    ON c.title = w1.title                            
                       AND c.projectuid = w.ProjectUId                            
                       AND c.RowStatusUId = @ActiveRowStatusId            
            WHERE c.ChangeImpactUId IS NOT NULL                            
                  AND ProjectWorkStreamMapUId IS NOT NULL                            
                  AND w.ProjectUId = @projectUID                
                    
                      
            ----------------------------------------------------------------------------------------------------------                                        
            ----MAPPING WORKSTREAMS TABLE INSERT END                                                                     
            ------------------------------------------------------------------------------------------------------------                                                        
            ----------------------------------------------------------------------------------------------------------                                                                          
            ----MAPPING CILevel04Map TABLE INSERT BEGIN                                                                          
            ------------------------------------------------------------------------------------------------------------                                                                          
            SELECT title,                            
                   TRIM(value) AS value,                            
                   ChangeImpactUID as ChangeImpactUID                            
            INTO #shg                            
            FROM #CI                            
                CROSS APPLY STRING_SPLIT(SHG, @Delimiter);                            
            DECLARE @shg [dbo].[shg];                          
                            
            INSERT INTO @shg                            
            SELECT (s.title) AS title,                            
                   (s.value) AS value,                            
                   NULL AS PerceptionOfChange,                            
                   (s.ChangeImpactUID) as ChangeImpactUID                            
            FROM #shg s                            
                            
                            
            SELECT title,                            
                   TRIM(value) AS value,                            
                   ChangeImpactUID                    
            INTO #perceptionofChangePositive                            
            FROM #CI                            
                CROSS APPLY STRING_SPLIT(PerceptionofChangePositive, @Delimiter);                      
                            
            SELECT title,                            
                   TRIM(value) AS value,                            
   ChangeImpactUID                            
            INTO #perceptionofChangeNegative                            
            FROM #CI                            
                CROSS APPLY STRING_SPLIT(PerceptionofChangeNegative, @Delimiter);                            
                            
         SELECT title,                            
                   TRIM(value) AS value,                            
                   ChangeImpactUID                            
            INTO #perceptionofChangeNeutral                            
            FROM #CI                    
                CROSS APPLY STRING_SPLIT(PerceptionofChangeNeutral, @Delimiter);                            
                            
            UPDATE @shg                            
            SET PerceptionOfChange = 'Positive'                            
            FROM @shg AS s                            
                JOIN #perceptionofChangePositive AS pcp                            
                    ON s.ChangeImpactUID = pcp.ChangeImpactUID                            
                       --s.title = pcp.title                                    
         AND s.value = pcp.value;                            
                            
            UPDATE @shg                            
            SET PerceptionOfChange = 'Negative'                            
            FROM @shg AS s                            
                JOIN #perceptionofChangeNegative pcn                            
  ON s.ChangeImpactUID = pcn.ChangeImpactUID                            
                       --s.title = pcn.title                                    
   AND s.value = pcn.value;                            
                            
            UPDATE @shg                            
            SET PerceptionOfChange = 'Neutral'                            
            FROM @shg AS s                            
                JOIN #perceptionofChangeNeutral pcne                            
                    ON s.ChangeImpactUID = pcne.ChangeImpactUID                            
                       --s.title = pcne.title                                    
                       AND s.value = pcne.value;                            
                            
            UPDATE @shg                            
            SET PerceptionOfChange = 'TBD'                            
            WHERE PerceptionOfChange IS NULL;                            
                            
                              
                            
            INSERT INTO CILevel04Map                            
            (                            
                ChangeImpactUId,                            
                Level04UId,                            
                PerceptionOfChange,                            
                CreatedBy,                            
                ModifiedBy                            
            )                            
            SELECT c.ChangeImpactUId,                            
                   l4.Level04UId,                            
                   sh.PerceptionOfChange,                            
                   @UserInfoUId,                            
                   @UserInfoUId                            
            FROM @shg sh                            
                INNER JOIN Level04 l4                            
                    ON (sh.value) = l4.Name                            
                INNER JOIN ProjectLevel04Map pl4                            
                    ON pl4.Level04UId = l4.Level04UId                            
                       AND pl4.ProjectUId = @projectUID                            
                       AND pl4.RowStatusUId = @ActiveRowStatusId                            
                INNER JOIN changeimpact c                            
                    ON sh.ChangeImpactUID = c.Changeimpactuid                            
                       AND c.ProjectUId = @projectUID                            
                       AND c.RowStatusUId = @ActiveRowStatusId                            
            WHERE l4.Level04UId IS NOT NULL                            
                  AND PerceptionOfChange IS NOT NULL                            
                  AND c.RowStatusUId = @ActiveRowStatusId                            
                            
              
            ----------------------------------------------------------------------------------------------------------                                                                          
            ----MAPPING CILevel04Map TABLE INSERT END                                                                          
            ------------------------------------------------------------------------------------------------------------                                                                          
            ----------------------------------------------------------------------------------------------------------                                                                          
            ----MAPPING CINotesMap TABLE INSERT BEGIN                                                                 
            ------------------------------------------------------------------------------------------------------------                                 
                            
            update CINotesMap                            
            set RowStatusUId = @InactiveRowStatusId,                            
                ModifiedBy = @UserInfoUId,                            
                modifiedon = GetDate()                            
            where ChangeImpactUId in (                            
                                         SELECT ci.ChangeImpactUID FROM #CI AS ci                            
                                     )                            
                            
                            
   MERGE CINotesmap AS cinm                            
            USING                            
            (SELECT ci.* FROM #CI AS ci) t                            
            on 1 = 0                            
            when not matched then                       
                INSERT                            
                (                            
                    ChangeImpactUId,                            
                    NotesDescription,                            
                    Reaction,                            
                    CreatedBy,                            
                    ModifiedBy                            
                )                            
                values                            
             (t.ChangeImpactUId, t.Notes, 'TBD', @UserInfoUId, @UserInfoUId);                            
                            
                            
            ----------------------------------------------------------------------------------------------------------                                                                          
            ----MAPPING CINotesMap TABLE INSERT END                                           
            ------------------------------------------------------------------------------------------------------------                                                                          
            ----------------------------------------------------------------------------------------------------------                                                                          
            ----MAPPING CILocationMap TABLE INSERT BEGIN                                                                          
            ------------------------------------------------------------------------------------------------------------                                                                          
 DECLARE @LowestLocation INT;                            
                            
                        
 select @LowestLocation = max(Level) from LocationHierarchy L1  where L1.ClientUId = @ClientID                         
  and L1.RowStatusUId = @ActiveRowStatusId                   
  /*                   
  DECLARE @ShgLocJSON table(ChangeImpactUID UNIQUEIDENTIFIER, Title NVarchar(MAX), shglocjson NVARCHAR(MAX));                            
  Insert into @ShgLocJSON (ChangeImpactUID, title, shglocjson)                            
  Select ChangeImpactUID, Title, ShgLoc                            
  from #CI                          
                              
  DECLARE @StakeholderLocations TABLE (                             
   ChangeImpactUID UNIQUEIDENTIFIER,                            
   Title NVARCHAR(MAX),                            
   ShgId INT,                              
   Location3Id INT NULL,                
   Location2Id INT NULL,                
   Location1Id INT  NULL  
 );                              
   Insert into @StakeholderLocations(ChangeImpactUID,Title ,ShgId, Location3Id,Location2Id,Location1Id)                              
   Select c.ChangeImpactUID, c.title,  TRY_CAST(Shglocs.shg AS INT) as ShgId,                  
   CASE WHEN @LowestLocation = 3 THEN TRY_CAST(locations.value AS INT) END AS Location3Id,  
    CASE WHEN @LowestLocation = 2 THEN TRY_CAST(locations.value AS INT) END AS Location2Id,  
    CASE WHEN @LowestLocation = 1 THEN TRY_CAST(locations.value AS INT) END AS Location1Id    
                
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
  
IF(@LowestLocation = 3) BEGIN  
     UPDATE sl  
    SET sl.Location2Id = lh2.locationid,  
    sl.Location1Id =lh1.locationid  
  FROM @StakeholderLocations sl  
  INNER JOIN locationhierarchy lh3 on lh3.locationid = sl.location3Id and lh3.level = 3 and lh3.RowStatusUId = @ActiveRowStatusId      
  INNER JOIN locationhierarchy lh2 on lh3.parentId = lh2.locationUId and lh2.level = 2 and lh2.RowStatusUId = @ActiveRowStatusId      
  INNER JOIN locationhierarchy lh1 on lh2.parentId = lh1.locationUId and lh1.level = 1 and lh1.RowStatusUId = @ActiveRowStatusId      
END  
  
IF(@LowestLocation = 2) BEGIN  
     UPDATE sl  
    SET sl.Location1Id =lh1.locationid  
  FROM @StakeholderLocations sl  
  INNER JOIN locationhierarchy lh2 on lh2.locationid = sl.location2Id and lh2.level = 2 and lh2.RowStatusUId = @ActiveRowStatusId      
  INNER JOIN locationhierarchy lh1 on lh2.parentId = lh1.locationUId and lh1.level = 1 and lh1.RowStatusUId = @ActiveRowStatusId      
END  
                       
  */  
    DECLARE @RowStatusId NVARCHAR(255) = '00100000-0000-0000-0000-000000000000';                           

     update c                                                  
            set c.ChangeImpactUId = CM.ChangeImpactUId                                                  
            FROM CIIntermediateLocation c    WITH (NOLOCK)                  
              INNER  join ChangeImpact CM     WITH (NOLOCK)                                             
                    on CM.Title = c.Title                                                  
                       and CM.ProjectUId = @projectUId                
        and CM.RowStatusUId=@RowStatusId                
        AND c.FileProcessingDetailUId=@FileProcessingDetailUId    
    
            
              
   INSERT INTO CILocationMap                            
            (                            
                ChangeImpactUId,                            
                Location1UId,                            
                Location2UId,                            
                Location3UId,            
    Level04UId,              
    CILevel04MapUId  ,            
                CreatedBy,                            
                ModifiedBy              
            )    
     
  
   select distinct              
                l1.ChangeImpactUID,                                                  
             case when @LowestLocation = 3 then  
    LH3.LocationUId  
    when @LowestLocation = 2 then  
     LH2.LocationUId  
 when @LowestLocation = 1 then  
    LH1.LocationUId  
    end ,  
     case when @LowestLocation = 3 then  
    LH2.LocationUId  
    when @LowestLocation = 2 then  
     LH1.LocationUId  
 when @LowestLocation = 1 then  
   null  
    end ,  
  
     case when @LowestLocation = 3 then  
   LH1.LocationUId  
    when @LowestLocation = 2 then  
     null  
 when @LowestLocation = 1 then  
   null  
    end,   
  
    l1.Level04UID,  
 cl.cilevel04mapuid,  
                @UserInfoUId,                                                  
                @UserInfoUId                                                  
            FROM CIIntermediateLocation l1                                                          
                    INNER JOIN CILevel04Map cl  
     ON cl.Level04UId = l1.Level04UID  
     AND cl.ChangeImpactUID = l1.ChangeImpactUID  
     AND cl.RowStatusUId = @RowStatusId  
      LEFT JOIN LocationHierarchy LH1 On l1.LocationID = LH1.LocationId  
   and LH1.ClientUId = @ClientID  
   and LH1.RowStatusUId = @RowStatusId  
    and LH1.Level = @LowestLocation  
   LEFT JOIN LocationHierarchy LH2 On LH1.ParentId = LH2.LocationUId  
   and LH2.ClientUId = @ClientID  
   and LH2.RowStatusUId = @RowStatusId  
     
   LEFT JOIN LocationHierarchy LH3 On LH2.ParentId = LH3.LocationUId  
   and LH3.ClientUId = @ClientID  
   and LH3.RowStatusUId = @RowStatusId  
   WHERE l1.FileProcessingDetailUId=@FileProcessingDetailUId  
            
  
  
               
           
            --------------------------------------------------------------------------------------------------------                                                                          
            --MAPPING CILocationMap TABLE INSERT END                                                                          
            ----------------------------------------------------------------------------------------------------------                                                                          
            --------------------------------------------------------------------------------------------------------                                                          
            --MAPPING BusinessProcessHierarchy TABLE INSERT BEGIN                                                                          
            ----------------------------------------------------------------------------------------------------------                                                               
            SELECT b1.*,                            
                   bph1.BusinessProcessHierarchyUId,                            
    bph1.Name,                            
                   bph1.ParentId                            
            INTO #ProcessLevel1                            
            FROM                            
            (                            
                SELECT ChangeImpactUID,                            
                       title,                            
                       trim(value) AS value                            
                FROM #CI                            
                    CROSS APPLY STRING_SPLIT(ProcessLevel1, @Delimiter)                            
            ) b1                            
                INNER JOIN BusinessProcessHierarchy bph1                            
                    ON b1.value = bph1.name                  
      AND bph1.level = 1                  
                       AND bph1.ClientUId = @clientid                            
                            
   
            SELECT b2.*,                            
                   bph2.BusinessProcessHierarchyUId,                            
                   bph2.Name,                            
                   bph2.ParentId                            
            INTO #ProcessLevel2                            
            FROM                            
            (                            
                SELECT ChangeImpactUID,                            
                       title,                            
                       CASE                            
                           WHEN                            
                           (                            
                               value IS NOT NULL                            
                               AND value != ''                            
                           ) THEN                            
                               LEFT(value, CHARINDEX('/', value) - 1)                            
                           ELSE                            
                               NULL                            
                       END AS BPH1,              
                       CASE                            
                           WHEN                            
                           (                            
                               value IS NOT NULL                            
                       AND value != ''                      
                           ) THEN                            
                               SUBSTRING(value, CHARINDEX('/', value) + 1, LEN(value) - CHARINDEX('/', value))                            
                           ELSE                            
                               NULL                            
END AS value                            
                FROM #CI                            
                    CROSS APPLY STRING_SPLIT(ProcessLevel2, @Delimiter)                            
                WHERE value <> ''                            
            ) b2                            
                INNER JOIN BusinessProcessHierarchy bph1                            
                    ON b2.BPH1 = bph1.name                  
     AND bph1.level = 1                  
                       AND bph1.ClientUId = @clientid                            
                INNER JOIN BusinessProcessHierarchy bph2                            
            ON b2.value = bph2.name                            
                       AND bph1.BusinessProcessHierarchyId = bph2.ParentId                            
      AND bph2.level = 2                  
            SELECT b3.*,                            
                   bph3.BusinessProcessHierarchyUId,                            
                   bph3.Name,                            
                   bph3.ParentId                            
            INTO #ProcessLevel3                            
            FROM                            
            (                            
                SELECT ChangeImpactUID,                            
                       title,                            
            CASE                            
                           WHEN                            
                           (                            
                               value IS NOT NULL                            
                               AND value != ''                            
                          ) THEN                            
                               LEFT(value, CHARINDEX('/', value) - 1)                            
                           ELSE                            
                               NULL                            
                       END AS BPH1,                            
                       CASE                            
                           WHEN                            
                           (                            
                  value IS NOT NULL                            
                AND value != ''                            
                           ) THEN                            
                               SUBSTRING(                            
                                            value,                            
                                            CHARINDEX('/', value) + 1,                            
                                            CHARINDEX('/', value, CHARINDEX('/', value) + 1) - CHARINDEX('/', value)                            
                                            - 1                            
                                        )                            
                           ELSE                            
                               NULL                            
                       END AS BPH2,                            
                CASE                            
                           WHEN                            
                           (                            
                               value IS NOT NULL                            
                               AND value != ''                            
                           ) THEN                            
                               SUBSTRING(                            
                                            value,                      
                                            CHARINDEX('/', value, CHARINDEX('/', value) + 1) + 1,                            
                                            LEN(value) - CHARINDEX('/', value, CHARINDEX('/', value) + 1)                            
                                        )                            
                           ELSE                            
                               NULL                            
                       END AS value           
                FROM #CI                            
                    CROSS APPLY STRING_SPLIT(ProcessLevel3, @Delimiter)                            
                WHERE value <> ''                            
            ) b3                            
                INNER JOIN BusinessProcessHierarchy bph1                            
ON b3.BPH1 = bph1.name                            
                       AND bph1.ClientUId = @clientid                  
        AND bph1.level = 1                  
                       AND bph1.rowstatusuid = @ActiveRowStatusId                            
                INNER JOIN BusinessProcessHierarchy bph2                            
                    ON b3.BPH2 = bph2.name                            
                       AND bph1.BusinessProcessHierarchyId = bph2.ParentId                  
        AND bph2.level = 2                  
                       AND bph2.rowstatusuid = @ActiveRowStatusId                            
                INNER JOIN BusinessProcessHierarchy bph3                            
                    ON b3.value = bph3.name                            
                       AND bph2.BusinessProcessHierarchyId = bph3.ParentId                            
                       AND bph3.rowstatusuid = @ActiveRowStatusId                            
        AND bph3.level = 3       
            --REINSERT                                                                 
            PRINT 'REINSERT bPH'                            
                           
            INSERT INTO CIBPHMap                            
            (                            
                ChangeImpactUId,                            
   BusinessProcessHierarchyUId,                            
                CreatedBy,                            
                ModifiedBy                            
            )                            
            SELECT DISTINCT                            
                ChangeImpactUId,                            
                pl1.BusinessProcessHierarchyUId,          
                @UserInfoUId,                            
                @UserInfoUId                              FROM #ProcessLevel1 pl1                            
                            
            INSERT INTO CIBPHMap                            
            (                            
                ChangeImpactUId,                            
                BusinessProcessHierarchyUId,                            
                CreatedBy,                            
                ModifiedBy                            
            )                            
            SELECT DISTINCT                            
                pl2.ChangeImpactUId,                            
                pl2.BusinessProcessHierarchyUId,                            
                @UserInfoUId,                            
                @UserInfoUId                            
        FROM #ProcessLevel2 pl2                            
                            
            INSERT INTO CIBPHMap                            
            (                            
                ChangeImpactUId,                            
                BusinessProcessHierarchyUId,                     
                CreatedBy,                            
                ModifiedBy                            
            )                            
            SELECT DISTINCT                            
                ChangeImpactUId,                            
                pl3.BusinessProcessHierarchyUId,                            
                @UserInfoUId,                            
                @UserInfoUId        
            FROM #ProcessLevel3 pl3                            
                            
                            
            INSERT INTO ChangeImpactSubCategoriesScores                            
            (                            
                ChangeImpactUId,                            
                [EmployeeExperience],                            
                [Leadership],                            
                [CultureBehaviorChange],                            
                [LearningSkilling],                            
                [IDE],                            
                [OpModel],                            
                [ProcessProcedures],                            
                [OrgDesign],                            
                [RolesResponsibilities],                                    [WorkingWays],                            
                [Governance],                            
                [Sustainability],                            
                [DataAnalytics],                            
                [InsightsReporting],                            
                [Security],                            
                [SystemPlatform],                            
                [ToolsTemplate],                  
                [AIGeneratedFields],                            
                [RowStatusUId],                            
                [CorrelationUId],                            
                CreatedBy,                            
                CreatedOn                           
            )                          
            SELECT DISTINCT                            
   ChangeImpactUId,                            
                EmployeeExperience,                         
                Leadership,                            
                CultureAndBehavior,                            
                LearningOrSkilling,                            
                IDE,                            
                OpModel,                            
                ProcessAndProcedures,                            
                OrgDesign,                            
                RolesAndResponsibilities,                            
                WaysOfWorking,                            
Governance,   
                Sustainability,                            
          DataAndAnalytics,                            
                InsightsAndReporting,                            
                Security,                            
                SystemsAndPlatforms,                            
                ToolsAndTemplates,                    
                AIGeneratedFields,                          
                @ActiveRowStatusId,                            
                '00000000-0000-0000-0000-000000000000',                            
                @UserInfoUId,                            
                GETDATE()                            
            FROM #CI                            
                            
                            
            UPDATE ChangeImpactIntermediate                            
            SET IsDataProcessed = 'Y'                            
            WHERE FileProcessingDetailUId = @FileProcessingDetailUId and IsValidRecord = 'Y'                  
   AND( ErrorDescription is null OR  ErrorDescription ='');                         
                            
                            
                                
   UPDATE CIFileProcessingDetail                    
   SET                     
    Status = CASE                     
       WHEN FailedRecordsCount = 0 THEN 'Completed'                    
       ELSE 'Failed'                    
       END,                    
    ModifiedOn = GETDATE(),                    
    ModifiedBy = @UserInfoUId,                    
    SuccessRecordsCount = @ValidRecords                    
   WHERE                     
    FileProcessingDetailUId = @FileProcessingDetailUId;                      
                 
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
                   projectUId = @projectUID,                          
                   FileName = @FileName,                          
                   Type = 'ChangeImpact',                          
                   TransactionType = 'Upload',                          
                   RecordsCount = @ValidRecords,                        
                   Status = 'SUCCESS',                          
                   CreatedBy = @UserInfoUId                          
            From Project P                          
                LEFT JOIN Program Pr                          
                    on Pr.ProgramUId = P.ProgramUId                          
                       and Pr.RowStatusUId = @ActiveRowStatusId                          
            WHERE P.ProjectUId = @projectUID                          
                  and P.RowStatusUId = @ActiveRowStatusId   
        
  
                            
            COMMIT TRANSACTION                            
                            
            SELECT 'Bulk upload completed!' as success , @FileName as FileName            
        END                            
    END TRY                            
    BEGIN CATCH                            
        -- Handle any errors that occur during the execution.                                                                      
        -- Roll back the transaction and return an error message.                                                                   
        PRINT 'ROLLBACK'                            
        ROLLBACK TRANSACTION                            
  IF(ERROR_NUMBER() != 200) BEGIN                            
   -- Update the ErrorDescription in ChangeImpactIntermediate                            
            UPDATE ChangeImpactIntermediate                  
            SET ErrorDescription = ERROR_MESSAGE(),                              
                IsDataProcessed = 'N'                              
            WHERE FileProcessingDetailUId = @FileProcessingDetailUId and IsValidRecord = 'Y' and (ErrorDescription is null OR ErrorDescription = '');                              
                            
            UPDATE CIFileProcessingDetail                            
            SET Status = 'Failed',                         
                SuccessRecordsCount = 0,                        
                FailedRecordsCount = ISNULL(FailedRecordsCount, 0) + @ValidRecords,                            
                ModifiedOn = GetDate(),                            
                ModifiedBy = @UserInfoUId                            
            WHERE FileProcessingDetailUId = @FileProcessingDetailUId;                            
  END                            
        select error = ERROR_MESSAGE()                            
    END CATCH                            
END
GO


