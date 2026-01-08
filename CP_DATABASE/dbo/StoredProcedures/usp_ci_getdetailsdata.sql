          
/*                    
Procedure:           [usp_ci_getdetailsdata]                    
Create Date:        2024-05-02                    
Author:             Anitha Sangireddy                    
Description:        Created SP for getting the data for individual ChangeImpact                        
Call by:            Repo - [CP_ChangeImpact]                              
Affected table(s):  ChangeImpact,Level04PersonaMap,Level04,ProjectLevel04Map, CIWorkstreamMap,CINotesMap,                    
     Location1, Location2, Location3, Project, program,CILocationMap, CIBPHMap,BusinessProcessHierarchy                    
                                   
Parameter(s):       @changeimpactId                     
Usage1:                  
EXEC [usp_getchangeimpactdetails_v2] @changeimpactId='28D4C852-A3FB-4762-8ACE-81D28A96CBF7', @clientuid='11ECAE4D-FDD3-46C9-8A2E-73671E100CFE'   
  
Usage2:    EXEC [usp_ci_getdetailsdata] @changeimpactId='A5CBF9A3-C8BE-42C0-8E87-DE999252FC42', @clientuid='1B81D570-E4F0-432F-AC86-DE29CF03E36A'               
select * from changeimpact            
                    
  EXEC [usp_getchangeimpactdetails_v4] @changeimpactId='A5CBF9A3-C8BE-42C0-8E87-DE999252FC42', @clientuid='11ECAE4D-FDD3-46C9-8A2E-73671E100CFE'             
  select * from userinfo where name like 'aravi%'            
  select * from userrolemap where userinfouid='AE9B68B1-FE0C-4202-897D-1F072D59AEAF'            
  select changeimpactuid  from changeimpact where projectuid='637CEC05-3DA7-4F52-ADCA-6A15C735E19C'            
   select * from ChangeImpactSubCategoriesScores  where changeimpactuid in (select changeimpactuid  from changeimpact where projectuid='637CEC05-3DA7-4F52-ADCA-6A15C735E19C'            
)              
insert            
****************************************************************************************************                    
SUMMARY OF CHANGES                    
Date(yyyy-mm-dd)    Author              Comments                    
------------------- ------------------- ------------------------------------------------------------                    
2024-05-02   Anitha Sangireddy Created SP for getting the data for individual ChangeImpact                    
2024-06-26          Aravind             updated level04personamap table condition optional to display level04 details                    
2024-06-24   Rohit M    ADHOC 18907: Change impact - Start/End date change format                    
2024-09-26          Micah Aves           US 24590 Standard the format of response for dates             
2025-02-26          Nikhil Kumar          JSON to Table conversion               
            
**************************************************************************************************                    
*/                    
                   
                      
CREATE PROCEDURE [dbo].[usp_ci_getdetailsdata]                            
    (                            
    @changeimpactId NVARCHAR(200),                        
 @clientuid NVARCHAR(200)                        
)                            
AS                            
BEGIN                            
                            
