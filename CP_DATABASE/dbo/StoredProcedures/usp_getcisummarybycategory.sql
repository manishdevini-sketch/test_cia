/*Procedure:        [dbo].[usp_getcisummarybycategory]                        
Create Date:        2024-12-11                           
Author:             Anshul gupta                         
Description:        This SP gives over all ci score score details                          
Call by:            Repo - [CP_ChangeImpact]                          
Affected table(s):                            
Used By:            Change Impact page                          
Parameter(s):       @projectIds - project or program id                          
                    @level - PROJECT or PROGRAM                          
Usage:               EXEC [dbo].[usp_getcisummarybycategory]                     
@ids=N'9893F746-E428-4240-A671-208DEAA210F7',                    
 @level=N'PROJECT', @workstreams=N'', @level1=N'', @level2=N'', @level3=N'', @stakeholders=N'',                     
 @location1=N'', @location2=N'',                    
 @location3=N'',                    
@bph1=N'', @bph2=N'', @bph3=N'',                    
 --@restrictedUserUid = N'69E29A78-7768-4D71-9BC4-1A18B84F294D'   --Program user                    
 @restrictedUserUid = N'8FE33B2A-BF16-40D2-88C7-D5FD1AEA6BD6'--Project user                       
                                                
****************************************************************************************************                          
SUMMARY OF CHANGES                          
Date(yyyy-mm-dd)    Author              Comments                          
------------------- ------------------- ------------------------------------------------------------                          
2024-12-11          Anshul               US27627 fetching data by category                  
2025-01-06          NIDHI                 BUG:30685, 30686  , 30344   
2025-04-08   Aanchal      User Story 33541               
***************************************************************************************************/                    
                    
