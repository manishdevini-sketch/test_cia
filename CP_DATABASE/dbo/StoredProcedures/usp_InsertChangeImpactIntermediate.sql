/**            
  EXEC [dbo].[usp_InsertChangeImpactIntermediate] '[{"FileProcessingDetailUId":"F5187166-1212-4ADD-A165-D06FD3C66A3A","AIRequired":true,"AIStatus":"Completed","AIGeneratedfields":null,"ChangeImpactUId":"11ECAE4D-FDD3-46C9-8A2E-73671E100CFE","Title":"new s
ample ci 1","ChangeSummary":"summary","CurrentState":"state","FutureState":"fut state","Owner":"test","People":"High","EmployeeExperience":"High","Leadership":"High","CultureAndBehavior":"High","LearningOrSkilling":"High","IDE":"High","Technology":"Medium
","DataAndAnalytics":"Medium","InsightsAndReporting":"Medium","Security":"Medium","SystemsAndPlatforms":"Medium","ToolsAndTemplates":"Medium","Process":"High","OpModel":"High","ProcessAndProcedures":"High","OrgDesign":"High","RolesAndResponsibilities":"Hi
gh","WaysOfWorking":"High","Governance":"High","Sustainability":"High","StartDate":"2024-12-01 00:00:00","EndDate":"2025-06-01 00:00:00","RiskLevel":"High","RiskLikelihood":"Medium","ProjectUId":"6DC61A8A-C93D-485D-85B7-010A7F1DA543","ProjectDependencies"    
:"Dependency1;Dependency2;Dependency3","Notes":"Ensure smooth transition and training for all stakeholders.","LocationsLevel1":"Asia","LocationsLevel2":"India","LocationsLevel3":"Chennai","BusinessProcessLevel1":"Sales","BusinessProcessLevel2":"Customer O
nboarding","BusinessProcessLevel3":null,"Workstreams":"Technology;Training","Level4":"new stk1","PerceptionOfChangePositive":"POSITIVE","PerceptionOfChangeNegative":"","PerceptionOfChangeNeutral":"","Persona":"IT Admin;HR Manager","DraftStatus":"Draft","C 
reatedBy":"11ECAE4D-FDD3-46C9-8A2E-73671E100CFE","ModifiedBy":null,"IsValidRecord":"Y","ErrorDescription":null},{"FileProcessingDetailUId":"F5187166-1212-4ADD-A165-D06FD3C66A3A","AIRequired":true,"AIStatus":"Completed","AIGeneratedfields":null,"ChangeImpa   
ctUId":"11ECAE4D-FDD3-46C9-8A2E-73671E100CFE","Title":"new sample ci test2","ChangeSummary":"summary","CurrentState":"state","FutureState":"fut state","Owner":"test","People":"High","EmployeeExperience":"High","Leadership":"High","CultureAndBehavior":"Hig
h","LearningOrSkilling":"High","IDE":"High","Technology":"Medium","DataAndAnalytics":"Medium","InsightsAndReporting":"Medium","Security":"Medium","SystemsAndPlatforms":"Medium","ToolsAndTemplates":"Medium","Process":"High","OpModel":"High","ProcessAndProc   
edures":"High","OrgDesign":"High","RolesAndResponsibilities":"High","WaysOfWorking":"High","Governance":"High","Sustainability":"High","StartDate":"2024-12-01 00:00:00","EndDate":"2025-06-01 00:00:00","RiskLevel":"High","RiskLikelihood":"Medium","ProjectU 
Id":"6DC61A8A-C93D-485D-85B7-010A7F1DA543","ProjectDependencies":"Dependency1;Dependency2;Dependency3","Notes":"Ensure smooth transition and training for all stakeholders.","LocationsLevel1":"Asia","LocationsLevel2":"India","LocationsLevel3":null,"Busines 
sProcessLevel1":"Sales","BusinessProcessLevel2":"Customer Onboarding","BusinessProcessLevel3":null,"Workstreams":"Technology;Training","Level4":"new stk1","PerceptionOfChangePositive":"POSITIVE","PerceptionOfChangeNegative":"","PerceptionOfChangeNeutral":     
"","Persona":"IT Admin;HR Manager","DraftStatus":"Draft","CreatedBy":"11ECAE4D-FDD3-46C9-8A2E-73671E100CFE","ModifiedBy":null,"IsValidRecord":"Y","ErrorDescription":null}]'          
*/            
            
CREATE PROCEDURE [dbo].usp_InsertChangeImpactIntermediate          
    @JsonData NVARCHAR(MAX)            
