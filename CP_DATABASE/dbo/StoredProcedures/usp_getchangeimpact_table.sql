/*  
EXEC usp_getchangeimpact_Table      
@id=N'9893F746-E428-4240-A671-208DEAA210F7',       
@level=N'PROJECT',        
@workstreamIds=N'',       
@level04Ids=N'',       
@location1Ids=N'',       
@location2Ids=N'',       
@location3Ids=N'',       
@businessProcessLevel1Ids=N'',      
@businessProcessLevel2Ids=N'',       
@businessProcessLevel3Ids=N''    
  
*/  
  
CREATE PROCEDURE [dbo].[usp_getchangeimpact_table]                                      
        (                                          
    @id NVARCHAR(200),                                          
    @level VARCHAR(10),                                              
    @level04Ids NVARCHAR(MAX),                                          
    @workstreamIds NVARCHAR(MAX),                                          
    @location1Ids NVARCHAR(MAX),                                          
    @location2Ids NVARCHAR(MAX),                                          
    @location3Ids NVARCHAR(MAX),                                          
    @businessProcessLevel1Ids NVARCHAR(MAX),                                          
    @businessProcessLevel2Ids NVARCHAR(MAX),                                          
    @businessProcessLevel3Ids NVARCHAR(MAX),                                          
    @restrictedUserUid UNIQUEIDENTIFIER = NULL         
      
)                                          
AS                                          
BEGIN                                     
                                  