BEGIN TRY                              
        ----------- Start the transaction                              
        BEGIN TRANSACTION;                              
                            
  declare @clientid uniqueidentifier                            
                             
  set @clientid = ( select clientUID                                          
   from Program P                                          
    inner join Project PR                              
     on P.ProgramUId = PR.ProgramUId                              
  inner join ChangeImpact  ci                            
  on PR.ProjectUId=ci.ProjectUId                            
  where ci.ChangeImpactUId =@changeimpactId AND                            
  PR.RowstatusUid ='00100000-0000-0000-0000-000000000000'                            
  AND P.RowStatusUId='00100000-0000-0000-0000-000000000000'                            
   AND ci.RowStatusUId='00100000-0000-0000-0000-000000000000'                            
  )                            
                             
            
 DECLARE @error VARCHAR(MAX)                         
 SET @error = dbo.fn_convert_error('403','Forbidden')                        
 if(@clientuid <> @clientid)                        
    BEGIN                          
     THROW 50000, @error, 1;           
    END;                         
                           
    SELECT                            
        ci.changeimpactUId as id,                            
  'CI-' + CONCAT(REPLICATE('0', 4 - LEN(ci.ChangeImpactId)), ci.ChangeImpactId) as changeimpactId,                          
        ci.title,                            
        ci.StartDate AS startDate,                            
        ci.ChangeSummary as summary,                            
        ci.Creator as creator,                            
        ci.CurrentState as currentState,                            
        ci.FutureState as futureState,                            
        ci.owner as owner,                            
        ci.RiskLevel as riskLevel,                            
        ci.RiskLikelihood as riskLikelihood,                            
  REPLACE(ci.ProjectDependencies, ';', '; ') as projectDependenciesIds,                          
        ci.EndDate AS endDate,                            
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
      ci.changeImpactState,            
      ci.changeImpactStatus            
    FROM ChangeImpact AS ci                             
        where ci.RowStatusUId = '00100000-0000-0000-0000-000000000000'                            
        AND ci.ChangeImpactUId=@changeimpactId              
           
                              
  ---------stakeholders---------------                            
                       
       SELECT personas.shg AS id,                          
     personas.perceptionOfChange AS perceptionOfChange,         
     JSON_QUERY('[' + STRING_AGG('"' + CONVERT(NVARCHAR(MAX), id) + '"', ',') + ']') AS personaIds                          
     FROM (                          
      SELECT DISTINCT lpm.Level04PersonaMapUId AS id,                          
      l4.Level04UId AS shg,           
       clm.PerceptionOfChange AS perceptionOfChange                          
    from CILevel04Map clm                        
      join changeimpact ci   on ci.changeimpactuid=clm.changeimpactuid and ci.rowstatusuid='00100000-0000-0000-0000-000000000000'                        
   JOIN Level04 l4 ON l4.Level04UId = clm.Level04UId                          
        AND l4.RowStatusUId = '00100000-0000-0000-0000-000000000000'                          
      JOIN ProjectLevel04Map plm ON plm.Level04UId = l4.Level04UId  and ci.projectuid=plm.projectuid                        
       AND plm.RowStatusUId = '00100000-0000-0000-0000-000000000000'                          
      LEFT JOIN Level04PersonaMap lpm ON lpm.ProjectLevel04MapUId = plm.ProjectLevel04MapUId                          
       AND lpm.RowStatusUId = '00100000-0000-0000-0000-000000000000'                          
      WHERE clm.ChangeImpactUId = @changeimpactId                          
       AND clm.RowStatusUId = '00100000-0000-0000-0000-000000000000'                          
      GROUP BY lpm.Level04PersonaMapUId,l4.Level04UId,clm.PerceptionOfChange                          
      ) AS personas                          
      GROUP BY personas.shg,personas.perceptionOfChange;                          
                         
                          
----------------workstreamIds----------- ------                                 
 SELECT                           
    '[' + STRING_AGG('"' + CONVERT(NVARCHAR(MAX), cwp.WorkstreamUId) + '"', ',') + ']' AS workstreamIds                          
FROM                             
    CIWorkstreamMap cwp                        
 join ProjectWorkStreamMap pwm ON pwm.ProjectWorkStreamMapUId = cwp.WorkstreamUId                            
 AND pwm.RowStatusUId= '00100000-0000-0000-0000-000000000000'                            
WHERE                             
    cwp.changeImpactUId = @changeimpactId                            
 AND cwp.RowStatusUId= '00100000-0000-0000-0000-000000000000'                            
           -- ---------------------location1Ids------------                            
SELECT '[' + STRING_AGG('"' + CONVERT(NVARCHAR(MAX), locaton1uid) + '"', ',') + ']' AS location1Ids                            
FROM (                            
    SELECT DISTINCT l1.LocationUId as locaton1uid                          
    FROM CILocationMap clm                            
    INNER JOIN LocationHierarchy l1 ON l1.LocationUId = clm.Location1UId           
 and l1.Level=1          
 AND l1.ClientUId= @clientid                            
    WHERE                             
        clm.ChangeImpactUId = @changeimpactId                            
        AND l1.RowStatusUId = '00100000-0000-0000-0000-000000000000'                            
        AND clm.RowStatusUId = '00100000-0000-0000-0000-000000000000'                            
) AS Locations1Ids                            
                            
---------location2Ids------------------                            
SELECT '[' + STRING_AGG('"' + CONVERT(NVARCHAR(MAX), locaton2uid) + '"', ',') + ']' AS location2Ids                          
FROM (                            
    SELECT DISTINCT l2.LocationUId as locaton2uid                          
    FROM CILocationMap clm                     
    INNER JOIN LocationHierarchy l2 ON l2.LocationUId = clm.Location2UId           
 and l2.Level=2 and l2.ClientUId = @clientid          
 AND l2.RowStatusUId = '00100000-0000-0000-0000-000000000000'                              
      INNER JOIN LocationHierarchy l1 on l1.LocationUId= l2.ParentId           
   and l1.Level=1          
   AND l1.ClientUId= @clientid                            
   AND l1.RowStatusUId = '00100000-0000-0000-0000-000000000000'                             
    WHERE                             
        clm.ChangeImpactUId = @changeimpactId                            
        AND clm.RowStatusUId = '00100000-0000-0000-0000-000000000000'                            
) AS Locations2Ids                            
                   
