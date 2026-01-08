/*
EXEC usp_getshgbyperception_Table @id="9893F746-E428-4240-A671-208DEAA210F7",@level=PROJECT    
,@workstreams='',@bph1='' ,@bph2='' ,@bph3='' ,@stakeholders='' ,@location1 =''  ,@location2 ='' ,@location3=''  ,@level1=''    
,@level2='' ,@level3=''  

EXEC usp_getshgbyperception_v3 @id="9893F746-E428-4240-A671-208DEAA210F7",@level=PROJECT    
,@workstreams='',@bph1='' ,@bph2='' ,@bph3='' ,@stakeholders='' ,@location1 =''  ,@location2 ='' ,@location3=''  ,@level1=''    
,@level2='' ,@level3=''  
*/


CREATE PROCEDURE [dbo].[usp_getshgbyperception_table]                
    @id NVARCHAR(MAX),                
    @level NVARCHAR(MAX),                
    @workstreams NVARCHAR(MAX),                
    @stakeholders NVARCHAR(MAX),                
    @location1 NVARCHAR(MAX),                
    @location2 NVARCHAR(MAX),                
    @location3 NVARCHAR(MAX),                
    @bph1 NVARCHAR(MAX),                
    @bph2 NVARCHAR(MAX),                
    @bph3 NVARCHAR(MAX),                
    @level1 NVARCHAR(MAX),                
    @level2 NVARCHAR(MAX),                
    @level3 NVARCHAR(MAX),                
    @restrictedUserUid UNIQUEIDENTIFIER = NULL                