CREATE PROCEDURE [dbo].[usp_getcisummarybycategory]                    
  (          
    @ids NVARCHAR(MAX),          
    @level NVARCHAR(MAX),          
    @workstreams NVARCHAR(MAX),         
 @level1 NVARCHAR(MAX),        
 @level2 NVARCHAR(MAX),        
 @level3 NVARCHAR(MAX),        
    @stakeholders NVARCHAR(MAX),          
    @location1 NVARCHAR(MAX),          
    @location2 NVARCHAR(MAX),          
    @location3 NVARCHAR(MAX),          
    @bph1 NVARCHAR(MAX),          
    @bph2 NVARCHAR(MAX),          
    @bph3 NVARCHAR(MAX),          
    @restrictedUserUid UNIQUEIDENTIFIER = NULL          
)          
AS          
BEGIN              
      
    DECLARE @innerSql NVARCHAR(MAX)= '';             
    DECLARE @groupBy NVARCHAR(MAX)= '';          
    DECLARE @locationConditions NVARCHAR(MAX) = '';       
 DECLARE @levelConditions NVARCHAR(MAX) = '';      
 DECLARE @orglevelConditions NVARCHAR(MAX) = '';    
 DECLARE @wherecondition NVARCHAR(MAX) = '';     
    DECLARE @bphconditions NVARCHAR(MAX)= '';     
 Declare @BHPQuery NVARCHAR(MAX) = '';     
 DECLARE @l4PerceptionSql NVARCHAR(MAX) = '';      
    
 DECLARE @PeoplePerceptionSql NVARCHAR(MAX) = '';     
 DECLARE @ProcessPerceptionSql NVARCHAR(MAX) = '';     
 DECLARE @TechologyPerceptionSql NVARCHAR(MAX) = '';     
    
 DECLARE @CultureBehaviorChangePerceptionSql NVARCHAR(MAX) = '';     
 DECLARE @EmployeeExperiencePerceptionSql NVARCHAR(MAX) = '';     
 DECLARE @IDEPerceptionSql NVARCHAR(MAX) = '';     
 DECLARE @LeadershipPerceptionSql NVARCHAR(MAX) = '';      
 DECLARE @LearningSkillingPerceptionSql NVARCHAR(MAX) = '';      
     
 DECLARE @GovernancePerceptionSql NVARCHAR(MAX) = '';      
 DECLARE @OpModelPerceptionSql NVARCHAR(MAX) = '';      
 DECLARE @OrgDesignPerceptionSql NVARCHAR(MAX) = '';      
 DECLARE @ProcessProceduresPerceptionSql NVARCHAR(MAX) = '';      
 DECLARE @RolesResponsibilitiesPerceptionSql NVARCHAR(MAX) = '';     
 DECLARE @SustainabilityPerceptionSql NVARCHAR(MAX) = '';      
 DECLARE @WorkingWaysPerceptionSql NVARCHAR(MAX) = '';      
     
 DECLARE @DataAnalyticsPerceptionSql NVARCHAR(MAX) = '';      
 DECLARE @InsightsReportingPerceptionSql NVARCHAR(MAX) = '';     
 DECLARE @SecurityPerceptionSql NVARCHAR(MAX) = '';      
 DECLARE @SystemPlatformPerceptionSql NVARCHAR(MAX) = '';     
 DECLARE @ToolsTemplatePerceptionSql NVARCHAR(MAX) = '';      
 DECLARE @totalCi INT = 0;      
 DECLARE @peoplecount INT = 0;     
 DECLARE @processcount INT = 0;     
 DECLARE @technologycount INT = 0;     
 DECLARE @filterciid NVARCHAR(MAX) = '';      
    DECLARE @descopedCIStatus NVARCHAR(10) = 'Descoped';      
 DECLARE @active VARCHAR(36) = '00100000-0000-0000-0000-000000000000';       
    
         
    SET NOCOUNT ON;          
          
    BEGIN TRY                          
                        
 BEGIN TRANSACTION;          
    CREATE TABLE #ProjectsWithAccess          
    (          
        [id] uniqueidentifier          
    );          
    IF @restrictedUserUid IS NOT NULL          
        BEGIN          
        INSERT INTO #ProjectsWithAccess          
        select a.id          
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a          
    END                   
                
  DROP TABLE IF EXISTS #categorywiseperceptionTemp    
  DROP TABLE IF EXISTS #tempcategorywisel4data    
  DROP TABLE IF EXISTS #tempCICategoryTable    
      
 CREATE TABLE #tempCICategoryTable    
    (     
  totalCICount INT,    
        cicountaffectedby_people INT,    
        cicountaffectedby_process INT,    
        cicountaffectedby_technology INT,    
        cicountaffectedby_culturebehaviorchange INT,     
        cicountaffectedby_employeeexperience INT,        
        cicountaffectedby_ide INT,    
        cicountaffectedby_leadership INT,                
        cicountaffectedby_learningskilling INT,     
        cicountaffectedby_governance INT,    
        cicountaffectedby_opmodel INT,                  
        cicountaffectedby_orgdesign INT,                 
        cicountaffectedby_processprocedure INT,    
        cicountaffectedby_rolesresponsibilities INT,     
        cicountaffectedby_sustainability INT,            
        cicountaffectedby_workingways INT,    
        cicountaffectedby_dataanalytics INT,        
        cicountaffectedby_insightsreporting INT,    
        cicountaffectedby_security INT,    
        cicountaffectedby_systemplatform INT,       
        cicountaffectedby_toolstemplate INT,     
        peopleaverage FLOAT,    
        processaverage FLOAT,    
        technologyaverage FLOAT,    
        culturebehaviorchangeaverage FLOAT,    
        employeeexperienceaverage FLOAT,    
        ideaverage FLOAT,    
        leadershipaverage FLOAT,    
        learningskillingaverage FLOAT,    
        governanceaverage FLOAT,    
        opmodelaverage FLOAT,    
        orgdesignaverage FLOAT,    
        processprocedureaverage FLOAT,    
        rolesresponsibilitiesaverage FLOAT,    
        sustainabilityaverage FLOAT,    
        workingwaysaverage FLOAT,    
        dataanalyticsaverage FLOAT,    
        insightsreportingaverage FLOAT,    
        securityaverage FLOAT,    
        systemplatformaverage FLOAT,    
        toolstemplateaverage FLOAT    
    );    
 CREATE TABLE #tempcategorywisel4data    
    (    
  ProjectUId NVARCHAR(MAX),    
        ChangeImpactUId NVARCHAR(MAX),    
        Title VARCHAR(MAX),    
        People INT,    
        Process INT,    
        Technology INT,    
  Level04UId NVARCHAR(MAX),    
  Name VARCHAR(MAX),    
  PerceptionOfChangeScore INT,    
  CultureBehaviorChange INT,    
  EmployeeExperience INT,    
  IDE INT,    
  Leadership INT,     
  LearningSkilling INT,     
  Governance INT,    
  OpModel INT,    
  OrgDesign INT,     
  ProcessProcedures INT,     
  RolesResponsibilities INT,    
  Sustainability INT,    
  WorkingWays INT,    
  DataAnalytics INT,     
  InsightsReporting INT,    
  Security INT,    
  SystemPlatform INT,     
  ToolsTemplate INT      
    );    
    
 CREATE TABLE #tempCIID    
    ( ChangeImpactUId NVARCHAR(MAX))    
    
 SET @filterciid = N'    
  INSERT INTO #tempCIID    
  (    
  ChangeImpactUId    
  )    
  select DISTINCT c.changeimpactuid from ChangeImpact c ';    
    
           
  ----where condition-----------    
 IF (@level = 'PROJECT')                
    BEGIN          
        SET @wherecondition              
            = ' where c.ProjectUId in (select * from STRING_SPLIT(''' + @ids                
              + ''', '','')) and c.RowStatusUId = '''+@active+'''    
     ';          
    END                
    ELSE                
    BEGIN          
     SET @wherecondition                
            = ' where c.ProjectUId in (SELECT ProjectUId from Project where RowStatusUId = '''+@active+'''    
   AND ProgramUId in (select * from STRING_SPLIT('''                
              + @ids                
              + ''', '',''))) and c.RowStatusUId = '''+@active+'''    
     ';          
    END                
   --where conditon end--------    
       
    IF @restrictedUserUid IS NOT NULL          
        BEGIN          
        SET @wherecondition+=' AND c.ProjectUId IN (select id          
            from #ProjectsWithAccess) '          
    END           
            
 IF (LEN(@workstreams) > 0)                
    BEGIN          
        SET @innerSql = ' INNER JOIN CIWorkstreamMap ciwsm on ciwsm.ChangeImpactUId=c.ChangeImpactUId         
         and ciwsm.WorkstreamUId in (select * from STRING_SPLIT(''' + @workstreams                
                           + ''', '','')) and ciwsm.RowStatusUId='''+@active+''' '          
    END        
     
     
 ---level1,2,3,4 condition start      
   IF (LEN(@level1) > 0 OR LEN(@level2) > 0 OR LEN(@level3) > 0 OR LEN(@stakeholders) > 0)                
    BEGIN          
        SET @innerSql =@innerSql+ '      
  inner join CILevel04Map cism  on c.changeimpactuid=cism.changeimpactuid     
  inner join Level04 sn on sn.Level04UId=cism.Level04UId and cism.RowStatusUId='''+@active+''' and sn.RowStatusUId='''+@active+'''    
  '          
      
   IF (LEN(@level3) > 0 OR LEN(@level2) > 0 OR LEN(@level1) > 0)                
   BEGIN      
   SET @innerSql =@innerSql+ '     
   inner join level04level03map l4l3 on l4l3.Level04UId=sn.Level04UId     
   inner join LevelHierarchy l3 on l3.LevelUId=l4l3.Level03UId AND l3.Level = 3 and l3.RowStatusUId='''+@active+''' AND l4l3.RowStatusUId='''+@active+'''    
   '       
   END      
   IF (LEN(@level2) > 0 OR LEN(@level1) > 0)                
   BEGIN      
   SET @innerSql =@innerSql+ '     
   inner join LevelHierarchy l2 on l3.ParentId=l2.LevelUId  AND l2.Level = 2 AND l2.RowStatusUId='''+@active+'''    
   '       
   END      
   IF (LEN(@level1) > 0)                
   BEGIN      
   SET @innerSql =@innerSql+ '     
   inner join LevelHierarchy l1  on l1.LevelUId=l2.ParentId AND l1.Level=1 AND l1.RowStatusUId='''+@active+'''    
   '       
   END      
    END       
      
      
 ---end      
                
    IF (LEN(@location1) > 0 OR LEN(@location2) > 0 OR LEN(@location3) > 0)                
    BEGIN          
        SET @innerSql =@innerSql+ '           
  inner join cilocationmap slm on slm.changeimpactuid=c.changeimpactuid  and slm.RowStatusUId='''+@active+''' '          
       
   END                
                
  IF ((LEN(@location1) > 0)  OR (LEN(@location2) > 0) OR (LEN(@location3) > 0))         
      
  IF (LEN(@location1) > 0)                
    BEGIN          
        SET @locationConditions = @locationConditions +'     
    slm.Location1UId in (select * from STRING_SPLIT(''' + @location1 + ''', '',''))'          
    END                
                
    IF (LEN(@location2) > 0)                
    BEGIN          
   IF (LEN(@location1) > 0)         
   SET @locationConditions = @locationConditions+ ' OR'        
   SET @locationConditions = @locationConditions+ '     
    slm.Location2UId in (select * from STRING_SPLIT(''' + @location2 + ''', '',''))'          
        
 END        
                
    IF (LEN(@location3) > 0)                
    BEGIN          
   IF ((LEN(@location1) > 0) OR (LEN(@location2) > 0))         
   SET @locationConditions = @locationConditions + ' OR'        
        SET @locationConditions = @locationConditions + '      
   slm.Location3UId in (select * from STRING_SPLIT(''' + @location3 + ''', '','')) '          
    END          
       
    
 --org, ba and sba level4 condition start  ------    
      
  IF LEN(@stakeholders) > 0      
            BEGIN      
                SET @orglevelConditions = @orglevelConditions +N'     
   cism.Level04UId in (select * from STRING_SPLIT(''' + @stakeholders + ''', '',''))'      
            END      
      
   IF LEN(@level1) > 0      
   BEGIN      
IF (LEN(@stakeholders) > 0)       
     SET @orglevelConditions = @orglevelConditions+ ' OR'      
    
   SET @orglevelConditions = @orglevelConditions+  N'    
 l1.LevelUId in (select * from STRING_SPLIT(''' + @level1 + ''', '',''))'      
   END      
      
   IF LEN(@level2) > 0      
   BEGIN      
    IF (LEN(@level1) > 0 OR LEN(@stakeholders) > 0)       
     SET @orglevelConditions = @orglevelConditions+  ' OR'      
     SET @orglevelConditions = @orglevelConditions+  N'     
  l2.LevelUId in (select * from STRING_SPLIT(''' + @level2 + ''', '',''))'      
   END      
      
   IF LEN(@level3) > 0      
   BEGIN      
    IF (LEN(@level1) > 0 OR LEN(@level2) > 0 OR LEN(@stakeholders) > 0)       
     SET @orglevelConditions = @orglevelConditions+  ' OR'      
     SET @orglevelConditions = @orglevelConditions+  N'     
  l3.LevelUId in (select * from STRING_SPLIT(''' + @level3 + ''', '',''))'      
   END      
      --org, ba and sba levecondition end      
    
    IF(LEN(@bph1)>0 OR LEN(@bph2)>0 OR LEN(@bph3)>0)                 
    BEGIN          
        SET @innerSql = @innerSql +N'     
  INNER JOIN CIBPHMap BPH on c.ChangeImpactUId=BPH.ChangeImpactUId and BPH.RowStatusUId= '''+@active+''' '          
                
        IF(LEN(@bph1)>0)              
     set  @BHPQuery=@bph1          
        IF(LEN(@bph2)>0 and LEN(@bph1)=0)              
       SET  @BHPQuery=@bph2              
       ELSE IF(LEN(@bph2)>0)              
         set  @BHPQuery=@BHPQuery+','+@bph2          
        IF(LEN(@bph3)>0 and LEN(@bph1)=0 and LEN(@bph2)=0)              
       set @BHPQuery=@bph3              
    ELSE IF(LEN(@bph3)>0)              
         set  @BHPQuery=@BHPQuery+','+@bph3          
      --  print @BHPQuery        
 SET @bphconditions=@bphconditions + N'     
 AND BPH.BusinessProcessHierarchyUId in (select * from STRING_SPLIT(''' + @BHPQuery + ''', '',''))'          
       
     END      
    
  --------final query prepare------------    
   SET @filterciid = @filterciid + @innerSql      
    
    IF ((LEN(@location1) > 0)  OR (LEN(@location2) > 0) OR (LEN(@location3) > 0))       
  BEGIN          
   SET @filterciid= @filterciid +  ' AND ( '+ @locationConditions + ' ) '    
  END        
  IF ((LEN(@level1) > 0)  OR (LEN(@level2) > 0) OR (LEN(@level3) > 0) OR (LEN(@stakeholders) > 0))       
  BEGIN        
   SET @filterciid= @filterciid  +  ' AND ( '+ @orglevelConditions + ' ) '    
  END      
  -------for bph--------      
  SET @filterciid= @filterciid + @bphconditions+@wherecondition;    
  SET @filterciid += ' AND c.ChangeImpactStatus != '''+@descopedCIStatus+''' '    
  print @filterciid    
  EXEC sp_executesql @filterciid;    
      
     
     
    -- construct SQL                      
      
 INSERT INTO #tempCICategoryTable     
  (    
        totalCICount,    
        cicountaffectedby_people,    
        cicountaffectedby_process,    
        cicountaffectedby_technology,    
        cicountaffectedby_culturebehaviorchange,     
        cicountaffectedby_employeeexperience,        
        cicountaffectedby_ide,    
        cicountaffectedby_leadership,                
        cicountaffectedby_learningskilling,     
        cicountaffectedby_governance,    
        cicountaffectedby_opmodel,                  
        cicountaffectedby_orgdesign,                 
        cicountaffectedby_processprocedure,    
        cicountaffectedby_rolesresponsibilities,     
        cicountaffectedby_sustainability,            
        cicountaffectedby_workingways,    
        cicountaffectedby_dataanalytics,        
        cicountaffectedby_insightsreporting,    
        cicountaffectedby_security,    
        cicountaffectedby_systemplatform,       
        cicountaffectedby_toolstemplate,     
        peopleaverage,    
        processaverage,    
        technologyaverage,    
        culturebehaviorchangeaverage,    
        employeeexperienceaverage,    
        ideaverage,    
        leadershipaverage,    
        learningskillingaverage,    
        governanceaverage,    
        opmodelaverage,    
        orgdesignaverage,    
        processprocedureaverage,    
        rolesresponsibilitiesaverage,    
        sustainabilityaverage,    
        workingwaysaverage,    
        dataanalyticsaverage,    
        insightsreportingaverage,    
        securityaverage,    
        systemplatformaverage,    
        toolstemplateaverage    
    )    
SELECT      
    COUNT(DISTINCT c.ChangeImpactUId) AS totalCICount,    
    COUNT(CASE WHEN c.People > 0 THEN 1 END) AS cicountaffectedby_people,                  
    COUNT(CASE WHEN c.Process > 0 THEN 1 END) AS cicountaffectedby_process,                               
    COUNT(CASE WHEN c.Technology > 0 THEN 1 END) AS cicountaffectedby_technology,    
    COUNT(CASE WHEN cisubcat.CultureBehaviorChange > 0 THEN 1 END) AS cicountaffectedby_culturebehaviorchange,                  
    COUNT(CASE WHEN cisubcat.EmployeeExperience > 0 THEN 1 END) AS cicountaffectedby_employeeexperience,                                
    COUNT(CASE WHEN cisubcat.IDE > 0 THEN 1 END) AS cicountaffectedby_ide,    
    COUNT(CASE WHEN cisubcat.Leadership > 0 THEN 1 END) AS cicountaffectedby_leadership,                  
    COUNT(CASE WHEN cisubcat.LearningSkilling > 0 THEN 1 END) AS cicountaffectedby_learningskilling,     
    COUNT(CASE WHEN cisubcat.Governance > 0 THEN 1 END) AS cicountaffectedby_governance,    
    COUNT(CASE WHEN cisubcat.OpModel > 0 THEN 1 END) AS cicountaffectedby_opmodel,                  
    COUNT(CASE WHEN cisubcat.OrgDesign > 0 THEN 1 END) AS cicountaffectedby_orgdesign,                               
    COUNT(CASE WHEN cisubcat.ProcessProcedures > 0 THEN 1 END) AS cicountaffectedby_processprocedure,    
    COUNT(CASE WHEN cisubcat.RolesResponsibilities > 0 THEN 1 END) AS cicountaffectedby_rolesresponsibilities,                  
    COUNT(CASE WHEN cisubcat.Sustainability > 0 THEN 1 END) AS cicountaffectedby_sustainability,                                
    COUNT(CASE WHEN cisubcat.WorkingWays > 0 THEN 1 END) AS cicountaffectedby_workingways,    
    COUNT(CASE WHEN cisubcat.DataAnalytics > 0 THEN 1 END) AS cicountaffectedby_dataanalytics,                  
    COUNT(CASE WHEN cisubcat.InsightsReporting > 0 THEN 1 END) AS cicountaffectedby_insightsreporting,                                
    COUNT(CASE WHEN cisubcat.Security > 0 THEN 1 END) AS cicountaffectedby_security,    
    COUNT(CASE WHEN cisubcat.SystemPlatform > 0 THEN 1 END) AS cicountaffectedby_systemplatform,                  
    COUNT(CASE WHEN cisubcat.ToolsTemplate > 0 THEN 1 END) AS cicountaffectedby_toolstemplate,    
    CAST(SUM(c.People) AS FLOAT) / COUNT(DISTINCT c.ChangeImpactUId) AS peopleaverage,    
    CAST(SUM(c.Process) AS FLOAT)/COUNT(DISTINCT c.ChangeImpactUId) AS processaverage,    
    CAST(SUM(c.Technology) AS FLOAT)/COUNT(DISTINCT c.ChangeImpactUId) AS technologyaverage,    
    
    CAST(SUM(cisubcat.CultureBehaviorChange) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.People > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.People > 0 THEN 1 END)     
 END     
 AS culturebehaviorchangeaverage,    
    CAST(SUM(cisubcat.EmployeeExperience) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.People > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.People > 0 THEN 1 END)     
 END     
 AS employeeexperienceaverage,    
    CAST(SUM(cisubcat.IDE) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.People > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.People > 0 THEN 1 END)     
 END     
 AS ideaverage,    
    CAST(SUM(cisubcat.Leadership) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.People > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.People > 0 THEN 1 END)     
 END     
 AS leadershipaverage,    
    CAST(SUM(cisubcat.LearningSkilling) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.People > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.People > 0 THEN 1 END)     
 END     
 AS learningskillingaverage,    
    CAST(SUM(cisubcat.Governance) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Process > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Process > 0 THEN 1 END)     
 END     
 AS governanceaverage,    
    CAST(SUM(cisubcat.OpModel) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Process > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Process > 0 THEN 1 END)     
 END     
 AS opmodelaverage,    
CAST(SUM(cisubcat.OrgDesign) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Process > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Process > 0 THEN 1 END)     
 END     
 AS orgdesignaverage,    
    CAST(SUM(cisubcat.ProcessProcedures) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Process > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Process > 0 THEN 1 END)     
 END     
 AS processprocedureaverage,    
    CAST(SUM(cisubcat.RolesResponsibilities) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Process > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Process > 0 THEN 1 END)     
 END    
 AS rolesresponsibilitiesaverage,    
    CAST(SUM(cisubcat.Sustainability) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Process > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Process > 0 THEN 1 END)     
 END     
 AS sustainabilityaverage,    
    CAST(SUM(cisubcat.WorkingWays) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Process > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Process > 0 THEN 1 END)     
 END      
 AS workingwaysaverage,    
    CAST(SUM(cisubcat.DataAnalytics) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Technology > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Technology > 0 THEN 1 END)     
 END     
 AS dataanalyticsaverage,    
    
    CAST(SUM(cisubcat.InsightsReporting) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Technology > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Technology > 0 THEN 1 END)     
  END     
 AS insightsreportingaverage,    
    
    CAST(SUM(cisubcat.Security) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Technology > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Technology > 0 THEN 1 END)     
  END     
 AS securityaverage,    
    
    CAST(SUM(cisubcat.SystemPlatform) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Technology > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Technology > 0 THEN 1 END)    
  END      
 AS systemplatformaverage,    
    
    CAST(SUM(cisubcat.ToolsTemplate) AS FLOAT)/    
 CASE WHEN COUNT( CASE WHEN c.Technology > 0 THEN 1 END) = 0 THEN NULL     
  ELSE COUNT( CASE WHEN c.Technology > 0 THEN 1 END)     
  END     
 AS toolstemplateaverage    
 FROM ChangeImpact AS c     
 INNER JOIN ChangeImpactSubCategoriesScores cisubcat on cisubcat.ChangeImpactUId = c.ChangeImpactUId     
         AND cisubcat.RowStatusUId= @active    
 where c.ChangeImpactUId in (select ChangeImpactUId from #tempCIID) AND c.ChangeImpactStatus != @descopedCIStatus     
    
  select @totalCi =  totalCICount,    
  @peoplecount=cicountaffectedby_people,    
        @processcount=cicountaffectedby_process,    
        @technologycount=cicountaffectedby_technology      
  from #tempCICategoryTable;    
    
 IF @totalCi > 0    
select     
-------Count-----------    
t.totalCICount,    
t.cicountaffectedby_people,    
t.cicountaffectedby_process,     
t.cicountaffectedby_technology,     
t.cicountaffectedby_culturebehaviorchange,     
t.cicountaffectedby_employeeexperience,   
t.cicountaffectedby_ide,     
t.cicountaffectedby_leadership,     
t.cicountaffectedby_learningskilling,     
t.cicountaffectedby_governance,     
t.cicountaffectedby_opmodel,     
t.cicountaffectedby_orgdesign,     
t.cicountaffectedby_processprocedure,     
t.cicountaffectedby_rolesresponsibilities,     
t.cicountaffectedby_sustainability,    
t.cicountaffectedby_workingways,     
t.cicountaffectedby_dataanalytics,     
t.cicountaffectedby_insightsreporting,     
t.cicountaffectedby_security,     
t.cicountaffectedby_systemplatform,     
t.cicountaffectedby_toolstemplate,     
----------category percentage---------    
CAST((t.cicountaffectedby_people*100.0/t.totalCICount) AS FLOAT) AS people_percentage,    
CAST((t.cicountaffectedby_process*100.0/t.totalCICount) AS FLOAT) AS process_percentage,    
CAST((t.cicountaffectedby_technology*100.0/t.totalCICount) AS FLOAT) AS technology_percentage,    
----------people sub category percentage---------     
CAST((t.cicountaffectedby_culturebehaviorchange*100.0/CASE WHEN t.cicountaffectedby_people = 0 THEN NULL ELSE t.cicountaffectedby_people END) AS FLOAT) AS culturebehaviorchange_percentage,    
CAST((t.cicountaffectedby_employeeexperience*100.0/CASE WHEN t.cicountaffectedby_people = 0 THEN NULL ELSE t.cicountaffectedby_people END) AS FLOAT) AS employeeexperience_percentage,    
CAST((t.cicountaffectedby_ide*100.0/CASE WHEN t.cicountaffectedby_people = 0 THEN NULL ELSE t.cicountaffectedby_people END) AS FLOAT) AS ide_percentage,    
CAST((t.cicountaffectedby_leadership*100.0/CASE WHEN t.cicountaffectedby_people = 0 THEN NULL ELSE t.cicountaffectedby_people END) AS FLOAT) AS leadership_percentage,    
CAST((t.cicountaffectedby_learningskilling*100.0/CASE WHEN t.cicountaffectedby_people = 0 THEN NULL ELSE t.cicountaffectedby_people END) AS FLOAT) AS learningskilling_percentage,    
----------process sub category percentage---------    
CAST((t.cicountaffectedby_governance*100.0/CASE WHEN t.cicountaffectedby_process = 0 THEN NULL ELSE t.cicountaffectedby_process END) AS FLOAT) AS governance_percentage,    
CAST((t.cicountaffectedby_opmodel*100.0/CASE WHEN t.cicountaffectedby_process = 0 THEN NULL ELSE t.cicountaffectedby_process END) AS FLOAT) AS opmodel_percentage,    
CAST((t.cicountaffectedby_orgdesign*100.0/CASE WHEN t.cicountaffectedby_process = 0 THEN NULL ELSE t.cicountaffectedby_process END) AS FLOAT) AS orgdesign_percentage,    
CAST((t.cicountaffectedby_processprocedure*100.0/CASE WHEN t.cicountaffectedby_process = 0 THEN NULL ELSE t.cicountaffectedby_process END) AS FLOAT) AS processprocedure_percentage,    
CAST((t.cicountaffectedby_rolesresponsibilities*100.0/CASE WHEN t.cicountaffectedby_process = 0 THEN NULL ELSE t.cicountaffectedby_process END) AS FLOAT) AS rolesresponsibilities_percentage,    
CAST((t.cicountaffectedby_sustainability*100.0/CASE WHEN t.cicountaffectedby_process = 0 THEN NULL ELSE t.cicountaffectedby_process END) AS FLOAT) AS sustainability_percentage,    
CAST((t.cicountaffectedby_workingways*100.0/CASE WHEN t.cicountaffectedby_process = 0 THEN NULL ELSE t.cicountaffectedby_process END) AS FLOAT) AS workingways_percentage,    
----------tech sub category percentage---------    
CAST((t.cicountaffectedby_dataanalytics*100.0/CASE WHEN t.cicountaffectedby_technology = 0 THEN NULL ELSE t.cicountaffectedby_technology END) AS FLOAT) AS dataanalytics_percentage,    
CAST((t.cicountaffectedby_insightsreporting*100.0/CASE WHEN t.cicountaffectedby_technology = 0 THEN NULL ELSE t.cicountaffectedby_technology END) AS FLOAT) AS insightsreporting_percentage,    
CAST((t.cicountaffectedby_security*100.0/CASE WHEN t.cicountaffectedby_technology = 0 THEN NULL ELSE t.cicountaffectedby_technology END) AS FLOAT) AS security_percentage,    
CAST((t.cicountaffectedby_systemplatform*100.0/CASE WHEN t.cicountaffectedby_technology = 0 THEN NULL ELSE t.cicountaffectedby_technology END) AS FLOAT) AS systemplatform_percentage,    
CAST((t.cicountaffectedby_toolstemplate*100.0/CASE WHEN t.cicountaffectedby_technology = 0 THEN NULL ELSE t.cicountaffectedby_technology END) AS FLOAT) AS toolstemplate_percentage,    
    
t.peopleaverage as average_people_score,    
[dbo].[fn_convert_scale](t.peopleaverage) as average_people_scale,    
t.culturebehaviorchangeaverage as average_culturebehaviorchange_score,    
[dbo].[fn_convert_scale](t.culturebehaviorchangeaverage) as average_culturebehaviorchange_scale,    
t.employeeexperienceaverage as average_employeeexperience_score,    
[dbo].[fn_convert_scale](t.employeeexperienceaverage) as average_employeeexperience_scale,    
t.ideaverage as average_ide_score,    
[dbo].[fn_convert_scale](t.ideaverage) as average_ide_scale,    
t.leadershipaverage as average_leadership_score,    
[dbo].[fn_convert_scale](t.leadershipaverage) as average_leadership_scale,    
t.learningskillingaverage as average_learningskilling_score,    
[dbo].[fn_convert_scale](t.learningskillingaverage) as average_learningskilling_scale,    
    
----------avg process and subcat------    
t.processaverage as average_process_score,    
[dbo].[fn_convert_scale](t.processaverage) as average_process_scale,    
t.governanceaverage as average_governance_score,    
[dbo].[fn_convert_scale](t.governanceaverage) as average_governance_scale,    
t.opmodelaverage as average_opmodel_score,    
[dbo].[fn_convert_scale](t.opmodelaverage) as average_opmodel_scale,    
t.orgdesignaverage as average_orgdesign_score,    
[dbo].[fn_convert_scale](t.orgdesignaverage) as average_orgdesign_scale,    
t.processprocedureaverage as average_processprocedure_score,    
[dbo].[fn_convert_scale](t.processprocedureaverage) as average_processprocedure_scale,    
t.rolesresponsibilitiesaverage as average_rolesresponsibilities_score,    
[dbo].[fn_convert_scale](t.rolesresponsibilitiesaverage) as average_rolesresponsibilities_scale,    
t.sustainabilityaverage as average_sustainability_score,    
[dbo].[fn_convert_scale](t.sustainabilityaverage) as average_sustainability_scale,    
t.workingwaysaverage as average_workingways_score,    
[dbo].[fn_convert_scale](t.workingwaysaverage) as average_workingways_scale,    
    
----------avg technology category score ---------    
t.technologyaverage as average_technology_score,    
[dbo].[fn_convert_scale](t.technologyaverage) as average_technology_scale,    
----------avg tech-sub category score ---------    
t.dataanalyticsaverage as average_dataanalytics_score,    
[dbo].[fn_convert_scale](t.dataanalyticsaverage) as average_dataanalytics_scale,    
    
t.insightsreportingaverage as average_insightsreporting_score,    
[dbo].[fn_convert_scale](t.insightsreportingaverage) as average_insightsreporting_scale,    
    
t.securityaverage as average_security_score,    
[dbo].[fn_convert_scale](t.securityaverage) as average_security_scale,    
    
t.systemplatformaverage as average_systemplatform_score,    
[dbo].[fn_convert_scale](t.systemplatformaverage) as average_systemplatform_scale,    
    
t.toolstemplateaverage as average_toolstemplate_score,    
[dbo].[fn_convert_scale](t.toolstemplateaverage) as average_toolstemplate_scale    
    
from #tempCICategoryTable t;
ELSE
select NULL AS totalCICount,   
NULL AS cicountaffectedby_people,    
NULL AS cicountaffectedby_process,     
NULL AS cicountaffectedby_technology,     
NULL AS cicountaffectedby_culturebehaviorchange,     
NULL AS cicountaffectedby_employeeexperience,   
NULL AS cicountaffectedby_ide,     
NULL AS cicountaffectedby_leadership,     
NULL AS cicountaffectedby_learningskilling,     
NULL AS cicountaffectedby_governance,     
NULL AS cicountaffectedby_opmodel,     
NULL AS cicountaffectedby_orgdesign,     
NULL AS cicountaffectedby_processprocedure,     
NULL AS cicountaffectedby_rolesresponsibilities,     
NULL AS cicountaffectedby_sustainability,    
NULL AS cicountaffectedby_workingways,     
NULL AS cicountaffectedby_dataanalytics,     
NULL AS cicountaffectedby_insightsreporting,     
NULL AS cicountaffectedby_security,     
NULL AS cicountaffectedby_systemplatform,     
NULL AS cicountaffectedby_toolstemplate,     
NULL AS people_percentage,    
NULL AS process_percentage,    
NULL AS technology_percentage,    
NULL AS culturebehaviorchange_percentage,    
NULL AS employeeexperience_percentage,    
NULL AS ide_percentage,    
NULL AS leadership_percentage,    
NULL AS learningskilling_percentage,    
NULL AS governance_percentage,    
NULL AS opmodel_percentage,    
NULL AS orgdesign_percentage,    
NULL AS processprocedure_percentage,    
NULL AS rolesresponsibilities_percentage,    
NULL AS sustainability_percentage,    
NULL AS workingways_percentage,    
NULL AS dataanalytics_percentage,    
NULL AS insightsreporting_percentage,    
NULL AS security_percentage,    
NULL AS systemplatform_percentage,    
NULL AS toolstemplate_percentage,    
NULL AS average_people_score,    
NULL AS average_people_scale,    
NULL AS average_culturebehaviorchange_score,    
NULL AS average_culturebehaviorchange_scale,    
NULL AS average_employeeexperience_score,    
NULL AS average_employeeexperience_scale,    
NULL AS average_ide_score,    
NULL AS average_ide_scale,    
NULL AS average_leadership_score,    
NULL AS average_leadership_scale,    
NULL AS average_learningskilling_score,    
NULL AS average_learningskilling_scale,    
NULL AS average_process_score,    
NULL AS average_process_scale,    
NULL AS average_governance_score,    
NULL AS average_governance_scale,    
NULL AS average_opmodel_score,    
NULL AS average_opmodel_scale,    
NULL AS average_orgdesign_score,    
NULL AS average_orgdesign_scale,    
NULL AS average_processprocedure_score,    
NULL AS average_processprocedure_scale,    
NULL AS average_rolesresponsibilities_score,    
NULL AS average_rolesresponsibilities_scale,    
NULL AS average_sustainability_score,    
NULL AS average_sustainability_scale,    
NULL AS average_workingways_score,    
NULL AS average_workingways_scale,    
NULL AS average_technology_score,    
NULL AS average_technology_scale,    
NULL AS average_dataanalytics_score,    
NULL AS average_dataanalytics_scale,    
NULL AS average_insightsreporting_score,    
NULL AS average_insightsreporting_scale,    
NULL AS average_security_score,    
NULL AS average_security_scale,    
NULL AS average_systemplatform_score,    
NULL AS average_systemplatform_scale,    
NULL AS average_toolstemplate_score,    
NULL AS average_toolstemplate_scale;    
    

  
 -------------------------------ciDataJSON-----------    
   SELECT     
  DISTINCT(c.ChangeImpactUId),    
  'CI-' + CONCAT(REPLICATE('0', 4 - LEN(c.ChangeImpactId)), c.ChangeImpactId) AS ChangeImpactId,     
  c.ProjectUId,    
  c.Title,    
  c.People,     
  c.Process,     
  c.Technology,     
  cisubcat.CultureBehaviorChange,    
  cisubcat.EmployeeExperience,    
  cisubcat.IDE,    
  cisubcat.Leadership,     
  cisubcat.LearningSkilling,     
    
  cisubcat.Governance,    
  cisubcat.OpModel ,    
  cisubcat.OrgDesign,     
  cisubcat.ProcessProcedures,     
  cisubcat.RolesResponsibilities,    
  cisubcat.Sustainability ,    
  cisubcat.WorkingWays ,    
      
  cisubcat.DataAnalytics,     
  cisubcat.InsightsReporting,    
  cisubcat.Security ,    
  cisubcat.SystemPlatform,     
  cisubcat.ToolsTemplate    
  FROM ChangeImpact c     
  INNER JOIN ChangeImpactSubCategoriesScores cisubcat on cisubcat.ChangeImpactUId = c.ChangeImpactUId AND cisubcat.RowStatusUId=@active      
  where c.ChangeImpactUId in (select ChangeImpactUId from #tempCIID) AND c.ChangeImpactStatus != @descopedCIStatus;     
    
     
      
---------getting ci-l4 summary data for cat/subcat and storing temp table-----------------    
     
 INSERT INTO #tempcategorywisel4data     
 (    
  ProjectUId,    
  ChangeImpactUId ,    
        Title ,    
        People ,    
        Process ,    
        Technology ,    
  Level04UId ,    
  Name ,    
  PerceptionOfChangeScore ,    
  CultureBehaviorChange ,    
  EmployeeExperience ,    
  IDE ,    
  Leadership ,     
  LearningSkilling ,     
  Governance ,    
  OpModel ,    
  OrgDesign ,     
  ProcessProcedures ,     
  RolesResponsibilities ,    
  Sustainability ,    
  WorkingWays ,    
  DataAnalytics ,     
  InsightsReporting ,    
  Security ,    
  SystemPlatform ,     
  ToolsTemplate      
 )    
  SELECT    
  c.ProjectUId,    
  c.ChangeImpactUId,    
  c.Title,    
  c.People,     
  c.Process,     
  c.Technology,      
  l4.Level04UId,     
  l4.Name,    
  CASE    
   WHEN cil4map.perceptionofchange = 'Negative' THEN -1    
   WHEN cil4map.perceptionofchange = 'Neutral' THEN 0    
   WHEN cil4map.perceptionofchange = 'Positive' THEN 1    
  END AS PerceptionOfChangeScore,    
  cisubcat.CultureBehaviorChange,    
  cisubcat.EmployeeExperience,    
  cisubcat.IDE,    
  cisubcat.Leadership,     
  cisubcat.LearningSkilling,     
    
  cisubcat.Governance,    
  cisubcat.OpModel ,    
  cisubcat.OrgDesign,     
  cisubcat.ProcessProcedures,     
  cisubcat.RolesResponsibilities,    
  cisubcat.Sustainability ,    
  cisubcat.WorkingWays ,    
      
  cisubcat.DataAnalytics,     
  cisubcat.InsightsReporting,    
  cisubcat.Security ,    
  cisubcat.SystemPlatform,     
  cisubcat.ToolsTemplate    
     FROM changeimpact c     
 INNER JOIN ChangeImpactSubCategoriesScores cisubcat on cisubcat.ChangeImpactUId = c.ChangeImpactUId AND cisubcat.RowStatusUId=@active     
    JOIN CILevel04Map AS cil4map ON c.ChangeImpactUId = cil4map.ChangeImpactUId AND cil4map.RowStatusUId = @active    
    JOIN Level04 AS l4 ON cil4map.Level04UId = l4.Level04UId AND l4.RowStatusUId = @active    
    JOIN projectlevel04map AS pmap ON pmap.Level04UId = l4.Level04UId AND pmap.projectuid = c.projectuid AND pmap.RowStatusUId = @active    
 where c.ChangeImpactUId in (select ChangeImpactUId from #tempCIID) AND c.ChangeImpactStatus != @descopedCIStatus     
      
---calculation on l4data-----------------     
    
  SELECT     
    r.ProjectUId as projectId,    
 r.Level04UId as stakeholderId,     
 r.Name as stakeholderGroupName,     
 COUNT(r.ChangeImpactUId) AS totalCICountEachL4,    
    
 COUNT(CASE WHEN r.People > 0 THEN 1 END) AS cicountaffectedby_people,    
 CAST(SUM( r.People) AS FLOAT)/CASE WHEN @totalCi = 0 THEN NULL ELSE @totalCi END AS people_average,    
 [dbo].[fn_convert_scale](CAST(SUM( r.People) AS FLOAT)/CASE WHEN @totalCi = 0 THEN NULL ELSE @totalCi END) as average_people_scale,    
    
 COUNT( CASE WHEN r.Process > 0 THEN 1 END) AS cicountaffectedby_process,    
 CAST(SUM( r.process) AS FLOAT)/CASE WHEN @totalCi = 0 THEN NULL ELSE @totalCi END AS process_average,     
 [dbo].[fn_convert_scale](CAST(SUM( r.process) AS FLOAT)/ CASE WHEN @totalCi = 0 THEN NULL ELSE @totalCi END) as average_process_scale,    
      
 COUNT( CASE WHEN r.Technology > 0 THEN 1 END) AS cicountaffectedby_technology,    
 CAST(SUM( r.technology) AS FLOAT)/CASE WHEN @totalCi = 0 THEN NULL ELSE @totalCi END AS technology_average,      
 [dbo].[fn_convert_scale](CAST(SUM( r.technology) AS FLOAT)/CASE WHEN @totalCi = 0 THEN NULL ELSE @totalCi END) as average_technology_scale,      
       
    --count of ci affected by subcat of people    
COUNT(CASE WHEN r.CultureBehaviorChange > 0 THEN 1 END) AS cicountaffectedby_culturebehaviorchange,    
COUNT(CASE WHEN r.EmployeeExperience > 0 THEN 1 END) AS cicountaffectedby_employeeexperience,                               
COUNT(CASE WHEN r.IDE > 0 THEN 1 END) AS cicountaffectedby_ide,    
COUNT(CASE WHEN r.Leadership > 0 THEN 1 END) AS cicountaffectedby_leadership,                  
COUNT(CASE WHEN r.LearningSkilling > 0 THEN 1 END) AS cicountaffectedby_learningskilling,     
    
CAST(SUM( r.CultureBehaviorChange) AS FLOAT)/CASE WHEN @peoplecount = 0 THEN NULL ELSE @peoplecount END AS culturebehaviorchange_average,    
CAST(SUM( r.EmployeeExperience) AS FLOAT)/CASE WHEN @peoplecount = 0 THEN NULL ELSE @peoplecount END AS employeeexperience_average,    
CAST(SUM( r.IDE) AS FLOAT)/CASE WHEN @peoplecount = 0 THEN NULL ELSE @peoplecount END AS ide_average,    
CAST(SUM( r.Leadership) AS FLOAT)/CASE WHEN @peoplecount = 0 THEN NULL ELSE @peoplecount END AS leadership_average,    
CAST(SUM( r.LearningSkilling) AS FLOAT)/CASE WHEN @peoplecount = 0 THEN NULL ELSE @peoplecount END AS learningskilling_average,    
    
[dbo].[fn_convert_scale](CAST(SUM( r.CultureBehaviorChange) AS FLOAT)/CASE WHEN @peoplecount = 0 THEN NULL ELSE @peoplecount END ) as culturebehaviorchange_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM( r.EmployeeExperience) AS FLOAT)/CASE WHEN @peoplecount = 0 THEN NULL ELSE @peoplecount END) AS employeeexperience_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM( r.IDE) AS FLOAT)/CASE WHEN @peoplecount = 0 THEN NULL ELSE @peoplecount END) AS ide_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM( r.Leadership) AS FLOAT)/CASE WHEN @peoplecount = 0 THEN NULL ELSE @peoplecount END) AS leadership_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM( r.LearningSkilling) AS FLOAT)/CASE WHEN @peoplecount = 0 THEN NULL ELSE @peoplecount END) AS learningskilling_average_scale,    
                              
 --count of ci affected by subcat of process    
COUNT( CASE WHEN r.Governance > 0 THEN 1 END) AS cicountaffectedby_governance,    
COUNT( CASE WHEN r.OpModel > 0 THEN 1 END) AS cicountaffectedby_opmodel,                  
COUNT( CASE WHEN r.OrgDesign > 0 THEN 1 END) AS cicountaffectedby_orgdesign,                               
COUNT( CASE WHEN r.ProcessProcedures > 0 THEN 1 END) AS cicountaffectedby_processprocedure,    
COUNT( CASE WHEN r.RolesResponsibilities > 0 THEN 1 END) AS cicountaffectedby_rolesresponsibilities,                  
COUNT( CASE WHEN r.Sustainability > 0 THEN 1 END) AS cicountaffectedby_sustainability,                               
COUNT( CASE WHEN r.WorkingWays > 0 THEN 1 END) AS cicountaffectedby_workingways,    
    
CAST(SUM( r.Governance) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END AS governance_average,    
CAST(SUM( r.OpModel) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END AS opmodel_average,    
CAST(SUM( r.OrgDesign) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END AS orgdesign_average,    
CAST(SUM( r.ProcessProcedures) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END AS processprocedure_average,    
CAST(SUM( r.RolesResponsibilities) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END AS rolesresponsibilities_average,    
CAST(SUM( r.Sustainability) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END AS sustainability_average,    
CAST(SUM( r.WorkingWays) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END AS workingways_average,    
    
[dbo].[fn_convert_scale](CAST(SUM( r.Governance) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END) AS governance_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM( r.OpModel) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END) AS opmodel_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM( r.OrgDesign) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END)  AS orgdesign_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM( r.ProcessProcedures) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END) AS processprocedure_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM( r.RolesResponsibilities) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END) AS rolesresponsibilities_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM( r.Sustainability) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END) AS sustainability_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM( r.WorkingWays) AS FLOAT)/CASE WHEN @processcount = 0 THEN NULL ELSE @processcount END) AS workingways_average_scale,    
    
 --count of ci affected by subcat of tech    
COUNT( CASE WHEN r.DataAnalytics > 0 THEN 1 END) AS cicountaffectedby_dataanalytics,                  
COUNT( CASE WHEN r.InsightsReporting > 0 THEN 1 END) AS cicountaffectedby_insightsreporting,                               
COUNT( CASE WHEN r.Security > 0 THEN 1 END) AS cicountaffectedby_security,    
COUNT( CASE WHEN r.SystemPlatform > 0 THEN 1 END) AS cicountaffectedby_systemplatform,                  
COUNT( CASE WHEN r.ToolsTemplate > 0 THEN 1 END) AS cicountaffectedby_toolstemplate,    
    
CAST(SUM( r.DataAnalytics) AS FLOAT)/CASE WHEN @technologycount = 0 THEN NULL ELSE @technologycount END AS dataanalytics_average,    
CAST(SUM( r.InsightsReporting) AS FLOAT)/CASE WHEN @technologycount = 0 THEN NULL ELSE @technologycount END AS insightsreporting_average,    
CAST(SUM( r.Security) AS FLOAT)/CASE WHEN @technologycount = 0 THEN NULL ELSE @technologycount END AS security_average,    
CAST(SUM( r.SystemPlatform) AS FLOAT)/CASE WHEN @technologycount = 0 THEN NULL ELSE @technologycount END AS systemplatform_average,    
CAST(SUM( r.ToolsTemplate) AS FLOAT)/CASE WHEN @technologycount = 0 THEN NULL ELSE @technologycount END AS toolstemplate_average,    
    
[dbo].[fn_convert_scale](CAST(SUM(r.DataAnalytics) AS FLOAT)/CASE WHEN @technologycount = 0 THEN NULL ELSE @technologycount END)  AS dataanalytics_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM(r.InsightsReporting) AS FLOAT)/CASE WHEN @technologycount = 0 THEN NULL ELSE @technologycount END)   AS insightsreporting_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM(r.Security) AS FLOAT)/CASE WHEN @technologycount = 0 THEN NULL ELSE @technologycount END)  AS security_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM(r.SystemPlatform) AS FLOAT)/CASE WHEN @technologycount = 0 THEN NULL ELSE @technologycount END)  AS systemplatform_average_scale,    
[dbo].[fn_convert_scale](CAST(SUM(r.ToolsTemplate) AS FLOAT)/CASE WHEN @technologycount = 0 THEN NULL  ELSE @technologycount END)  AS toolstemplate_average_scale    
    
   FROM #tempcategorywisel4data r           
    GROUP BY r.Level04UId, r.Name, r.ProjectUId ;   
  
     
     
 -------------perception--------    
 CREATE TABLE #categorywiseperceptionTemp    
    (    
   stakeholderId uniqueidentifier,    
   stakeholderGroupName NVARCHAR(MAX),     
   category NVARCHAR(MAX),     
   average_perception_score  FLOAT,     
   perception_scale NVARCHAR(MAX)    
    );    
    
         
 SET @PeoplePerceptionSql = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )     
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''People'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
 FROM #tempcategorywisel4data tb    
 WHERE tb.People>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @ProcessPerceptionSql = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )     
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''Process'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
 FROM #tempcategorywisel4data tb    
 WHERE tb.Process>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @TechologyPerceptionSql = '    
  INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''Technology'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.Technology>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
     
 SET @CultureBehaviorChangePerceptionSql = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''CultureBehaviorChange'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.CultureBehaviorChange>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @EmployeeExperiencePerceptionSql = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''EmployeeExperience'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.EmployeeExperience>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @IDEPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''IDE'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.IDE>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @LeadershipPerceptionSql = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''Leadership'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.Leadership>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @LearningSkillingPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''LearningSkilling'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.LearningSkilling>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
     
 SET @GovernancePerceptionSql = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''Governance'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.Governance>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @OpModelPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''OpModel'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.OpModel>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @OrgDesignPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''OrgDesign'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.OrgDesign>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @ProcessProceduresPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''ProcessProcedures'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.ProcessProcedures>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @RolesResponsibilitiesPerceptionSql = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''RolesResponsibilities'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.RolesResponsibilities>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @SustainabilityPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''Sustainability'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.Sustainability>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @WorkingWaysPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''WorkingWays'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.WorkingWays>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
     
 SET @DataAnalyticsPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''DataAnalytics'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.DataAnalytics>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @InsightsReportingPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''InsightsReporting'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.InsightsReporting>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @SecurityPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''Security'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.Security>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @SystemPlatformPerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''SystemPlatform'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.SystemPlatform>0    
 GROUP BY tb.level04uid, tb.name    
 ';    
 SET @ToolsTemplatePerceptionSql  = '    
 INSERT into #categorywiseperceptionTemp(stakeholderId,stakeholderGroupName,category,    
 average_perception_score,perception_scale    
 )    
 SELECT     
    tb.level04uid as stakeholderId,     
 tb.name as stakeholderGroupName,     
 ''ToolsTemplate'' AS category,    
 Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS average_perception_score,    
 CASE    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN ''Negative''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN ''Neutral''    
  WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN ''Positive''    
 END AS perception_scale    
      
 FROM #tempcategorywisel4data tb    
 WHERE tb.ToolsTemplate>0    
 GROUP BY tb.level04uid, tb.name    
 ' ;    
    
 SET @l4PerceptionSql = 'Select * from #categorywiseperceptionTemp';    
    -- execute the SQL            
     
 SET @PeoplePerceptionSql = @PeoplePerceptionSql    
 +@ProcessPerceptionSql    
 +@TechologyPerceptionSql+    
 @CultureBehaviorChangePerceptionSql+@EmployeeExperiencePerceptionSql+@IDEPerceptionSql+    
 @LeadershipPerceptionSql+@LearningSkillingPerceptionSql+@GovernancePerceptionSql+    
 @OpModelPerceptionSql+@OrgDesignPerceptionSql+@ProcessProceduresPerceptionSql+    
 @RolesResponsibilitiesPerceptionSql+@SustainabilityPerceptionSql+@WorkingWaysPerceptionSql+    
 @DataAnalyticsPerceptionSql+@InsightsReportingPerceptionSql+@SecurityPerceptionSql+    
 @SystemPlatformPerceptionSql+@ToolsTemplatePerceptionSql    
 +@l4PerceptionSql;    
    
 EXEC sp_executesql @PeoplePerceptionSql;      
     
 DROP TABLE #ProjectsWithAccess      
 DROP TABLE #categorywiseperceptionTemp    
 DROP TABLE #tempcategorywisel4data     
 DROP TABLE #tempCICategoryTable    
 DROP TABLE #tempCIID    
     
     
   COMMIT TRANSACTION;                        
    END TRY                        
    BEGIN CATCH                        
        ROLLBACK TRANSACTION;                        
                   SELECT 'Error occured in retrieving data! ' + ERROR_MESSAGE() + CAST(ERROR_LINE() AS VARCHAR(50)) AS OutputMessage,          
            0 AS OutputCode          
    END CATCH;          
END