/**                            
exec usp_cibulkuploaddataverification @JsonCsvData=N'
[{"ID":"","Title":"tttt1111","Owner":"ttt","Persona":"","Workstreams":"","Notes":"","ShgLoc":"{\"stakeholders\":[{\"shg\": \"EC21363A-A108-4A0C-8E63-A2816F83DF7D\", \"location\": [\"1521\"]}]}","ProjectUId":"C5AFD123-77DF-4FAB-A1E0-40B1766BEBD2","IsValidRecord":"Y","ChangeImpactUId":"00000000-0000-0000-0000-000000000000","ChangeSummary":"tttt","EmployeeExperience":"Low","Leadership":"Low","CultureAndBehavior":"Low","LearningOrSkilling":"Low","IDE":"Low","DataAndAnalytics":"Low","InsightsAndReporting":"Low","Security":"Low","SystemsAndPlatforms":"Low","ToolsAndTemplates":"Low","OpModel":"Low","ProcessAndProcedures":"Low","OrgDesign":"Low","RolesAndResponsibilities":"Low","WaysOfWorking":"Low","Governance":"Low","Sustainability":"Low","FileProcessingDetailUId":"082ECD2A-AECE-4597-9471-08BF3109A1B1","CurrentState":"ttt","FutureState":"ttt","People":"Low","Technology":"Low","DegreeOfImpactProcess":"Low","StartDate":"2/2/2024","EndDate":"","RiskLevel":"Low","RiskLikelihood":"Low","ProjectDependencies":"","PerceptionOfChangePositive":"","PerceptionOfChangeNegative":"","PerceptionOfChangeNeutral":"","ImpactID":"","CIState":"End State","CIStatus":"Ready for review","AssignedInterventions":"Operating model","ActionType":"Add","AIRequired":0,"AIStatus":"Completed","AIGeneratedfields":null,"Location3":"Asiann/Japan/Sapparo","Level01":"","Level03":"","ProcessLevel2":"","Level04":"CLIENT 2 SHG 1","Level02":"","ProcessLevel1":"","ProcessLevel3":""}]'
**/                            
CREATE PROCEDURE [dbo].[usp_cibulkuploaddataverification]                                      
 @JsonCsvData NVARCHAR(MAX)                                    
AS                                      
BEGIN              
 DECLARE @RowStatusId NVARCHAR(255) = '00100000-0000-0000-0000-000000000000';            
    BEGIN TRY                                      
        BEGIN TRANSACTION;                                       
        -- Declare variables                                      
      --  DECLARE @RowStatusId NVARCHAR(255) = '00100000-0000-0000-0000-000000000000';                                    
  DECLARE @projectId NVARCHAR(255);                                  
  DECLARE @cifileprocessingdetailuid uniqueidentifier;                                  
  DECLARE @clientId NVARCHAR(255);                                  
  DECLARE @error NVARCHAR(MAX);                                  
                                  
  DECLARE @clientLabelLocation1 NVARCHAR(MAX);                                  
  DECLARE @clientLabelLocation2 NVARCHAR(MAX);                                  
  DECLARE @clientLabelLocation3 NVARCHAR(MAX);                                  
                                  
  DECLARE @clientLabelProcessOrder1 NVARCHAR(MAX);                                  
  DECLARE @clientLabelProcessOrder2 NVARCHAR(MAX);                                  
  DECLARE @clientLabelProcessOrder3 NVARCHAR(MAX);                                  
  Declare @clientLabelLevel04 NVARCHAR(MAX);               
  Declare @Delimiter NVARCHAR(1)='|'              
                         
                                  
                                      
  SELECT 
  NEWID() as tmpID,
    ID,       
    ImpactID,          
 ActionType,       
 Title,          
 ChangeSummary,       
 CurrentState,                                  
 FutureState,      
 Owner,       
 [Level 1],                                  
 [Level 2],                                  
 [Level 3],       
 Persona,       
 Level04,        
 PerceptionOfChangePositive,                                  
 PerceptionOfChangeNegative,                                  
 PerceptionOfChangeNeutral,      
 People,      
 CultureAndBehavior,      
    EmployeeExperience,                            
    IDE,                             
    Leadership,       
 LearningOrSkilling,      
 Process,      
 Governance,       
 OpModel,      
 OrgDesign,        
 ProcessAndProcedures,      
 RolesAndResponsibilities,      
 Sustainability,       
 WaysOfWorking,      
 Technology,      
 DataAndAnalytics,       
 InsightsAndReporting,       
 Security,      
 SystemsAndPlatforms,       
 ToolsAndTemplates,       
 StartDate,                                  
 EndDate,       
 CIStatus,          
 CIState,       
 RiskLevel,                                  
 RiskLikelihood,      
 AssignedInterventions ,      
 Location1,                                  
 Location2,                                  
 Location3,      
 ProcessLevel1,                                  
 ProcessLevel2,                                  
 ProcessLevel3,        
 Workstreams ,      
 ProjectDependencies,       
 Notes,          
 ShgLoc,          
 ErrorDescription,                                  
 ProjectUId,                                  
 IsValidRecord,                                  
 ChangeImpactUId,                              
 FileProcessingDetailUId,                                  
 CILocationJson,                                                              
 AIRequired,                     
 AIStatus,                                  
 AIGeneratedfields                                  
       
  into #CI                                  