AS                
BEGIN            
DECLARE @Active NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'        
    DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);                
    IF @restrictedUserUid IS NOT NULL                
    BEGIN                
        INSERT INTO @ProjectsWithAccess                
      SELECT a.id                
        FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a                
    END                
                
    DECLARE @workstreamFlag BIT = CASE                
                                      WHEN LEN(@workstreams) > 0 THEN                
                                          1                
                                      ELSE                
                                          0                
                                  END;                
    DECLARE @level04Flag BIT = CASE                
                                   WHEN LEN(@stakeholders) > 0 THEN                
                                       1                
                                   ELSE                
                                       0                
                               END;                
    DECLARE @businessProcessLevel1IdsFlag BIT = CASE                
                                                    WHEN LEN(@bph1) > 0 THEN         
                                                        1                
                                                    ELSE                
                                                        0              
                                                END;                
    DECLARE @businessProcessLevel2IdsFlag BIT = CASE                
     WHEN LEN(@bph2) > 0 THEN                
                                                        1                
                                                    ELSE                
                                              0                
                                                END;                
    DECLARE @businessProcessLevel3IdsFlag BIT = CASE                
                                                    WHEN LEN(@bph3) > 0 THEN                
                                                        1                
                                                    ELSE                
                                                        0                
                                                END;                
    DECLARE @location1IdsFlag BIT = CASE                
                                        WHEN LEN(@location1) > 0 THEN                
                                            1                
                                        ELSE                
                                            0                
                                    END;                
    DECLARE @location2IdsFlag BIT = CASE                
                                        WHEN LEN(@location2) > 0 THEN                
                                            1                
                                        ELSE                
                                            0                
                                    END;                
    DECLARE @location3IdsFlag BIT = CASE                
                                        WHEN LEN(@location3) > 0 THEN                
                                            1                
                                        ELSE                
                                            0                
                                    END;                
    DECLARE @level01IdFlag BIT = CASE                
                                     WHEN LEN(@level1) > 0 then                
                                         1                
                                     ELSE                
                                         0                
                                 END;                
                
    DECLARE @level02IdFlag BIT = CASE                
                                     WHEN LEN(@level2) > 0 then                
                                         1                
                                     ELSE                
                                         0         
                                 END;                
                
    DECLARE @level03IdFlag BIT = CASE                
                                     WHEN LEN(@level3) > 0 then                
                                         1                
                                     ELSE                
                                         0                
                                 END;        
          
                   
         
 SELECT          
     prm.ProgramUId,          
  prj.ProjectUId,          
  cilmap.ChangeImpactUId,          
  cilmap.Level04UId,           
  l4.Name as level04Name,          
  plm.EstimateNoOfEmployees as EstimateNoOfEmployees,          
  CASE             
            WHEN plm.EstimateNoOfEmployees = '[1-10]' THEN 1            
            WHEN plm.EstimateNoOfEmployees = '[11-50]' THEN 2            
            WHEN plm.EstimateNoOfEmployees = '[51-100]' THEN 3            
            WHEN plm.EstimateNoOfEmployees = '[101-500]' THEN 4          
   WHEN plm.EstimateNoOfEmployees = 'TBD' THEN 4          
            WHEN plm.EstimateNoOfEmployees = '[501-2000]' THEN 5            
            WHEN plm.EstimateNoOfEmployees = '[2001-5000]' THEN 6            
            WHEN plm.EstimateNoOfEmployees = '5001+' THEN 7            
            ELSE 0             
        END AS MultiplicationFactor,          
  CASE cilmap.PerceptionOfChange            
            WHEN 'Negative' THEN -1            
            WHEN 'Neutral' THEN 0            
            WHEN 'Positive' THEN 1 END as  PerceptionOfChange,          
  (CASE            WHEN plm.EstimateNoOfEmployees = '[1-10]' THEN 1            
        WHEN plm.EstimateNoOfEmployees = '[11-50]' THEN 2            
        WHEN plm.EstimateNoOfEmployees = '[51-100]' THEN 3            
        WHEN plm.EstimateNoOfEmployees = '[101-500]' THEN 4          
  WHEN plm.EstimateNoOfEmployees = 'TBD' THEN 4          
        WHEN plm.EstimateNoOfEmployees = '[501-2000]' THEN 5            
        WHEN plm.EstimateNoOfEmployees = '[2001-5000]' THEN 6            
        WHEN plm.EstimateNoOfEmployees = '5001+' THEN 7            
        ELSE 0        END) *      (CASE cilmap.PerceptionOfChange                  
  WHEN 'Negative' THEN -1           WHEN 'Neutral' THEN 0           WHEN 'Positive' THEN 1           ELSE NULL      END) AS WeightedScore,          
  l3.LevelUId as Level03UId,          
  l3.Name as level03Name,          
  l2.LevelUId as Level02UId,          
  l2.Name as level02Name,          
  l1.LevelUId as Level01UId,          
  l1.Name as level01Name          
  INTO #alllevels_cishg_data        
 FROM           
 ChangeImpact  ci          
   INNER JOIN  Project  prj           
    on prj.ProjectUId = ci.ProjectUId          
     AND prj.RowStatusUId = @Active       
     AND ci.ChangeImpactStatus != 'Descoped'          
   INNER JOIN Program  prm           
    on prm.ProgramUId = prj.ProgramUId           
     AND prm.RowStatusUId = @Active            
            INNER JOIN CILevel04Map  cilmap            
                on ci.ChangeImpactUId = cilmap.ChangeImpactUId          
     AND cilmap.RowStatusUId = @Active            
     AND ci.RowStatusUId = @Active           
     AND cilmap.PerceptionOfChange != 'TBD'          
            INNER JOIN ProjectLevel04Map  plm            
                on plm.Level04UId = cilmap.Level04UId            
                   and ci.ProjectUId = plm.ProjectUId           
       AND plm.RowStatusUId = @Active           
   INNER JOIN level04 l4          
    on l4.Level04UId = plm.Level04UId          
     AND l4.RowStatusUId = @Active           
            INNER JOIN level04level03map l4l3            
                on l4l3.level04uid = plm.level04uid            
                   AND l4l3.RowStatusUId = @Active            
            INNER JOIN LevelHierarchy l3            
                on l3.LevelUId = l4l3.level03uid            
                   AND l3.RowStatusUId = @Active            
   INNER JOIN LevelHierarchy l2            
    on l2.leveluid = l3.parentid           
     AND l2.RowStatusUId = @Active            
   INNER JOIN LevelHierarchy l1            
    on l1.LevelUId = l2.parentid            
     AND l1.RowStatusUId = @Active         
  and l3.level=3 and l2.level=2 and l1.level=1    
         
  WHERE (             ( @Level = 'PROJECT' AND ci.ProjectUId = @ID )                  
  OR                 ( @Level = 'PROGRAM' AND prm.ProgramUId =@ID)  )  AND ci.RowStatusUId= @Active        
         
      
    SELECT          
        DISTINCT          
        l4.Name,          
        ci.ChangeImpactUId          
  INTO #getci_stakeholders        
    FROM          
        ChangeImpact ci          
        JOIN CILevel04Map cl4 ON cl4.ChangeImpactUId = ci.ChangeImpactUId          
            AND cl4.RowStatusUId = @Active          
        JOIN ProjectLevel04Map pl4 ON pl4.Level04UId = cl4.Level04UId          
            AND pl4.ProjectUId = ci.ProjectUId          
            AND pl4.RowStatusUId = @Active          
        JOIN Level04 l4 ON l4.Level04UId = pl4.Level04UId          
            AND l4.RowStatusUId = @Active          
    WHERE (          
    (LEN(@stakeholders) > 0 AND l4.Level04UId IN (          
        SELECT          
            value AS Level04UId          
        FROM          
            STRING_SPLIT(@stakeholders, ',')          
    ))          
        OR (LEN(@stakeholders) = 0)   AND ci.RowStatusUId = @Active      
        
)         
      
        
        SELECT          
    ciws.ChangeImpactUId AS change_impact_id,          
    STRING_AGG(CAST(ws.WorkStreamName AS NVARCHAR(MAX)), '|') AS workstream_name          
 INTO #getci_workstreams        
