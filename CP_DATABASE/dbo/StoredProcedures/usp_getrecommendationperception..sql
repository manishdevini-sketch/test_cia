    
/*      
Procedure:          [dbo].[usp_getrecommendationperception]      
Create Date:        2024-12-12       
Author:             Ramesh Ganiger      
Description:        Successful execution of store procedure should return calculated data perception.      
Call by:            v1/recommendation-ribbon    
Affected table(s):  ChangeImpact, CILevel04Map     
Parameter(s):       @Id @Level    
    
Usage1:    exec [dbo].[usp_getrecommendationperception]  @id=N'5EE07F9F-EDB2-4F0D-8603-035250871AAD', @level = 'PROJECT'  
    
Usage2:    exec [dbo].[usp_getrecommendationperception]  @id=N'895D390A-0478-4529-A997-3104AA425848', @level = 'PROGRAM'
    
Usage3:    exec [usp_getrecommendationperception]  @Id = NULL, @Level = NULL      

      
*****************************************************************************************************************      
SUMMARY OF CHANGES      
Date(yyyy-mm-dd)    Author              Comments      
------------------- ------------------- -------------------------------------------------------------------------     
2024-12-12        Ramesh Ganiger  Created SP calculating perception   
*****************************************************************************************************************
*/    


CREATE PROCEDURE [dbo].[usp_getrecommendationperception]    
(    
    @id uniqueidentifier,    
    @level nvarchar(max)    
)    
AS      
BEGIN  
DECLARE @Active NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'    
    BEGIN TRY      
        SELECT CASE      
                   WHEN COUNT(NULLIF(r.CategoryLevel, NULL)) = 0 THEN      
                       NULL      
                   WHEN COUNT(NULLIF(r.CategoryLevel, NULL)) > 0 THEN      
                       ROUND(CAST((COUNT(   CASE      
                                                WHEN r.CategoryLevel = 'Positive' THEN      
                                                    1      
                                            END      
                                        ) * 100.0 / COUNT(NULLIF(r.CategoryLevel, NULL))      
                                  ) AS FLOAT),      
                             2      
                            )      
               END AS PerceptionPositiveCountPercentage,      
               CASE      
                   WHEN COUNT(NULLIF(r.CategoryLevel, NULL)) = 0 THEN      
                       NULL      
                   WHEN COUNT(NULLIF(r.CategoryLevel, NULL)) > 0 THEN      
                       ROUND(CAST((COUNT(   CASE      
                                                WHEN r.CategoryLevel = 'Negative' THEN      
                                                    1      
                                            END      
                                        ) * 100.0 / COUNT(NULLIF(r.CategoryLevel, NULL))      
                                  ) AS FLOAT),      
                             2      
                            )      
               END AS PerceptionNegativeCountPercentage      
        --ROUND(CAST((COUNT(CASE WHEN r.CategoryLevel = 'Neutral' THEN 1 END) * 100.0 / COUNT(NULLIF(r.CategoryLevel,NULL))) AS FLOAT), 2) AS PerceptionNeutralCountPercentage        
        FROM      
        (      
            SELECT tb.level04uid,      
                   Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS AvgOfPoc,      
                   CASE      
                       WHEN (Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2)) < 0 THEN      
                           'Negative'      
                       WHEN (Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2)) = 0 THEN      
                           'Neutral'      
                       WHEN (Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2)) > 0 THEN      
                           'Positive'      
                   END AS CategoryLevel      
            FROM      
            (      
                SELECT map.level04uid,      
                       CASE      
                           WHEN map.perceptionofchange = 'Negative' THEN      
                               -1      
                           WHEN map.perceptionofchange = 'Neutral' THEN      
                               0      
                           WHEN map.perceptionofchange = 'Positive' THEN      
                               1      
                       END AS PerceptionOfChangeScore      
                FROM   Project AS prj   
   inner join changeimpact ci   
               ON prj.ProjectUId = ci.ProjectUId      
                           AND prj.RowStatusUId = @Active      
                           AND CI.ChangeImpactStatus NOT LIKE 'Descoped'   
                    RIGHT OUTER JOIN cilevel04map map      
                        ON map.changeimpactuid = ci.changeimpactuid      
  
    AND CI.RowStatusUId = @Active                
   
                WHERE (      
                          (      
                              @Level = 'PROJECT'      
                              AND prj.ProjectUId = @id      
                          )      
                          OR (      
                                 @Level = 'PROGRAM'      
                                 AND prj.ProgramUId = @id      
                             )      
                      )      
                      AND map.rowstatusuid = @Active      
            ) tb      
            GROUP BY tb.level04uid      
        ) r      
    END TRY      
    BEGIN CATCH      
        SELECT Error_Message() AS ERROR      
    END CATCH      
END