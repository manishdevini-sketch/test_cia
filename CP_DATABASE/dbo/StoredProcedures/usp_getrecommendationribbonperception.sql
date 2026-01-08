/*  
Procedure:          [dbo].[usp_getrecommendationribbonperception]  
Create Date:        2024-02-06   
Author:             Anshul gupta  
Description:        Successful execution of store procedure should return calculated data perception.  
Call by:            v1/communication-recommendation-ribbon/{id}
Affected table(s):  ChangeImpact, CILevel04Map 
Parameter(s):       @Id 

Usage1:				exec [usp_getrecommendationribbonperception]  
					@Id = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA' 

Usage2:			    exec [usp_getrecommendationribbonperception] 
					@Id = NULL

Usage3:			    exec [usp_getrecommendationribbonperception] 
					@Id = "
  
*****************************************************************************************************************  
SUMMARY OF CHANGES  
Date(yyyy-mm-dd)    Author              Comments  
------------------- ------------------- ------------------------------------------------------------------------- 
2024-02-06        Anshul Gupta  Created SP calculating perception 
2025-03-26        Nikhil Kumar  Added condition to exclude descoped change impacts 
*****************************************************************************************************************/
CREATE PROCEDURE [dbo].[usp_getrecommendationribbonperception] 
(
@Id uniqueidentifier
) 
AS 
BEGIN 
	BEGIN TRY
		SELECT 
		

		CASE  
			WHEN COUNT(NULLIF(r.CategoryLevel,NULL)) = 0 THEN  NULL
			WHEN  COUNT(NULLIF(r.CategoryLevel,NULL)) > 0 THEN  
			ROUND(CAST((COUNT(CASE WHEN r.CategoryLevel = 'Positive' THEN 1 END) * 100.0 / 
			COUNT(NULLIF(r.CategoryLevel,NULL))) AS FLOAT), 2)
		END AS PerceptionPositiveCountPercentage,

		CASE  
			WHEN COUNT(NULLIF(r.CategoryLevel,NULL)) = 0 THEN  NULL
			WHEN  COUNT(NULLIF(r.CategoryLevel,NULL)) > 0 THEN  
			ROUND(CAST((COUNT(CASE WHEN r.CategoryLevel = 'Negative' THEN 1 END) * 100.0 /
			COUNT(NULLIF(r.CategoryLevel,NULL))) AS FLOAT), 2) 
		END AS PerceptionNegativeCountPercentage

		--ROUND(CAST((COUNT(CASE WHEN r.CategoryLevel = 'Neutral' THEN 1 END) * 100.0 / COUNT(NULLIF(r.CategoryLevel,NULL))) AS FLOAT), 2) AS PerceptionNeutralCountPercentage
		FROM
			(SELECT tb.level04uid,
                         Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) AS AvgOfPoc,
                         CASE
                           WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) < 0 THEN
                           'Negative'
                          WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) = 0 THEN
                           'Neutral'
                          WHEN ( Round(Avg(CAST(tb.PerceptionOfChangeScore AS float)), 2) ) > 0 THEN
                           'Positive'
                         END     AS CategoryLevel
                  FROM   (SELECT map.level04uid,
                                 CASE
                                   WHEN map.perceptionofchange = 'Negative' THEN
                                   -1
                                   WHEN map.perceptionofchange = 'Neutral' THEN
                                   0
                                   WHEN map.perceptionofchange = 'Positive' THEN
                                   1
                                 END AS PerceptionOfChangeScore
                          FROM   changeimpact ci
                                 RIGHT OUTER JOIN cilevel04map map
                                               ON map.changeimpactuid =
                                                  ci.changeimpactuid
                          WHERE  ci.projectuid = @Id
                                 AND ci.ChangeImpactStatus <> 'Descoped'
                                 AND map.rowstatusuid ='00100000-0000-0000-0000-000000000000')
                         tb
                  GROUP  BY tb.level04uid
		) r
	END TRY 
	BEGIN CATCH 
		SELECT 
		Error_Message() AS ERROR 
	END CATCH 
END
GO