FROM          
    CIWorkstreamMap AS ciws          
    JOIN ProjectWorkStreamMap AS ws ON ws.ProjectWorkStreamMapUId = ciws.WorkstreamUId          
        AND ciws.RowStatusUId = @Active          
WHERE ws.RowStatusUId = @Active          
    AND (          
        (LEN(@workstreams) > 0 AND ws.ProjectWorkstreamMapUId IN (          
            SELECT          
        value AS ProjectWorkstreamMapUId          
    FROM          
        STRING_SPLIT(@workstreams, ',')          
        ))          
    OR (LEN(@workstreams) = 0)       
       
) GROUP BY ciws.ChangeImpactUId;          
         
        
        SELECT          
    string_agg(CONVERT(NVARCHAR(max), bph.Name), '|') AS Name,          
    ci.ChangeImpactUId          
 INTO #getci_bph1        
FROM          
    ChangeImpact ci          
    JOIN CIBPHMap cibph ON cibph.ChangeImpactUId = ci.ChangeImpactUId          
        AND cibph.RowstatusUId = @Active AND  ci.RowStatusUId = @Active        
    JOIN BusinessProcessHierarchy bph ON bph.BusinessProcessHierarchyUId = cibph.BusinessProcessHierarchyUId          
        AND bph.RowstatusUId = @Active          
        AND bph.Level = 1          
WHERE (          
    (LEN(@bph1) > 0 AND cibph.BusinessProcessHierarchyUId IN (          
        SELECT          
        value AS BusinessProcessHierarchyUId          
    FROM          
        STRING_SPLIT(@bph1, ',')          
    ))          
    OR (LEN(@bph1) = 0)          
)  GROUP BY ci.ChangeImpactUId         
        
      
      
      
        SELECT        
    string_agg(CONVERT(NVARCHAR(max), bph.Name), '|') AS Name,        
    ci.ChangeImpactUId        
 INTO #getci_bph2      
FROM        
    ChangeImpact ci        
    JOIN CIBPHMap cibph ON cibph.ChangeImpactUId = ci.ChangeImpactUId        
        AND cibph.RowstatusUId = @Active AND ci.RowStatusUId = @Active       
    JOIN BusinessProcessHierarchy bph ON bph.BusinessProcessHierarchyUId = cibph.BusinessProcessHierarchyUId        
        AND bph.RowstatusUId = @Active        
        AND bph.Level = 2        
WHERE (        
    (LEN(@bph2) > 0 AND cibph.BusinessProcessHierarchyUId IN (        
        SELECT        
        value AS BusinessProcessHierarchyUId        
    FROM        
        STRING_SPLIT(@bph2, ',')        
    ))        
    OR (LEN(@bph2) = 0)        
)        
GROUP BY ci.changeimpactuid        
        
      
       
        SELECT        
    string_agg(CONVERT(NVARCHAR(max), bph.Name), '|') AS Name,        
    ci.ChangeImpactUId        
 INTO #getci_bph3      
FROM        
    ChangeImpact ci        
    JOIN CIBPHMap cibph ON cibph.ChangeImpactUId = ci.ChangeImpactUId        
        AND cibph.RowstatusUId = @Active  AND ci.RowStatusUId = @Active       
    JOIN BusinessProcessHierarchy bph ON bph.BusinessProcessHierarchyUId = cibph.BusinessProcessHierarchyUId        
        AND bph.RowstatusUId = @Active        
        AND bph.Level = 3        
WHERE (        
    (LEN(@bph3) > 0 AND cibph.BusinessProcessHierarchyUId IN (        
        SELECT        
        value AS BusinessProcessHierarchyUId        
    FROM        
        STRING_SPLIT(@bph3, ',')        
    ))        
    OR (LEN(@bph3) = 0)        
)        
GROUP BY ci.changeimpactuid        
       
       
      
    SELECT        
    string_agg(CAST(loc1.LocationLevel1 AS NVARCHAR(MAX)), '|') AS LocationLevel1,        
    loc1.ChangeImpactUId       
 INTO #getci_location1      
