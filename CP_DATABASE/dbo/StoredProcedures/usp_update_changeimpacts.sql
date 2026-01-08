
/*                                
Procedure:          [usp_update_changeimpacts]                                
Create Date:        2025-04-07                                
Author:             NEERAJ KUMAR                               
Description:        This SP will update CI Data                                
Call by:            Repo - [CP_ChangeImpact]                                
Affected table(s):                                 
Used By:            Change Impact Page                                
                        
 exec usp_update_changeimpacts        
 @JsonArray=N'{"title":"test1030 update564","summary":"Implement programs for logistics and transport improvements",            
 "currentState":"Inadequate services from Logistics and transport providers",            
 "futureState":"Negotiated contracts and renewed service from Logistics and Transport providers",            
 "owner":"Security Lead","creator":"Amiel","startDate":"2024-10-09T18:30:00.000Z",            
 "level04":[{"id":"3BA2B3B8-CD06-4FCA-847E-13772360DED6","perceptionOfChange":"Positive"}],            
 "degreeOfImpactPeople":2,"degreeOfImpactProcess":0,"degreeOfImpactTechnology":5,"riskLevel":"Low",            
 "riskLikelihood":"High","location1Ids":["977DFA28-975C-4F81-8AF6-21ECB9C4F72C"],"location2Ids":["BC36609B-F48A-41F9-AD02-A4BE05583709"],            
 "location3Ids":["BE585790-D7E2-4F55-A271-3FB4CF295643"],"notes":{"notes":""},"businessProcessLevel1Ids":[],"modifications":"Sample Modification",            
 "EmployeeExperience":2,"Leadership":2,"CultureBehaviourChange":1,"LearningOrSkilling":2,"IDE":1,"OpModel":0,            
 "ProcessAndProcedures":0,"OrgDesign":0,"RolesAndResponsibilities":0,"WaysOfWorking":0,"Governance":0,"Sustainability":0,            
 "DataAndAnalytics":5,"InsightsAndReporting":4,"Security":4,"SystemsAndPlatforms":5,"ToolsAndTemplates":5}',             
 @projectId=N'9F6409BC-543A-4E79-BAF5-7903EA268F37', @changeImpactId=N'4CE513BB-EBD9-4D5A-A6BA-64AA01A2E614',            
 @userInfoId=N'AE9B68B1-FE0C-4202-897D-1F072D59AEAF'                    
                        
        
**************************************************************************************************                                
*/          
CREATE PROCEDURE [dbo].[usp_update_changeimpacts]          
(          
    @JsonArray NVARCHAR(MAX),          
    @projectId UNIQUEIDENTIFIER,          
    @changeImpactId UNIQUEIDENTIFIER,          
    @aiGeneratedFields NVARCHAR(MAX) = 'All',          
    @userInfoId UNIQUEIDENTIFIER          
)          
AS          
BEGIN          
    BEGIN TRY          
        BEGIN TRANSACTION          
          
        DECLARE @ActiveRowStatusId AS NVARCHAR(100)          
        SET @ActiveRowStatusId = '00100000-0000-0000-0000-000000000000'
		DECLARE @InactiveRowStatusId AS NVARCHAR(100)          
        SET @InactiveRowStatusId = '00200000-0000-0000-0000-000000000000' 
          
        DECLARE @Title NVARCHAR(MAX)          
        DECLARE @Summary NVARCHAR(MAX)          
        DECLARE @CurrentState NVARCHAR(MAX)          
        DECLARE @FutureState NVARCHAR(MAX)          
        DECLARE @Creator NVARCHAR(256)          
        DECLARE @Owner NVARCHAR(MAX)          
        DECLARE @StartDate DATETIME          
        DECLARE @EndDate DATETIME          
        DECLARE @DegreeOfImpactPeople NVARCHAR(MAX)          
        DECLARE @DegreeOfImpactProcess NVARCHAR(MAX)          
        DECLARE @DegreeOfImpactTechnology NVARCHAR(MAX)          
        DECLARE @EmployeeExperience NVARCHAR(MAX)          
        DECLARE @Leadership NVARCHAR(MAX)          
        DECLARE @CultureBehaviourChange NVARCHAR(MAX)          
        DECLARE @LearningOrSkilling NVARCHAR(MAX)          
        DECLARE @IDE NVARCHAR(MAX)          
       DECLARE @OpModel NVARCHAR(MAX)          
        DECLARE @ProcessAndProcedures NVARCHAR(MAX)          
        DECLARE @OrgDesign NVARCHAR(MAX)          
        DECLARE @RolesAndResponsibilities NVARCHAR(MAX)          
        DECLARE @WaysOfWorking NVARCHAR(MAX)          
        DECLARE @Governance NVARCHAR(MAX)          
        DECLARE @Sustainability NVARCHAR(MAX)          
        DECLARE @DataAndAnalytics NVARCHAR(MAX)          
        DECLARE @InsightsAndReporting NVARCHAR(MAX)          
        DECLARE @Security NVARCHAR(MAX)          
        DECLARE @SystemsAndPlatforms NVARCHAR(MAX)          
        DECLARE @ToolsAndTemplates NVARCHAR(MAX)          
        DECLARE @RiskLevel NVARCHAR(MAX)          
        DECLARE @RiskLikelihood NVARCHAR(MAX)          
        DECLARE @ProjectDependenciesUIds NVARCHAR(MAX)          
        DECLARE @Notes NVARCHAR(MAX)          
        DECLARE @Modifications NVARCHAR(MAX)          
        DECLARE @error VARCHAR(MAX)       
  DECLARE @ChangeImpactStatus NVARCHAR(MAX)        
  DECLARE @ChangeImpactState NVARCHAR(MAX)        
  DECLARE @AIGenFields NVARCHAR(MAX)   
    DECLARE @shgallkeys NVARCHAR(MAX)    
  
      
          
        -- Extract data from the JSON input.                                                                            
        SELECT @Title = Title,          
               @Summary = Summary,          
               @CurrentState = CurrentState,          
               @FutureState = FutureState,          
               @Creator = Creator,          
               @Owner = OWNER,          
               @StartDate = StartDate,          
               @EndDate = EndDate,          
               @DegreeOfImpactPeople = DegreeOfImpactPeople,          
               @DegreeOfImpactProcess = DegreeOfImpactProcess,          
               @DegreeOfImpactTechnology = DegreeOfImpactTechnology,          
               @IDE = IDE,          
               @EmployeeExperience = EmployeeExperience,          
               @Leadership = Leadership,          
               @CultureBehaviourChange = CultureBehaviourChange,          
               @LearningOrSkilling = LearningOrSkilling,          
               @DataAndAnalytics = DataAndAnalytics,          
               @InsightsAndReporting = InsightsAndReporting,          
               @Security = Security,          
               @SystemsAndPlatforms = SystemsAndPlatforms,          
               @ToolsAndTemplates = ToolsAndTemplates,          
               @OpModel = OpModel,          
               @ProcessAndProcedures = ProcessAndProcedures,          
               @OrgDesign = OrgDesign,          
               @RolesAndResponsibilities = RolesAndResponsibilities,          
               @WaysOfWorking = WaysOfWorking,          
               @Governance = Governance,          
               @Sustainability = Sustainability,          
               @RiskLevel = RiskLevel,          
               @RiskLikelihood = RiskLikelihood,          
               @ProjectDependenciesUIds = ProjectDependenciesUIds,          
               @Notes = Notes,          
               @Modifications = Modifications,         
      @ChangeImpactStatus= ChangeImpactStatus,      
      @ChangeImpactState= ChangeImpactState,    
   @AIGenFields = AIGenFields  ,  
    @shgallkeys = shgallkeys  
  
        FROM          
            OPENJSON(@JsonArray)          
            WITH          
            (          
                Title NVARCHAR(MAX) '$.title',          
                Summary NVARCHAR(MAX) '$.summary',          
                CurrentState NVARCHAR(MAX) '$.currentState',          
                FutureState NVARCHAR(MAX) '$.futureState',          
                Creator NVARCHAR(256) '$.creator',          
                OWNER NVARCHAR(MAX) '$.owner',          
                StartDate DATETIME '$.startDate',          
                EndDate DATETIME '$.endDate',          
                DegreeOfImpactPeople NVARCHAR(MAX) '$.degreeOfImpactPeople',          
                DegreeOfImpactProcess NVARCHAR(MAX) '$.degreeOfImpactProcess',       
                DegreeOfImpactTechnology NVARCHAR(MAX) '$.degreeOfImpactTechnology',          
                IDE NVARCHAR(MAX) '$.IDE',          
                EmployeeExperience NVARCHAR(MAX) '$.EmployeeExperience',          
                Leadership NVARCHAR(MAX) '$.Leadership',          
                CultureBehaviourChange NVARCHAR(MAX) '$.CultureBehaviourChange',          
                LearningOrSkilling NVARCHAR(MAX) '$.LearningOrSkilling',          
                DataAndAnalytics NVARCHAR(MAX) '$.DataAndAnalytics',          
                InsightsAndReporting NVARCHAR(MAX) '$.InsightsAndReporting',          
                Security NVARCHAR(MAX) '$.Security',          
                SystemsAndPlatforms NVARCHAR(MAX) '$.SystemsAndPlatforms',          
                ToolsAndTemplates NVARCHAR(MAX) '$.ToolsAndTemplates',          
                OpModel NVARCHAR(MAX) '$.OpModel',          
                ProcessAndProcedures NVARCHAR(MAX) '$.ProcessAndProcedures',          
                OrgDesign NVARCHAR(MAX) '$.OrgDesign',          
                RolesAndResponsibilities NVARCHAR(MAX) '$.RolesAndResponsibilities',          
        WaysOfWorking NVARCHAR(MAX) '$.WaysOfWorking',          
                Governance NVARCHAR(MAX) '$.Governance',          
                Sustainability NVARCHAR(MAX) '$.Sustainability',          
                RiskLevel NVARCHAR(MAX) '$.riskLevel',          
                RiskLikelihood NVARCHAR(MAX) '$.riskLikelihood',          
                ProjectDependenciesUIds NVARCHAR(MAX) '$.projectDependencyIds',          
                Notes NVARCHAR(MAX) '$.notes.notes',          
                Modifications NVARCHAR(MAX) '$.modifications',      
    ChangeImpactStatus  NVARCHAR(MAX) '$.changeImpactStatus',      
    ChangeImpactState  NVARCHAR(MAX) '$.changeImpactState'  ,    
 AIGenFields NVARCHAR(MAX) '$.AIGenFields'   ,  
 shgallkeys nvarchar(max) '$.shgallkeys' as JSON  
            )          
          
        SET @error = dbo.fn_convert_error('422', 'Provide valid change impact')          
          
        IF EXISTS          
        (          
            SELECT 1          
            FROM ChangeImpact          
            WHERE ChangeImpactUId = @changeImpactId          
                  AND projectUId = @projectId          
                  AND RowStatusUId = @ActiveRowStatusId          
        )          
        BEGIN          
            SET @error = dbo.fn_convert_error('422', 'Provide valid project')          
          
            IF EXISTS          
            (          
                SELECT 1          
                FROM Project          
                WHERE ProjectUId = @projectId          
                      AND RowStatusUId = @ActiveRowStatusId          
            )          
            BEGIN          
                --IF EXISTS (SELECT 1 FROM UserInfo WHERE Name = @Creator)                                                      
                --BEGIN                                                      
                --    DECLARE @ModifiedBy UNIQUEIDENTIFIER;                                                      
                --    SET @ModifiedBy =                                                      
                --    (                                                      
                --        SELECT UserInfoUId from UserInfo where Name = @Creator                                                      
                --    )                                
                DECLARE @IsvalidTitle INT          
          
                SET @IsvalidTitle =          
                (          
             SELECT Count(Title)          
                    FROM [dbo].[ChangeImpact]          
                    WHERE Title = @Title          
                          AND ChangeImpactUId != @changeImpactId          
                          AND ProjectUId = @projectId          
                          AND RowStatusUId = @ActiveRowStatusId          
                )          
                SET @error = dbo.fn_convert_error('409', 'Change Impact already exists')          
          
                IF @IsvalidTitle = 0          
   BEGIN          
                    DECLARE @isValidDate BIT = 1;          
          
                    SELECT @isValidDate = CASE          
                                              WHEN @EndDate IS NULL          
                                                   OR @EndDate = '' THEN          
                                                  1          
                                              WHEN CAST(@StartDate AS DATETIME) > CAST(@EndDate AS DATETIME) THEN          
                                                  0          
                                     ELSE          
                                                  @isValidDate          
                                          END          
          
                    SET @error = dbo.fn_convert_error('422', 'Start date should be less than end date')          
          
                    IF @isValidDate = 0          
                        THROW 50000, @error, 1;          
                    DECLARE @programUId UNIQUEIDENTIFIER;          
          
                    SET @programUId =          
                    (          
                        SELECT ProgramUId FROM Project WHERE ProjectUId = @projectId          
                    )          
          
                    DECLARE @ProjectUIDTable TABLE ([ProjectUId] [UNIQUEIDENTIFIER]);          
   DECLARE @projectUidArrays NVARCHAR(MAX)          
          
                    SELECT @projectUidArrays = projectuid          
                    FROM          
                        Openjson(@JsonArray)          
                        WITH          
                        (          
                            projectuid NVARCHAR(max) '$.projectDependencyIds'          
                        )          
          
                    INSERT INTO @ProjectUIDTable          
                    SELECT TRY_CAST(value AS UNIQUEIDENTIFIER) AS ProjectUId          
                    FROM STRING_SPLIT(@projectUidArrays, ';')          
                    WHERE TRY_CAST(value AS UNIQUEIDENTIFIER) IS NOT NULL;          
                                     
                    SET @error = dbo.fn_convert_error('422', 'Provide valid Project Dependencies')          
          
                    IF NOT EXISTS          
                    (          
                        SELECT ProjectUId          
                        FROM @ProjectUIDTable          
                        WHERE ProjectUId NOT IN (          
                                                    SELECT ProjectUId          
                                                    FROM Project          
                                                    WHERE ProgramUId = @ProgramUID          
                                                          AND RowStatusUId = @ActiveRowStatusId          
                                                )          
   )          
                    BEGIN          
                        IF @ProjectDependenciesUIds = ''          
                           OR @ProjectDependenciesUIds IS NULL          
                        BEGIN          
                            SET @ProjectDependenciesUIds = NULL          
                        END          
          
                        IF @EndDate = ''          
                           OR @EndDate IS NULL          
                        BEGIN          
                            SET @EndDate = NULL          
                        END          
          
                        UPDATE ChangeImpact          
                        SET Title = ISNULL(@Title, Title),          
                            ChangeSummary = ISNULL(@Summary, ChangeSummary),          
                            CurrentState = ISNULL(@CurrentState, CurrentState),          
                            FutureState = ISNULL(@FutureState, FutureState),          
                            OWNER = ISNULL(@Owner, OWNER),          
                            StartDate = ISNULL(@StartDate, StartDate),          
                            EndDate = @EndDate,          
                            Creator = ISNULL(@Creator, Creator),          
                            RiskLevel = ISNULL(@RiskLevel, RiskLevel),          
                            RiskLikelihood = ISNULL(@RiskLikelihood, RiskLikelihood),          
                            ProjectDependencies = REPLACE(@ProjectDependenciesUIds, '; ', ';'),          
                            Notes = ISNULL(@Notes, Notes),          
                            People = @DegreeOfImpactPeople,          
                            Process = @DegreeOfImpactProcess,          
                            Technology = @DegreeOfImpactTechnology,          
                            ProjectUId = ISNULL(@projectId, ProjectUId),          
                            ModifiedBy = @userInfoId,          
                            ModifiedOn = GETDATE(),      
       ChangeImpactState= @ChangeImpactState,      
       ChangeImpactStatus=@ChangeImpactStatus      
                        WHERE ChangeImpactUId = @changeImpactId;          
                    END          
                    ELSE          
                        THROW 50000, @error, 1;          
          
                    --END               
                    ------------------------------------------------------------                                                                            
                    IF JSON_QUERY(@JsonArray, '$.level04') IS NOT NULL          
                    BEGIN          
                        DECLARE @IsvalidStakeholderIDs INT;          
          
                        SELECT @IsvalidStakeholderIDs = COUNT(*)          
                        FROM [dbo].[ProjectLevel04Map]          
                        WHERE ProjectUId = @projectId          
                              AND RowStatusUId = @ActiveRowStatusId          
          AND Level04UId IN (          
                                                    SELECT JSON_Value(shg.value, '$.id')          
                                                    FROM OPENJSON(@JsonArray, '$.level04') AS shg          
                                                );          
          
                        -- If all level04 are valid                                   
                        SET @error = dbo.fn_convert_error('422', 'Provide valid level04')          
          
                        IF @IsvalidStakeholderIDs =          
                        (          
                            SELECT COUNT(*) FROM OPENJSON(@JsonArray, '$.level04')          
                        )          
                        BEGIN          
                            DECLARE @stakeholder TABLE          
                            (          
                                [changeImpactUID] UNIQUEIDENTIFIER,          
                                [stakeholderUId] UNIQUEIDENTIFIER,          
                                [perceptionOfChange] NVARCHAR(MAX)          
                            )          
          
                            INSERT INTO @stakeholder          
                            SELECT @changeImpactId,          
                                   JSON_Value(shg.value, '$.id') AS shgUID,          
                                   JSON_Value(shg.value, '$.perceptionOfChange') AS POC          
                            FROM OPENJSON(@JsonArray, '$.level04') AS shg          
          
                            --soft delete existing records                             
                            UPDATE CILevel04Map          
                            SET RowStatusUid = @InactiveRowStatusId,          
             ModifiedOn = GETDATE(),          
                                ModifiedBy = @userInfoId          
                            FROM CILevel04Map CIL          
                                INNER JOIN @stakeholder sta          
                                    ON sta.changeImpactUID = CIL.ChangeImpactUId          
                            WHERE CIL.RowStatusUid = @ActiveRowStatusId          
          
                            INSERT INTO CILevel04Map          
                            (          
                                ChangeImpactUId,          
                                Level04UId,          
                                PerceptionOfChange,          
                                CreatedBy,          
                                ModifiedBy          
                            )          
                      SELECT ChangeImpactUId,          
                                   stakeholderUId,          
                                   perceptionOfChange,          
                                   @userInfoId,          
                                   @userInfoId          
                            FROM @stakeholder          
                        END          
                        ELSE          
                            THROW 50000, @error, 1;          
                    END          
          
          
                            --soft delete existing records                                                                            
                            UPDATE CILocationMap          
                            SET RowStatusUid = @InactiveRowStatusId,          
                                ModifiedOn = GETDATE(),          
                                ModifiedBy = @userInfoId          
                            FROM CILocationMap cill          
               WHERE cill.RowStatusUid = @ActiveRowStatusId          
                                  AND cill.ChangeImpactUId = @changeImpactId          
          
              ----------------------------------START LOCATION NEW APPROACH------------------------------------------------------  
    
   DECLARE @LowestLocation INT;                
         DECLARE @RowStatusId NVARCHAR(255) = @ActiveRowStatusId;  
   DECLARE @clientUId uniqueidentifier;  
   SET @clientUId = (SELECT top 1 clientuid from program where programuid in (SELECT programuid  
   from project where projectuid =@projectId  
   ))  
         SELECT @LowestLocation = max(Level) from LocationHierarchy L1  where L1.ClientUId = @clientUId             
         and L1.RowStatusUId = @RowStatusId        
          
         
    DECLARE @ShgLocJSON table(Changeimpactuid UNIQUEIDENTIFIER, shglocjson NVARCHAR(MAX));  
     
    Insert into @ShgLocJSON (Changeimpactuid, shglocjson)                
    Select @changeImpactId,  @shgallkeys                
                  
           
    DECLARE @StakeholderLocations TABLE (                 
     CIUId UNIQUEIDENTIFIER,                
     ShgId UNIQUEIDENTIFIER,                  
     Location1Id UNIQUEIDENTIFIER,    
     Location2Id UNIQUEIDENTIFIER,    
     Location3Id UNIQUEIDENTIFIER    
   );     
  
    
   Insert into @StakeholderLocations(CIUId,ShgId, Location1Id,Location2Id,Location3Id)                  
   Select c.Changeimpactuid,  Shglocs.shg,      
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
   
    INSERT INTO CILocationMap                                         
            (                                                  
                ChangeImpactUId,                                                  
                Location1UId,      
    Location2UId,    
    Location3UId,    
    Level04UId,  
    CILevel04MapUId,  
                CreatedBy,                                                  
    ModifiedBy                                                  
            )                                          
            select distinct              
                l1.CIUId,                                                  
                l1.Location1Id,      
    l1.location2Id,    
    l1.location3ID,    
    l1.ShgId,  
    cl.CILevel04MapUId,  
                @userInfoId,                                                  
                @userInfoId                                                  
            FROM @StakeholderLocations l1                                                          
             INNER JOIN ChangeImpact  c       WITH (NOLOCK)                                           
                    ON c.ChangeImpactUId = l1.CIUId AND c.RowStatusUid = @RowStatusId  
            INNER JOIN CILevel04Map cl  
   ON cl.Level04UId = l1.ShgId  
   AND cl.ChangeImpactUId = l1.CIUId  
   AND cl.RowStatusUId = @RowStatusId;     
  ----------------------------------END LOCATION NEW APPROACH------------------------------------------------------  
    
      
  
  
  
  
                    --------------------------------------------------------------------------------------                                                                            
                    IF JSON_QUERY(@JsonArray, '$.workstreamIds') IS NOT NULL          
                    BEGIN          
                        --Check workstreamID's valid or not                                                                            
                        DECLARE @IsvalidWorkstreamIDs INT;          
          
                        SELECT @IsvalidWorkstreamIDs = COUNT(DISTINCT ProjectWorkStreamMapUId)          
                        FROM [dbo].[ProjectWorkStreamMap]          
                        WHERE ProjectWorkStreamMapUId IN (          
                                                             SELECT value AS WorkstreamUId          
                                                             FROM OPENJSON(@JsonArray, '$.workstreamIds')          
                                                         )          
                              AND ProjectUId = @projectId          
                              AND RowStatusUId = @ActiveRowStatusId;          
          
                        -- If all workstreams are valid                                  
                        SET @error = dbo.fn_convert_error('422', 'Provide valid workstream')          
          
                        IF @IsvalidWorkstreamIDs =          
                        (          
                            SELECT COUNT(*) FROM OPENJSON(@JsonArray, '$.workstreamIds')          
                        )          
                        BEGIN          
                            DECLARE @WorkstreamMapTable TABLE ([WorkstreamUId] [UNIQUEIDENTIFIER])          
          
                            INSERT INTO @WorkstreamMapTable          
                            SELECT value AS WorkstreamUId          
                            FROM Openjson(@JsonArray, '$.workstreamIds')          
          
                            UPDATE CIWorkstreamMap          
                            SET RowStatusUid = @InactiveRowStatusId,          
                                ModifiedOn = GETDATE(),          
                                ModifiedBy = @userInfoId          
                            FROM CIWorkstreamMap          
                            WHERE ChangeImpactUId = @changeImpactId          
                                  AND RowStatusUid = @ActiveRowStatusId          
          
                            INSERT INTO CIWorkstreamMap          
                            (          
                                ChangeImpactUId,          
                                WorkstreamUId,          
                                CreatedBy,          
                                ModifiedBy          
                            )          
                            SELECT @changeImpactId,          
                                   ws.WorkstreamUId,          
                                   @userInfoId,          
                                   @userInfoId          
                            FROM @WorkstreamMapTable ws          
                        END          
                        ELSE          
                            THROW 50000, @error, 1;          
                    END          
          
                    --------------------------------------------------------------------------------------                                                                            
                    IF (          
                       (          
                           SELECT CASE          
                                      WHEN JSON_QUERY(@JsonArray, '$.businessProcessLevel1Ids') = '[]' THEN          
                                          NULL          
                                      ELSE          
                                          JSON_QUERY(@JsonArray, '$.businessProcessLevel1Ids')          
                                  end          
                       ) IS NOT NULL          
                       )          
                    BEGIN --Check BPHIDS's valid or not                         
                        DECLARE @IsvalidBPHLevel01ID INT;          
          
                        SELECT @IsvalidBPHLevel01ID = COUNT(DISTINCT BusinessProcessHierarchyUId)          
                        FROM [dbo].BusinessProcessHierarchy          
                        WHERE BusinessProcessHierarchyUId IN (          
                                                                 SELECT value AS BusinessProcessHierarchyUId          
                                                                 FROM OPENJSON(@JsonArray, '$.businessProcessLevel1Ids')          
                                                             )          
                              AND LEVEL = 1          
                              AND RowStatusUid = @ActiveRowStatusId;          
          
                        DECLARE @validBPHLevel1UId NVARCHAR(MAX)          
          
                        SET @validBPHLevel1UId =          
                        (          
                            SELECT COUNT(*) FROM OPENJSON(@JsonArray, '$.businessProcessLevel1Ids')          
                        )          
          
                        ---BPHLevel02IDs                                                     
                        DECLARE @IsvalidBPHLevel02ID INT;          
          
                        SELECT @IsvalidBPHLevel02ID = COUNT(DISTINCT BusinessProcessHierarchyUId)          
                        FROM [dbo].BusinessProcessHierarchy          
                        WHERE BusinessProcessHierarchyUId IN (          
                                                                 SELECT value AS BusinessProcessHierarchyUId          
                                                                 FROM OPENJSON(@JsonArray, '$.businessProcessLevel2Ids')          
                                                             )          
                              AND LEVEL = 2          
                              AND RowStatusUid = @ActiveRowStatusId;          
          
                        DECLARE @validBPHLevel2UId NVARCHAR(MAX)          
          
                        SET @validBPHLevel2UId =          
                        (          
                            SELECT COUNT(*) FROM OPENJSON(@JsonArray, '$.businessProcessLevel2Ids')          
                        )          
          
                        ---BPHLevel02IDs                                                                          
                        DECLARE @IsvalidBPHLevel03ID INT;          
          
                        SELECT @IsvalidBPHLevel03ID = COUNT(DISTINCT BusinessProcessHierarchyUId)          
                        FROM [dbo].BusinessProcessHierarchy          
                        WHERE BusinessProcessHierarchyUId IN (          
                                                                 SELECT value AS BusinessProcessHierarchyUId          
                                                                 FROM OPENJSON(@JsonArray, '$.businessProcessLevel3Ids')          
                                                             )          
                              AND LEVEL = 3          
                              AND RowStatusUid = @ActiveRowStatusId;          
          
                        DECLARE @validBPHLevel3UId NVARCHAR(MAX)          
          
                        SET @validBPHLevel3UId =          
                        (          
                            SELECT COUNT(*) FROM OPENJSON(@JsonArray, '$.businessProcessLevel3Ids')          
                        )          
          
                        IF (          
                        (          
                            @validBPHLevel1UId > 0          
                            OR @validBPHLevel2UId > 0          
                            OR @validBPHLevel3UId > 0          
                        )          
                           )          
                        BEGIN          
                            DECLARE @CIBPHMapTable TABLE ([BusinessProcessHierarchyUId] [UNIQUEIDENTIFIER])          
          
                            IF (@IsvalidBPHLevel01ID = @validBPHLevel1UId)          
                            BEGIN          
                                INSERT INTO @CIBPHMapTable          
                                SELECT value AS BusinessProcessHierarchyUId          
                                FROM Openjson(@JsonArray, '$.businessProcessLevel1Ids')          
                            END          
          
                     IF (          
                                   (@IsvalidBPHLevel01ID = @validBPHLevel1UId)          
                                   AND (@IsvalidBPHLevel02ID = @validBPHLevel2UId)          
                               )          
          BEGIN          
                                INSERT INTO @CIBPHMapTable          
                                SELECT value AS BusinessProcessHierarchyUId          
                                FROM Openjson(@JsonArray, '$.businessProcessLevel2Ids')          
                            END          
          
                            IF (          
                                   (@IsvalidBPHLevel01ID = @validBPHLevel1UId)          
                                   AND (@IsvalidBPHLevel02ID = @validBPHLevel2UId)          
                                   AND (@IsvalidBPHLevel03ID = @validBPHLevel3UId)          
                               )          
                            BEGIN          
                                INSERT INTO @CIBPHMapTable          
                                SELECT value AS BusinessProcessHierarchyUId          
                             FROM Openjson(@JsonArray, '$.businessProcessLevel3Ids')          
                            END          
          
                            UPDATE CIBPHMap          
                            SET RowStatusUid = @InactiveRowStatusId,         
                                ModifiedOn = GETDATE(),          
                                ModifiedBy = @userInfoId          
                            FROM CIBPHMap          
                            WHERE ChangeImpactUId = @changeImpactId          
                                  AND RowStatusUid = @ActiveRowStatusId          
          
                            INSERT INTO CIBPHMap          
                            (          
                                ChangeImpactUId,          
                                BusinessProcessHierarchyUId,          
                                CreatedBy,          
                                ModifiedBy          
                            )          
                            SELECT @changeImpactId,          
                                   CIBPHT.BusinessProcessHierarchyUId,          
                                   @userInfoId,          
                                   @userInfoId          
                            FROM @CIBPHMapTable CIBPHT          
                        END          
                        ELSE          
                        BEGIN          
                            SET @error          
                                = dbo.fn_convert_error(   '422',          
                                                          CASE          
                                                              WHEN @IsvalidBPHLevel01ID <= 0 THEN          
                                                                  'Provide valid business process level 1'          
                     WHEN @IsvalidBPHLevel02ID <= 0 THEN          
                                                                  'Provide valid business process level 2'          
                                                              WHEN @IsvalidBPHLevel03ID <= 0 THEN          
                                                                  'Provide valid business process level 3'          
                                                              ELSE          
                                                                  'Provide valid business process levels'          
                                                          END          
                                                      );          
                                    THROW 50000, @error, 1;          
                        END          
                    END          
                    ELSE IF (          
                                (          
                                    (@validBPHLevel1UId = 0)          
                                    AND (@validBPHLevel2UId = 0)          
                                    AND (@validBPHLevel3UId = 0)          
                                )          
                                OR (          
                                       Charindex('businessProcessLevel1Ids', @JsonArray) > 0          
                                       and JSON_QUERY(@JsonArray, '$.businessProcessLevel1Ids') IS NULL          
           )          
                                OR (JSON_QUERY(@JsonArray, '$.businessProcessLevel1Ids') = '[]')          
                            )          
                    BEGIN          
                        UPDATE CIBPHMap          
                        SET RowStatusUid = @InactiveRowStatusId,          
                            ModifiedOn = GETDATE(),          
                            ModifiedBy = @userInfoId          
                        FROM CIBPHMap          
                        WHERE ChangeImpactUId = @changeImpactId          
                              AND RowStatusUid = @ActiveRowStatusId          
                    END          
          
                    ----------------------------------------------------------------------------------------------------                                                                            
                    UPDATE CINotesMap          
                    SET RowStatusUid = @InactiveRowStatusId,          
                        ModifiedOn = GETDATE(),          
                        ModifiedBy = @userInfoId          
                    FROM CINotesMap          
                    WHERE ChangeImpactUId = @changeImpactId          
                          AND RowStatusUid = @ActiveRowStatusId          
          
                    INSERT INTO CINotesMap          
                    (          
                        ChangeImpactUId,          
                        NotesDescription,          
                        Reaction,          
                        CreatedBy,          
                        ModifiedBy          
                    )          
                    SELECT @changeImpactId,          
                           @Notes,          
                           'TBD',          
                           @userInfoId,          
                           @userInfoId          
          
                    ------------------------------------------------------------------------------------------------------                                                                            
                    UPDATE CIModificationMap          
                    SET RowStatusUid = @InactiveRowStatusId,          
                        ModifiedOn = GETDATE(),          
                        ModifiedBy = @userInfoId          
                    FROM CIModificationMap          
                    WHERE ChangeImpactUId = @changeImpactId          
                          AND RowStatusUid = @ActiveRowStatusId          
          
                    INSERT INTO CIModificationMap          
                    (          
                        ChangeImpactUId,          
                        ModificationDesc,          
                        Reaction,          
                        ParentId,          
                        CreatedBy,          
                        ModifiedBy          
                    )          
                    SELECT @changeImpactId,          
                           @Modifications,          
                           'TBD',          
                           1,          
                           @userInfoId,          
                           @userInfoId          
          
                    ------------------------------------------------------------------------------------------------------                                                                    
                    -- Displaying the output                                                        
                    -- storing stakeholders in temp table #stakeholders                                                             
                    SELECT ck.changeimpactuid,          
           (          
                               SELECT l4.Name AS name,          
                                      l4.Level04UId AS id,          
                                      cl4m.PerceptionOfChange AS perceptionOfChange          
                               FROM Level04 AS l4          
                                   INNER JOIN CILevel04Map AS cl4m          
                                       ON l4.Level04UId = cl4m.Level04UId          
                                   INNER JOIN ChangeImpact AS ci          
                                       ON ci.ChangeImpactUId = cl4m.ChangeImpactUId          
                               WHERE ci.ChangeImpactUId = @changeImpactId          
                                     AND l4.RowStatusUId = @ActiveRowStatusId          
                AND ci.RowStatusUId = @ActiveRowStatusId          
                                     AND cl4m.RowStatusUId = @ActiveRowStatusId          
                               FOR JSON PATH, WITHOUT_ARRAY_WRAPPER          
                           ) AS stakeholder          
                    INTO #stakeholders          
                    FROM ChangeImpact AS ck          
                    WHERE ck.ChangeImpactUId = @changeImpactId          
                          AND ck.RowStatusUId = @ActiveRowStatusId          
          
                    --storing location1 in temp table #location1                                                        
                    SELECT ck.changeImpactUId,          
                           (          
                               SELECT cilm.Location1UId AS id,          
                                      loc1.Name AS name          
                               FROM LocationHierarchy AS loc1          
                                   INNER JOIN CILocationMap AS cilm          
                                       ON cilm.Location1UId = loc1.LocationUId AND loc1.Level=1       
                                   INNER JOIN ChangeImpact AS ci          
                                       ON ci.ChangeImpactUId = cilm.ChangeImpactUId          
                               WHERE ci.ChangeImpactUId = @changeImpactId          
                                     AND loc1.RowStatusUId = @ActiveRowStatusId          
                                     AND cilm.RowStatusUId = @ActiveRowStatusId          
                                     AND ci.RowStatusUId = @ActiveRowStatusId          
                               FOR JSON PATH, WITHOUT_ARRAY_WRAPPER          
                           ) AS location1          
                    INTO #location1display          
                    FROM ChangeImpact AS ck          
                    WHERE ck.ChangeImpactUId = @changeImpactId          
                          AND ck.RowStatusUId = @ActiveRowStatusId          
          
                    --storing location2 in temp table #location2                                                                     
                    SELECT ck.changeImpactUId,          
                           (          
                               SELECT cilm.Location2UId AS id,          
                                      loc2.Name AS name          
                               FROM LocationHierarchy AS loc2          
                                   INNER JOIN CILocationMap AS cilm          
                                       ON cilm.Location1UId = loc2.LocationUId AND loc2.Level=2        
                                   INNER JOIN ChangeImpact AS ci          
                  ON ci.ChangeImpactUId = cilm.ChangeImpactUId          
                               WHERE ci.ChangeImpactUId = @changeImpactId          
                                     AND loc2.RowStatusUId = @ActiveRowStatusId          
                                     AND cilm.RowStatusUId = @ActiveRowStatusId          
                                     AND ci.RowStatusUId = @ActiveRowStatusId          
                               FOR JSON PATH, WITHOUT_ARRAY_WRAPPER          
                           ) AS location2          
                    INTO #location2display          
                    FROM ChangeImpact AS ck          
                    WHERE ck.ChangeImpactUId = @changeImpactId          
                          AND ck.RowStatusUId = @ActiveRowStatusId          
          
                    --storing location3 in temp table #location1                                                                     
                    SELECT ck.changeImpactUId,          
                           (          
                               SELECT cilm.Location3UId AS id,          
                                      loc3.Name AS name          
                               FROM LocationHierarchy AS loc3          
                                   INNER JOIN CILocationMap AS cilm          
                                       ON cilm.Location3UId = loc3.LocationUId AND loc3.Level=3          
                                   INNER JOIN ChangeImpact AS ci          
                                       ON ci.ChangeImpactUId = cilm.ChangeImpactUId          
                               WHERE ci.ChangeImpactUId = @changeImpactId          
                                     AND loc3.RowStatusUId = @ActiveRowStatusId          
                                     AND cilm.RowStatusUId = @ActiveRowStatusId          
                                     AND ci.RowStatusUId = @ActiveRowStatusId          
                               FOR JSON PATH, WITHOUT_ARRAY_WRAPPER          
                           ) AS location3          
                    INTO #location3display          
 FROM ChangeImpact AS ck          
                    WHERE ck.ChangeImpactUId = @changeImpactId          
                          AND ck.RowStatusUId = @ActiveRowStatusId          
          
                    -- storing workstreams in temp table for display purpose                                                                    
                    SELECT ck.ChangeImpactUId,          
                           (          
                               SELECT ciwm.WorkstreamUID AS id,          
                                      prwsm.WorkStreamName AS name          
                               FROM ProjectWorkStreamMap AS prwsm          
                                   INNER JOIN CIWorkstreamMap AS ciwm          
                                       ON prwsm.ProjectWorkStreamMapUId = ciwm.WorkstreamUId          
                                   INNER JOIN ChangeImpact AS ci          
                                       ON ci.ChangeImpactUId = ciwm.ChangeImpactUId          
                                          AND ci.RowStatusUId = @ActiveRowStatusId          
                                          AND prwsm.RowStatusUId = @ActiveRowStatusId          
                                          AND ciwm.RowStatusUId = @ActiveRowStatusId          
                               WHERE ci.ChangeImpactUId = @changeImpactId          
                               FOR JSON PATH, WITHOUT_ARRAY_WRAPPER          
                           ) AS workstreams          
                    INTO #workstreams          
                    FROM ChangeImpact AS ck          
                    WHERE ck.ChangeImpactUId = @changeImpactId          
                          AND ck.RowStatusUId = @ActiveRowStatusId          
          
                    -- store BPH1 values to temp table to display                                                
                    SELECT ck.ChangeImpactUId,          
                           (          
                               SELECT cibph1.BusinessProcessHierarchyUId AS id,          
                                      bph1.Name AS name          
                               FROM BusinessProcessHierarchy AS bph1          
   INNER JOIN CIBPHmap AS cibph1          
                                       ON bph1.BusinessProcessHierarchyUId = cibph1.BusinessProcessHierarchyUId          
                   INNER JOIN ChangeImpact AS ci          
                                       ON ci.ChangeImpactUId = cibph1.ChangeImpactUId          
                               WHERE ci.ChangeImpactUId = @changeImpactId          
                                     AND ci.rowstatusuid = @ActiveRowStatusId          
                                     AND cibph1.rowstatusuid = @ActiveRowStatusId          
                                     AND bph1.LEVEL = 1          
                                     AND bph1.rowstatusuid = @ActiveRowStatusId          
                               FOR json path, WITHOUT_ARRAY_WRAPPER          
                           ) AS bussinesslevel1          
                    INTO #businessProcessHierarchyLevel1          
                    FROM changeimpact AS ck          
                    WHERE ck.ChangeImpactUId = @changeImpactId          
                          AND ck.rowstatusuid = @ActiveRowStatusId          
          
                    -- store BPH2 values to temp table to display                                                                    
                    SELECT ck.ChangeImpactUId,          
                           (          
                               SELECT cibph2.BusinessProcessHierarchyUId AS id,          
                                      bph2.Name AS name          
                               FROM BusinessProcessHierarchy AS bph2          
                                   INNER JOIN CIBPHmap AS cibph2          
                                       ON bph2.BusinessProcessHierarchyUId = cibph2.BusinessProcessHierarchyUId          
                                   INNER JOIN ChangeImpact AS ci          
                                     ON ci.ChangeImpactUId = cibph2.ChangeImpactUId          
       WHERE ci.ChangeImpactUId = @changeImpactId          
                                     AND ci.rowstatusuid = @ActiveRowStatusId          
                                     AND cibph2.rowstatusuid = @ActiveRowStatusId          
                                     AND bph2.LEVEL = 2          
                                     AND bph2.rowstatusuid = @ActiveRowStatusId          
                               FOR json path, WITHOUT_ARRAY_WRAPPER          
                           ) AS bussinesslevel2          
                    INTO #businessProcessHierarchyLevel2          
                    FROM changeimpact AS ck          
                    WHERE ck.ChangeImpactUId = @changeImpactId          
                          AND ck.rowstatusuid = @ActiveRowStatusId          
          
                    -- store BPH1 values to temp table to display                                                                    
                    SELECT ck.ChangeImpactUId,          
                           (          
                               SELECT cibph3.BusinessProcessHierarchyUId AS id,          
                                      bph3.Name AS name          
                               FROM BusinessProcessHierarchy AS bph3          
                                   INNER JOIN CIBPHmap AS cibph3          
                                       ON bph3.BusinessProcessHierarchyUId = cibph3.BusinessProcessHierarchyUId          
                                   INNER JOIN ChangeImpact AS ci          
                                       ON ci.ChangeImpactUId = cibph3.ChangeImpactUId          
                               WHERE ci.ChangeImpactUId = @changeImpactId          
                                     AND ci.rowstatusuid = @ActiveRowStatusId          
                                     AND cibph3.rowstatusuid = @ActiveRowStatusId          
                                     AND bph3.LEVEL = 3          
                                     AND bph3.rowstatusuid = @ActiveRowStatusId          
                               FOR json path, WITHOUT_ARRAY_WRAPPER          
               ) AS bussinesslevel3          
                    INTO #businessProcessHierarchyLevel3          
                    FROM changeimpact AS ck          
                    WHERE ck.ChangeImpactUId = @changeImpactId          
                          AND ck.rowstatusuid = @ActiveRowStatusId          
          
                    SELECT ci.ChangeImpactUId,          
                           (          
                               SELECT pr.ProjectUId AS id,          
                                      pr.Name AS name          
                               FROM Project AS pr          
                               WHERE pr.ProjectUId IN (          
                                                          SELECT value AS ProjectUId          
                                                          FROM string_split(          
                                                               (          
                                                                   SELECT ProjectDependencies          
                                                                   FROM ChangeImpact          
                                                                   WHERE changeimpactuid = @changeImpactId          
                                                                         AND rowstatusuid = @ActiveRowStatusId          
                                                               ), ';')          
                                                      )          
                                     AND pr.rowstatusuid = @ActiveRowStatusId          
                               FOR json path, WITHOUT_ARRAY_WRAPPER          
                           ) AS projectDependencies          
                    INTO #projectDependency          
                    FROM changeImpact AS ci          
                    WHERE ci.ChangeImpactUId = @changeImpactId          
                          AND ci.rowstatusuid = @ActiveRowStatusId          
          
                    -- storing notes in a temp table for display purpose                              
           SELECT ck.ChangeImpactUId,          
                           (          
                               SELECT cnp.NotesDescription AS notes,          
                                      ui.Name AS modifiedBy,          
                                      ISNULL(FORMAT(cnp.ModifiedOn, 'yyyy-MM-ddTHH:mm:ss.fffZ'), null) AS modifiedOn          
                               FROM CINotesMap cnp          
                                   JOIN UserInfo ui          
                                       ON cnp.ModifiedBy = ui.UserInfoUId          
                                          AND ui.RowStatusUId = @ActiveRowStatusId          
                                   JOIN ChangeImpact ci          
                                       ON ci.ChangeImpactUId = cnp.ChangeImpactUId          
                               WHERE ci.ChangeImpactUId = @changeImpactId          
                                     AND cnp.ChangeImpactUId = @changeImpactId          
                                     AND cnp.RowStatusUId = @ActiveRowStatusId          
                               ORDER BY cnp.ModifiedOn DESC          
                               FOR JSON PATH, INCLUDE_NULL_VALUES, WITHOUT_ARRAY_WRAPPER          
                           ) AS notes          
                    INTO #notes          
                    FROM ChangeImpact AS ck          
                    WHERE ck.ChangeImpactUId = @changeImpactId          
                          AND ck.RowStatusUId = @ActiveRowStatusId          
          
                    --update subcategories table                 
          
                    MERGE ChangeImpactSubCategoriesScores AS target          
                    USING          
                    (SELECT @changeImpactId AS ChangeImpactUId) AS source          
                    ON target.ChangeImpactUId = source.ChangeImpactUId          
                       AND target.RowStatusUId = @ActiveRowStatusId          
                    WHEN MATCHED THEN          
         UPDATE SET EmployeeExperience = @EmployeeExperience,          
                                   Leadership = @Leadership,          
                                   CultureBehaviorChange = @CultureBehaviourChange,          
                                   LearningSkilling = @LearningOrSkilling,          
                                   IDE = @IDE,          
                                   OpModel = @OpModel,          
       ProcessProcedures = @ProcessAndProcedures,          
                                   OrgDesign = @OrgDesign,          
                                   RolesResponsibilities = @RolesAndResponsibilities,          
                                   WorkingWays = @WaysOfWorking,          
                                   Governance = @Governance,          
                                   Sustainability = @Sustainability,          
                                   DataAnalytics = @DataAndAnalytics,          
                                   InsightsReporting = @InsightsAndReporting,          
                                   Security = @Security,          
                                   SystemPlatform = @SystemsAndPlatforms,          
                                   ToolsTemplate = @ToolsAndTemplates,          
                                   --AIGeneratedFields = null,          
                                   ModifiedBy = @userInfoId,          
                                   ModifiedOn = GETDATE()   ,    
           AIGeneratedFields =@AIGenFields    
                    WHEN NOT MATCHED BY TARGET THEN          
                        INSERT          
                        (          
                            ChangeImpactUId,          
                            RowStatusUId,          
                            EmployeeExperience,          
                            Leadership,          
                            CultureBehaviorChange,          
                            LearningSkilling,          
                            IDE,          
                            OpModel,          
                            ProcessProcedures,          
                            OrgDesign,          
                            RolesResponsibilities,          
                            WorkingWays,          
                            Governance,          
                            Sustainability,          
                            DataAnalytics,          
                            InsightsReporting,          
                            Security,          
                            SystemPlatform,          
                            ToolsTemplate,          
                            AIGeneratedFields,          
                            ModifiedBy,          
                            ModifiedOn          
                        )          
                        VALUES          
                        (@changeImpactId,          
                         @ActiveRowStatusId,          
                         @EmployeeExperience,          
                         @Leadership,          
                         @CultureBehaviourChange,          
                         @LearningOrSkilling,          
                         @IDE,          
                         @OpModel,          
                         @ProcessAndProcedures,          
                         @OrgDesign,          
                         @RolesAndResponsibilities,          
                         @WaysOfWorking,          
                         @Governance,          
                         @Sustainability,          
                         @DataAndAnalytics,          
                         @InsightsAndReporting,          
                         @Security,          
                         @SystemsAndPlatforms,          
                         @ToolsAndTemplates,          
                         @AIGenFields,          
                         @userInfoId,          
        GETDATE()          
                        );          
      
    ------------------update ciintervention table----------------      
      
         -- Declare a table variable for storing intervention UIDs      
     DECLARE @CIInterventionMapTable TABLE (      
      interventionUid UNIQUEIDENTIFIER      
     );      
      
     print 'chk'      
     select *      
     FROM OPENJSON(@JsonArray, '$.interventions')       
      
     -- Insert into the table variable by splitting the intervention names and fetching their UIDs      
     INSERT INTO @CIInterventionMapTable      
     (interventionUid)      
     SELECT i.interventionUid      
     FROM OPENJSON(@JsonArray, '$.interventions') AS jsonData      
     JOIN Intervention AS i      
     ON LTRIM(RTRIM(LOWER(i.[name]))) = LTRIM(RTRIM(LOWER(jsonData.value))); -- Case-insensitive match      
      
     select * from @CIInterventionMapTable      
     print '##########'      
     print @changeImpactId      
      
     -- Merge into CIInterventionMap table for update scenario      
     MERGE CIInterventionMap AS target      
     USING (SELECT @changeImpactId AS changeImpactUid, interventionUid FROM @CIInterventionMapTable) AS source      
     ON target.changeImpactUid = source.changeImpactUid       
     AND target.interventionUid = source.interventionUid      
      
     WHEN MATCHED THEN       
     UPDATE       
     SET rowStatusUid = @ActiveRowStatusId,      
      modifiedBy = @userInfoId,      
      modifiedOn = GETDATE()      
      
     WHEN NOT MATCHED THEN       
     INSERT (changeImpactUid, interventionUid, rowStatusUid, createdBy, createdOn)      
     VALUES (source.changeImpactUid, source.interventionUid, @ActiveRowStatusId, @userInfoId, GETDATE());      
      
       UPDATE CIInterventionMap     
        SET rowStatusUid = @InactiveRowStatusId,        
    modifiedBy = @userInfoId,       
         modifiedOn = GETDATE()     
         WHERE changeImpactUid = @changeImpactId    
          AND interventionUid NOT IN (SELECT interventionUid FROM @CIInterventionMapTable);      
          
          
                    SELECT TRY_CAST(          
                           (          
                               SELECT ci.ChangeImpactUId AS id,          
                                      ci.title AS title,          
                                      ci.ChangeSummary AS summary,          
                                      ci.CurrentState AS currentState,          
                                      ci.futureState AS futureState,          
                                      @creator AS creator,          
                                      ci.OWNER AS OWNER,          
                                      FORMAT(ci.StartDate, 'yyyy-MM-ddTHH:mm:ss.fffZ') AS startDate,          
                                      ISNULL(FORMAT(ci.endDate, 'yyyy-MM-ddTHH:mm:ss.fffZ'), null) AS endDate,          
                                      ci.ChangeImpactID AS changeImpactId,          
                                      CASE          
                                          WHEN (ci.People = 0) THEN          
                                              'No Impact'          
                                          WHEN (ci.People = 1) THEN          
                                              'Very Low'          
                                          WHEN (ci.People = 2) THEN          
                                              'Low'          
                                          WHEN (ci.People = 3) THEN          
                                              'Medium'          
                                          WHEN (ci.People = 4) THEN          
                                              'High'          
                                          WHEN (ci.People = 5) THEN          
                                              'Very High'          
                                      END AS People,          
  CASE          
                                          WHEN (ci.Process = 0) THEN          
                                              'No Impact'          
                                          WHEN (ci.Process = 1) THEN          
                                              'Very Low'          
                         WHEN (ci.Process = 2) THEN          
                                              'Low'          
                                          WHEN (ci.Process = 3) THEN          
                                              'Medium'          
                                          WHEN (ci.Process = 4) THEN          
                                              'High'          
                                          WHEN (ci.Process = 5) THEN          
                                              'Very High'          
                                      END AS Process,          
                                      CASE          
                                          WHEN (ci.Technology = 0) THEN          
                                              'No Impact'          
                                          WHEN (ci.Technology = 1) THEN          
                                              'Very Low'          
                                          WHEN (ci.Technology = 2) THEN          
                                              'Low'          
                                          WHEN (ci.Technology = 3) THEN          
                                              'Medium'          
                                          WHEN (ci.Technology = 4) THEN          
                                              'High'          
                                          WHEN (ci.Technology = 5) THEN          
                                              'Very High'          
                                      END AS Technology,          
                                      ci.RiskLevel AS riskLevel,          
                                      ci.RiskLikelihood AS riskLikelihood,          
                                      JSON_QUERY('[' + st.stakeholder + ']') AS level04,          
                                      JSON_QUERY('[' + loc1.location1 + ']') AS location1,          
                                      JSON_QUERY('[' + loc2.Location2 + ']') AS location2,          
                                      JSON_QUERY('[' + loc3.location3 + ']') AS location3,          
                                      JSON_QUERY('[' + bph1.bussinesslevel1 + ']') AS businessHierarchyLevel1,          
                                      JSON_QUERY('[' + bph2.bussinesslevel2 + ']') AS businessHierarchyLevel2,          
                                      JSON_QUERY('[' + bph3.bussinesslevel3 + ']') AS businessHierarchyLevel3,          
                                      JSON_QUERY('[' + prd.projectDependencies + ']') AS projectDependencies,          
                                      JSON_QUERY('[' + pws.workstreams + ']') AS workstreams,          
                                      JSON_QUERY(nt.notes) AS notes,          
                                      1 AS OutputCode          
                               FROM ChangeImpact AS ci          
                                   LEFT JOIN #stakeholders AS st          
                                       ON ci.ChangeImpactUId = st.ChangeImpactUId          
                                   LEFT JOIN #location1display AS loc1          
                                       ON ci.ChangeImpactUId = loc1.ChangeImpactUId          
                                   LEFT JOIN #location2display AS loc2          
                                       ON ci.ChangeImpactUId = loc2.ChangeImpactUId          
                                   LEFT JOIN #location3display AS loc3          
                                       ON ci.ChangeImpactUId = loc3.ChangeImpactUId          
                                   LEFT JOIN #businessProcessHierarchyLevel1 AS bph1          
                                       ON ci.ChangeImpactUId = bph1.ChangeImpactUId          
                                   LEFT JOIN #businessProcessHierarchyLevel2 AS bph2          
                                       ON ci.ChangeImpactUId = bph2.ChangeImpactUId          
                                   LEFT JOIN #businessProcessHierarchyLevel3 AS bph3          
                                     ON ci.ChangeImpactUId = bph3.ChangeImpactUId          
                                   LEFT JOIN #projectDependency AS prd          
                                       ON ci.ChangeImpactUId = prd.changeimpactUid          
                                   LEFT JOIN #workstreams AS pws          
                                       ON ci.ChangeImpactUId = pws.ChangeImpactUId          
                                   LEFT JOIN #notes AS nt          
                                       ON ci.ChangeImpactUId = nt.ChangeImpactUId          
                               WHERE ci.ChangeImpactUId = @changeImpactId          
                                     AND ci.RowStatusUId = @ActiveRowStatusId          
                                                                     
                               FOR JSON PATH          
                           ) AS VARCHAR(MAX)) AS Output_JSON          
          
                    COMMIT TRANSACTION          
          
                    DROP TABLE #location1display          
          
                    DROP TABLE #location2display          
          
                    DROP TABLE #location3display          
          
                    DROP TABLE #stakeholders          
          
                    DROP TABLE #projectDependency          
          
                    DROP TABLE #workstreams          
          
                    DROP TABLE #notes          
          
                    DROP TABLE #businessProcessHierarchyLevel1          
          
                    DROP TABLE #businessProcessHierarchyLevel2          
          
                    DROP TABLE #businessProcessHierarchyLevel3          
                END          
                ELSE          
                    THROW 50000, @error, 1          
            END          
            ELSE          
                THROW 50000, @error, 1          
        END          
        ELSE          
            THROW 50000, @error, 1          
    END TRY          
    BEGIN CATCH          
        -- Handle any errors that occur during the execution.                                                                            
        -- Roll back the transaction and return an error message.                                                                 
        ROLLBACK TRANSACTION          
          
   SELECT error = (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE()))          
    END CATCH          
END
GO


