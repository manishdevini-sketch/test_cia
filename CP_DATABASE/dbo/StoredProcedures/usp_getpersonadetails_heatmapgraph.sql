/*Procedure:        [dbo].[usp_getpersonadetails_heatmapgraph]                            
Create Date:        2025-01-23                                
Author:             NIDHI                             
Call by:            Repo - [CP_ChangeImpact]                              
Affected table(s):                                
Used By:            Change Impact Page                              
Parameter(s):       @projectIds - project or program id                              
                    @level - PROJECT or PROGRAM               
               
Usage:                   
          
SELECT dbo.fn_GetCICountByLevelId('CBD528F6-B484-41DF-9971-8B5796E78CBE', 'PROGRAM', '55AE21BE-9103-44D4-8C05-FB9CDE5F42B9',3)          
SELECT dbo.fn_GetEmpSizeByLevelId('CBD528F6-B484-41DF-9971-8B5796E78CBE', 'PROGRAM', '55AE21BE-9103-44D4-8C05-FB9CDE5F42B9',3)          
SELECT dbo.fn_GetCommCountByLevelId('CBD528F6-B484-41DF-9971-8B5796E78CBE', 'PROGRAM', '55AE21BE-9103-44D4-8C05-FB9CDE5F42B9',3)          
        
EXEC [dbo].[usp_getpersonadetails_heatmapgraph]                             
@id=N'E1EF77FF-BACB-41A9-9E4F-E9305A7C2766',                            
@level=N'PROJECT',                 
@personaId= N'058A795A-1C93-402E-A981-22B7704F9D3A'   
  
  
****************************************************************************************************                              
SUMMARY OF CHANGES                              
Date(yyyy-mm-dd)    Author              Comments                              
------------------- ------------------- ------------------------------------------------------------                              
2025-01-23          NIDHI                US:31432                    
***************************************************************************************************/        
CREATE PROCEDURE [dbo].[usp_getpersonadetails_heatmapgraph]        
    @level VARCHAR(50),        
    @id uniqueidentifier,        
    @personaId uniqueidentifier,        
    @restrictedUserUid UNIQUEIDENTIFIER = NULL        