FROM        
    (    SELECT        
        DISTINCT        
        case when l1.level=1 then l1.name end as LocationLevel1,        
        ci.ChangeImpactUId        
    FROM        
        ChangeImpact ci        
    JOIN CILocationMap ciloc ON ci.ChangeImpactUId = ciloc.ChangeImpactUId        
  INNER JOIN LocationHierarchy l3 ON l3.LocationUId = ciloc.Location3UId                          
  INNER JOIN LocationHierarchy l2 ON l2.LocationUId = l3.parentid                          
  INNER JOIN LocationHierarchy l1 ON l1.LocationUId = l2.parentid                          
  and l1.level=1         
WHERE ciloc.RowStatusUId = @Active        
    AND l1.RowStatusUId = @Active  AND ci.RowStatusUId = @Active       
    AND         
    ((LEN(@location1) > 0 AND l1.LocationUId IN (        
        SELECT        
            value AS location1        
        FROM        
            STRING_SPLIT(@location1, ',')        
    ))        
        OR (LEN(@location1) = 0)        
)) AS loc1        
GROUP BY loc1.ChangeImpactUId        
      
        
        
    SELECT        
    string_agg(CAST(loc2.LocationLevel2 AS NVARCHAR(MAX)), '|') AS LocationLevel2,        
    loc2.ChangeImpactUId  INTO #getci_location2      
FROM        
    (    SELECT        
        DISTINCT        
        case when l2.level=2 then l2.name end as LocationLevel2,        
        ci.ChangeImpactUId        
    FROM        
        ChangeImpact ci        
    JOIN CILocationMap ciloc ON ci.ChangeImpactUId = ciloc.ChangeImpactUId        
       INNER JOIN LocationHierarchy l3 ON l3.LocationUId = ciloc.Location3UId                          
        INNER JOIN LocationHierarchy l2 ON l2.LocationUId = l3.parentid            
  and l2.level=2     
        AND l3.RowStatusUId = @Active  AND ci.RowStatusUId = @Active       
WHERE ciloc.RowStatusUId = @Active        
    AND l2.RowStatusUId = @Active        
    AND         
    ((LEN(@location2) > 0 AND l2.LocationUId IN (        
        SELECT        
            value AS location2        
        FROM        
            STRING_SPLIT(@location2, ',')        
    ))        
        OR (LEN(@location2) = 0)        
)) AS loc2        
GROUP BY loc2.ChangeImpactUId        
        
       
        
    SELECT        
    string_agg(CAST(loc3.LocationLevel3 AS NVARCHAR(MAX)), '|') AS LocationLevel3,        
    loc3.ChangeImpactUId      
 INTO #getci_location3      
FROM        
 (    SELECT                            
        DISTINCT                            
        case when l3.level=3 then l3.name end as LocationLevel3,                           
        ci.ChangeImpactUId                            
    FROM       
    ChangeImpact ci        
    JOIN CILocationMap ciloc ON ci.ChangeImpactUId = ciloc.ChangeImpactUId        
    JOIN LocationHierarchy l3 ON l3.LocationUId = ciloc.Location3UId            
      and l3.level=3      
        AND l3.RowStatusUId = @Active        
WHERE ciloc.RowStatusUId = @Active        
    AND l3.RowStatusUId = @Active  AND ci.RowStatusUId = @Active       
    AND (        
        (LEN(@location3) > 0 AND l3.LocationUId IN (        
            SELECT        
        value AS location3        
    FROM        
        STRING_SPLIT(@location3, ',')        
        ))        
    OR LEN(@location3) = 0        
    )) AS loc3         
GROUP BY loc3.ChangeImpactUId        
      
CREATE NONCLUSTERED INDEX IX_alllevels_cishg_dataVW_Level1234      
ON #alllevels_cishg_data (Level04UId,Level01UId,Level02UId,Level03UId)      
INCLUDE ([ChangeImpactUId])      
      