AS            
BEGIN            
    SET NOCOUNT ON;            
            
    BEGIN TRY            
        BEGIN TRANSACTION;            
            
        -- Parse the input JSON array using OPENJSON            
        -- OPENJSON parses the array into a tabular format to insert into the table            
        INSERT INTO [dbo].[ChangeImpactIntermediate] (            
            FileProcessingDetailUId,            
            AIRequired,                        
            AIStatus,            
            AIGeneratedfields,            
            ChangeImpactUId,            
            Title,            
            ChangeSummary,            
            CurrentState,            
           FutureState,            
            Owner,            
            People,            
            EmployeeExperience,            
            Leadership,            
            CultureAndBehavior,            
            LearningOrSkilling,            
            IDE,            
            Technology,            
            DataAndAnalytics,            
            InsightsAndReporting,            
            Security,            
            SystemsAndPlatforms,            
            ToolsAndTemplates,            
            Process,            
            OpModel,            
            ProcessAndProcedures,            
            OrgDesign,            
            RolesAndResponsibilities,            
            WaysOfWorking,            
            Governance,            
            Sustainability,            
            StartDate,            
            EndDate,            
            RiskLevel,            
            RiskLikelihood,            
            ProjectUId,            
            ProjectDependencies,            
            Notes,            
            LocationsLevel1,            
            LocationsLevel2,            
            LocationsLevel3,            
            BusinessProcessLevel1,            
            BusinessProcessLevel2,            
            BusinessProcessLevel3,            
            Workstreams,            
            Level4,            
            PerceptionOfChangePositive,            
            PerceptionOfChangeNegative,            
            PerceptionOfChangeNeutral,            
            Persona,            
            DraftStatus,            
            CreatedBy,            
            CreatedOn,            
            ModifiedBy,            
            ModifiedOn,            
            IsValidRecord,      
            IsDataProcessed,            
            ErrorDescription,    
            ChangeImpactStatus,    
            ChangeImpactState,    
            AssignedInterventions ,  
            ShgLoc,  
            ImpactId,  
            ActionType  
        )            
        -- Use OPENJSON to parse the array and extract values from each object in the array            
        SELECT             
            j.FileProcessingDetailUId,            
            j.AIRequired,            
            j.AIStatus,            
            j.AIGeneratedfields,            
           ISNULL(NULLIF(j.ChangeImpactUId, ''), '00000000-0000-0000-0000-000000000000') AS ChangeImpactUId,            
            j.Title,            
            j.ChangeSummary,            
            j.CurrentState,            
            j.FutureState,            
            j.Owner,           
   dbo.fn_get_impactValue(j.People) AS People,             
   dbo.fn_get_impactValue(j.EmployeeExperience) AS EmployeeExperience,           
   dbo.fn_get_impactValue(j.Leadership) AS Leadership,           
   dbo.fn_get_impactValue(j.CultureAndBehavior) AS CultureAndBehavior,           
   dbo.fn_get_impactValue(j.LearningOrSkilling) AS LearningOrSkilling,           
   dbo.fn_get_impactValue(j.IDE) AS IDE,           
   dbo.fn_get_impactValue(j.Technology) AS Technology,           
   dbo.fn_get_impactValue(j.DataAndAnalytics) AS DataAndAnalytics,           
   dbo.fn_get_impactValue(j.InsightsAndReporting) AS InsightsAndReporting,           
   dbo.fn_get_impactValue(j.Security) AS Security,           
            dbo.fn_get_impactValue(j.SystemsAndPlatforms) AS SystemsAndPlatforms,           
   dbo.fn_get_impactValue(j.ToolsAndTemplates) AS ToolsAndTemplates,           
   dbo.fn_get_impactValue(j.Process) AS Process,           
   dbo.fn_get_impactValue(j.OpModel) AS OpModel,          
   dbo.fn_get_impactValue(j.ProcessAndProcedures) AS ProcessAndProcedures,          
   dbo.fn_get_impactValue(j.OrgDesign) AS OrgDesign,          
  dbo.fn_get_impactValue(j.RolesAndResponsibilities) AS RolesAndResponsibilities,          
   dbo.fn_get_impactValue(j.WaysOfWorking) AS WaysOfWorking,          
   dbo.fn_get_impactValue(j.Governance) AS Governance,          
   dbo.fn_get_impactValue(j.Sustainability) AS Sustainability,            
            j.StartDate,         
            CASE WHEN j.EndDate = '' THEN NULL ELSE j.EndDate END,         
            j.RiskLevel,            
            j.RiskLikelihood,            
            j.ProjectUId,            
            j.ProjectDependencies,            
            j.Notes,            
            j.Location1,            
            j.Location2,            
            j.Location3,            
            j.ProcessLevel1,            
            j.ProcessLevel2,            
            j.ProcessLevel3,            
            j.Workstreams,            
            j.Level04,            
            j.PerceptionOfChangePositive,            
            j.PerceptionOfChangeNegative,            
            j.PerceptionOfChangeNeutral,            
            j.Persona,            
            j.DraftStatus,            
            j.CreatedBy,            
            GETDATE() AS CreatedOn,            
            j.ModifiedBy,            
            GETDATE() AS ModifiedOn,                 
            j.IsValidRecord,      
            'N',            
            j.ErrorDescription,    
            j.CIStatus,    
            j.CIState,    
            j.AssignedInterventions ,   
            j.ShgLoc,  
            j.ImpactID,  
            j.ActionType           
        FROM OPENJSON(@JsonData)             
        WITH (            
            FileProcessingDetailUId UNIQUEIDENTIFIER,            
            AIRequired BIT,            
            AIStatus NVARCHAR(15),            
            AIGeneratedfields NVARCHAR(MAX),            
            ChangeImpactUId NVARCHAR(MAX),            
            Title NVARCHAR(256),            
            ChangeSummary NVARCHAR(MAX),            
            CurrentState NVARCHAR(MAX),            
            FutureState NVARCHAR(MAX),            
            Owner NVARCHAR(MAX),            
            People NVARCHAR(MAX),            
            EmployeeExperience NVARCHAR(MAX),            
            Leadership NVARCHAR(MAX),            
            CultureAndBehavior NVARCHAR(MAX),            
            LearningOrSkilling NVARCHAR(MAX),            
            IDE NVARCHAR(MAX),            
            Technology NVARCHAR(MAX),            
            DataAndAnalytics NVARCHAR(MAX),            
            InsightsAndReporting NVARCHAR(MAX),            
            Security NVARCHAR(MAX),            
            SystemsAndPlatforms NVARCHAR(MAX),            
            ToolsAndTemplates NVARCHAR(MAX),            
            Process NVARCHAR(MAX),            
            OpModel NVARCHAR(MAX),            
            ProcessAndProcedures NVARCHAR(MAX),            
            OrgDesign NVARCHAR(MAX),            
            RolesAndResponsibilities NVARCHAR(MAX),            
            WaysOfWorking NVARCHAR(MAX),            
            Governance NVARCHAR(MAX),            
            Sustainability NVARCHAR(MAX),            
            StartDate DATETIME,            
            EndDate DATETIME,            
            RiskLevel NVARCHAR(256),            
            RiskLikelihood NVARCHAR(256),            
            ProjectUId UNIQUEIDENTIFIER,            
            ProjectDependencies NVARCHAR(MAX),            
            Notes NVARCHAR(MAX),            
            Location1 NVARCHAR(MAX),            
            Location2 NVARCHAR(MAX),            
            Location3 NVARCHAR(MAX),            
            ProcessLevel1 NVARCHAR(MAX),            
            ProcessLevel2 NVARCHAR(MAX),            
            ProcessLevel3 NVARCHAR(MAX),            
            Workstreams NVARCHAR(MAX),            
            Level04 NVARCHAR(MAX),            
            PerceptionOfChangePositive NVARCHAR(MAX),            
            PerceptionOfChangeNegative NVARCHAR(MAX),            
            PerceptionOfChangeNeutral NVARCHAR(MAX),            
            Persona NVARCHAR(MAX),            
            DraftStatus NVARCHAR(256),            
            CreatedBy UNIQUEIDENTIFIER,            
            ModifiedBy UNIQUEIDENTIFIER,            
            IsValidRecord CHAR(1),            
            ErrorDescription NVARCHAR(MAX),    
            CIStatus VARCHAR(50),    
            CIState VARCHAR(50),    
            AssignedInterventions NVARCHAR(MAX),  
            ShgLoc NVARCHAR(MAX),  
            ImpactID NVARCHAR(MAX),  
            ActionType NVARCHAR(20)  
            -- ShgLoc  NVARCHAR(MAX) ,    
            -- LowestLocation NVARCHAR(MAX)        
        ) AS j;            
            
        COMMIT TRANSACTION;            
    END TRY            
    BEGIN CATCH            
        ROLLBACK TRANSACTION;            
            
        -- Throw the error for further debugging            
        THROW;            
    END CATCH;            
END;