AS        
BEGIN        
    SET NOCOUNT ON;        
    BEGIN TRY        
        BEGIN TRANSACTION;        
        DECLARE @rowStatus NVARCHAR(MAX) = '00100000-0000-0000-0000-000000000000';        
        DECLARE @descopedCIStatus NVARCHAR(10) = 'Descoped'; 
        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);        
        IF @restrictedUserUid IS NOT NULL        
        BEGIN        
            INSERT INTO @ProjectsWithAccess        
            SELECT a.id        
            FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a        
        END        
        
        DECLARE @personaName NVARCHAR(250);        
        SET @personaName =        
        (        
            SELECT PersonaName        
            FROM level04personamap        
            where level04personamapuid = @personaId        
                  and rowstatusuid = '00100000-0000-0000-0000-000000000000'        
        )   
    
  
  ------------------------------------------------base query---------------------------------------------  
        SELECT   
               DISTINCT prj.ProjectUId as projectId,  
               cilmap.Level04UId as id,  
               l4.Name as Name,  
               CASE cilmap.PerceptionOfChange  
                   WHEN 'Negative' THEN  
                       -1  
                   WHEN 'Neutral' THEN  
                       0  
                   WHEN 'Positive' THEN  
                       1  
                   WHEN 'TBD' THEN  
                       null  
               END as PerceptionOfChange  
        into #viewTable  
        FROM Program prm  
            INNER JOIN Project prj  
                on prm.ProgramUId = prj.ProgramUId  
                   AND prm.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
                   AND prj.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
            INNER JOIN ProjectLevel04Map plm  
                on prj.ProjectUId = plm.ProjectUId  
                   AND plm.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
            INNER JOIN level04 l4  
                on l4.Level04UId = plm.Level04UId  
                   AND l4.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
            INNER JOIN level04personamap lpm  
                on plm.projectlevel04mapuid = lpm.projectlevel04mapuid  
                   AND lpm.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
            INNER JOIN ChangeImpact ci  
                on ci.ProjectUId = prj.ProjectUId  
                   AND ci.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
                   AND ci.ChangeImpactStatus != @descopedCIStatus 
            INNER JOIN CILevel04Map cilmap  
                on ci.ChangeImpactUId = cilmap.ChangeImpactUId  
                   AND plm.Level04UId = cilmap.Level04UId  
                   AND cilmap.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
                   AND cilmap.PerceptionOfChange != ''  
                   AND cilmap.PerceptionOfChange is not null  
        WHERE CASE  
                  WHEN @level = 'PROJECT' THEN  
                      prj.ProjectUId  
                  ELSE  
                      prm.ProgramUId  
              END = @id  
     AND (  
                      @restrictedUserUid IS NULL  
                      OR (  
                             @restrictedUserUid IS NOT NULL  
                             AND prj.ProjectUId IN (  
                                                       SELECT id FROM @ProjectsWithAccess  
                                                   )  
                         )  
                  )  
   AND lpm.PersonaName = @personaName  
        
        ------------------------------------query for main heatmap screen----------------------------------          
        
        SELECT tb.id,        
               tb.Name,       
                tb.projectId,      
               dbo.fn_GetCICountByLevelId(@id, @level, tb.id, 4) AS ciCount,        
               [dbo].[fn_uniquewords](string_agg(CAST(tb.PerceptionOfChange AS NVARCHAR(MAX)), ';'), ';') as perceptionString,        
               CAST(AVG(tb.PerceptionOfChange) AS FLOAT) as perceptionScore        
        into #tempTableWithoutFilters        
        FROM        
        (        
            SELECT vw.id,  
                    vw.Name,       
                     vw.projectId,  
            CASE        
                    WHEN vw.PerceptionOfChange is null then        
                        null        
                    ELSE        
                        CAST(vw.PerceptionOfChange as FLOAT)        
                END AS PerceptionOfChange  
             from #viewTable vw        
        ) tb        
        group by tb.id,        
                 tb.name,      
     tb.projectId;        
        
        ---------------------------------get ppt impact        
        SELECT tb.id,        
               SUM(tb.PPTAvg) as pptciRaw        
        INTO #shgPPTAvg        
        FROM        
        (        
            SELECT DISTINCT        
                vw.level04uid AS id,        
                vw.changeimpactuid,        
                CAST(vw.PPTAvg as FLOAT) as PPTAvg        
            FROM vw_summarygraph_data vw        
            WHERE CASE        
                      WHEN @level = 'PROJECT' THEN        
                          vw.ProjectUId        
                      ELSE        
                          vw.ProgramUId        
                  END = @id        
                  AND (        
                          @restrictedUserUid IS NULL        
                          OR (        
                                 @restrictedUserUid IS NOT NULL        
                                 AND vw.ProjectUId IN (        
                                                          SELECT id FROM @ProjectsWithAccess        
                                                      )        
                             )        
                      )        
        ) tb        
        group by tb.id;        
        
        WITH MinMaxValues        
        AS (SELECT MIN(pptciRaw) AS pptminVal,        
                   MAX(pptciRaw) AS pptmaxVal        
            FROM #shgPPTAvg        
           ),        
             shgImpact        
        AS (SELECT tb.id,        
                   dbo.fn_normalizedImpactFormula(tb.pptciRaw, mm.pptminVal, mm.pptmaxVal) AS totalciavg        
            FROM #shgPPTAvg tb        
                CROSS JOIN MinMaxValues mm        
           )        
        
        -- ------------------------------------final result----------------------------------------------------          
        
        SELECT t.id,      
          Name,       
    t.projectId,      
               ciCount,        
               CASE        
                   WHEN perceptionString IS NULL THEN        
                       'TBD'        
                   ELSE        
                       CASE        
                           WHEN perceptionScore < 0 THEN        
                               'Negative'        
                           WHEN perceptionScore = 0 THEN        
                               'Neutral'        
                           WHEN perceptionScore > 0 THEN        
                               'Positive'        
                       END        
               END AS perception_of_change,        
               s.totalciavg as impact        
        FROM #tempTableWithoutFilters t        
            INNER JOIN shgImpact s        
                on s.id = t.id      
        
        DROP TABLE #tempTableWithoutFilters        
        
        COMMIT TRANSACTION;        
    END TRY        
    BEGIN CATCH        
        ROLLBACK TRANSACTION;        
        SELECT TRY_CAST(        
               (        
                   SELECT 'Error occured in retrieving data! ' + ERROR_MESSAGE() + CAST(ERROR_LINE() AS VARCHAR(50)) AS OutputMessage,        
                          0 AS OutputCode        
                   FOR JSON PATH        
               ) AS VARCHAR(MAX)) AS Output_JSON        
    END CATCH;        
END;