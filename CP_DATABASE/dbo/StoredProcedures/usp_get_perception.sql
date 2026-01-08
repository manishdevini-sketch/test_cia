
/*Procedure:        [dbo].[usp_get_perception]                                  
Create Date:        2025-01-23                                      
Author:             Vijayvardhan Reddy                                       
Call by:            Repo - [CP_Admin]                                    
Affected table(s):                                      
Used By:            Change Impact Page                                    
Parameter(s):       @projectIds - project or program id                                    
                    @level - PROJECT or PROGRAM                     
Usage:                           
EXEC [dbo].[usp_get_perception]                               
@id=N'CBD528F6-B484-41DF-9971-8B5796E78CBE',                              
@level=N'PROGRAM',                             
@shgLevel = 1                  
****************************************************************************************************                                    
SUMMARY OF CHANGES                                    
Date(yyyy-mm-dd)    Author              Comments                                    
------------------- ------------------- ------------------------------------------------------------                                    
                          
***************************************************************************************************/
CREATE PROCEDURE [dbo].[usp_get_perception]
    @level VARCHAR(50),
    @id uniqueidentifier,
    @shgLevel INT,
    @period NVARCHAR(max),
    @restrictedUserUid UNIQUEIDENTIFIER = NULL
AS  
BEGIN  
    SET NOCOUNT ON;  
    BEGIN TRY  
        BEGIN TRANSACTION;  
        DECLARE @RowStatusUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';
        DECLARE @descopedCIStatus NVARCHAR(10) = 'Descoped';  
  
        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);  
        IF @restrictedUserUid IS NOT NULL  
        BEGIN  
            INSERT INTO @ProjectsWithAccess  
            SELECT a.id  
            FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a  
        END  
  
        ------------------------------------------------base query---------------------------------------------        
        SELECT prm.ProgramUId,  
               prj.ProjectUId,  
               cilmap.ChangeImpactUId,  
               cilmap.Level04UId,  
               l4.Name as level04Name,  
               plm.EstimateNoOfEmployees as EstimateNoOfEmployees,  
               CASE cilmap.PerceptionOfChange  
                   WHEN 'Negative' THEN  
                       -1  
                   WHEN 'Neutral' THEN  
                       0  
                   WHEN 'Positive' THEN  
                       1  
                   WHEN 'TBD' THEN  
                       null  
               END as PerceptionOfChange,  
               l3.LevelUId AS Level03UId,  
               l3.Name as level03Name,  
               l2.LevelUId AS Level02UId,  
               l2.Name as level02Name,  
               l1.LevelUId AS Level01UId,  
               l1.Name as level01Name,  
               ISNULL(ci.People, 0) as People,  
               CAST((ISNULL(ci.People, 0) + ISNULL(ci.Process, 0) + ISNULL(ci.Technology, 0)) / 3.0 AS FLOAT) AS PPTAvg,  
               ISNULL(ci.Process, 0) as Process,  
               ISNULL(ci.Technology, 0) as Technology  
        into #viewTable  
        FROM Program prm  
            INNER JOIN Project prj  
                on prm.ProgramUId = prj.ProgramUId  
                   AND prm.RowStatusUId = @RowStatusUId  
                   AND prj.RowStatusUId = @RowStatusUId  
            INNER JOIN ProjectLevel04Map plm  
                on prj.ProjectUId = plm.ProjectUId  
                   AND plm.RowStatusUId = @RowStatusUId  
            INNER JOIN level04 l4  
                on l4.Level04UId = plm.Level04UId  
                   AND l4.RowStatusUId = @RowStatusUId  
            INNER JOIN level04level03map l4l3  
      on l4l3.level04uid = plm.level04uid  
                   AND l4l3.RowStatusUId = @RowStatusUId  
            INNER JOIN LevelHierarchy l3  
                on l3.LevelUId = l4l3.level03uid  
                   AND l3.RowStatusUId = @RowStatusUId  
            INNER JOIN LevelHierarchy l2  
                on l3.ParentId = l2.leveluid  
                   AND l2.RowStatusUId = @RowStatusUId  
            INNER JOIN LevelHierarchy l1  
                on l1.LevelUId = l2.ParentId  
                   AND l1.RowStatusUId = @RowStatusUId  
            INNER JOIN ChangeImpact ci
                on ci.ProjectUId = prj.ProjectUId  
                   AND ci.RowStatusUId = @RowStatusUId  
                   AND ci.ChangeImpactStatus != @descopedCIStatus  
            INNER JOIN CILevel04Map cilmap  
                on ci.ChangeImpactUId = cilmap.ChangeImpactUId  
                   AND plm.Level04UId = cilmap.Level04UId  
                   AND cilmap.RowStatusUId = @RowStatusUId  
                   AND cilmap.PerceptionOfChange != ''  
                   AND cilmap.PerceptionOfChange is not null  
            INNER JOIN ChangeImpactSubCategoriesScores cisub  
                on cisub.Changeimpactuid = ci.Changeimpactuid  
                   AND cisub.RowStatusUId = @RowStatusUId  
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
        ------------------------------------query for main heatmap screen----------------------------------                  
  
        SELECT tb.id,  
               tb.name,  
               SUM(tb.People) as peopleciRaw,  
               SUM(tb.Process) as processciRaw,  
               SUM(tb.Technology) as technologyciRaw,  
               [dbo].[fn_uniquewords](string_agg(CAST(tb.PerceptionOfChange AS NVARCHAR(MAX)), ';'), ';') as perceptionString,  
               CAST(AVG(tb.PerceptionOfChange) AS FLOAT) as perceptionScore  
        into #tempTableWithoutFilters  
        FROM  
        (  
            SELECT DISTINCT  
                CASE  
                    WHEN @shgLevel = 4 THEN  
                        vw.level04uid  
                    WHEN @shgLevel = 3 THEN  
                        vw.Level03UId  
                    WHEN @shgLevel = 2 THEN  
                        vw.Level02UId  
                    WHEN @shgLevel = 1 THEN  
                        vw.Level01UId 
                    ELSE   
                        ''  
                END AS id,  
                CASE  
                    WHEN @shgLevel = 4 THEN  
                        vw.level04name  
                    WHEN @shgLevel = 3 THEN  
                        vw.level03name  
                    WHEN @shgLevel = 2 THEN  
                        vw.level02name  
                    WHEN @shgLevel = 1 THEN  
                        vw.level01name  
                    ELSE  
                        ''  
                END AS name,  
                vw.changeimpactuid,  
                CAST(vw.People AS FLOAT) AS People,  
                CAST(vw.Process AS FLOAT) AS Process,  
                CAST(vw.Technology AS FLOAT) AS Technology,  
                CASE  
                    WHEN vw.PerceptionOfChange is null then  
                        null  
                    ELSE  
                        CAST(vw.PerceptionOfChange as FLOAT)  
                END AS PerceptionOfChange  
            FROM #viewTable vw  
        ) tb  
        group by tb.id,  
                 tb.name;  
        ------------------------------------final result----------------------------------------------------                  
        WITH MinMaxValues  
        AS (SELECT MIN(peopleciRaw) AS peopleminVal,  
                   MAX(peopleciRaw) AS peoplemaxVal,  
                   MIN(processciRaw) AS processminVal,  
                   MAX(processciRaw) AS processmaxVal,  
                   MIN(technologyciRaw) AS technologyminVal,  
                   MAX(technologyciRaw) AS technologymaxVal  
            FROM #tempTableWithoutFilters  
           )  
        SELECT tb.id,  
               dbo.fn_normalizedImpactFormula(tb.peopleciRaw, mm.peopleminVal, mm.peoplemaxVal) AS peopleaverage,  
               dbo.fn_normalizedImpactFormula(tb.processciRaw, mm.processminVal, mm.processmaxVal) AS processaverage,  
               dbo.fn_normalizedImpactFormula(tb.technologyciRaw, mm.technologyminVal, mm.technologymaxVal) AS technologyaverage,  
               dbo.fn_GetCommCountByLevelIdInsight(@id, @level, tb.id, @shgLevel, @period) AS commCount,  
               dbo.fn_GetCICountByLevelIdInsight(@id, @level, tb.id, @shgLevel, @period) AS ciCount,  
               CASE  
                   WHEN dbo.fn_GetEmpSizeByLevelId(@id, @level, tb.id, @shgLevel) = 0 THEN  
                       null  
                   ELSE  
                       dbo.fn_GetEmpSizeByLevelId(@id, @level, tb.id, @shgLevel)  
               END AS empSize,  
               CASE  
                   WHEN tb.perceptionString IS NULL THEN  
                       'TBD'  
                   ELSE  
                       CASE  
                           WHEN tb.perceptionScore < 0 THEN  
                               'Negative'  
                           WHEN tb.perceptionScore = 0 THEN  
                               'Neutral'  
                           WHEN tb.perceptionScore > 0 THEN  
                               'Positive'  
                       END  
               END AS perception_of_change,  
               tb.perceptionScore  
        FROM #tempTableWithoutFilters tb  
            CROSS JOIN MinMaxValues mm  
  
  
  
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