FROM OPENJSON(@JsonCsvData)                 
WITH (                                  
ID nvarchar(max) '$.ID',      
ImpactID  nvarchar(max) '$.ImpactID' ,          
ActionType nvarchar(20) '$.ActionType' ,        
Title nvarchar(max) '$.Title',      
ChangeSummary nvarchar(max) '$.ChangeSummary',      
CurrentState nvarchar(max) '$.CurrentState',                                  
FutureState nvarchar(max) '$.FutureState',       
Owner nvarchar(max) '$.Owner',      
[Level 1] nvarchar(max) '$."Level 1"',                                  
[Level 2] nvarchar(max) '$."Level 2"',                                  
[Level 3] nvarchar(max) '$."Level 3"',                                  
Persona nvarchar(max) '$.Persona',      
Level04 nvarchar(max) '$.Level04',                                  
PerceptionOfChangePositive nvarchar(max) '$.PerceptionOfChangePositive',                                  
PerceptionOfChangeNegative nvarchar(max) '$.PerceptionOfChangeNegative',                                  
PerceptionOfChangeNeutral nvarchar(max) '$.PerceptionOfChangeNeutral',        
People nvarchar(max) '$.People',                                  
CultureAndBehavior nvarchar(max) '$.CultureAndBehavior',                                  
EmployeeExperience nvarchar(max) '$.EmployeeExperience',                                  
IDE nvarchar(max) '$.IDE',                                  
Leadership nvarchar(max) '$.Leadership',                                  
LearningOrSkilling nvarchar(max) '$.LearningOrSkilling',        
Process nvarchar(max) '$.DegreeOfImpactProcess',                                  
Governance nvarchar(max) '$.Governance',                                  
OpModel nvarchar(max) '$.OpModel',          
OrgDesign nvarchar(max) '$.OrgDesign',                                  
ProcessAndProcedures nvarchar(max) '$.ProcessAndProcedures',                                  
RolesAndResponsibilities nvarchar(max) '$.RolesAndResponsibilities',           
Sustainability nvarchar(max) '$.Sustainability',        
WaysOfWorking nvarchar(max) '$.WaysOfWorking',       
Technology nvarchar(max) '$.Technology',                                  
DataAndAnalytics nvarchar(max) '$.DataAndAnalytics',                                  
InsightsAndReporting nvarchar(max) '$.InsightsAndReporting',                                  
Security nvarchar(max) '$.Security',      
SystemsAndPlatforms nvarchar(max) '$.SystemsAndPlatforms',                               
ToolsAndTemplates nvarchar(max) '$.ToolsAndTemplates',       
StartDate nvarchar(max) '$.StartDate',                                  
EndDate nvarchar(max) '$.EndDate',         
CIStatus nvarchar(max) '$.CIStatus' ,          
CIState nvarchar(max) '$.CIState',          
RiskLevel nvarchar(max) '$.RiskLevel',                                  
RiskLikelihood nvarchar(max) '$.RiskLikelihood',       
AssignedInterventions nvarchar(max) '$.AssignedInterventions' ,        
Location1 nvarchar(max) '$.Location1',                                  
Location2 nvarchar(max) '$.Location2',                                  
Location3 nvarchar(max) '$.Location3',       
ProcessLevel1 nvarchar(max) '$.ProcessLevel1',                                  
ProcessLevel2 nvarchar(max) '$.ProcessLevel2',                                  
ProcessLevel3 nvarchar(max) '$.ProcessLevel3',        
Workstreams nvarchar(max) '$.Workstreams',            
ProjectDependencies nvarchar(max) '$.ProjectDependencies',              
Notes nvarchar(max) '$.Notes' ,          
ShgLoc nvarchar(max) '$.ShgLoc' ,          
ErrorDescription nvarchar(max) '$.ErrorDescription',                       
ProjectUId nvarchar(max) '$.ProjectUId',                                  
IsValidRecord nvarchar(max) '$.IsValidRecord',                                  
ChangeImpactUId nvarchar(max) '$.ChangeImpactUId',                                  
FileProcessingDetailUId uniqueidentifier '$.FileProcessingDetailUId',                                  
CILocationJson nvarchar(max) '$.CILocationJson',            
AIRequired INT '$.AIRequired',                                  
AIStatus nvarchar(max) '$.AIStatus',                                  
AIGeneratedfields nvarchar(max) '$.AIGeneratedfields'               
)                                 
select                                   
@projectId = ProjectUId                                  
from #CI                
            