-------------------location3Ids---------------------                            
SELECT '[' + STRING_AGG('"' + CONVERT(NVARCHAR(MAX), locaton3uid) + '"', ',') + ']' AS location3Ids                          
FROM (                            
    SELECT   DISTINCT                       
 l3.LocationUId as locaton3uid                           
    FROM CILocationMap clm                            
 INNER JOIN LocationHierarchy l3 ON l3.LocationUId = clm.Location3UId           
 and l3.Level=3 and l3.ClientUId = @clientuid          
 AND l3.RowStatusUId = '00100000-0000-0000-0000-000000000000'                            
  INNER JOIN LocationHierarchy l2 ON l2.LocationUId = l3.ParentId               
  and l2.Level=2 and l2.ClientUId= @clientid          
 AND l2.RowStatusUId = '00100000-0000-0000-0000-000000000000'                              
 INNER JOIN LocationHierarchy l1 ON l1.LocationUId = l2.ParentId                             
   AND l1.RowStatusUId = '00100000-0000-0000-0000-000000000000'          
   and l1.Level=1          
   AND l1.ClientUId = @clientid                            
    WHERE                             
        clm.ChangeImpactUId = @changeimpactId                            
        AND clm.RowStatusUId = '00100000-0000-0000-0000-000000000000'                            
) AS Locations3Ids                            
                            
                            
-------------BPH1--------                            
SELECT '[' + STRING_AGG('"' + CONVERT(NVARCHAR(MAX), bp.BusinessProcessHierarchyUID) + '"', ',') + ']' AS businessProcessLevel1Ids                          
from CIBPHMap cib                            
Join BusinessProcessHierarchy bp ON cib.BusinessProcessHierarchyUId = bp.BusinessProcessHierarchyUId                            
AND bp.RowStatusUId ='00100000-0000-0000-0000-000000000000'                            
AND bp.ClientUId=@clientid                            
Where cib.ChangeImpactUId=@changeimpactId                            
 AND cib.RowStatusUId = '00100000-0000-0000-0000-000000000000'                            
 AND bp.Level=1                    
                             
-----------------BPH2--------------                            
SELECT '[' + STRING_AGG('"' + CONVERT(NVARCHAR(MAX), bp.BusinessProcessHierarchyUID) + '"', ',') + ']' AS businessProcessLevel2Ids                           
from CIBPHMap cib                            
Join BusinessProcessHierarchy bp ON cib.BusinessProcessHierarchyUId = bp.BusinessProcessHierarchyUId                            
AND bp.RowStatusUId ='00100000-0000-0000-0000-000000000000'                            
AND bp.ClientUId=@clientid              Where cib.ChangeImpactUId=@changeimpactId                            
 AND cib.RowStatusUId = '00100000-0000-0000-0000-000000000000'                            
 AND bp.Level=2                            
                            
 -------------------BPH3----------                            
