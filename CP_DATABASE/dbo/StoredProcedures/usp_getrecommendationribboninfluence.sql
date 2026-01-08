/*  
Procedure:          [dbo].[usp_getrecommendationribboninfluence]  
Create Date:        2024-02-07   
Author:             Anshul gupta  
Description:        Successful execution of store procedure should return calculated data for influence.  
Call by:            v1/communication-recommendation-ribbon/{id}
Affected table(s):  Level04, ProjectLevel04Map 
Parameter(s):       @Id 

Usage1:				exec [usp_getrecommendationribboninfluence]  
					@Id = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA' 

Usage2:			    exec [usp_getrecommendationribboninfluence] 
					@Id = NULL

Usage3:			    exec [usp_getrecommendationribboninfluence] 
					@Id = "
  
*****************************************************************************************************************  
SUMMARY OF CHANGES  
Date(yyyy-mm-dd)    Author              Comments  
------------------- ------------------- ------------------------------------------------------------------------- 
2024-02-07        Anshul Gupta  Created SP calculating influence data 
*****************************************************************************************************************/
CREATE PROCEDURE [dbo].[usp_getrecommendationribboninfluence] 
(
@Id uniqueidentifier
) 
AS 
BEGIN 
DECLARE @Active NVARCHAR(36) ='00100000-0000-0000-0000-000000000000'  
	BEGIN TRY
		SELECT
		CASE  
			WHEN COUNT(CASE WHEN plmap.InfluenceLevel = 2 THEN 1 END) + COUNT(CASE WHEN plmap.InfluenceLevel = 3 THEN 1 END) = 0 THEN  0
			WHEN COUNT(CASE WHEN plmap.InfluenceLevel = 2 THEN 1 END) + COUNT(CASE WHEN plmap.InfluenceLevel = 3 THEN 1 END) > 0 THEN  
			ROUND(CAST(((COUNT(CASE WHEN plmap.InfluenceLevel = 2 THEN 1 END) + COUNT(CASE WHEN plmap.InfluenceLevel = 3 THEN 1 END)) * 100.0 / COUNT(NULLIF(plmap.InfluenceLevel,NULL))) AS FLOAT), 2) 
		END AS InfluenceHighMediumPercentage,
		CASE  
			WHEN COUNT(CASE WHEN plmap.InfluenceLevel = 3 THEN 1 END) = 0 THEN  0
			WHEN COUNT(CASE WHEN plmap.InfluenceLevel = 3 THEN 1 END) > 0 THEN  
			ROUND(CAST((COUNT(CASE WHEN plmap.InfluenceLevel = 3 THEN 1 END) * 100.0 /COUNT(NULLIF(plmap.InfluenceLevel,NULL))) AS FLOAT), 2)
		END AS InfluenceHighPercentage
		FROM ProjectLevel04Map plmap 
		RIGHT OUTER JOIN Level04 l on l.Level04UId = plmap.Level04UId
		WHERE plmap.ProjectUId = @Id AND 
		plmap.RowStatusUId =  @Active
		AND l.RowStatusUId= @Active 
	END TRY 
	BEGIN CATCH 
		SELECT 
		Error_Message() AS ERROR 
	END CATCH 
END
GO

