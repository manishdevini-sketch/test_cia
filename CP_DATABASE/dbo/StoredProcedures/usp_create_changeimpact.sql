-- =============================================                            
/*                      
      
   EXEC [usp_createchangeimpact_v4_location]      
  @JsonArray='{"title":"new ci333221435new1211","summary":"sum","currentState":"st","futureState":"stas","owner":"test","creator":"Aravind M A","startDate":"2025-03-07T00:00:00.000Z","endDate":"2025-03-19T00:00:00.000Z","level04":[{"id":"62370A7A-A62E-4AB
  
B-919F-E0504236AA68","perceptionOfChange":"Positive"}],"riskLevel":"Low","riskLikelihood":"High","location3Ids":["5F382C40-8F2A-4DC4-B607-CE4411004B3C"],"notes":{"notes":""},"location2Ids":["37090DED-050D-4CCB-9637-B6D1BA5375BF"],"location1Ids":["BCCDB8CC
  
-7AEA-4259-9FFE-0AF4FB641912"],"businessProcessLevel1Ids":[],"People":null,"DegreeOfImpactProcess":null,"Technology":null,"EmployeeExperience":0,"Leadership":0,"CultureAndBehavior":null,"LearningOrSkilling":0,"IDE":0,"DataAndAnalytics":0,"InsightsAndRepor
  
ting":0,"Security":0,"SystemsAndPlatforms":0,"ToolsAndTemplates":0,"OpModel":0,"ProcessAndProcedures":0,"OrgDesign":0,"RolesAndResponsibilities":0,"WaysOfWorking":0,"Governance":0,"Sustainability":0,"degreeOfImpactPeople":0,"degreeOfImpactProcess":0,"degr
  
eeOfImpactTechnology":0,"CultureBehaviourChange":0,"interventions":["Change network","Culture and behavior"]}',      
  @projectId='0A56746A-9326-4F22-859B-A61F9BD4DA85',      
  @userInfoId='AE9B68B1-FE0C-4202-897D-1F072D59AEAF'      
      
  select * from ciinterventionmap where changeimpactuid='DA365E37-404F-4B5B-8EC7-0003062EA953'    
                      
****************************************************************************************************                          
SUMMARY OF CHANGES                          
Date(yyyy-mm-dd)    Author              Comments                          
------------------- ------------------- ------------------------------------------------------------                          
2024-12-12          Aravind               Created a new version to pass subcategories as a parameter and update the ChangeImpactSubcategories table.                         
         
**************************************************************************************************/                
CREATE PROCEDURE [dbo].[usp_create_changeimpact]          
(          
    @JsonArray NVARCHAR(MAX),          
    @projectId UNIQUEIDENTIFIER,          
    @aiGeneratedFields NVARCHAR(MAX) = 'All',          
    @userInfoId UNIQUEIDENTIFIER          
)          
AS          
BEGIN          
    BEGIN TRY          
        -- Begin a database transaction to ensure data consistency.                                                    
        BEGIN TRANSACTION          
          
        DECLARE @ActiveRowStatusId as nvarchar(max)          
        SET @ActiveRowStatusId = '00100000-0000-0000-0000-000000000000'          
          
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
        DECLARE @RiskLevel NVARCHAR(MAX)          
        DECLARE @RiskLikelihood NVARCHAR(MAX)          
        DECLARE @ProjectDependenciesUIds NVARCHAR(MAX)          
        DECLARE @Notes NVARCHAR(MAX)          
        DECLARE @BusinessProcessLevel1UIds NVARCHAR(MAX)          
        DECLARE @BusinessProcessLevel2UIds NVARCHAR(MAX)          
        DECLARE @BusinessProcessLevel3UIds NVARCHAR(MAX)          
        DECLARE @clientUId UNIQUEIDENTIFIER          
        DECLARE @IDE NVARCHAR(MAX)          
        DECLARE @EmployeeExperience NVARCHAR(MAX)          
        DECLARE @Leadership NVARCHAR(MAX)          
        DECLARE @CultureBehaviourChange NVARCHAR(MAX)          
        DECLARE @LearningOrSkilling NVARCHAR(MAX)          
        DECLARE @Technology NVARCHAR(MAX)          
        DECLARE @DataAndAnalytics NVARCHAR(MAX)          
        DECLARE @InsightsAndReporting NVARCHAR(MAX)          
        DECLARE @Security NVARCHAR(MAX)          
        DECLARE @SystemsAndPlatforms NVARCHAR(MAX)          
        DECLARE @ToolsAndTemplates NVARCHAR(MAX)          
        DECLARE @Process NVARCHAR(MAX)          
        DECLARE @OpModel NVARCHAR(MAX)          
        DECLARE @ProcessAndProcedures NVARCHAR(MAX)          
        DECLARE @OrgDesign NVARCHAR(MAX)          
        DECLARE @RolesAndResponsibilities NVARCHAR(MAX)          
        DECLARE @WaysOfWorking NVARCHAR(MAX)          
        DECLARE @Governance NVARCHAR(MAX)          
        DECLARE @Sustainability NVARCHAR(MAX)          
  DECLARE @Interventions NVARCHAR(MAX)          
  DECLARE @ChangeImpactStatus NVARCHAR(MAX)         
  DECLARE @ChangeImpactState NVARCHAR(MAX)         
  DECLARE @AIGenFields NVARCHAR(MAX)      
  DECLARE @shgallkeys NVARCHAR(MAX)      
          
          
        DECLARE @error VARCHAR(MAX)          
          
        -- Extract data from the JSON input.                                                    
        select @Title = Title,          
               @Summary = Summary,          
               @CurrentState = CurrentState,          
               @FutureState = FutureState,          
               @Creator = Creator,          
               @Owner = Owner,          
               @StartDate = StartDate,          
               @EndDate = EndDate,          
               @DegreeOfImpactPeople = DegreeOfImpactPeople,          
               @DegreeOfImpactProcess = DegreeOfImpactProcess,          
               @DegreeOfImpactTechnology = DegreeOfImpactTechnology,          
               @RiskLevel = RiskLevel,          
               @RiskLikelihood = RiskLikelihood,          
               @ProjectDependenciesUIds = ProjectDependenciesUIds,          
               @Notes = Notes,          
               @BusinessProcessLevel1UIds = BusinessProcessLevel1UIds,          
               @BusinessProcessLevel2UIds = BusinessProcessLevel2UIds,          
               @BusinessProcessLevel3UIds = BusinessProcessLevel3UIds,          
               @IDE = IDE,          
               @EmployeeExperience = EmployeeExperience,          
               @Leadership = Leadership,          
               @CultureBehaviourChange = CultureBehaviourChange,          
               @LearningOrSkilling = LearningOrSkilling,          
               @Technology = Technology,          
               @DataAndAnalytics = DataAndAnalytics,          
               @InsightsAndReporting = InsightsAndReporting,          
               @Security = Security,          
               @SystemsAndPlatforms = SystemsAndPlatforms,          
               @ToolsAndTemplates = ToolsAndTemplates,          
               @Process = Process,          
               @OpModel = OpModel,          
               @ProcessAndProcedures = ProcessAndProcedures,          
               @OrgDesign = OrgDesign,          
               @RolesAndResponsibilities = RolesAndResponsibilities,          
               @WaysOfWorking = WaysOfWorking,          
               @Governance = Governance,          
               @Sustainability = Sustainability,        
      @ChangeImpactStatus=ChangeImpactStatus,        
      @ChangeImpactState=ChangeImpactState,      
      @AIGenFields = AIGenFields ,    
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
                Owner NVARCHAR(MAX) '$.owner',          
                StartDate DATETIME '$.startDate',          
                EndDate DATETIME '$.endDate',          
                DegreeOfImpactPeople NVARCHAR(MAX) '$.degreeOfImpactPeople',          
                DegreeOfImpactProcess NVARCHAR(MAX) '$.degreeOfImpactProcess',          
                DegreeOfImpactTechnology NVARCHAR(MAX) '$.degreeOfImpactTechnology',          
                RiskLevel NVARCHAR(MAX) '$.riskLevel',          
                RiskLikelihood NVARCHAR(MAX) '$.riskLikelihood',          
                ProjectDependenciesUIds NVARCHAR(MAX) '$.projectDependencyIds',          
                Notes NVARCHAR(MAX) '$.notes.notes',          
                BusinessProcessLevel1UIds NVARCHAR(MAX) '$.businessProcessLevel1Ids',          
                BusinessProcessLevel2UIds NVARCHAR(MAX) '$.businessProcessLevel2Ids',          
                BusinessProcessLevel3UIds NVARCHAR(MAX) '$.businessProcessLevel3Ids',          
                IDE NVARCHAR(MAX) '$.IDE',          
                EmployeeExperience NVARCHAR(MAX) '$.EmployeeExperience',          
                Leadership NVARCHAR(MAX) '$.Leadership',          
                CultureBehaviourChange NVARCHAR(MAX) '$.CultureBehaviourChange',          
                LearningOrSkilling NVARCHAR(MAX) '$.LearningOrSkilling',          
                technology NVARCHAR(MAX) '$.Technology',          
                DataAndAnalytics NVARCHAR(MAX) '$.DataAndAnalytics',          
                InsightsAndReporting NVARCHAR(MAX) '$.InsightsAndReporting',          
                Security NVARCHAR(MAX) '$.Security',          
                SystemsAndPlatforms NVARCHAR(MAX) '$.SystemsAndPlatforms',          
                ToolsAndTemplates NVARCHAR(MAX) '$.ToolsAndTemplates',          
                process NVARCHAR(MAX) '$.Process',          
                OpModel NVARCHAR(MAX) '$.OpModel',          
                ProcessAndProcedures NVARCHAR(MAX) '$.ProcessAndProcedures',          
                OrgDesign NVARCHAR(MAX) '$.OrgDesign',          
                RolesAndResponsibilities NVARCHAR(MAX) '$.RolesAndResponsibilities',          
                WaysOfWorking NVARCHAR(MAX) '$.WaysOfWorking',          
                Governance NVARCHAR(MAX) '$.Governance',          
                Sustainability NVARCHAR(MAX) '$.Sustainability' ,        
                ChangeImpactStatus NVARCHAR(MAX) '$.changeImpactStatus' ,        
    ChangeImpactState NVARCHAR(MAX) '$.changeImpactState' ,      
    AIGenFields NVARCHAR(MAX) '$.AIGenFields',    
    shgallkeys nvarchar(max) '$.shgallkeys' as JSON    
            )          
          
        SELECT @clientUId = clientUID          
        FROM Program P          
            INNER JOIN Project PR          
                ON P.ProgramUId = PR.ProgramUId          
                   AND PR.ProjectUID = @projectId          
          
        DECLARE @IsvalidProject INT;          
          
        SET @IsvalidProject =          
        (          
            SELECT Count(ProjectUId)          
            FROM [dbo].[Project]          
            WHERE ProjectUId = @projectId          
        )          
        Set @error = dbo.fn_convert_error('422', 'Provide valid project')          
        -- If Project exists                                                    
        IF @IsvalidProject = 1          
        BEGIN          
                                    
          
            DECLARE @IsvalidTitle INT          
          
            SET @IsvalidTitle =      
            (          
                SELECT Count(Title)          
                FROM [dbo].[ChangeImpact]          
                WHERE Title = @Title          
                      AND ProjectUId = @projectId          
                      And RowStatusUId = @ActiveRowStatusId          
            )          
          
            Set @error = dbo.fn_convert_error('409', 'Change Impact already exists')          
            IF @IsvalidTitle = 0          
            BEGIN          
                DECLARE @isValidDate BIT = 1;          
          
                SELECT @isValidDate = CASE          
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
                    with          
                    (          
                        projectuid nvarchar(max) '$.projectDependencyIds'          
                    )          
          
                INSERT INTO @ProjectUIDTable          
                SELECT TRY_CAST(value AS UNIQUEIDENTIFIER) AS ProjectUId          
                from STRING_SPLIT(@projectUidArrays, ';')          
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
                --THROW 50000, 'All ProjectUIds exist in the Project table', 1;                                                    
                BEGIN          
                    DECLARE @ChangeImpactUIDTable TABLE ([ChangeImpactUId] [UNIQUEIDENTIFIER]);          
          
                    INSERT INTO ChangeImpact          
                    (          
                        Title,          
                        ChangeSummary,          
                        CurrentState,          
                        FutureState,          
                        OWNER,          
                        Creator,          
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
                        CreatedBy,          
                        ModifiedBy,        
      ChangeImpactStatus,        
 ChangeImpactState        
         
                    )          
                    OUTPUT inserted.ChangeImpactUId          
                    INTO @ChangeImpactUIDTable          
                    SELECT @Title,          
                           @Summary,          
                           @CurrentState,          
                           @FutureState,          
                           @Owner,          
                           @Creator,          
                           @StartDate,          
                           @EndDate,          
                           @RiskLevel,          
                           @RiskLikelihood,          
                           REPLACE(@ProjectDependenciesUIds, '; ', ';'),          
                           @Notes,          
                        @DegreeOfImpactPeople,                                        
                            @DegreeOfImpactProcess,                                      
                            @DegreeOfImpactTechnology,                                         
                           @projectId,          
                           @userInfoId,          
                           @userInfoId,        
         @ChangeImpactStatus,        
         @ChangeImpactState        
          
                    DECLARE @ChangeImpactUId UNIQUEIDENTIFIER;          
          
                    SELECT @ChangeImpactUId = ChangeImpactUId          
                    FROM @ChangeImpactUIDTable          
                END          
                ELSE          
                    THROW 50000, @error, 1;          
          
                -- Check Level04UId valid or not                                                    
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
                        [stakeholderUId] UNIQUEIDENTIFIER,          
                        [perceptionOfChange] NVARCHAR(MAX)          
                    )          
          
                    INSERT INTO @stakeholder          
                    SELECT JSON_Value(shg.value, '$.id') AS shgUID,          
                           JSON_Value(shg.value, '$.perceptionOfChange') AS POC          
                    FROM OPENJSON(@JsonArray, '$.level04') AS shg          
         
                    MERGE CILevel04Map          
                    USING          
                    (SELECT * FROM @stakeholder) AS shg          
                    ON 1 = 0 -- Always INSERT                                
                    WHEN NOT MATCHED THEN     
                        INSERT          
                        (          
                            ChangeImpactUId,          
                            Level04UId,          
                            PerceptionOfChange,          
                            CreatedBy,          
                            ModifiedBy          
                        )          
                        VALUES          
                        (@ChangeImpactUId, shg.stakeholderUId, shg.perceptionOfChange, @userInfoId, @userInfoId);          
                END          
                ELSE          
                    THROW 50000, @error, 1;          
          
  ----------------------------------START LOCATION NEW APPROACH------------------------------------------------------    
      
   DECLARE @LowestLocation INT;                  
         DECLARE @RowStatusId NVARCHAR(255) = '00100000-0000-0000-0000-000000000000';    
       
         SELECT @LowestLocation = max(Level) from LocationHierarchy L1  where L1.ClientUId = @clientUId               
         and L1.RowStatusUId = @RowStatusId          
            
           
    DECLARE @ShgLocJSON table(Changeimpactuid UNIQUEIDENTIFIER, shglocjson NVARCHAR(MAX));    
  
    Insert into @ShgLocJSON (Changeimpactuid, shglocjson)                  
    Select @ChangeImpactUId,  @shgallkeys                       
     
             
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
          
                    MERGE CIWorkstreamMap          
                    USING          
                    (SELECT * FROM @WorkstreamMapTable) AS ws          
                    ON 1 = 0 -- Always INSERT                                                    
                    WHEN NOT MATCHED THEN          
                        INSERT          
                        (          
                            ChangeImpactUId,          
                            WorkstreamUId,          
                            CreatedBy,          
                            ModifiedBy          
                        )          
                        VALUES          
                        (@ChangeImpactUId, ws.WorkstreamUId, @userInfoId, @userInfoId);          
                END          
                ELSE          
                    THROW 50000, @error, 1;          
          
                --Check BPHlevel1UId's valid or not                                                    
                DECLARE @IsvalidBPHLevel1IDs INT;          
          
                SELECT @IsvalidBPHLevel1IDs = COUNT(DISTINCT BusinessProcessHierarchyUId)          
                FROM [dbo].BusinessProcessHierarchy          
                WHERE BusinessProcessHierarchyUId IN (          
                                                         SELECT value AS BusinessProcessHierarchyUId          
                                                         FROM OPENJSON(@JsonArray, '$.businessProcessLevel1Ids')          
                                                     )          
                      AND LEVEL = 1;          
          
                DECLARE @countBPH1 INT;          
          
                SET @countBPH1 =          
                (          
                    SELECT COUNT(*) FROM OPENJSON(@JsonArray, '$.businessProcessLevel1Ids')          
                )          
          
                -- If all BPHlevel1  are valid                            
                SET @error = dbo.fn_convert_error('422', 'Provide valid business process level 1')          
                IF (@countBPH1 != 0)          
                BEGIN          
                    IF (@IsvalidBPHLevel1IDs = @countBPH1)          
                    BEGIN          
                        DECLARE @BPHLevel1Table TABLE (BusinessProcesslevel1UId UNIQUEIDENTIFIER)         
          
                        INSERT INTO @BPHLevel1Table          
                        SELECT value AS BusinessProcesslevel1UId          
                        FROM Openjson(@JsonArray, '$.businessProcessLevel1Ids')          
          
                        MERGE CIBPHMap          
                        USING          
                        (SELECT * FROM @BPHLevel1Table) AS ws          
                        ON 1 = 0 -- Always INSERT                                                    
                        WHEN NOT MATCHED THEN          
                            INSERT          
                            (          
                                ChangeImpactUId,          
                                BusinessProcessHierarchyUId,          
                                CreatedBy,          
                                ModifiedBy          
                            )          
                            VALUES          
                            (@ChangeImpactUId, ws.[BusinessProcesslevel1UId], @userInfoId, @userInfoId);          
                    END          
                    ELSE          
                        THROW 50000, @error, 1;          
                END          
          
                DECLARE @IsvalidBPHLevel2IDs INT;          
          
                SELECT @IsvalidBPHLevel2IDs = COUNT(DISTINCT BusinessProcessHierarchyUId)          
                FROM [dbo].BusinessProcessHierarchy          
                WHERE BusinessProcessHierarchyUId IN (          
                                                         SELECT value AS BusinessProcessHierarchyUId          
                                                         FROM OPENJSON(@JsonArray, '$.businessProcessLevel2Ids')          
                                                     )          
                      AND LEVEL = 2          
          
                DECLARE @countBPH2 INT;          
          
                SET @countBPH2 =          
                (          
                    SELECT COUNT(*) FROM OPENJSON(@JsonArray, '$.businessProcessLevel2Ids')          
                )          
          
                -- If all BPHlevel1  are valid                              
                SET @error = dbo.fn_convert_error('422', 'Provide valid business process level 2')          
                IF (@countBPH2 != 0)          
                BEGIN          
                    IF (@IsvalidBPHLevel2IDs = @countBPH2)          
                    BEGIN          
                        DECLARE @BPHLevel2Table TABLE ([BusinessProcesslevel2UId] [UNIQUEIDENTIFIER])          
          
                        INSERT INTO @BPHLevel2Table          
                        SELECT value AS BusinessProcesslevel2UId          
                        FROM Openjson(@JsonArray, '$.businessProcessLevel2Ids')          
          
                        MERGE CIBPHMap          
                        USING          
                        (SELECT * FROM @BPHLevel2Table) AS ws          
                        ON 1 = 0 -- Always INSERT                                               
                        WHEN NOT MATCHED THEN          
                            INSERT          
      (          
                                ChangeImpactUId,          
                                BusinessProcessHierarchyUId,          
                                CreatedBy,          
                                ModifiedBy          
                            )          
                            VALUES          
                            (@ChangeImpactUId, ws.[BusinessProcesslevel2UId], @userInfoId, @userInfoId);          
                    END          
                    ELSE          
                        THROW 50000, @error, 1;          
                END          
          
                --Check BPHlevel3UId's valid or not                                                    
                DECLARE @IsvalidBPHLevel3IDs INT;          
          
                SELECT @IsvalidBPHLevel3IDs = COUNT(DISTINCT BusinessProcessHierarchyUId)          
                FROM [dbo].BusinessProcessHierarchy          
                WHERE BusinessProcessHierarchyUId IN (          
                                                         SELECT value AS BusinessProcessHierarchyUId     
                                                         FROM OPENJSON(@JsonArray, '$.businessProcessLevel3Ids')          
                                                                                                              )          
                      AND LEVEL = 3;          
          
                DECLARE @countBPH3 INT;          
          
                SET @countBPH3 =          
                (          
                    SELECT COUNT(*) FROM OPENJSON(@JsonArray, '$.businessProcessLevel3Ids')          
                )          
          
                -- If all BPHlevel3  are valid                            
                SET @error = dbo.fn_convert_error('422', 'Provide valid business process level 3')          
                IF (@countBPH3 != 0)          
                BEGIN          
                    IF (@IsvalidBPHLevel3IDs = @countBPH3)          
                    BEGIN          
                        DECLARE @BPHLevel3Table TABLE ([BusinessProcesslevel3UId] [UNIQUEIDENTIFIER])          
          
                        INSERT INTO @BPHLevel3Table          
                        SELECT value AS BusinessProcesslevel3UId          
                        FROM Openjson(@JsonArray, '$.businessProcessLevel3Ids')          
          
                        MERGE CIBPHMap          
                        USING          
                        (SELECT * FROM @BPHLevel3Table) AS ws          
                        ON 1 = 0 -- Always INSERT                                                    
                        WHEN NOT MATCHED THEN          
                            INSERT          
                            (          
                                ChangeImpactUId,          
                                BusinessProcessHierarchyUId,          
                                CreatedBy,          
                                ModifiedBy          
                            )          
                            VALUES          
         (@ChangeImpactUId, ws.[BusinessProcesslevel3UId], @userInfoId, @userInfoId);          
                    END          
                    ELSE          
                        THROW 50000, @error, 1;          
                END          
          
                INSERT INTO CINotesMap          
                (          
                    ChangeImpactUId,          
                    NotesDescription,          
                    Reaction,          
                    CreatedBy,          
                    ModifiedBy          
                )          
                SELECT @ChangeImpactUId,          
                       @Notes,          
                       'TBD',          
                       @userInfoId,          
                       @userInfoId          
          
          
            
                ---Insert into CIinterventiaonmap table          
        
               DECLARE @CIInterventionMapTable TABLE (        
                    interventionUid UNIQUEIDENTIFIER        
                );        
        
                    
                INSERT INTO @CIInterventionMapTable        
                    (interventionUid)        
                SELECT i.interventionUid        
                FROM OPENJSON(@JsonArray, '$.interventions') AS jsonData        
                    JOIN Intervention AS i        
                    ON LTRIM(RTRIM(LOWER(i.[name]))) = LTRIM(RTRIM(LOWER(jsonData.value)));        
                -- Case-insensitive match        
        
        
        
                -- Merge into CIInterventionMap table        
                MERGE CIInterventionMap AS target        
                USING (SELECT *        
                FROM @CIInterventionMapTable) AS source        
                ON 1 = 0  -- Always INSERT        
                WHEN NOT MATCHED THEN         
                INSERT (changeImpactUid, interventionUid, rowStatusUid, createdBy, createdOn)        
                VALUES (@ChangeImpactUId, source.interventionUid, @ActiveRowStatusId, @userInfoId, GETDATE());        
        
        
                ----------------------------------------------------------------------------------------------------------------------------------------                                              
                -- Displaying the output                                            
                -- storing level04 in temp table #level04                                   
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
                           WHERE ci.ChangeImpactUId = @ChangeImpactUId          
                                 AND l4.RowStatusUId = @ActiveRowStatusId          
                                 AND ci.RowStatusUId = @ActiveRowStatusId          
                                 AND cl4m.RowStatusUId = @ActiveRowStatusId          
                           FOR JSON PATH, WITHOUT_ARRAY_WRAPPER          
                       ) AS stakeholder          
                INTO #level04          
                FROM ChangeImpact AS ck          
                WHERE ck.ChangeImpactUId = @ChangeImpactUId          
                      AND ck.RowStatusUId = @ActiveRowStatusId          
          
                --storing location1 in temp table #location1                                   
                SELECT ck.changeImpactUId,          
                       (          
                           SELECT cilm.Location1UId AS id,          
                                  loc1.Name AS name          
                           FROM LocationHierarchy AS loc1          
                               INNER JOIN CILocationMap AS cilm          
                                   ON cilm.Location1UId = loc1.LocationUId          
                               INNER JOIN ChangeImpact AS ci          
                                   ON ci.ChangeImpactUId = cilm.ChangeImpactUId          
                           WHERE ci.ChangeImpactUId = @ChangeImpactUId          
                                 AND loc1.RowStatusUId = @ActiveRowStatusId          
                                 AND cilm.RowStatusUId = @ActiveRowStatusId          
                                 AND ci.RowStatusUId = @ActiveRowStatusId          
                           FOR JSON PATH, WITHOUT_ARRAY_WRAPPER          
                       ) AS location1          
                INTO #location1display         
                FROM ChangeImpact AS ck          
                WHERE ck.ChangeImpactUId = @ChangeImpactUId          
                      AND ck.RowStatusUId = @ActiveRowStatusId          
          
                --storing location1 in temp table #location1                                   
                SELECT ck.changeImpactUId,          
                       (          
                           SELECT cilm.Location2UId AS id,          
                                  loc2.Name AS name          
                           FROM LocationHierarchy AS loc2          
                               INNER JOIN CILocationMap AS cilm          
                                   ON cilm.Location2UId = loc2.LocationUId          
                               INNER JOIN ChangeImpact AS ci          
                                   ON ci.ChangeImpactUId = cilm.ChangeImpactUId          
                           WHERE ci.ChangeImpactUId = @ChangeImpactUId          
                                 AND loc2.RowStatusUId = @ActiveRowStatusId          
                                 AND cilm.RowStatusUId = @ActiveRowStatusId          
                                 AND ci.RowStatusUId = @ActiveRowStatusId          
                           FOR JSON PATH, WITHOUT_ARRAY_WRAPPER          
                       ) AS location2          
                INTO #location2display          
                FROM ChangeImpact AS ck          
                WHERE ck.ChangeImpactUId = @ChangeImpactUId          
                      AND ck.RowStatusUId = @ActiveRowStatusId          
          
                --storing location3 in temp table #location3                                  
                SELECT ck.changeImpactUId,          
                       (          
                SELECT cilm.Location3UId AS id,          
                                  loc3.Name AS name          
                           FROM LocationHierarchy AS loc3          
                               INNER JOIN CILocationMap AS cilm          
                                   ON cilm.Location3UId = loc3.LocationUId          
                               INNER JOIN ChangeImpact AS ci          
                                   ON ci.ChangeImpactUId = cilm.ChangeImpactUId          
                           WHERE ci.ChangeImpactUId = @ChangeImpactUId          
                                 AND loc3.RowStatusUId = @ActiveRowStatusId          
                                 AND cilm.RowStatusUId = @ActiveRowStatusId          
                                 AND ci.RowStatusUId = @ActiveRowStatusId          
                           FOR JSON PATH, WITHOUT_ARRAY_WRAPPER          
                       ) AS location3          
                INTO #location3display          
                FROM ChangeImpact AS ck          
                WHERE ck.ChangeImpactUId = @ChangeImpactUId          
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
                           WHERE ci.ChangeImpactUId = @ChangeImpactUId          
                           FOR JSON PATH, WITHOUT_ARRAY_WRAPPER          
                       ) AS workstreams          
                INTO #workstreams          
 FROM ChangeImpact AS ck          
                WHERE ck.ChangeImpactUId = @ChangeImpactUId          
                      AND ck.RowStatusUId = @ActiveRowStatusId          
          
                -- storing notes in a temp table for display purpose                          
          
                select ck.ChangeImpactUId,          
                       (          
                           select cnp.NotesDescription as notes,          
                                  ui.Name as modifiedBy,          
           ISNULL(FORMAT(cnp.ModifiedOn, 'yyyy-MM-ddTHH:mm:ss.fffZ'), '') as modifiedOn          
                           from CINotesMap cnp          
                               join UserInfo ui          
                                   ON cnp.ModifiedBy = ui.UserInfoUId          
        AND ui.RowStatusUId = @ActiveRowStatusId          
                               join ChangeImpact ci          
                                   on ci.ChangeImpactUId = cnp.ChangeImpactUId          
                           where ci.ChangeImpactUId = @ChangeImpactUId          
                                 and cnp.ChangeImpactUId = @ChangeImpactUId          
                                 AND cnp.RowStatusUId = @ActiveRowStatusId          
                           order by cnp.ModifiedOn DESC          
                           FOR JSON PATH, INCLUDE_NULL_VALUES, WITHOUT_ARRAY_WRAPPER          
                       ) AS notes          
                into #notes          
                from ChangeImpact as ck          
                where ck.ChangeImpactUId = @ChangeImpactUId          
                      and ck.RowStatusUId = @ActiveRowStatusId          
          
          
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
                           WHERE ci.ChangeImpactUId = @ChangeImpactUId          
                                 AND ci.rowstatusuid = @ActiveRowStatusId          
                                 AND cibph1.rowstatusuid = @ActiveRowStatusId          
                                 AND bph1.LEVEL = 1          
                                 AND bph1.rowstatusuid = @ActiveRowStatusId          
                           FOR json path, WITHOUT_ARRAY_WRAPPER          
                       ) AS bussinesslevel1          
                INTO #businessProcessHierarchyLevel1          
                FROM changeimpact AS ck          
                WHERE ck.ChangeImpactUId = @ChangeImpactUId          
                      AND ck.rowstatusuid = @ActiveRowStatusId          
          
                -- store BPH2 values to temp table to display                              
                SELECT ck.ChangeImpactUId AS ChangeImpactUId,          
                       (          
                           SELECT cibph2.BusinessProcessHierarchyUId AS id,          
                                  bph2.Name AS name          
                           FROM BusinessProcessHierarchy AS bph2          
                               INNER JOIN CIBPHmap AS cibph2          
                                   ON bph2.BusinessProcessHierarchyUId = cibph2.BusinessProcessHierarchyUId          
                               INNER JOIN ChangeImpact AS ci          
                                   ON ci.ChangeImpactUId = cibph2.ChangeImpactUId          
                           WHERE ci.ChangeImpactUId = @ChangeImpactUId          
                                 AND ci.rowstatusuid = @ActiveRowStatusId          
                                 AND cibph2.rowstatusuid = @ActiveRowStatusId          
                                 AND bph2.LEVEL = 2          
                                 AND bph2.rowstatusuid = @ActiveRowStatusId          
                           FOR json path, WITHOUT_ARRAY_WRAPPER          
                       ) AS bussinesslevel2          
                INTO #businessProcessHierarchyLevel2          
                FROM changeimpact AS ck          
                WHERE ck.ChangeImpactUId = @ChangeImpactUId          
                      AND ck.rowstatusuid = @ActiveRowStatusId          
          
                -- store BPH1 values to temp table to display                                                    
          SELECT ck.ChangeImpactUId AS ChangeImpactUId,          
                       (          
                           SELECT cibph3.BusinessProcessHierarchyUId AS id,          
                                  bph3.Name AS name          
                           FROM BusinessProcessHierarchy AS bph3          
                               INNER JOIN CIBPHmap AS cibph3          
                                   ON bph3.BusinessProcessHierarchyUId = cibph3.BusinessProcessHierarchyUId          
                               INNER JOIN ChangeImpact AS ci          
                                   ON ci.ChangeImpactUId = cibph3.ChangeImpactUId          
                           WHERE ci.ChangeImpactUId = @ChangeImpactUId          
                                 AND ci.rowstatusuid = @ActiveRowStatusId          
                                 AND cibph3.rowstatusuid = @ActiveRowStatusId          
                                 AND bph3.LEVEL = 3          
                                 AND bph3.rowstatusuid = @ActiveRowStatusId          
                           FOR json path, WITHOUT_ARRAY_WRAPPER          
                       ) AS bussinesslevel3          
                INTO #businessProcessHierarchyLevel3          
                FROM changeimpact AS ck          
  WHERE ck.ChangeImpactUId = @ChangeImpactUId          
                      AND ck.rowstatusuid = @ActiveRowStatusId          
          
                SELECT ci.ChangeImpactUId AS ChangeImpactUId,          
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
                                                               WHERE changeimpactuid = @ChangeImpactUId          
                                                                     AND rowstatusuid = @ActiveRowStatusId          
                                                           ), ';')          
                                                  )          
                                 AND pr.rowstatusuid = @ActiveRowStatusId          
                           FOR json path, WITHOUT_ARRAY_WRAPPER          
                       ) AS projectDependencies          
                INTO #projectDependency          
                FROM changeImpact AS ci          
                WHERE ci.ChangeImpactUId = @ChangeImpactUId          
                      AND ci.rowstatusuid = @ActiveRowStatusId          
          
                ------------------------------------------------------------------------------------------------------------          
          
                --insert changeimpactsubcategories score table          
                INSERT INTO [dbo].[ChangeImpactSubCategoriesScores]          
                (          
                    [ChangeImpactUId],          
                    [EmployeeExperience],          
                    [Leadership],          
                    [CultureBehaviorChange],       
                    [LearningSkilling],          
                    [IDE],          
                    [OpModel],          
                    [ProcessProcedures],          
                    [OrgDesign],          
                    [RolesResponsibilities],          
                    [WorkingWays],          
                    [Governance],          
                    [Sustainability],          
                    [DataAnalytics],          
                    [InsightsReporting],          
                    [Security],          
                    [SystemPlatform],          
                    [ToolsTemplate],          
                    [AIGeneratedFields],          
                    [CreatedBy],          
                    [CreatedOn]          
                )          
                VALUES          
                (          
                    (          
                        SELECT TOP 1          
                            ChangeImpactUId          
                        FROM ChangeImpact          
                        WHERE ChangeImpactUId = @ChangeImpactUId          
                              AND RowStatusUId = @ActiveRowStatusId          
                    ),          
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
                )          
          
          
                --------------------------------------------------------------------------------------------------------          
          
          
          
          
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
                                  END AS degreeOfImpactPeople,          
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
                                  END AS degreeOfImpactProcess,          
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
                                  END AS degreeOfImpactTechnology,          
                                  ci.RiskLevel AS riskLevel,          
                                  ci.RiskLikelihood AS riskLikelihood,          
                                  JSON_QUERY('[' + st.stakeholder + ']') AS level04,          
                                  JSON_QUERY('[' + loc1.location1 + ']') AS location1,          
                                  JSON_QUERY('[' + loc2.Location2 + ']') AS location2,          
                                  JSON_QUERY('[' + loc3.location3 + ']') AS location3,          
                                  JSON_QUERY('[' + bph1.bussinesslevel1 + ']') AS businessHierarchyLevel1,          
                                  JSON_QUERY('[' + bph2.bussinesslevel2 + ']') AS businessHierarchyLevel2,          
                                  JSON_QUERY('[' + bph3.bussinesslevel3 + ']') AS businessHierarchyLevel3,          
                                  JSON_QUERY('[' + pw.workstreams + ']') AS workstreams,          
                                  JSON_QUERY('[' + prd.projectDependencies + ']') AS projectDependencies,          
                                  JSON_QUERY(nt.notes) as notes,          
                                  FORMAT(ci.Createdon, 'yyyy-MM-ddTHH:mm:ss.fffZ') AS createdAt,          
                                  FORMAT(ci.modifiedOn, 'yyyy-MM-ddTHH:mm:ss.fffZ') AS updatedAt,          
                                  1 AS OutputCode          
                           FROM ChangeImpact AS ci          
                               LEFT JOIN #level04 AS st          
                                   ON ci.ChangeImpactUId = st.ChangeImpactUId          
                               LEFT JOIN #location1display AS loc1          
                                   ON ci.ChangeImpactUId = loc1.ChangeImpactUId          
                               LEFT JOIN #location2display AS loc2          
                                   ON ci.ChangeImpactUId = loc2.ChangeImpactUId          
                               LEFT JOIN #location3display AS loc3          
                                   ON ci.ChangeImpactUId = loc3.ChangeImpactUId          
                               RIGHT JOIN #businessProcessHierarchyLevel1 AS bph1          
                                   ON ci.ChangeImpactUId = bph1.ChangeImpactUId          
                               LEFT JOIN #businessProcessHierarchyLevel2 AS bph2          
                                   ON ci.ChangeImpactUId = bph2.ChangeImpactUId          
        LEFT JOIN #businessProcessHierarchyLevel3 AS bph3          
                                   ON ci.ChangeImpactUId = bph3.ChangeImpactUId          
                               LEFT JOIN #projectDependency AS prd          
                                   ON ci.ChangeImpactUId = prd.changeimpactUid       
                               LEFT JOIN #workstreams AS pw          
                                   ON ci.ChangeImpactUId = pw.ChangeImpactUId          
                               LEFT JOIN #notes as nt          
                                   ON ci.ChangeImpactUId = nt.ChangeImpactUId          
                           WHERE ci.ChangeImpactUId = @ChangeImpactUId          
                                 AND ci.RowStatusUId = @ActiveRowStatusId          
                                                                          
                           FOR JSON PATH          
                       ) AS VARCHAR(MAX)) AS Output_JSON          
          
          
          
                COMMIT TRANSACTION          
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