CREATE NONCLUSTERED INDEX IX_getci_stakeholders_ChangeImpactUId      
ON #getci_stakeholders (ChangeImpactUId)      
      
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
    CREATE TABLE #tempTableResult                
    (                
        level INT,                
        id UNIQUEIDENTIFIER,                
        name NVARCHAR(250),                
        neutralCount INT,                
        negativeCount INT,                
        positiveCount INT                
    );                
                
        
                    
    BEGIN                
        /******************level03 data**********************/                
        INSERT INTO #tempTableResult                
        (                
            level,                
            id,                
            name,                
            neutralCount,                
            negativeCount,                
            positiveCount                
        )                
        SELECT 3 as level,                
               sub.Level03UId,                
               sub.Level03Name,                
               COUNT(   CASE                
                            WHEN overallPerception = 0 THEN                
                                1                
                        END                
                    ) AS neutralCount,                
               COUNT(   CASE                
                            WHEN overallPerception < 0 THEN                
                                1                
                        END                
        ) AS negativeCount,                
               COUNT(   CASE                
 WHEN overallPerception > 0 THEN                
                                1                
                        END                
                    ) AS positiveCount                
        from                
        (                
            SELECT vw.ChangeImpactUId,                
                   vw.Level03UId as Level03UId,                
      vw.level03Name as level03Name,                
                   CAST(SUM(vw.WeightedScore) AS FLOAT) / SUM(vw.MultiplicationFactor) as overallPerception                
            FROM #alllevels_cishg_data vw                
                LEFT JOIN #getci_stakeholders AS shg                
                    ON shg.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_workstreams wrkstrm                
                    ON wrkstrm.change_impact_id = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph1 b1                
                    ON b1.ChangeImpactUId = vw.ChangeImpactUId                
 LEFT JOIN #getci_bph2 b2                
                    ON b2.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph3 b3                
                    ON b3.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location1 loc1                
                    ON loc1.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location2 loc2                
                    ON loc2.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location3 loc3                
   ON loc3.ChangeImpactUId = vw.ChangeImpactUId                
            WHERE             
    CASE             
                WHEN @level = 'PROJECT' THEN vw.ProjectUId             
                ELSE vw.ProgramUId             
             END = @id            
                  AND (                
                          (                
        @level04Flag = 0                
                              AND @level01IdFlag = 0                
                              AND @level02IdFlag = 0                
                              AND @level03IdFlag = 0                
                          )          
        OR (              
                                 @level04Flag = 1              
                                     AND vw.Level04UId IN (              
                                                          SELECT value FROM STRING_SPLIT(@stakeholders, ',')              
                                                      )              
                             )           
                          OR (                
                                 @level01IdFlag = 1                
                                 AND vw.Level01UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level1, ',')                
                                                      )                
                             )                
                          OR (                
                                 @level02IdFlag = 1                
                                 AND vw.Level02UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level2, ',')                
                                                      )                
                             )                
                          OR (                
                                 @level03IdFlag = 1                
                                 AND vw.Level03UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level3, ',')                
                                                      )                
                             )                
                      )                
                  AND (                
                          @workstreamFlag = 0                
                          OR (                
                                 @workstreamFlag = 1                
                          AND wrkstrm.workstream_name IS NOT NULL                
                             )                
                      )                
      AND (              
        (                
        @businessProcessLevel1IdsFlag = 0                
                              AND @businessProcessLevel2IdsFlag = 0                
                              AND @businessProcessLevel3IdsFlag = 0                
                          )                
                          OR (                
                                 (                
                                     @businessProcessLevel1IdsFlag = 1                
                                      AND b1.Name IS NOT NULL               
                                 )                
                                 OR (                
                                        @businessProcessLevel2IdsFlag = 1                
                                       AND b2.Name IS NOT NULL                 
                                    )                
                                 OR (              
                                        @businessProcessLevel3IdsFlag = 1                
          AND b3.Name IS NOT NULL                
                                    )                
                             )                
                    
      )               
                  AND (                
                          (                
                              @location1IdsFlag = 0                
                              AND @location2IdsFlag = 0                
                              AND @location3IdsFlag = 0                
                          )                
                          OR (                
                                 (                
                  @location1IdsFlag = 1                
                      AND loc1.LocationLevel1 IS NOT NULL                
                                )                
                                 OR (                
                                        @location2IdsFlag = 1                
                                        AND loc2.LocationLevel2 IS NOT NULL                
                                    )                
                                 OR (                
                                        @location3IdsFlag = 1                
                        AND loc3.LocationLevel3 IS NOT NULL                
                                    )                
                             )                
                      )                
                  AND (                
                          @restrictedUserUid IS NULL                
                          OR (                
                                 @restrictedUserUid IS NOT NULL                
                                 AND vw.ProjectUId IN (                
                                                          SELECT id FROM @ProjectsWithAccess                
                                                      )                
                             )                
                      )                
            group by level03uid,                
                     level03Name,                
                     vw.ChangeImpactUId                
        ) sub                
        group by Level03UId,                
                 Level03Name                
        UNION ALL                
        /******************level02 data**********************/                
        SELECT 2 as level,                
               sub.Level02UId,                
               sub.Level02Name,                
               COUNT(   CASE                
                            WHEN overallPerception = 0 THEN                
                                1                
                        END                
                    ) AS neutralCount,                
               COUNT(   CASE                
                            WHEN overallPerception < 0 THEN                
                                1                
                        END                
                    ) AS negativeCount,                
               COUNT(   CASE                
                            WHEN overallPerception > 0 THEN                
                                1                
                        END                
                    ) AS positiveCount                
        from                
        (                
            SELECT vw.ChangeImpactUId,                
                   vw.Level02UId as Level02UId,                
                   vw.level02Name as level02Name,                
                   CAST(SUM(vw.WeightedScore) AS FLOAT) / SUM(vw.MultiplicationFactor) as overallPerception                
          FROM #alllevels_cishg_data vw                
                LEFT JOIN #getci_stakeholders AS shg                
                    ON shg.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_workstreams wrkstrm                
                    ON wrkstrm.change_impact_id = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph1 b1                
                    ON b1.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph2 b2                
                    ON b2.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph3 b3                
                    ON b3.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location1 loc1                
                    ON loc1.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location2 loc2                
                    ON loc2.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location3 loc3                
                    ON loc3.ChangeImpactUId = vw.ChangeImpactUId                
            WHERE             
    CASE             
            WHEN @level = 'PROJECT' THEN vw.ProjectUId             
                ELSE vw.ProgramUId             
             END = @id            
                  AND (                
                          (                
                              @level04Flag = 0                
                              AND @level01IdFlag = 0                
                              AND @level02IdFlag = 0                
                              AND @level03IdFlag = 0                
                          )              
        OR (              
                                 @level04Flag = 1              
                                     AND vw.Level04UId IN (              
                                                          SELECT value FROM STRING_SPLIT(@stakeholders, ',')              
                                                      )              
                             )           
                          OR (                
                                 @level01IdFlag = 1                
                                 AND vw.Level01UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level1, ',')                
                                                      )                
                             )                
                          OR (                
                                 @level02IdFlag = 1                
                                 AND vw.Level02UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level2, ',')                
                                                      )                
                             )                
                          OR (                
                                 @level03IdFlag = 1                
                        AND vw.Level03UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level3, ',')                
                                                      )                
                             )                
                      )                
                  AND (                
                          @workstreamFlag = 0                
                          OR (                
                                 @workstreamFlag = 1                
                                 AND wrkstrm.workstream_name IS NOT NULL                
                             )                
                      )                
                  AND (              
        (                
                              @businessProcessLevel1IdsFlag = 0                
                              AND @businessProcessLevel2IdsFlag = 0                
                              AND @businessProcessLevel3IdsFlag = 0                
                          )                
                          OR (                
                                 (                
                                     @businessProcessLevel1IdsFlag = 1                
                                      AND b1.Name IS NOT NULL               
                                 )                
                                 OR (                
                                        @businessProcessLevel2IdsFlag = 1                
                                       AND b2.Name IS NOT NULL                 
                                    )                
                                 OR (                
                                        @businessProcessLevel3IdsFlag = 1                
          AND b3.Name IS NOT NULL                
                                    )                
                             )                
                    
      )              
                  AND (                
                          (                
                              @location1IdsFlag = 0                
                              AND @location2IdsFlag = 0                
                              AND @location3IdsFlag = 0                
                          )                
                          OR (                
                                 (                
                                     @location1IdsFlag = 1                
                                     AND loc1.LocationLevel1 IS NOT NULL                
                                 )                
           OR (                
                                        @location2IdsFlag = 1                
                                        AND loc2.LocationLevel2 IS NOT NULL                
                                    )                
                                 OR (                
           @location3IdsFlag = 1                
                                        AND loc3.LocationLevel3 IS NOT NULL                
                                    )                
                             )                
                      )                
                  AND (                
                          @restrictedUserUid IS NULL                
                          OR (                
                                 @restrictedUserUid IS NOT NULL                
                                 AND vw.ProjectUId IN (                
                                                          SELECT id FROM @ProjectsWithAccess                
                                                      )                
                             )                
                      )                
            group by level02uid,                
                     level02Name,                
                     vw.ChangeImpactUId                
        ) sub                
        group by Level02UId,                
                 Level02Name                
        UNION ALL                
        /******************level01 data**********************/                
