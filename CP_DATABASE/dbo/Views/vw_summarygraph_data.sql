CREATE VIEW [dbo].[vw_summarygraph_data] AS        
 SELECT        
     prm.ProgramUId,        
  prj.ProjectUId,      
  cilmap.ChangeImpactUId,    
  lpm.Level04PersonaMapUId,    
  lpm.PersonaName,    
  cilmap.Level04UId,         
  l4.Name as level04Name,        
  plm.EstimateNoOfEmployees as EstimateNoOfEmployees,        
  CASE cilmap.PerceptionOfChange          
            WHEN 'Negative' THEN -1          
            WHEN 'Neutral' THEN 0          
            WHEN 'Positive' THEN 1       
            WHEN 'TBD' THEN null     
END as  PerceptionOfChange,        
   l3.LevelUId as Level03UId,          
  l3.Name as level03Name,          
  l2.LevelUId as Level02UId,          
  l2.Name as level02Name,          
  l1.LevelUId as Level01UId,          
  l1.Name as level01Name,        
  ISNULL(ci.People, 0) as People,       
            CAST((ISNULL(ci.People, 0) + ISNULL(ci.Process, 0) + ISNULL(ci.Technology, 0)) / 3.0 AS FLOAT) AS PPTAvg,  
  ISNULL(ci.Process, 0) as Process,        
  ISNULL(ci.Technology, 0) as Technology,        
  ISNULL(cisub.CultureBehaviorChange, 0) as CultureBehaviorChange,        
  ISNULL(cisub.DataAnalytics, 0) as DataAnalytics,        
  ISNULL(cisub.EmployeeExperience, 0) as EmployeeExperience,        
  ISNULL(cisub.Governance, 0) as Governance,        
  ISNULL(cisub.IDE, 0) as IDE,        
  ISNULL(cisub.InsightsReporting, 0) as InsightsReporting,        
  ISNULL(cisub.Leadership, 0) as Leadership,        
  ISNULL(cisub.LearningSkilling, 0) as LearningSkilling,        
  ISNULL(cisub.OpModel, 0) as OpModel,        
  ISNULL(cisub.OrgDesign, 0) as OrgDesign,        
  ISNULL(cisub.ProcessProcedures, 0) as ProcessProcedures,        
  ISNULL(cisub.RolesResponsibilities, 0) as RolesResponsibilities,        
  ISNULL(cisub.Security, 0) as Security,        
  ISNULL(cisub.Sustainability, 0) as Sustainability,        
  ISNULL(cisub.SystemPlatform, 0) as SystemPlatform,        
  ISNULL(cisub.ToolsTemplate, 0) as ToolsTemplate,        
  ISNULL(cisub.WorkingWays, 0) as WorkingWays  
 FROM         
 ChangeImpact  ci        
   INNER JOIN  Project  prj         
    on prj.ProjectUId = ci.ProjectUId        
     AND ci.RowStatusUId = '00100000-0000-0000-0000-000000000000'         
     AND prj.RowStatusUId = '00100000-0000-0000-0000-000000000000'
     AND ci.ChangeImpactStatus != 'Descoped'        
   INNER JOIN ChangeImpactSubCategoriesScores cisub        
    on cisub.Changeimpactuid = ci.Changeimpactuid        
     AND cisub.RowStatusUId = '00100000-0000-0000-0000-000000000000'         
   INNER JOIN Program  prm         
    on prm.ProgramUId = prj.ProgramUId         
     AND prm.RowStatusUId = '00100000-0000-0000-0000-000000000000'          
            INNER JOIN CILevel04Map  cilmap          
                on ci.ChangeImpactUId = cilmap.ChangeImpactUId        
     AND cilmap.RowStatusUId = '00100000-0000-0000-0000-000000000000'    
  AND cilmap.PerceptionOfChange != ''    
  AND cilmap.PerceptionOfChange is not null    
            INNER JOIN ProjectLevel04Map  plm          
                on plm.Level04UId = cilmap.Level04UId          
                   and ci.ProjectUId = plm.ProjectUId         
       AND plm.RowStatusUId = '00100000-0000-0000-0000-000000000000'     
     LEFT JOIN level04personamap lpm    
    on plm.projectlevel04mapuid = lpm.projectlevel04mapuid          
       AND lpm.RowStatusUId = '00100000-0000-0000-0000-000000000000'     
   INNER JOIN level04 l4        
    on l4.Level04UId = plm.Level04UId        
     AND l4.RowStatusUId = '00100000-0000-0000-0000-000000000000'      
            INNER JOIN level04level03map l4l3          
                on l4l3.level04uid = plm.level04uid          
                   AND l4l3.RowStatusUId = '00100000-0000-0000-0000-000000000000'          
            INNER JOIN LevelHierarchy l3            
                on l3.LevelUId = l4l3.level03uid            
                   AND l3.RowStatusUId = '00100000-0000-0000-0000-000000000000'            
            INNER JOIN LevelHierarchy l2            
              on l3.ParentId = l2.leveluid            
              AND l2.RowStatusUId = '00100000-0000-0000-0000-000000000000'            
            INNER JOIN LevelHierarchy l1            
              on l1.LevelUId = l2.ParentId            
              AND l1.RowStatusUId = '00100000-0000-0000-0000-000000000000'