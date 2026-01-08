/*  
Procedure:          [dbo].[usp_getrecommendationribbonimpactrisk]  
Create Date:        2024-02-07   
Author:             Anshul gupta  
Description:        Successful execution of store procedure should return calculated data for impactrisk.  
Call by:            v1/communication-recommendation-ribbon/{id}
Affected table(s):  ChangeImpact 
Parameter(s):       @Id 

Usage1:				exec [usp_getrecommendationribbonimpactrisk]  
					@Id = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA' 

Usage2:			    exec [usp_getrecommendationribbonimpactrisk] 
					@Id = NULL

Usage3:			    exec [usp_getrecommendationribbonimpactrisk] 
					@Id = "
  
*****************************************************************************************************************  
SUMMARY OF CHANGES  
Date(yyyy-mm-dd)    Author              Comments  
------------------- ------------------- ------------------------------------------------------------------------- 
2024-02-07        Anshul Gupta  Created SP calculating impactrisk data
2025-03-26        Nikhil Kumar  Added condition to exclude descoped change impacts 
*****************************************************************************************************************/
CREATE PROCEDURE [dbo].[usp_getrecommendationribbonimpactrisk] 
(
@Id uniqueidentifier
) 
AS 
BEGIN
Set NOCOUNT ON;
DECLARE @Active UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';

BEGIN TRY
            WITH RiskCategories AS (
            SELECT 
                CASE 
                    WHEN (ci.RiskLevel = 'TBD' OR ci.RiskLikelihood = 'TBD') THEN 'Medium' 
                    WHEN (ci.RiskLevel = 'Low' AND ci.RiskLikelihood IN ('Low','Medium')) THEN 'Low'
                    WHEN (ci.RiskLevel = 'Medium' AND ci.RiskLikelihood = 'Low') THEN 'Low' 
					WHEN (ci.RiskLevel = 'Medium' AND ci.RiskLikelihood = 'Medium') THEN 'Medium' 
                    WHEN (ci.RiskLevel = 'High' AND ci.RiskLikelihood IN ('Medium','High')) THEN 'High'
                    WHEN (ci.RiskLevel = 'Low' AND ci.RiskLikelihood = 'High') THEN 'Medium'
                    WHEN (ci.RiskLevel = 'Medium' AND ci.RiskLikelihood = 'High') THEN 'High'
                    WHEN (ci.RiskLevel = 'High' AND ci.RiskLikelihood = 'Low') THEN 'Medium'
                END AS RiskCategory
            FROM ChangeImpact ci
            WHERE ci.ProjectUId = @Id 
                AND ci.RowStatusUId = @Active
                AND ci.ChangeImpactStatus <> 'Descoped'
        ) 

          SELECT
           
            CASE 
                WHEN COUNT(*) = 0 THEN NULL
                ELSE ROUND(CAST(COUNT(CASE WHEN RiskCategory = 'Low' THEN 1 END) * 100.0 / COUNT(*) AS FLOAT), 2)
            END AS ImpactRiskLowPercentage,

            CASE 
                WHEN COUNT(*) = 0 THEN NULL
                ELSE ROUND(CAST(COUNT(CASE WHEN RiskCategory = 'High' THEN 1 END) * 100.0 / COUNT(*) AS FLOAT), 2)
            END AS ImpactRiskHighPercentage
        FROM RiskCategories r;
    END TRY
    BEGIN CATCH 
        SELECT ERROR_MESSAGE() AS ERROR;
 END CATCH
END
GO