SELECT 1 as level,                
               sub.Level01UId,                
               sub.Level01Name,                
               COUNT(   CASE                
                            WHEN overallPerception = 0 THEN                
                                1                
                        END                
                    ) AS neutralCount,                
               COUNT(   CASE                
                            WHEN overallPerception < 0 THEN                
                                1                
                        END                
                    ) AS negativeCount,                
               COUNT(   CASE                
                            WHEN overallPerception > 0 THEN                
                                1                
                        END                
                    ) AS positiveCount                
        from                
        (                
            SELECT vw.ChangeImpactUId,                
                   vw.Level01UId as Level01UId,                
                   vw.level01Name as level01Name,                
           CAST(SUM(vw.WeightedScore) AS FLOAT) / SUM(vw.MultiplicationFactor) as overallPerception                
            FROM #alllevels_cishg_data vw                
                LEFT JOIN #getci_stakeholders AS shg                
                    ON shg.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_workstreams wrkstrm                
                    ON wrkstrm.change_impact_id = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph1 b1                
                    ON b1.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph2 b2                
                    ON b2.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph3 b3                
                    ON b3.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location1 loc1                
                    ON loc1.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location2 loc2                
                ON loc2.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location3 loc3                
                    ON loc3.ChangeImpactUId = vw.ChangeImpactUId                
            WHERE             
   CASE             
                WHEN @level = 'PROJECT' THEN vw.ProjectUId             
                ELSE vw.ProgramUId             
             END = @id            
                  AND (                
                          (                
                              @level04Flag = 0                
                              AND @level01IdFlag = 0                
                              AND @level02IdFlag = 0                
                              AND @level03IdFlag = 0                
                          )            
        OR (              
                                 @level04Flag = 1              
                                     AND vw.Level04UId IN (              
                                                          SELECT value FROM STRING_SPLIT(@stakeholders, ',')              
                                                      )              
                             )           
                          OR (                
                                 @level01IdFlag = 1                
                                 AND vw.Level01UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level1, ',')                
                                                      )                
               )                
                          OR (                
                                 @level02IdFlag = 1                
                                 AND vw.Level02UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level2, ',')                
                                                      )                
                             )                
                          OR (                
                                 @level03IdFlag = 1                
                                 AND vw.Level03UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level3, ',')                
                                                      )                
                             )                
                      )                
                  AND (                
                         @workstreamFlag = 0                
                          OR (                
                                 @workstreamFlag = 1                
                                 AND wrkstrm.workstream_name IS NOT NULL                
                          )                
                      )                
                  AND (              
        (                
                              @businessProcessLevel1IdsFlag = 0                
                              AND @businessProcessLevel2IdsFlag = 0                
                             AND @businessProcessLevel3IdsFlag = 0                
                          )                
                          OR (                
                                 (                
                                     @businessProcessLevel1IdsFlag = 1                
                                      AND b1.Name IS NOT NULL               
                                 )                
                                 OR (                
                                        @businessProcessLevel2IdsFlag = 1                
                                       AND b2.Name IS NOT NULL                 
                                    )                
                                 OR (                
                                        @businessProcessLevel3IdsFlag = 1                
          AND b3.Name IS NOT NULL                
                                    )                
                             )                
                    
      )              
          AND (                
                          (                
                              @location1IdsFlag = 0                
                              AND @location2IdsFlag = 0                
                              AND @location3IdsFlag = 0                
                          )                
                OR (                
                                 (                
                                     @location1IdsFlag = 1                
                                     AND loc1.LocationLevel1 IS NOT NULL                
                                 )                
                                 OR (                
                                        @location2IdsFlag = 1                
                                        AND loc2.LocationLevel2 IS NOT NULL         
                                    )                
                                 OR (                
                                        @location3IdsFlag = 1                
                                        AND loc3.LocationLevel3 IS NOT NULL                
                                    )                
                             )                
                      )                
                  AND (                
                          @restrictedUserUid IS NULL                
                          OR (                
                                 @restrictedUserUid IS NOT NULL                
                                 AND vw.ProjectUId IN (                
                                                          SELECT id FROM @ProjectsWithAccess                
                                                      )                
                             )                
                      )                
            group by level01uid,                
                     level01Name,                
                     vw.ChangeImpactUId                
        ) sub                
        group by Level01UId,                
                 Level01Name                
                
    END                
    IF (@level = 'PROJECT')                
    BEGIN                
        /******************level04 data**********************/               
        INSERT INTO #tempTableResult                
        (                
            level,                
            id,                
            name,                
            neutralCount,                
            negativeCount,                
            positiveCount                
        )                
        SELECT 4 as level,                
               sub.Level04UId,                
               sub.Level04Name,                
               COUNT(   CASE                
                            WHEN overallPerception = 0 THEN                
                                1                
                        END                
                    ) AS neutralCount,                
               COUNT(   CASE                
                            WHEN overallPerception < 0 THEN                
                                1                
                        END                
                    ) AS negativeCount,                
               COUNT(   CASE                
                            WHEN overallPerception > 0 THEN                
                                1                
                        END                
                    ) AS positiveCount                
        from                
        (                
            SELECT vw.ChangeImpactUId,                
                   vw.Level04UId as Level04UId,                
                   vw.level04Name as level04Name,                
                   CAST(SUM(vw.WeightedScore) AS FLOAT) / SUM(vw.MultiplicationFactor) as overallPerception                
            FROM #alllevels_cishg_data vw                
                LEFT JOIN #getci_workstreams wrkstrm                
                    ON wrkstrm.change_impact_id = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph1 b1                
            ON b1.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph2 b2                
                    ON b2.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_bph3 b3                
                    ON b3.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location1 loc1                
                    ON loc1.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location2 loc2                
                    ON loc2.ChangeImpactUId = vw.ChangeImpactUId                
                LEFT JOIN #getci_location3 loc3                
                    ON loc3.ChangeImpactUId = vw.ChangeImpactUId                
            WHERE vw.ProjectUId = @id                
                  AND (                
                          (                
                              @level04Flag = 0                
                              AND @level01IdFlag = 0                
               AND @level02IdFlag = 0                
                              AND @level03IdFlag = 0                
                          )                
                          OR (                
                                 @level04Flag = 1                
           AND vw.Level04UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@stakeholders, ',')                
                                                      )                
                             )                
                          OR (                
                                 @level01IdFlag = 1                
                                 AND vw.Level01UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level1, ',')                
                                                      )                
                             )                
                          OR (                
                                 @level02IdFlag = 1                
                                 AND vw.Level02UId IN (                
            SELECT value FROM STRING_SPLIT(@level2, ',')                
                                                      )                
                             )                
                          OR (                
                                 @level03IdFlag = 1                
                                 AND vw.Level03UId IN (                
                                                          SELECT value FROM STRING_SPLIT(@level3, ',')                
                               )                
                             )                
                      )                
                  AND (                
                          @workstreamFlag = 0                
                          OR (                
                                 @workstreamFlag = 1                
                         AND wrkstrm.workstream_name IS NOT NULL                
                             )                
                      )                
                   AND (              
        (                
                              @businessProcessLevel1IdsFlag = 0                
                              AND @businessProcessLevel2IdsFlag = 0                
                              AND @businessProcessLevel3IdsFlag = 0                
                          )                
                          OR (                
                                 (                
                                     @businessProcessLevel1IdsFlag = 1                
                                      AND b1.Name IS NOT NULL               
                                 )                
                                 OR (                
                                        @businessProcessLevel2IdsFlag = 1                
                                       AND b2.Name IS NOT NULL                 
                                   )                
                                 OR (                
                                        @businessProcessLevel3IdsFlag = 1                
          AND b3.Name IS NOT NULL                
                                    )                
                             )                
                    
      )              
                  AND (                
                          (                
                              @location1IdsFlag = 0                
    AND @location2IdsFlag = 0                
                              AND @location3IdsFlag = 0                
                          )                
                       OR (                
                                 (                
                                     @location1IdsFlag = 1                
                                     AND loc1.LocationLevel1 IS NOT NULL                
                                 )                
                                 OR (                
                                        @location2IdsFlag = 1                
                                        AND loc2.LocationLevel2 IS NOT NULL                
                                    )                
                                 OR (                
                               @location3IdsFlag = 1                
                                        AND loc3.LocationLevel3 IS NOT NULL                
                                    )                
                             )                
                      )                
                  AND (                
                          @restrictedUserUid IS NULL                
                          OR (                
                                 @restrictedUserUid IS NOT NULL                
                                 AND vw.ProjectUId IN (                
                                                          SELECT id FROM @ProjectsWithAccess                
                                                      )                
              )                
                      )                
            group by level04uid,                
                     level04Name,                
                     vw.ChangeImpactUId                
        ) sub                
        group by Level04UId,                
                 Level04Name                 
    END                
                
    /****************select the final data from temp table****************/                
    SELECT * FROM #tempTableResult order by level DESC            
                
DROP TABLE #tempTableResult         
DROP TABLE #getci_location3        
DROP TABLE #getci_location2      
DROP TABLE #getci_location1      
DROP TABLE #getci_bph3      
DROP TABLE #getci_bph1      
DROP TABLE #getci_bph2      
DROP TABLE #getci_stakeholders      
DROP TABLE #getci_workstreams      
DROP TABLE #alllevels_cishg_data      
      
END