SELECT '[' + STRING_AGG('"' + CONVERT(NVARCHAR(MAX), bp.BusinessProcessHierarchyUID) + '"', ',') + ']' AS businessProcessLevel3Ids                          
from CIBPHMap cib                            
Join BusinessProcessHierarchy bp ON cib.BusinessProcessHierarchyUId = bp.BusinessProcessHierarchyUId                            
AND bp.RowStatusUId ='00100000-0000-0000-0000-000000000000'                            
AND bp.ClientUId=@clientid                            
Where cib.ChangeImpactUId=@changeimpactId                            
 AND cib.RowStatusUId = '00100000-0000-0000-0000-000000000000'                            
 AND bp.Level=3                            
                           
                           
 ----------------------Notes-----------------                            
  --SELECT TRY_CAST(                              
  --             (select TOP 1 cnp.NotesDescription as notesDescription                         
  --    from CINotesMap cnp                           
  --          where cnp.changeimpactuid=@changeimpactId                           
  --AND  cnp.RowStatusUId='00100000-0000-0000-0000-000000000000'                            
  --order by cnp.ModifiedOn DESC                            
  --             ) AS VARCHAR(MAX)) AS notes;                          
                          
                         
               select TOP 1 cnp.NotesDescription as notes,                        
     ui.Name as modifiedBy,ISNULL(FORMAT(cnp.ModifiedOn, 'yyyy-MM-ddTHH:mm:ss.fffZ'), null) AS modifiedOn                         
      from CINotesMap cnp                          
  join UserInfo ui ON cnp.ModifiedBy=ui.UserInfoUId AND ui.RowStatusUId='00100000-0000-0000-0000-000000000000'                          
     where cnp.changeimpactuid=@changeimpactId                         
  AND  cnp.RowStatusUId='00100000-0000-0000-0000-000000000000'                          
  order by cnp.ModifiedOn DESC;                          
                   
                        
 ----------------------- Subcategories                   
                  
               
    SELECT                 
        CASE                 
            WHEN employeeExperience = 0 THEN 'No Impact'                
            WHEN employeeExperience = 1 THEN 'Very Low'                
            WHEN employeeExperience = 2 THEN 'Low'                
            WHEN employeeExperience = 3 THEN 'Medium'                
            WHEN employeeExperience = 4 THEN 'High'                
            WHEN employeeExperience = 5 THEN 'Very High'                
        END AS employeeExperience,                
        CASE                 
            WHEN leaderShip = 0 THEN 'No Impact'                
            WHEN leaderShip = 1 THEN 'Very Low'                
            WHEN leaderShip = 2 THEN 'Low'                
            WHEN leaderShip = 3 THEN 'Medium'                
            WHEN leaderShip = 4 THEN 'High'                
            WHEN leaderShip = 5 THEN 'Very High'                
        END AS leadership,                
        CASE                 
            WHEN cultureBehaviorChange = 0 THEN 'No Impact'                
            WHEN cultureBehaviorChange = 1 THEN 'Very Low'                
            WHEN cultureBehaviorChange = 2 THEN 'Low'                
            WHEN cultureBehaviorChange = 3 THEN 'Medium'                
            WHEN cultureBehaviorChange = 4 THEN 'High'                
            WHEN cultureBehaviorChange = 5 THEN 'Very High'                
        END AS cultureAndBehaviour,                
        CASE                 
            WHEN learningSkilling = 0 THEN 'No Impact'                
            WHEN learningSkilling = 1 THEN 'Very Low'                
            WHEN learningSkilling = 2 THEN 'Low'                
            WHEN learningSkilling = 3 THEN 'Medium'                
            WHEN learningSkilling = 4 THEN 'High'      
            WHEN learningSkilling = 5 THEN 'Very High'                
        END AS learningOrSkilling,                
        CASE                 
            WHEN IDE = 0 THEN 'No Impact'                
            WHEN IDE = 1 THEN 'Very Low'                
            WHEN IDE = 2 THEN 'Low'                
            WHEN IDE = 3 THEN 'Medium'                
            WHEN IDE = 4 THEN 'High'                
            WHEN IDE = 5 THEN 'Very High'                
        END AS IDE,                    
                    
                
        CASE       
            WHEN Governance = 0 THEN 'No Impact'                
            WHEN Governance = 1 THEN 'Very Low'                
        WHEN Governance = 2 THEN 'Low'                
            WHEN Governance = 3 THEN 'Medium'                
            WHEN Governance = 4 THEN 'High'                
            WHEN Governance = 5 THEN 'Very High'                
        END AS governance,                
        CASE                 
            WHEN OpModel = 0 THEN 'No Impact'                
            WHEN OpModel = 1 THEN 'Very Low'                
            WHEN OpModel = 2 THEN 'Low'                
            WHEN OpModel = 3 THEN 'Medium'           
            WHEN OpModel = 4 THEN 'High'                
            WHEN OpModel = 5 THEN 'Very High'                
        END AS opModel,                
        CASE                 
            WHEN OrgDesign = 0 THEN 'No Impact'                
            WHEN OrgDesign = 1 THEN 'Very Low'                
            WHEN OrgDesign = 2 THEN 'Low'                
            WHEN OrgDesign = 3 THEN 'Medium'                
            WHEN OrgDesign = 4 THEN 'High'                
            WHEN OrgDesign = 5 THEN 'Very High'                
        END AS orgDesign,                
        CASE                 
            WHEN processProcedures = 0 THEN 'No Impact'           
            WHEN processProcedures = 1 THEN 'Very Low'                
            WHEN processProcedures = 2 THEN 'Low'                
            WHEN processProcedures = 3 THEN 'Medium'                
            WHEN processProcedures = 4 THEN 'High'                
            WHEN processProcedures = 5 THEN 'Very High'                
        END AS processAndProcedures,                
        CASE                 
            WHEN Sustainability = 0 THEN 'No Impact'                
            WHEN Sustainability = 1 THEN 'Very Low'                
            WHEN Sustainability = 2 THEN 'Low'                
            WHEN Sustainability = 3 THEN 'Medium'                
            WHEN Sustainability = 4 THEN 'High'                
            WHEN Sustainability = 5 THEN 'Very High'                
        END AS sustainability,                
        CASE                 
            WHEN rolesResponsibilities = 0 THEN 'No Impact'                
            WHEN rolesResponsibilities = 1 THEN 'Very Low'                
            WHEN rolesResponsibilities = 2 THEN 'Low'                
            WHEN rolesResponsibilities = 3 THEN 'Medium'                
            WHEN rolesResponsibilities = 4 THEN 'High'                
            WHEN rolesResponsibilities = 5 THEN 'Very High'                
        END AS rolesAndResponsibilities,            
    CASE                 
            WHEN WorkingWays = 0 THEN 'No Impact'                
            WHEN WorkingWays = 1 THEN 'Very Low'                
            WHEN WorkingWays = 2 THEN 'Low'                
            WHEN WorkingWays = 3 THEN 'Medium'                
            WHEN WorkingWays = 4 THEN 'High'                