DECLARE @Active NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'                                      
                                  
    DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);                                          
    IF @restrictedUserUid IS NOT NULL                                                    
        BEGIN                                          
        INSERT INTO @ProjectsWithAccess                                          
        SELECT                                          
            a.id                                          
        FROM                                          
            [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a                                          
    END                                          
                                          
                                          
    DECLARE @clientid UNIQUEIDENTIFIER                                          
                                          
    SELECT                                          
        @clientid = clientUID                                          
    FROM                                          
        Program P                                          
        INNER JOIN Project PR                                     
        ON P.ProgramUId = PR.ProgramUId                                
    WHERE P.RowStatusUId = @Active AND PR.RowStatusUId = @Active                           
 AND (                           
    ( @Level = 'PROJECT' AND PR.ProjectUId = @ID )                                          
        OR                                          
        ( @Level = 'PROGRAM' AND P.ProgramUId = @ID )                                                    
          )                                
                                          
    -- filter flags                                          
    DECLARE @workstreamFlag BIT = CASE WHEN LEN(@workstreamIds) > 0 THEN 1 ELSE 0 END;                                          
    DECLARE @level04Flag BIT = CASE WHEN LEN(@level04Ids) > 0 THEN 1 ELSE 0 END;                                          
DECLARE @businessProcessLevel1IdsFlag BIT = CASE WHEN LEN(@businessProcessLevel1Ids) > 0 THEN 1 ELSE 0 END;                                     
    DECLARE @businessProcessLevel2IdsFlag BIT = CASE WHEN LEN(@businessProcessLevel2Ids) > 0 THEN 1 ELSE 0 END;                                          
    DECLARE @businessProcessLevel3IdsFlag BIT = CASE WHEN LEN(@businessProcessLevel3Ids) > 0 THEN 1 ELSE 0 END;                                          
    DECLARE @location1IdsFlag BIT = CASE WHEN LEN(@location1Ids) > 0 THEN 1 ELSE 0 END;                                          
    DECLARE @location2IdsFlag BIT = CASE WHEN LEN(@location2Ids) > 0 THEN 1 ELSE 0 END;                                          
    DECLARE @location3IdsFlag BIT = CASE WHEN LEN(@location3Ids) > 0 THEN 1 ELSE 0 END;                                      
                   
                              
   SELECT   comci.ChangeImpactUId,                              
   COUNT(comci.ChangeImpactUId) noCommsPlanned                                
            into #noofcommplanned                                                       
        FROM                                  
                              Project Prj inner join ChangeImpact ci                                
                  ON prj.ProjectUId = ci.ProjectUId                                
                              inner join CommCIMap  comci on comci.RowStatusUId = @Active                                    
            AND ci.ChangeImpactUId=comci.ChangeImpactUId                                    
    WHERE                                    
        ci.RowStatusUId = @Active                                    
        AND prj.RowStatusUId = @Active                                  
    AND    (             ( @Level = 'PROJECT' AND prj.ProjectUId = @ID )                                   
               OR                 ( @Level = 'PROGRAM' AND prj.ProgramUId =@ID) )                         
      group by comci.ChangeImpactUId                                                              
                              
                                  
                                                 
                                 
                              
                 SELECT                           
     cnp.ChangeImpactUId ,                        
                cnp.NotesDescription AS notes,                        
                cnp.ModifiedBy AS modifiedBy,                        
                ISNULL(FORMAT(cnp.ModifiedOn, 'yyyy-MM-ddTHH:mm:ss.fff'), '') AS modifiedOn                        
          into #notes                        
            FROM                                  
                Project Prj                                 
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                                
                INNER JOIN CINotesMap cnp                                 
                    ON cnp.RowStatusUId = @Active                                    
                    AND cnp.ChangeImpactUId = ci.ChangeImpactUId                                 
            WHERE                                    
                ci.RowStatusUId = @Active                                   
                               
                AND prj.RowStatusUId = @Active                                  
                AND                                    
                (                                   
                    (@Level = 'PROJECT' AND ci.ProjectUId = @ID)                                   
                    OR                                                 
                    (@Level = 'PROGRAM' AND prj.ProgramUId = @ID)                                 
                )                                    
                                        
CREATE NONCLUSTERED INDEX IX_getci_noofcommp_CIID ON #noofcommplanned (ChangeImpactUId)    CREATE NONCLUSTERED INDEX IX_getci_notes_CIID ON #notes (ChangeImpactUId)                    
                              
    SELECT                                    
        ci.ChangeImpactUId,                                    
        ci.ChangeImpactId,                                    
        ci.ProjectUId,                                    
        prj.ProgramUId,                                    
        prj.Name AS projectName,                                    
    ci.title,                                    
        ci.StartDate AS startDate,                                    
        ci.ChangeSummary,                   
        ci.Creator,                                    
        ci.CurrentState,                                    
        ci.FutureState,                                    
        ci.owner,                                    
        ci.RiskLevel,                                    
        ci.RiskLikelihood,                                    
        ci.EndDate AS endDate,                                    
      ci.ProjectDependencies,                                    
            cp.noCommsPlanned as numCommsPlanned,             
   ci.ChangeImpactState,            
  ci.ChangeImpactStatus,            
                     
nt.notes,nt.modifiedBy,nt.modifiedOn ,                       
                  
        CASE                                                 WHEN                                              
                   (                                            
                       (ci.RiskLevel = 'Low' AND ( ci.RiskLikelihood = 'Low' OR ci.RiskLikelihood = 'Medium'))                                    
            OR                              
            (ci.RiskLevel = 'Medium' AND ci.RiskLikelihood = 'Low')                                              
                   ) THEN                                              
                       'Low'                                              
                   WHEN                                              
                   (                                              
                       (                                              
                           ci.RiskLevel = 'Low'                                    
            AND ci.RiskLikelihood = 'High'                                              
                       )                                    
            OR (                                              
                              ci.RiskLevel = 'Medium'                                    
            AND ci.RiskLikelihood = 'Medium'                                              
                          )                                    
            OR (                                              
                              ci.RiskLevel = 'High'                                    
            AND ci.RiskLikelihood = 'Low'                                            
                          )                                              
                   ) THEN                                              
                       'Medium'                                              
                   WHEN                                              
                   (                                              
                       (                                              
                           ci.RiskLevel = 'Medium'                                    
            AND ci.RiskLikelihood = 'High'                                              
                       )                                    
            OR (                                              
                              ci.RiskLevel = 'High'                                    
            AND (                                              
                                      ci.RiskLikelihood = 'Medium'                                    
          OR ci.RiskLikelihood = 'High'                                           
                                  )                                              
                          )                                              
) THEN                                              
                       'High'                                              
                   WHEN                                              
                   (                                              
                       ci.RiskLevel = 'TBD'                       
            OR ci.RiskLikelihood = 'TBD'                                              
      ) THEN                                              
                       'TBD'                                              
               END AS riskScore,                                    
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
               END AS degreeImpactPeople,                                    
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
               END AS degreeImpactProcess,                                    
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
               END AS degreeImpactTech   INTO #getci_cirecords                                  
    FROM                                    
               Project prj JOIN                                
        ChangeImpact AS ci                                    
      left join     #noofcommplanned  cp on cp.ChangeImpactUId = ci.ChangeImpactUId                          
   left join #notes nt on nt.ChangeImpactUId = ci.ChangeImpactUId                        
        ON prj.ProjectUId = ci.ProjectUId                     
    WHERE                                    
        ci.RowStatusUId = @Active                                    
        AND prj.RowStatusUId = @Active                                  
 AND    (( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                              
 OR                 ( @Level = 'PROGRAM' AND prj.ProgramUId =@ID))                     
                  
 select ChangeImpactUId, ChangeImpactId, ProjectUId, ProgramUId, projectName, title, startDate, ChangeSummary, Creator, CurrentState, FutureState, owner, RiskLevel, RiskLikelihood, endDate, ProjectDependencies, numCommsPlanned,                  
JSON_ARRAYAGG(JSON_OBJECT('name': notes,'modifiedBy': modifiedBy,'modifiedOn': modifiedOn)) AS notes ,                
      
                  
 riskScore, degreeImpactPeople, degreeImpactProcess, degreeImpactTech , ChangeImpactState, ChangeImpactStatus                 
 into #getci_cirecords_json                  
 from #getci_cirecords                  
 group by ChangeImpactUId, ChangeImpactId, ProjectUId, ProgramUId, projectName, title, startDate, ChangeSummary, Creator, CurrentState, FutureState, owner, RiskLevel, RiskLikelihood, endDate, ProjectDependencies, numCommsPlanned,                  
 riskScore, degreeImpactPeople, degreeImpactProcess, degreeImpactTech, ChangeImpactState, ChangeImpactStatus                  
                  
                  
                  
                                  
SELECT                                    
        ci.ChangeImpactUId,                                  
        STRING_AGG(CONVERT(VARCHAR(MAX), cl4.Level04UId), ',') AS l4s,                          
           
   STRING_AGG(CONVERT(VARCHAR(MAX), lv.LevelUId) + ' | "' + CONVERT(VARCHAR(MAX), CASE WHEN lv.Level = 3 THEN lv.Name END) + '"',', ') AS subBusinessAreas        
                                    
 into #getci_subbusinessarea                                
 FROM   Project Prj                   
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                        
        INNER JOIN CILevel04Map cl4 ON ci.ChangeImpactUID = cl4.ChangeImpactUID                                    
    AND cl4.Rowstatusuid = @Active                                    
        INNER JOIN Level04Level03Map AS l4l3 ON cl4.Level04UId=l4l3.Level04UId                                    
            AND l4l3.RowstatusUId=@Active                                    
        INNER JOIN LevelHierarchy AS lv ON lv.LevelUId=l4l3.Level03UId AND                                  
            lv.RowstatusUId=@Active                                   
                                      
   WHERE                     
   (                                        
    ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                                        
        OR                                        
       ( @Level = 'PROGRAM' AND prj.ProgramUId =@ID)                                                  
          )                                 
                        
 GROUP BY ci.changeimpactuid                           
        
        
 SELECT                                    
        ci.ChangeImpactUId,          
   STRING_AGG(CONVERT(VARCHAR(MAX), lc.LevelUId) + ' | "' + CONVERT(VARCHAR(MAX), CASE WHEN lc.Level = 2 THEN lc.Name END) + '"',', ') AS businessAreas        
              
                                    
 into #getci_subbusinessarea2              
        
          
 FROM   Project Prj                   
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                        
        INNER JOIN CILevel04Map cl4 ON ci.ChangeImpactUID = cl4.ChangeImpactUID                                    
    AND cl4.Rowstatusuid = @Active                                    
        INNER JOIN Level04Level03Map AS l4l3 ON cl4.Level04UId=l4l3.Level04UId                                    
            AND l4l3.RowstatusUId=@Active                                    
        INNER JOIN LevelHierarchy AS lv ON lv.LevelUId=l4l3.Level03UId AND                                  
            lv.RowstatusUId=@Active             
  INNER JOIN LevelHierarchy AS lc ON lc.LevelUId=lv.parentid AND                                  
            lv.RowstatusUId=@Active            
 WHERE                     
   (                                        
    ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                                        
        OR                                        
       ( @Level = 'PROGRAM' AND prj.ProgramUId =@ID)                                                  
          )           
  GROUP BY ci.changeimpactuid          
        
        
      
          
        
  SELECT                                    
        ci.ChangeImpactUId,                                  
       
 STRING_AGG(CONVERT(VARCHAR(MAX), ld.LevelUId) + ' | "' + CONVERT(VARCHAR(MAX), CASE WHEN ld.Level = 1 THEN ld.Name END) + '"',', ') AS organizations        
             
           
  into #getci_subbusinessarea3           
  from        
 Project Prj                   
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                        
        INNER JOIN CILevel04Map cl4 ON ci.ChangeImpactUID = cl4.ChangeImpactUID                                    
    AND cl4.Rowstatusuid = @Active                                    
        INNER JOIN Level04Level03Map AS l4l3 ON cl4.Level04UId=l4l3.Level04UId             
            AND l4l3.RowstatusUId=@Active                                    
        INNER JOIN LevelHierarchy AS lv ON lv.LevelUId=l4l3.Level03UId AND                                  
            lv.RowstatusUId=@Active             
  INNER JOIN LevelHierarchy AS lc ON lc.LevelUId=lv.parentid AND                                  
            lv.RowstatusUId=@Active            
     INNER JOIN LevelHierarchy AS ld ON ld.LevelUId=lc.parentid AND                                  
            ld.RowstatusUId=@Active           
 WHERE                     
   (                                        
    ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                                        
        OR                                        
       ( @Level = 'PROGRAM' AND prj.ProgramUId =@ID)                                                  
          )                                
  GROUP BY ci.changeimpactuid                       
                                  
                              
    SELECT                                    
        shg.ChangeImpactUId AS change_impact_id,                                    
                        
  STRING_AGG(CONVERT(VARCHAR(MAX), shg.[Name]), ',') as [Name]                          
INTO #getci_stakeholderspositive                                  
    FROM                                    
        (                                    
                                    
SELECT                                    
DISTINCT                                    
            ci4.ChangeImpactUId,                                    
            sgn4.Name AS Name                                    
                                     
        FROM                                  
           Project Prj                                 
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                                 
            JOIN CILevel04Map AS ci4                                    
            ON ci.ChangeImpactUId = ci4.ChangeImpactUId                                    
            JOIN ProjectLevel04Map pl4                                    
            ON pl4.Level04UId = ci4.Level04UId                                    
                AND pl4.ProjectUId = ci.ProjectUId                                    
          JOIN level04 sgn4                                    
            ON sgn4.Level04UId = pl4.Level04UId                                    
                AND pl4.RowStatusUId = @Active                        
                AND sgn4.RowStatusUId = @Active                                    
        WHERE ci4.PerceptionOfChange = 'Positive'                                    
            AND ci4.RowStatusUId = @Active                                    
   AND (                           
    ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                                          
        OR                                          
        ( @Level = 'PROGRAM' AND PRJ.ProgramUId = @ID )                                                    
          )                                 
) AS shg                                    
   GROUP BY shg.ChangeImpactUId                                  
                                    
    SELECT                                    
        shg.ChangeImpactUId AS change_impact_id,                                    
                       
  STRING_AGG(CONVERT(VARCHAR(MAX), shg.[Name]), ',')  AS [Name]                   
  INTO #getci_stakeholdersnegative              
    FROM                                    
        (    SELECT                                    
            DISTINCT                            
            ci4.ChangeImpactUId,                                    
            sgn4.Name                                    
        FROM                                    
          Project Prj                                 
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                                  
            JOIN CILevel04Map AS ci4                                    
            ON ci.ChangeImpactUId = ci4.ChangeImpactUId                                    
            JOIN ProjectLevel04Map pl4       
            ON pl4.Level04UId = ci4.Level04UId                      
                AND pl4.ProjectUId = ci.ProjectUId                                    
            JOIN level04 sgn4                                    
            ON sgn4.Level04UId = pl4.Level04UId                                    
                AND pl4.RowStatusUId = @Active                                    
                AND sgn4.RowStatusUId = @Active                                    
        WHERE ci4.PerceptionOfChange = 'Negative'                                    
            AND ci4.RowStatusUId = @Active                                  
    AND (                           
    ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                                          
        OR                                          
        ( @Level = 'PROGRAM' AND PRJ.ProgramUId = @ID )                                                    
          )                                          
     ) AS shg                                    
    GROUP BY shg.ChangeImpactUId                            
                   
                  
                                  
                              
    SELECT                                    
        shg.ChangeImpactUId AS change_impact_id,                                    
                          
     STRING_AGG(CONVERT(VARCHAR(MAX), shg.[Name]), ',') as [Name]                  
 INTO #getci_stakeholdersnetural                                  
    FROM                                    
        (    SELECT                                    
            DISTINCT                                    
    ci4.ChangeImpactUId,                                    
            sgn4.Name                                    
        FROM                                    
            Project Prj                                 
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                                  
            JOIN CILevel04Map AS ci4                                  
            ON ci.ChangeImpactUId = ci4.ChangeImpactUId                                    
            JOIN ProjectLevel04Map pl4                                    
            ON pl4.Level04UId = ci4.Level04UId                                    
         AND pl4.ProjectUId = ci.ProjectUId                                    
            JOIN level04 sgn4                                    
            ON sgn4.Level04UId = pl4.Level04UId                                    
                AND pl4.RowStatusUId = @Active                                    
                AND sgn4.RowStatusUId = @Active                                    
        WHERE ci4.PerceptionOfChange = 'Neutral'                                    
          AND ci4.RowStatusUId = @Active                                   
   AND (                           
    ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                                          
        OR                                          
        ( @Level = 'PROGRAM' AND PRJ.ProgramUId = @ID )                                                    
          )                                   
) AS shg                                    
    GROUP BY shg.ChangeImpactUId                                  
                                      
                                  
    SELECT                                    
        shg.ChangeImpactUId AS change_impact_id,                                    
                         
  STRING_AGG(CONVERT(VARCHAR(MAX), shg.[Name]), ',') as [Name]                  
  INTO #getci_stakeholderstbd                                  
    FROM                                    
        (    SELECT                                    
            DISTINCT                                    
            ci4.ChangeImpactUId,                                 
            sgn4.Name                                    
        FROM                                    
            Project Prj                                 
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                                   
            JOIN CILevel04Map AS ci4                                    
            ON ci.ChangeImpactUId = ci4.ChangeImpactUId                                    
        JOIN ProjectLevel04Map pl4                                    
            ON pl4.Level04UId = ci4.Level04UId                                    
      AND pl4.ProjectUId = ci.ProjectUId                                    
            JOIN level04 sgn4                                    
            ON sgn4.Level04UId = pl4.Level04UId                                    
                AND pl4.RowStatusUId = @Active                                    
                AND sgn4.RowStatusUId = @Active                                    
        WHERE ci4.PerceptionOfChange = 'TBD'                                    
            AND ci4.RowStatusUId = @Active                                    
   AND (                           
    ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                                          
        OR                                          
        ( @Level = 'PROGRAM' AND PRJ.ProgramUId = @ID )                                           
          )                                  
) AS shg                                    
    GROUP BY shg.ChangeImpactUId                                  
                                  
                                      
  SELECT                                    
        deps.ChangeImpactUId,                                    
        STRING_AGG(CONVERT(NVARCHAR(max), deps.dependency),';' ) AS projectDependencies                                    
  INTO #getci_projectdependencies                                  
    FROM                                    
        (                                    
    SELECT                                    
            DISTINCT                                    
            ChangeImpactUId,                                    
            p.ProjectUId,                                    
            p.name AS dependency                                    
        FROM  project AS p                                   
   
            INNER JOIN ChangeImpact AS ci                    
            ON p.projectuid IN (SELECT                                    
                    d.value AS projectuid                                    
                FROM                                  
                    string_split(replace(ci.ProjectDependencies,' ',''),';') AS d)                                    
                AND p.rowstatusuid=@Active                                    
     AND    (             ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                                    
  OR                 ( @Level = 'PROGRAM' AND p.ProgramUId=@ID)                             )                                
) AS deps                                    
    GROUP BY ChangeImpactUId                                  
                                    
                                  
                                    
    SELECT                                
    ciws.ChangeImpactUId AS change_impact_id,                                
    STRING_AGG(CAST(ws.WorkStreamName AS NVARCHAR(MAX)), '|') AS workstream_name                                
 into #getci_workstreams                              
FROM                                
    CIWorkstreamMap AS ciws             
   JOIN ProjectWorkStreamMap AS ws ON ws.ProjectWorkStreamMapUId = ciws.WorkstreamUId                                
        AND ciws.RowStatusUId = @Active                                
WHERE ws.RowStatusUId = @Active                                
    AND (                                
        (LEN(@workstreamIds) > 0 AND ws.ProjectWorkstreamMapUId IN (                                
            SELECT                                
        value AS ProjectWorkstreamMapUId                                
    FROM                                
        STRING_SPLIT(@workstreamIds, ',')                                
        ))                                
    OR (LEN(@workstreamIds) = 0)                                
    )                                
GROUP BY ciws.ChangeImpactUId                    
            
            
--intervention             
SELECT            
    cit.changeImpactUid AS changeimpactuid,            
 (            
        SELECT            
            i.interventionUid AS interventionUid,             
            i.Name AS interventionName            
        FROM CIInterventionMap cit_inner            
        JOIN Intervention i ON cit_inner.interventionUid = i.interventionUid            
        WHERE cit_inner.changeImpactUid = cit.changeImpactUid
        AND cit_inner.rowStatusUid=@Active            
        FOR JSON PATH            
    ) AS assignedInterventions            
INTO #getci_interventions            
FROM CIInterventionMap cit            
JOIN Intervention i ON cit.interventionUid = i.interventionUid            
JOIN ChangeImpact ci ON ci.ChangeImpactUId = cit.changeImpactUid            
JOIN Project prj ON prj.projectuid = ci.projectuid            
WHERE             
    (            
        (@Level = 'PROJECT' AND ci.ProjectUId = @ID)            
        OR (@Level = 'PROGRAM' AND prj.ProgramUId = @ID)            
    )            
    AND (            
        @restrictedUserUid IS NULL            
        OR (@restrictedUserUid IS NOT NULL             
            AND ci.ProjectUId IN (SELECT id FROM @ProjectsWithAccess)            
        )            
    )            
    AND ci.RowStatusUId = @Active            
    AND cit.RowStatusUId = @Active            
GROUP BY cit.changeImpactUid;            
            
                              
                                
                              
                                 
                              
        SELECT                                
    string_agg(CONVERT(NVARCHAR(max), bph.Name), '|') AS Name,                                
    ci.ChangeImpactUId                                
 INTO #getci_bph1                              
FROM                                
   Project Prj                                 
      JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                               
    JOIN CIBPHMap cibph ON cibph.ChangeImpactUId = ci.ChangeImpactUId                                
        AND cibph.RowstatusUId = @Active                                
    JOIN BusinessProcessHierarchy bph ON bph.BusinessProcessHierarchyUId = cibph.BusinessProcessHierarchyUId                                
        AND bph.RowstatusUId = @Active                                
        AND bph.Level = 1                                
WHERE (                                
    (LEN(@businessProcessLevel1Ids) > 0 AND cibph.BusinessProcessHierarchyUId IN (                                
        SELECT                                
        value AS BusinessProcessHierarchyUId                                
    FROM                                
        STRING_SPLIT(@businessProcessLevel1Ids, ',')                          
    ))                                
    OR (LEN(@businessProcessLevel1Ids) = 0)                                
)                              
 AND (                           
    ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                                          
        OR                                          
        ( @Level = 'PROGRAM' AND PRJ.ProgramUId = @ID )                                                    
          )                                  
        
GROUP BY ci.changeimpactuid                                
                              
                     
                               
        SELECT                                
    string_agg(CONVERT(NVARCHAR(max), bph.Name), '|') AS Name,                                
    ci.ChangeImpactUId                                
 INTO #getci_bph2                              
FROM                                
    Project Prj                                 
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                                
    JOIN CIBPHMap cibph ON cibph.ChangeImpactUId = ci.ChangeImpactUId                                
        AND cibph.RowstatusUId = @Active                                
    JOIN BusinessProcessHierarchy bph ON bph.BusinessProcessHierarchyUId = cibph.BusinessProcessHierarchyUId                                
        AND bph.RowstatusUId = @Active                                
        AND bph.Level = 2                                
WHERE (                                
    (LEN(@businessProcessLevel2Ids) > 0 AND cibph.BusinessProcessHierarchyUId IN (                                
        SELECT                                
        value AS BusinessProcessHierarchyUId                                
    FROM                                
        STRING_SPLIT(@businessProcessLevel2Ids, ',')                                
    ))                                
    OR (LEN(@businessProcessLevel2Ids) = 0)                                
)                            
 AND (                           
    ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                              
        OR                                          
        ( @Level = 'PROGRAM' AND PRJ.ProgramUId = @ID )                                                    
          )                           
GROUP BY ci.changeimpactuid                                
                              
                  
                              
                                 
        SELECT                                
    string_agg(CONVERT(NVARCHAR(max), bph.Name), '|') AS Name,                                
    ci.ChangeImpactUId                                
 INTO #getci_bph3                              
FROM                          
 Project Prj                                 
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                               
    JOIN CIBPHMap cibph ON cibph.ChangeImpactUId = ci.ChangeImpactUId                                
        AND cibph.RowstatusUId = @Active                         
    JOIN BusinessProcessHierarchy bph ON bph.BusinessProcessHierarchyUId = cibph.BusinessProcessHierarchyUId                                
        AND bph.RowstatusUId = @Active                               
  AND ci.RowStatusUId = @Active                              
        AND bph.Level = 3                                
WHERE (                                
    (LEN(@businessProcessLevel3Ids) > 0 AND cibph.BusinessProcessHierarchyUId IN (                                
        SELECT                                
        value AS BusinessProcessHierarchyUId                                
    FROM                                
        STRING_SPLIT(@businessProcessLevel3Ids, ',')                                
    ))                                
    OR (LEN(@businessProcessLevel3Ids) = 0)                                
)                            
 AND (                           
    ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                                          
        OR                                          
        ( @Level = 'PROGRAM' AND PRJ.ProgramUId = @ID )                              
          )                           
GROUP BY ci.changeimpactuid                                
                              
                              
                              
                              
 SELECT                              
 STRING_AGG(CONVERT(VARCHAR(MAX), loc1.LocationLevel1), ' | ') AS LocationLevel1,                 
                              
 loc1.ChangeImpactUId                             
 INTO #getci_location1                            
FROM                              
    (    SELECT                              
        DISTINCT                              
        case when l3.level=1 then l3.name end as LocationLevel1,                              
        ci.ChangeImpactUId                              
    FROM                              
       Project Prj                               
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                              
    JOIN CILocationMap ciloc ON ci.ChangeImpactUId = ciloc.ChangeImpactUId                              
        INNER hash JOIN LocationHierarchy l3 ON l3.LocationUId = ciloc.Location1UId                            
                          
  and l3.level=1                         
WHERE ciloc.RowStatusUId = @Active                              
    AND l3.RowStatusUId = @Active                             
 AND ci.RowStatusUId = @Active                          
 and EXISTS (        
    SELECT 1 FROM ChangeImpact ci WHERE ci.ChangeImpactUId = ciloc.ChangeImpactUId)        
 AND                                        
        (                                                  
                  (               
                      @Level = 'PROJECT'                                        
            AND ci.ProjectUId = @ID                                                  
                  )                           
      OR                                        
        ( @Level = 'PROGRAM' AND  PRJ.ProgramUId = @ID)                         
                                                            
  )                                    
AND (                    
                      @restrictedUserUid IS NULL                                        
            OR (                                                  
       @restrictedUserUid IS NOT NULL                                        
            AND ci.ProjectUId IN (                                                  
                                                 SELECT                                        
                id                                        
            FROM                                        
                @ProjectsWithAccess                                                  
                            )                                                  
                   ) )                                  
                                          
    AND                               
    ((LEN(@location1Ids) > 0 AND l3.LocationUId IN (                              
        SELECT                              
            value AS location1                              
        FROM                              
            STRING_SPLIT(@location1Ids, ',')                              
    ))                              
        OR (LEN(@location1Ids) = 0)                              
)) AS loc1                              
GROUP BY loc1.ChangeImpactUId                           
                              
                              
                                
   SELECT                              
 STRING_AGG(CONVERT(VARCHAR(MAX), loc2.LocationLevel2), ' | ') AS LocationLevel2,                 
                           
    loc2.ChangeImpactUId                              
 into #getci_location2                            
FROM                              
    (    SELECT                              
        DISTINCT                              
        case when l3.level=2 then l3.name end as LocationLevel2,                             
        ci.ChangeImpactUId                              
    FROM                              
        Project Prj                               
              inner JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                             
    inner JOIN CILocationMap ciloc ON ci.ChangeImpactUId = ciloc.ChangeImpactUId                              
          INNER hash JOIN LocationHierarchy l3 ON l3.LocationUId = ciloc.Location2UId                            
                  
  and l3.level=2          
                           
WHERE ciloc.RowStatusUId = @Active                              
    AND l3.RowStatusUId = @Active                              
 AND ci.RowStatusUId = @Active               
 and EXISTS (        
    SELECT 1 FROM ChangeImpact ci WHERE ci.ChangeImpactUId = ciloc.ChangeImpactUId)        
 AND                                        
        (                                                  
                  (                                        
                      @Level = 'PROJECT'                                        
            AND ci.ProjectUId = @ID                                                  
                  )                           
      OR                                        
        ( @Level = 'PROGRAM' AND  PRJ.ProgramUId = @ID )                        
  )                        
                                                 
            AND (                                                  
                      @restrictedUserUid IS NULL                                        
            OR (                                                  
       @restrictedUserUid IS NOT NULL                             
            AND ci.ProjectUId IN (                                                  
                                                 SELECT                                        
                id                                        
            FROM                                        
                @ProjectsWithAccess                                                  
                       )          
                         )                                                  
                  )                          
    AND                             
    ((LEN(@location2Ids) > 0 AND l3.LocationUId IN (                              
        SELECT                     
            value AS location2                              
        FROM                              
            STRING_SPLIT(@location2Ids, ',')                              
    ))                              
        OR (LEN(@location2Ids) = 0)                              
)) AS loc2                              
GROUP BY loc2.ChangeImpactUId                                               
                              
                  
                                  
                              
                                 
                              
    SELECT                              
 STRING_AGG(CONVERT(VARCHAR(MAX), loc3.LocationLevel3), ' | ') AS LocationLevel3,                 
                             
    loc3.ChangeImpactUId                              
 into #getci_location3                            
FROM                              
    (    SELECT                              
        DISTINCT                              
        case when l2.level=3 then l2.name end as LocationLevel3,                             
        ci.ChangeImpactUId                              
    FROM                              
        Project Prj                               
                JOIN ChangeImpact ci ON prj.ProjectUId = ci.ProjectUId                             
   inner JOIN CILocationMap ciloc ON ci.ChangeImpactUId = ciloc.ChangeImpactUId                              
   inner hash JOIN LocationHierarchy l2 ON l2.LocationUId = ciloc.Location3UId              
 and l2.level=3        
                            
WHERE ciloc.RowStatusUId = @Active                              
    AND l2.RowStatusUId = @Active                              
 AND ci.RowStatusUId = @Active                
  and EXISTS (        
    SELECT 1 FROM ChangeImpact ci WHERE ci.ChangeImpactUId = ciloc.ChangeImpactUId)        
 AND                                        
        (                                                  
                  (      
                      @Level = 'PROJECT'                                        
            AND ci.ProjectUId = @ID                                                  
                  )                           
      OR                                        
        ( @Level = 'PROGRAM' AND  PRJ.ProgramUId = @ID )                        
  )                        
                                                 
            AND (                                                  
                      @restrictedUserUid IS NULL                                        
            OR (                                                  
       @restrictedUserUid IS NOT NULL                                        
            AND ci.ProjectUId IN (                                                  
                                                 SELECT                                        
                id                                        
            FROM                                        
                @ProjectsWithAccess                                                  
                       )                                                  
                         )                                          
                  )                          
    AND                             
    ((LEN(@location2Ids) > 0 AND l2.LocationUId IN (                              
        SELECT                              
            value AS location3                              
        FROM                              
            STRING_SPLIT(@location2Ids, ',')                              
    ))                              
        OR (LEN(@location2Ids) = 0)                              
)) AS loc3                              
GROUP BY loc3.ChangeImpactUId                                
                          
                              
                               
CREATE NONCLUSTERED INDEX IX_getci_workstreams_ChangeImpactUId                              
ON #getci_workstreams (change_impact_id)                              
                               
CREATE NONCLUSTERED INDEX IX_getci_bph1_ChangeImpactUId                              
ON #getci_bph1 (ChangeImpactUId)                              
                               
CREATE NONCLUSTERED INDEX IX_getci_bph2_ChangeImpactUId                              
ON #getci_bph2 (ChangeImpactUId)                              
                               
CREATE NONCLUSTERED INDEX IX_getci_bph3_ChangeImpactUId                              
ON #getci_bph3 (ChangeImpactUId)                              
                               
CREATE NONCLUSTERED INDEX IX_getci_location1_ChangeImpactUId                              
ON #getci_location1 (ChangeImpactUId)                              
                               
CREATE NONCLUSTERED INDEX IX_getci_location2_ChangeImpactUId                              
ON #getci_location2 (ChangeImpactUId)                              
                  
CREATE NONCLUSTERED INDEX IX_getci_location3_ChangeImpactUId                              
ON #getci_location3 (ChangeImpactUId)                          
                  
CREATE NONCLUSTERED INDEX IX_#getci_cirecords_json_ChangeImpactUId                              
ON #getci_cirecords_json (ChangeImpactUId)               
        
CREATE NONCLUSTERED INDEX IX_##getci_subbusinessarea2_ChangeImpactUId                              
ON #getci_subbusinessarea2 (ChangeImpactUId)          
        
CREATE NONCLUSTERED INDEX IX_##getci_subbusinessarea3_ChangeImpactUId                              
ON #getci_subbusinessarea3 (ChangeImpactUId)          
        
CREATE NONCLUSTERED INDEX IX_##getci_subbusinessarea_ChangeImpactUId                              
ON #getci_subbusinessarea (ChangeImpactUId)          
        
CREATE NONCLUSTERED INDEX IX_###getci_location1_ChangeImpactUId                              
ON #getci_location1 (ChangeImpactUId)         
        
CREATE NONCLUSTERED INDEX IX_###getci_location2_ChangeImpactUId                              
ON #getci_location2 (ChangeImpactUId)         
        
CREATE NONCLUSTERED INDEX IX_###getci_location3_ChangeImpactUId                              
ON #getci_location3 (ChangeImpactUId)         
                
                
                  
                
                
                              
SELECT                                          
            ci.ChangeImpactUId AS id,                                          
            'CI-' + CONCAT(REPLICATE('0', 4 - LEN(ci.ChangeImpactId)), ci.ChangeImpactId) AS changeimpactId,                                          
            ci.title,                                          
            FORMAT(ci.startDate, 'yyyy-MM-ddTHH:mm:ss.fffZ') as startDate,                                          
           ISNULL(JSON_QUERY(shg.Name), '[]') AS level04Groups,                 
  JSON_QUERY(COALESCE(NULLIF(shg.PersonaName, ''), NULL)) AS PersonaName,                
                               
    pocN.Name AS perceptionOfChangeNegative,                                          
            pocP.Name AS perceptionOfChangePositive,                                          
            pocNt.Name AS perceptionOfChangeNeutral,                                          
            pocTb.Name AS perceptionOfChangeTbd,                   
   JSON_QUERY(COALESCE(ci.notes, JSON_ARRAY())) AS notes,           
             --    ci.notes AS notes,        
                              
            [dbo].[fn_numofstakeholder_v2] (ci.ChangeImpactUId) AS numStakeholders,                                          
            ci.numCommsPlanned,                                          
  ISNULL(wrkstrm.workstream_name, NULL) AS workstreams,                                          
            ISNULL(loc1.LocationLevel1, '') AS location1,                            
            ISNULL(loc2.LocationLevel2, '') AS location2,                                          
            ISNULL(loc3.LocationLevel3, '') AS location3,                                          
            ci.riskScore,                                          
            ci.ChangeSummary AS summary,                                          
            ci.CurrentState AS currentState,                                    
            ci.FutureState AS futureState,                        
            ci.owner,                                          
            ci.RiskLevel AS riskLevel,                                          
            ci.RiskLikelihood AS riskLikelihood,                                          
            FORMAT(ci.endDate, 'yyyy-MM-ddTHH:mm:ss.fffZ') as endDate,                                  
            pdc.projectDependencies AS projectDependencies,                                          
            ci.degreeImpactPeople AS degreeOfImpactPeople,                               
cis.CultureBehaviorChange AS CultureBehavior,                                    
            cis.EmployeeExperience AS EmployeeExperience,                                    
            cis.IDE AS InclusioAndDiversity,                                    
            cis.Leadership AS Leadership,                                    
            cis.LearningSkilling AS LearningSkilling,                                   
        ci.degreeImpactProcess AS degreeOfImpactProcess,                                   
cis.Governance AS Governance,                                    
            cis.OpModel AS OperationalModel,                                    
            cis.OrgDesign AS OrgDesign,                                    
            cis.ProcessProcedures AS ProcessProcedures,                                    
            cis.RolesResponsibilities AS RolesResponsibilities,                                    
            cis.Sustainability AS Sustainability,                                    
            cis.WorkingWays AS WaysOfWorking,                                  
            ci.degreeImpactTech AS degreeOfImpactTechnology,              
   ci.ChangeImpactState As changeImpactState,            
   ci.ChangeImpactStatus As changeImpactStatus,            
cis.DataAnalytics AS DataAnalytics,                                    
            cis.InsightsReporting AS InsightsReporting,                                    
            cis.Security AS Security,                                    
            cis.SystemPlatform AS SystemPlatform,                                    
            cis.ToolsTemplate AS ToolsTemplate,                                             
            b1.Name AS processLevel1,                                          
            b2.Name AS processLevel2,                                          
            b3.Name AS processLevel3,                                          
            ci.creator,                       
           organizations AS level01,                                          
           businessAreas AS level02,                                          
            subBusinessAreas AS level03,                    
                                                   
            ci.ProjectUId AS projectId,                                          
            ci.projectName,            
   cit.assignedInterventions            
      
        FROM                                       
#getci_cirecords_json AS ci                                          
            INNER JOIN #getci_subbusinessarea AS l123                                          
            ON l123.ChangeImpactUId = ci.ChangeImpactUId               
   inner JOIN #getci_subbusinessarea2 AS l1232                                        
            ON l1232.ChangeImpactUId = ci.ChangeImpactUId          
   inner JOIN #getci_subbusinessarea3 AS l1233                                        
            ON l1233.ChangeImpactUId = ci.ChangeImpactUId        
   LEFT JOIN #getci_interventions AS cit              
   on cit.ChangeImpactUId=ci.ChangeImpactUId            
   LEFT OUTER JOIN ChangeImpactSubCategoriesScores AS cis                  
   ON ci.ChangeImpactUId = cis.ChangeImpactUId                              
and cis.rowstatusuid=@Active                                  
            LEFT JOIN dbo.fn_getci_stakeholders_v1(@level04Ids) AS shg ON shg.ChangeImpactUId=ci.ChangeImpactUId                 
                
      LEFT JOIN #getci_stakeholderspositive AS pocP                                          
 ON pocP.change_impact_id = ci.ChangeImpactUId                                                
LEFT JOIN #getci_stakeholdersnegative pocN                                          
            ON pocN.change_impact_id = ci.ChangeImpactUId                                                      
LEFT JOIN #getci_stakeholdersnetural pocNt                                          
            ON pocNt.change_impact_id = ci.ChangeImpactUId                                                      
LEFT JOIN #getci_stakeholderstbd pocTb                                          
            ON pocTb.change_impact_id = ci.ChangeImpactUId                                  
  LEFT JOIN #getci_projectdependencies AS pdc ON                                           
    pdc.changeimpactuid=ci.ChangeImpactUId                                 
LEFT JOIN #getci_workstreams wrkstrm ON wrkstrm.change_impact_id = ci.ChangeImpactUId                                          
            LEFT JOIN #getci_bph1 b1 ON b1.ChangeImpactUId = ci.ChangeImpactUId                                          
            LEFT JOIN #getci_bph2 b2 ON b2.ChangeImpactUId = ci.ChangeImpactUId                                          
   LEFT JOIN #getci_bph3 b3 ON b3.ChangeImpactUId = ci.ChangeImpactUId                                          
            LEFT JOIN #getci_location1 loc1 ON loc1.ChangeImpactUId = ci.ChangeImpactUId                                          
            LEFT JOIN #getci_location2 loc2 ON loc2.ChangeImpactUId = ci.ChangeImpactUId                                          
            LEFT JOIN #getci_location3 loc3 ON loc3.ChangeImpactUId = ci.ChangeImpactUId                                          
        WHERE                                          
        (                                                    
                  (                                                    
@Level = 'PROJECT'                                         
            AND ci.ProjectUId = @ID                                                    
                  )                                          
            OR (                                                    
                       @Level = 'PROGRAM'                                          
            AND ci.ProgramUId = @ID                                                    
                     )                                                    
              )                                         
            AND (                                                    
                      @restrictedUserUid IS NULL                                          
            OR (                                                    
       @restrictedUserUid IS NOT NULL                              
            AND ci.ProjectUId IN (                                                    
                                                 SELECT                                          
                id                                          
            FROM                                          
                @ProjectsWithAccess                                                    
    )                                                    
                         )                                                    
                  )                                          
            AND                                          
            (                                          
                @level04Flag = 0                                          
            OR (@level04Flag = 1 AND shg.Name IS NOT NULL)                                          
            )                                          
          AND (                                          
                @workstreamFlag = 0                         
            OR (@workstreamFlag = 1 AND wrkstrm.workstream_name IS NOT NULL)                                          
            )                                          
            AND (                         
                @businessProcessLevel1IdsFlag = 0                                          
            OR (@businessProcessLevel1IdsFlag = 1 AND b1.Name IS NOT NULL)                                          
            )                                          
            AND (                                          
                @businessProcessLevel2IdsFlag = 0                         
            OR (@businessProcessLevel2IdsFlag = 1 AND b2.Name IS NOT NULL)                                          
            )                                          
            AND (                                          
                @businessProcessLevel3IdsFlag = 0                                          
            OR (@businessProcessLevel3IdsFlag = 1 AND b3.Name IS NOT NULL)                                          
            )                                          
            AND (                                          
                @location1IdsFlag = 0                                          
          OR (@location1IdsFlag = 1 AND loc1.LocationLevel1 IS NOT NULL)                                          
            )                                          
            AND (                                          
                @location2IdsFlag = 0                                          
            OR (@location2IdsFlag = 1 AND loc2.LocationLevel2 IS NOT NULL)                                          
            )                                          
            AND (                                          
                @location3IdsFlag = 0                                          
            OR (@location3IdsFlag = 1 AND loc3.LocationLevel3 IS NOT NULL)                                          
            )                                
ORDER BY ci.ChangeImpactId DESC ;                                  
                              
      
        
    SELECT                                          
    CIModificationMapId AS id,                                          
            CIModificationMapUId AS modificationId,                                          
      ChangeImpactUId AS changeImpactId,                                          
            ModificationDesc AS description,                                          
            Reaction AS reaction,                                          
            ISNULL(ParentId, NULL) AS parentId,                                          
            FORMAT(CreatedOn, 'yyyy-MM-ddTHH:mm:ss.fffZ') AS createdOn,                                          
            CreatedBy AS createdBy             
         
        FROM                                          
            CIModificationMap                               
  WHERE RowStatusUId = @Active                                         
            AND ChangeImpactUid IN (                                                  
                                                    SELECT                                          
                ci.ChangeImpactUId                                          
            FROM                                
                #getci_cirecords ci                                          
            WHERE (                                       
                  (                                                    
                      @Level = 'PROJECT'                                          
                AND ci.ProjectUId = @ID                                                    
                  )                                          
                OR (                                                    
                         @Level = 'PROGRAM'                                          
                AND ci.ProgramUId = @ID                                                    
                     )                                
        )                                          
                AND (                           
    @restrictedUserUid IS NULL                                          
                OR (                                                    
                             @restrictedUserUid IS NOT NULL                                          
                AND ci.ProjectUId IN (                                                    
                                                 SELECT                                          
                    id                                          
            FROM                                          
                    @ProjectsWithAccess                                                    
                                                   )                                                    
                         )                                                    
                  )                                                  
                                                )                 
                        
                      
DROP TABLE #getci_cirecords                              
DROP TABLE #getci_subbusinessarea              
DROP TABLE #getci_subbusinessarea2           
DROP TABLE #getci_subbusinessarea3           
DROP TABLE #getci_stakeholderspositive                              
DROP TABLE #getci_stakeholdersnegative                              
DROP TABLE #getci_stakeholdersnetural                              
DROP TABLE #getci_stakeholderstbd                              
DROP TABLE #getci_projectdependencies                       
DROP TABLE #getci_cirecords_json                   
                               
                                
DROP TABLE #getci_location3                                
DROP TABLE #getci_location2                              
DROP TABLE #getci_location1                              
DROP TABLE #getci_bph3               
DROP TABLE #getci_bph1                              
DROP TABLE #getci_bph2                              
DROP TABLE #getci_workstreams                              
DROP TABLE #noofcommplanned                       
DROP TABLE #notes                    
      
                     
END;