-- DECLARE @ShgLocJSON NVARCHAR(MAX);            
--SELECT CILocationJson FROM #CI             
--SET @ShgLocJSON = (SELECT CILocationJson FROM #CI);--(SELECT CILocationJson FROM OPENJSON(@JsonCsvData) WITH (CILocationJson NVARCHAR(MAX) '$.CILocationJson'));            
            
--DECLARE @ShgLocJSON  table (CILocationJson NVARCHAR(MAX),Title NVARCHAR(MAX), ID NVARCHAR(MAX), tmpID NVARCHAR(MAX));            
--insert into @ShgLocJSON             
--select ShgLoc,            
--TITLE,            
--ID   ,
--tmpID
--from #CI            
            
            set @clientid =                                          
            (                                          
                select clientUID                                          
                from Program P                                          
                    inner join Project PR                                          
                        on P.ProgramUId = PR.ProgramUId                                          
             and PR.ProjectUID = @projectId                                          
         and PR.Rowstatusuid = @RowStatusId                                          
    WHERE P.Rowstatusuid = @RowStatusId                                         
            )                                          
               
-- Extract the stakeholder information from the CILocationJson            
            
   --   DECLARE @StakeholderLocations TABLE (            
   --         ShgId INT,            
   --         LocationId INT,            
   --         ID NVARCHAR(MAX),            
   --         Title NVARCHAR(MAX),
			--tmpID NVARCHAR(MAX)
   --     );            
            
        -- Insert stakeholder locations and their associated IDs and Titles from #CI            
  --Insert into @StakeholderLocations(ID,Title ,ShgId, LocationId, tmpID)                        
  -- Select s.ID, s.Title, Try_cast(Shglocs.shg AS INT) , Try_cast(locations.value AS INT) , s.tmpID                     
  -- from @ShgLocJSON s                      
  -- CROSS APPLY OpenJson(s.CILocationJson)                        
  -- With (                        
  --   stakeholders Nvarchar(max) '$.stakeholders' AS JSON)                        
  --   As SHGtemp                        
  -- CROSS APPLY OpenJson(SHGtemp.stakeholders)                        
  -- With                         
  -- ( shg INT,                        
  -- loc Nvarchar(max) AS JSON                        
  -- ) AS Shglocs                        
  -- CROSS APPLY OpenJson(ShgLocs.loc) AS locations             
            
     
DECLARE @shg NVARCHAR (MAX);            
DECLARE @clientLabelSHGLocJson NVARCHAR(MAX);   

--------------valid project file------------------------------
--DECLARE @projectCount INT;
--SELECT shgloc.tmpID, pmp.projectuid
--INTO #shgProjectCheck
--from @StakeholderLocations shgloc
--INNER JOIN level04 l4 on l4.level04id =  shgloc.ShgId  AND l4.rowstatusuid = @RowStatusId 
--LEFT JOIN projectlevel04map pmp on pmp.level04uid = l4.level04uid AND pmp.rowstatusuid = @RowStatusId 

-- First, check if more than one distinct project exists
--IF (
--    (SELECT COUNT(DISTINCT projectuid) FROM #shgProjectCheck) > 1
--    OR
--    (
--        (SELECT COUNT(DISTINCT projectuid) FROM #shgProjectCheck) = 1 AND
--        (SELECT TOP 1 projectuid FROM #shgProjectCheck) != @projectId
--    )
--)
--BEGIN
--    UPDATE t
--    SET t.ErrorDescription = 'This file is for a different project. Please upload the correct one.'
--    FROM #CI AS t
--    JOIN #shgProjectCheck AS i
--        ON t.tmpID = i.tmpID;
--END
              

--IF (
--        (SELECT COUNT(DISTINCT projectuid) FROM #shgProjectCheck) = 1 AND
--        (SELECT TOP 1 projectuid FROM #shgProjectCheck) = @projectId
--)
--   BEGIN         
--select shgloc.LocationId as stakeholderlocation ,LH.LocationId as locationhireracy,shgloc.Id,shgloc.Title, shgloc.tmpID            
--into #alllocationdata              
--from @StakeholderLocations shgloc
--left join LocationHierarchy LH ON shgloc.LocationId = LH.LocationId  AND LH.ClientUId = @clientId                                
--        AND LH.rowstatusuid = @RowStatusId              
   

--select ID,                                  
--Title,stakeholderlocation,locationhireracy, tmpID  into #InvalidLocations from #alllocationdata              
--where locationhireracy is null              
           
             
--UPDATE t
--SET t.ErrorDescription = ISNULL(t.ErrorDescription, '')
--                         + CASE
--                               WHEN t.ErrorDescription IS NOT NULL
--                                    AND t.ErrorDescription <> '' THEN
--                                   ', ' + ISNULL(@clientLabelSHGLocJson, 'Lowest Location') + ' is invalid.'
--                               ELSE
--                                   ISNULL(@clientLabelSHGLocJson, 'Lowest Location') + ' is invalid.'
--                           END + ' Select options from the list.'
--FROM #CI AS t
--    join #InvalidLocations i
--        on t.tmpID = i.tmpID
--WHERE i.locationhireracy IS NULL
 -------------------------------------------------------------------------------                                  
 ---ProjectId Validation                                  
 ----------------------------------------------------------------------------                                  
                           
                                            
   SET @error = dbo.fn_convert_error('422', 'ProjectId is not valid')                                          
            IF @clientid = NULL                                          
                THROW 50000, @error, 1;                                    
                                  
                                  
----------------------------------------------------------------------------                                  
---- clientlabels storing in variables                          
-----------------------------------------------------------------------------                                  
                                  
            
DECLARE @clientLabelLevel03 NVARCHAR(MAX);            
               
SELECT              
        @clientLabelLocation1 =MAX(CASE WHEN Field = 'Location1' THEN LabelName END),                    
        @clientLabelLocation2 =MAX(CASE WHEN Field = 'Location2' THEN LabelName END),                    
        @clientLabelLocation3 =MAX(CASE WHEN Field = 'Location3' THEN LabelName END), 
		@clientLabelProcessOrder1 = MAX(CASE WHEN Field = 'ProcessLevel1' THEN LabelName END),
		@clientLabelProcessOrder2 = MAX(CASE WHEN Field = 'ProcessLevel2' THEN LabelName END),
		@clientLabelProcessOrder3 = MAX(CASE WHEN Field = 'ProcessLevel3' THEN LabelName END),         
  @clientLabelSHGLocJson=              
  (CASE WHEN @clientLabelLocation3 IS NOT NULL THEN @clientLabelLocation3             
  WHEN @clientLabelLocation2 IS NOT NULL THEN @clientLabelLocation2            
  ELSE @clientLabelLocation1 END),            
        @clientLabelLevel03 = MAX(CASE WHEN Field = 'Level03' THEN LabelName END)                    
    FROM ClientLabelMap                    
    WHERE clientuid = @clientId                    
        AND rowstatusuid = @RowStatusId;                 
--select @clientLabelSHGLocJson        
            
            
                                    
   -----------------------------lowest level BPH 2 population-----------------------------------------                                      
                                  
                UPDATE t                                      
     SET t.ProcessLevel2 = (                                      
                    SELECT STUFF(                                      
                        (SELECT DISTINCT @Delimiter + bph.name + '/' + bphl2.name                                     
            FROM BusinessProcessHierarchy bph                            
       INNER JOIN BusinessProcessHierarchy bphl2 on bphl2.ParentId = bph.BusinessProcessHierarchyId                                    
                         AND bphl2.RowStatusUId = @RowStatusId                                     
       WHERE bph.name IN (SELECT value FROM STRING_SPLIT(t.ProcessLevel1, @Delimiter))                                      
                         AND bph.name NOT IN (SELECT value FROM STRING_SPLIT(dbo.fn_GetFirstElement(t.ProcessLevel2), @Delimiter))                                      
     and bph.ClientUId = @clientId                                    
       AND bph.level = 1                                    
       AND bph.RowStatusUId = @RowStatusId                                     
                         FOR XML PATH('')), 1, 1, ''                                      
                    )                                      
                )                                      
                FROM #CI t where t.ProcessLevel2 = '';                                     
                                        
 -- ------------------------------lowest level BPH 3 population-----------------------------------------                                    
                                   
            UPDATE t                                      
            SET t.ProcessLevel3 = (                                      
                SELECT STUFF(                                     
                    (SELECT DISTINCT @Delimiter + bph.name + '/' + bphl2.name  + '/' + bphl3.name                                    
                       FROM BusinessProcessHierarchy bph                                     
       INNER JOIN BusinessProcessHierarchy bphl2 on bphl2.ParentId = bph.BusinessProcessHierarchyId                                    
                     AND bphl2.RowStatusUId = @RowStatusId                                   
        INNER JOIN BusinessProcessHierarchy bphl3 on bphl3.ParentId = bphl2.BusinessProcessHierarchyId                                    
                         AND bphl3.RowStatusUId = @RowStatusId                                   
                        WHERE bphl2.name IN (SELECT value FROM STRING_SPLIT(dbo.fn_GetSecondElements(t.ProcessLevel2), @Delimiter))                                      
                        and bph.ClientUId = @clientId                                     
       AND bph.level = 1                                    
       AND bph.RowStatusUId = @RowStatusId                                    
                        FOR XML PATH('')), 1, 1, ''                                      
                )                                      
            )                                      
            FROM #CI t where t.ProcessLevel3 ='';                                     
                                    
  -----------------------------------------------------------------------------                                  
 ---Change impact Validation                                  
 ----------------------------------------------------------------------------                                  
                                  
UPDATE ci                                  
                   
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                   
              CASE      
                  WHEN ci.ErrorDescription IS NOT NULL AND  ci.ErrorDescription <> ''  THEN ', ' + ISNULL(ci.Title, 'ChangeImpact')                                  
                   
    ELSE ISNULL(ci.Title, 'ChangeImpact')                                
                   
              END + ' does not exists in the project.'                                  
                   
FROM #CI AS ci                                  
INNER JOIN ChangeImpact c                                 
ON c.ChangeImpactUId = ci.ChangeImpactUId                                                
and c.RowStatusUId = @RowStatusId                                  
WHERE ci.ID IS NOT NULL  AND c.ProjectUId <> ci.ProjectUId                               
                   
--select * from #CI                   
                  
-----------------------------------------------------------------------------                                  
 ---Project Dependancies Validation                                  
 ----------------------------------------------------------------------------                                  
                                  
UPDATE t                                   
SET t.ErrorDescription = ISNULL(t.ErrorDescription, '') +                                   
              CASE                                   
                  WHEN t.ErrorDescription IS NOT NULL AND t.ErrorDescription <> '' THEN ', "ProjectDependencies" value '                                   
 ELSE 'ProjectDependencies value '                                   
              END + invalid.InvalidProjectDependencies + ' is invalid.'                                  
FROM #CI AS t                                   
CROSS APPLY (                                  
    SELECT STRING_AGG(s.value, ' ,') AS InvalidProjectDependencies                                  
    FROM string_split(t.ProjectDependencies, @Delimiter) s                                  
    LEFT JOIN project p                                  
        ON p.name = s.value                                   
    LEFT JOIN program pr                                   
        ON pr.ProgramUId = p.ProjectUId                                  
       AND pr.ClientUId = @clientId                                  
       AND p.RowStatusUId = @RowStatusId                                  
       AND pr.RowStatusUId = @RowStatusId                                  
 WHERE p.Name IS NULL                                  
) AS invalid                                  
WHERE (t.ProjectDependencies IS NOT NULL AND t.ProjectDependencies <> '') AND invalid.InvalidProjectDependencies IS NOT NULL;                          
                   
 -----------------------------------------------------------------------------                                  
 ---Level04 Validation                                  
 ----------------------------------------------------------------------------                                  
                                  
UPDATE ci                                  
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                   
              CASE                                  
                  WHEN ci.ErrorDescription IS NOT NULL AND  ci.ErrorDescription <> ''  THEN ', ' + ISNULL(@clientLabelLevel04, 'Level04') + ' value '                                  
    ELSE ISNULL(@clientLabelLevel04, 'Level04') + '  value '                                  
              END + invalid.invalidLevel04s + ' is invalid.'                                  
FROM #CI AS ci                                  
CROSS APPLY (                                  
    SELECT STRING_AGG(s.value, ' ,') AS invalidLevel04s                                  
    FROM string_split(ci.Level04, @Delimiter) s                            
    LEFT JOIN Level04 l4                                  
        ON l4.name = s.value                                  
  LEFT join ProjectLevel04Map as plm      
  on plm.Level04UId=l4.Level04UId                                   
       and plm.ProjectUId = @projectId                                  
    and plm.RowStatusUId = @RowStatusId                                  
    and l4.RowStatusUId = @RowStatusId                                  
    WHERE l4.Name IS NULL                                  
) AS invalid                                  
WHERE  invalid.invalidLevel04s IS NOT NULL
AND ci.Level04 IS NOT NULL
AND ci.Level04 <> '';                                  
                                  
                                  
 -----------------------------------------------------------------------------                                  
 --- Perception of change postive - Validation                                  
 ----------------------------------------------------------------------------                        
                                  
                                  
UPDATE ci                                  
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                   
              CASE                                   
                  WHEN ci.ErrorDescription IS NOT NULL AND ci.ErrorDescription <> '' THEN ', PerceptionOfChangePositive value '                                   
                  ELSE 'PerceptionOfChangePositive value '                                   
              END + invalid.invalidLevel04s + ' is invalid.'                                  
FROM #CI AS ci                                  
CROSS APPLY (                                  
    SELECT STRING_AGG(s.value, ' ,') AS invalidLevel04s                      
    FROM string_split(ci.PerceptionOfChangePositive, @Delimiter) s                                  
    LEFT JOIN Level04 l4                                  
        ON l4.name = s.value                                  
    LEFT JOIN ProjectLevel04Map plm                                  
        ON plm.Level04UId = l4.Level04UId                                   
   AND plm.ProjectUId = @projectId                                  
        AND plm.RowStatusUId = @RowStatusId                                  
        AND l4.RowStatusUId = @RowStatusId                                  
    WHERE l4.Name IS NULL                                  
) AS invalid                                  
WHERE (ci.PerceptionOfChangePositive IS NOT NULL AND ci.PerceptionOfChangePositive <> '')                                   
  AND invalid.invalidLevel04s IS NOT NULL;                                  
                                  
 -----------------------------------------------------------------------------                                  
 --- Perception of change Negative - Validation                                  
 ----------------------------------------------------------------------------                                  
                                  
 UPDATE ci                                  
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                   
              CASE                                   
WHEN ci.ErrorDescription IS NOT NULL AND ci.ErrorDescription <> '' THEN ', PerceptionOfChangeNegative value '                                   
                  ELSE 'PerceptionOfChangeNegative value '                                   
              END + invalid.invalidLevel04s + ' is invalid.'                                  
FROM #CI AS ci                                  
CROSS APPLY (                                  
    SELECT STRING_AGG(s.value, ' ,') AS invalidLevel04s                                  
    FROM string_split(ci.PerceptionOfChangeNegative, @Delimiter) s                             
    LEFT JOIN Level04 l4                                  
        ON l4.name = s.value                                  
    LEFT JOIN ProjectLevel04Map plm                                  
        ON plm.Level04UId = l4.Level04UId                                   
        AND plm.ProjectUId = @projectId               
        AND plm.RowStatusUId = @RowStatusId                      
        AND l4.RowStatusUId = @RowStatusId                                  
    WHERE l4.Name IS NULL                                  
) AS invalid                                  
WHERE (ci.PerceptionOfChangeNegative IS NOT NULL AND ci.PerceptionOfChangeNegative <> '')                                   
  AND invalid.invalidLevel04s IS NOT NULL;                                  
                                  
                                  
 -----------------------------------------------------------------------------                                  
 --- Perception Of Change Neutral - Validation                                  
 ----------------------------------------------------------------------------                                  
                                  
 UPDATE ci                                  
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                   
              CASE                                   
                  WHEN ci.ErrorDescription IS NOT NULL AND ci.ErrorDescription <> '' THEN ', PerceptionOfChangeNeutral value '                                   
                  ELSE 'PerceptionOfChangeNeutral value '                                
              END + invalid.invalidLevel04s + ' is invalid.'                                  
FROM #CI AS ci                                  
CROSS APPLY (                                  
    SELECT STRING_AGG(s.value, ' ,') AS invalidLevel04s                                  
    FROM string_split(ci.PerceptionOfChangeNeutral, @Delimiter) s                                  
    LEFT JOIN Level04 l4                                  
        ON l4.name = s.value                                  
    LEFT JOIN ProjectLevel04Map plm                                  
        ON plm.Level04UId = l4.Level04UId                                   
        AND plm.ProjectUId = @projectId                                  
        AND plm.RowStatusUId = @RowStatusId                                  
        AND l4.RowStatusUId = @RowStatusId                                  
    WHERE l4.Name IS NULL                                  
) AS invalid                                  
WHERE (ci.PerceptionOfChangeNeutral IS NOT NULL AND ci.PerceptionOfChangeNeutral <> '')                                   
  AND invalid.invalidLevel04s IS NOT NULL;                                
                                    
-----------------------------------------------------------------------------                                  
 ---Workstreams Validation                                  
 ----------------------------------------------------------------------------                                  
                                  
                                  
UPDATE ci                                  
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                   
              CASE                                   
                  WHEN ci.ErrorDescription IS NOT NULL AND ci.ErrorDescription <> '' THEN ', Workstreams value '                                   
                  ELSE 'Workstreams value '                                   
              END + invalid.invalidWorkstreams + ' is invalid.'FROM #ci AS ci                                  
CROSS APPLY (                                  
SELECT STRING_AGG(s.value, ' ,') AS invalidWorkstreams                                  
    FROM string_split(ci.Workstreams, @Delimiter) s                                  
 Left join ProjectWorkStreamMap as pw                                  
 on s.value= pw.WorkStreamName                                  
 and pw.projectuid= @projectId                                  
 and pw.rowstatusuid = @RowStatusId                   
 WHERE pw.WorkStreamName IS NULL                                  
)AS invalid                                  
WHERE (ci.Workstreams IS NOT NULL AND ci.Workstreams <> '')                       
  AND invalid.invalidWorkstreams IS NOT NULL;                                  
                                  
                                  
-----------------------------------------------------------------------------                                  
 ---BPH1 Validation                                  
 ----------------------------------------------------------------------------                                  
                                  
                                  
                                  
                                  
UPDATE ci                                  
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                   
              CASE                                   
                  WHEN ci.ErrorDescription IS NOT NULL AND ci.ErrorDescription <> '' THEN ', ' + ISNULL(@clientLabelProcessOrder1,'ProcessLevel1') + ' value '                                  
     ELSE ISNULL(@clientLabelProcessOrder1,'ProcessLevel1') + ' value '                                  
              END + invalid.invalidProcessLevel1 + ' is invalid.'                                   
     FROM #ci AS ci                                  
     CROSS APPLY (                                  
SELECT STRING_AGG(s.value, ' ,') AS invalidProcessLevel1                                  
    FROM string_split(ci.ProcessLevel1, @Delimiter) s                                  
 Left JOIN BusinessProcessHierarchy as bph1                                  
 on bph1.Name = s.value                                  
 and bph1.RowStatusUId =  @RowStatusId                                  
 and bph1.Level = 1                                  
 and ClientUId = @clientId                                  
 where bph1.Name IS NULL                                  
                                  
)AS invalid                                  
WHERE (ci.ProcessLevel1 IS NOT NULL AND ci.ProcessLevel1 <> '')                                   
  AND invalid.invalidProcessLevel1 IS NOT NULL;                                  
                                  
  -----------------------------------------------------------------------------                                  
 ---BPH2 Validation                                  
 ----------------------------------------------------------------------------                                  
                                  
                                  
                                  
UPDATE ci                                  
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                   
              CASE                                   
                  WHEN ci.ErrorDescription IS NOT NULL AND ci.ErrorDescription <> '' THEN ', ' + ISNULL(@clientLabelProcessOrder2,'ProcessLevel2') + ' value '                                  
                  ELSE ISNULL(@clientLabelProcessOrder1,'ProcessLevel2') + ' value '                                  
              END + invalid.invalidProcessLevel2 + ' is invalid.'                                   
     FROM #ci AS ci                                  
       CROSS APPLY (                                  
                                  
    SELECT STRING_AGG(original_value, ' ,') AS invalidProcessLevel2                                  
    FROM(                                  
    SELECT                                   
 --distinct k.value from                                  
   DISTINCT original_split.value AS original_value from                                  
    string_split(dbo.fn_GetSecondElements(ci.ProcessLevel2), @Delimiter) s                                  
    cross apply string_split(ci.ProcessLevel2, @Delimiter) as original_split                                  
 Left JOIN BusinessProcessHierarchy as bph2                                  
 on bph2.Name = s.value                                  
 and bph2.ClientUId = @clientId                       
 and bph2.RowStatusUId =  @RowStatusId                                  
 and bph2.Level = 2                                  
                                 
 where bph2.Name IS NULL                                  
   AND CHARINDEX('/', original_split.value) > 0                                  
          AND RIGHT(original_split.value, LEN(original_split.value) - CHARINDEX('/', original_split.value)) = s.value                                  
                                  
 ) as distinct_values                                  
    )                                  
    AS invalid                                  
WHERE (ci.ProcessLevel2 IS NOT NULL AND ci.ProcessLevel2 <> '')                        
  AND invalid.invalidProcessLevel2 IS NOT NULL;                                  
                                  
                                  
                                  
                                  
  -----------------------------------------------------------------------------                                  
 ---BPH3 Validation                                  
 ----------------------------------------------------------------------------                                  
                                  
                                  
                    
                                  
 UPDATE ci                                  
SET ci.ErrorDescription = ISNULL(ci.ErrorDescription, '') +                                   
              CASE                                   
                  WHEN ci.ErrorDescription IS NOT NULL AND ci.ErrorDescription <> '' THEN ', ' + ISNULL(@clientLabelProcessOrder3,'ProcessLevel3') + ' value '                                  
                  ELSE ISNULL(@clientLabelProcessOrder3,'ProcessLevel3') + ' value '                                  
              END + invalid.invalidProcessLevel3 + ' is invalid.'                                   
     FROM #ci AS ci                                  
       CROSS APPLY (                     
                                  
    SELECT STRING_AGG(original_value, ' ,') AS invalidProcessLevel3                                  
    FROM(                                  
    SELECT                                   
   DISTINCT original_split.value AS original_value from                                  
    string_split(dbo.fn_GetThirdElements (ci.ProcessLevel3), @Delimiter) s                                  
    cross apply string_split(ci.ProcessLevel3, @Delimiter) as original_split                                  
    Left Join BusinessProcessHierarchy as bph3                                  
    on bph3.name = s.value                                  
    and bph3.Level=3                                  
    and bph3.RowStatusUId =  @RowStatusId                                  
    and bph3.ClientUId = @clientId                              
 where bph3.Name IS NULL                                  
    AND CHARINDEX('/', original_split.value) > 0                                  
          AND LEN(original_split.value) - LEN(REPLACE(original_split.value, '/', '')) >= 2                                   
          AND RIGHT(original_split.value, LEN(original_split.value) - CHARINDEX('/', original_split.value, CHARINDEX('/', original_split.value) + 1)) = s.value                                   
 ) as distinct_values                                  
    )                                  
    AS invalid                                  
WHERE (ci.ProcessLevel3 IS NOT NULL AND ci.ProcessLevel3 <> '')                                   
  AND invalid.invalidProcessLevel3 IS NOT NULL;                                  
             
              
  -- END         
  -----------------------------------------------------------------------------                                  
 ---Updating isValidRecords and AIStatus                                  
 ----------------------------------------------------------------------------                          
                                  
 update ci set                                   
 ci.isValidRecord='N',                                  
 ci.AIRequired=0,                                  
 ci.AIStatus='Draft'                                   
 from #CI as ci where ci.ErrorDescription is not null                               
                                  
                              
 -- Check if all records have isvalid = 'N'                              
 SET @cifileprocessingdetailuid = (SELECT TOP 1 FileProcessingDetailUId from #ci);                              
                              
 IF NOT EXISTS (SELECT 1 FROM #CI WHERE isValidRecord = 'Y')                              
 BEGIN                              
  -- Run your UPDATE query if all records are N                              
  UPDATE CIFileProcessingDetail                              
  SET status = 'InProgress',                              
      FailedRecordsCount = (SELECT count(*) from #CI)                              
  WHERE FileProcessingDetailUId = @cifileprocessingdetailuid;                              
 END                              
                               
 IF EXISTS (SELECT 1 FROM #CI WHERE isValidRecord = 'N')                              
 BEGIN                              
  -- Run your UPDATE query if all records are N                              
  UPDATE CIFileProcessingDetail                              
  SET status = 'InProgress',                
      FailedRecordsCount = (SELECT count(*) from #CI where isValidRecord ='N')                              
  WHERE FileProcessingDetailUId = @cifileprocessingdetailuid;                               
 END                              
         
   ALTER TABLE #CI  DROP COLUMN tmpID;
   ---return transformed result                              
   SELECT * FROM #CI                             
                                  
                                        
  COMMIT TRANSACTION;                                     
    END TRY                                        
    BEGIN CATCH                                      
        -- Rollback in case of errors                                      
        IF @@TRANCOUNT > 0                                      
                                             
       PRINT 'ROLLBACK'                                          
        ROLLBACK TRANSACTION                                          
        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error                     
        -- Rethrow the error                         
       -- THROW;                                      
    END CATCH                                      
END;
GO