WHEN WorkingWays = 5 THEN 'Very High'                
        END AS waysOfWorking,               
                    
                 
        CASE                 
            WHEN DataAnalytics = 0 THEN 'No Impact'                
            WHEN DataAnalytics = 1 THEN 'Very Low'                
            WHEN DataAnalytics = 2 THEN 'Low'                
    WHEN DataAnalytics = 3 THEN 'Medium'                
            WHEN DataAnalytics = 4 THEN 'High'                
            WHEN DataAnalytics = 5 THEN 'Very High'                
        END AS dataAndAnalytics,                
        CASE                 
            WHEN insightsReporting = 0 THEN 'No Impact'                
            WHEN insightsReporting = 1 THEN 'Very Low'                
            WHEN insightsReporting = 2 THEN 'Low'                
            WHEN insightsReporting = 3 THEN 'Medium'                
            WHEN insightsReporting = 4 THEN 'High'                
            WHEN insightsReporting = 5 THEN 'Very High'                
        END AS insightsAndReporting,           
        CASE                 
            WHEN Security = 0 THEN 'No Impact'                
            WHEN Security = 1 THEN 'Very Low'                
            WHEN Security = 2 THEN 'Low'                
            WHEN Security = 3 THEN 'Medium'                
            WHEN Security = 4 THEN 'High'                
            WHEN Security = 5 THEN 'Very High'                
        END AS security,                
        CASE                 
            WHEN systemPlatform = 0 THEN 'No Impact'                
            WHEN systemPlatform = 1 THEN 'Very Low'                
            WHEN systemPlatform = 2 THEN 'Low'                
            WHEN systemPlatform = 3 THEN 'Medium'                
            WHEN systemPlatform = 4 THEN 'High'                
            WHEN systemPlatform = 5 THEN 'Very High'                
        END AS systemsAndPlatforms,                
        CASE                 
            WHEN toolsTemplate = 0 THEN 'No Impact'                
            WHEN toolsTemplate = 1 THEN 'Very Low'                
            WHEN toolsTemplate = 2 THEN 'Low'                
            WHEN toolsTemplate = 3 THEN 'Medium'                
            WHEN toolsTemplate = 4 THEN 'High'                
            WHEN toolsTemplate = 5 THEN 'Very High'                
        END AS toolsAndTemplates  ,          
  AIGeneratedFields          
               
FROM changeimpactsubcategoriesscores                 
WHERE changeimpactuid = @changeimpactId;                
                
   ---------ci intervention details--------------------            
   select DISTINCT i.interventionUId,i.Name from ciinterventionmap cii            
   join Intervention i on cii.interventionUid=i.interventionUId            
   where cii.changeimpactuid=@changeimpactId and cii.rowstatusuid='00100000-0000-0000-0000-000000000000'            
   and i.RowStatusUId='00100000-0000-0000-0000-000000000000'            
                               
    COMMIT;                       
    END TRY                           
    BEGIN CATCH                                 
        ROLLBACK TRANSACTION                              
 select (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) as error                               
    END CATCH;                              
                                
END;