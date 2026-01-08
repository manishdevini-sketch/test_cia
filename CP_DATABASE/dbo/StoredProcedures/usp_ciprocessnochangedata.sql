/**                              
-- =============================================                                    
exec usp_ciprocessnochangedata @JsonCsvData=N'  
[{"ID":"","Title":"tttt1111","Owner":"ttt","Persona":"","Workstreams":"","Notes":"","ShgLoc":"{\"stakeholders\":[{\"shg\": \"EC21363A-A108-4A0C-8E63-A2816F83DF7D\", \"location\": [\"1521\"]}]}","ShgLocAllKeys":"{\"stakeholders\":[{\"shg\": \"EC21363A-A108
-4A0C-8E63-A2816F83DF7D\", \"location\": [\"1286|1318|1521\"]}]}","ProjectUId":"C5AFD123-77DF-4FAB-A1E0-40B1766BEBD2","IsValidRecord":"Y","ChangeImpactUId":"00000000-0000-0000-0000-000000000000","ChangeSummary":"tttt","EmployeeExperience":"Low","Leadershi
p":"Low","CultureAndBehavior":"Low","LearningOrSkilling":"Low","IDE":"Low","DataAndAnalytics":"Low","InsightsAndReporting":"Low","Security":"Low","SystemsAndPlatforms":"Low","ToolsAndTemplates":"Low","OpModel":"Low","ProcessAndProcedures":"Low","OrgDesign
":"Low","RolesAndResponsibilities":"Low","WaysOfWorking":"Low","Governance":"Low","Sustainability":"Low","FileProcessingDetailUId":"082ECD2A-AECE-4597-9471-08BF3109A1B1","CurrentState":"ttt","FutureState":"ttt","People":"Low","Technology":"Low","DegreeOfI
mpactProcess":"Low","StartDate":"2/2/2024","EndDate":"","RiskLevel":"Low","RiskLikelihood":"Low","ProjectDependencies":"","PerceptionOfChangePositive":"","PerceptionOfChangeNegative":"","PerceptionOfChangeNeutral":"","ImpactID":"","CIState":"End State","C
IStatus":"Ready for review","AssignedInterventions":"Operating model","ActionType":"Add","AIRequired":0,"AIStatus":"Completed","AIGeneratedfields":null,"Location3":"Asiann/Japan/Sapparo","Level01":"","Level03":"","ProcessLevel2":"","Level04":"CLIENT 2 SHG
 1","Level02":"","ProcessLevel1":"","ProcessLevel3":""}]'  
-- =============================================                                 
**/                              
CREATE PROCEDURE [dbo].[usp_ciprocessnochangedata]                                        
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
 ShgLocAllKeys,        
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
ShgLocAllKeys nvarchar(max) '$.ShgLocAllKeys' ,         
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