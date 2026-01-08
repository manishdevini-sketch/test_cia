/*  
Procedure:          [dbo].[usp_getrecommendationribbonciscore]  
Create Date:        2024-02-06   
Author:             Anshul gupta  
Description:        Successful execution of store procedure should return calculated data of ciscore.  
Call by:            v1/communication-recommendation-ribbon/{id}
Affected table(s):  ChangeImpact  
Parameter(s):       @Id 

Usage1:				exec [usp_getrecommendationribbonciscore]  
					@Id = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA' 

Usage2:			    exec [usp_getrecommendationribbonciscore] 
					@Id = NULL

Usage3:			    exec [usp_getrecommendationribbonciscore] 
					@Id = "
  
*****************************************************************************************************************  
SUMMARY OF CHANGES  
Date(yyyy-mm-dd)    Author              Comments  
------------------- ------------------- ------------------------------------------------------------------------- 
2024-02-08        Anshul Gupta  Created SP calculating ciscore data
2025-03-26        Nikhil Kumar  Added condition to exclude descoped change impacts 
*****************************************************************************************************************/
CREATE PROCEDURE [dbo].[usp_getrecommendationribbonciscore] 
(  
    @Id uniqueidentifier  
)  
AS  
BEGIN  
    BEGIN TRY  
        -- Subquery to preprocess the data and avoid redundant CASE statements  
        ;WITH CTE AS (  
            SELECT   
                ci.ChangeImpactUId, ci.People, ci.Process, ci.Technology,  
                ci.ProjectUId,  
                -- Pre-computing category levels  
                CASE    
                    WHEN ci.Process = 0 THEN  'No Impact'      
                    WHEN ci.Process = 1 THEN  'Very Low'      
                    WHEN ci.Process = 2 THEN  'Low'   
                    WHEN ci.Process = 3 THEN  'Medium'     
                    WHEN ci.Process = 4 THEN  'High'     
                    WHEN ci.Process = 5 THEN  'Very High'   
                END AS ProcessLevel,  
                CASE    
                    WHEN ci.Technology = 0 THEN  'No Impact'      
                    WHEN ci.Technology = 1 THEN  'Very Low'      
                    WHEN ci.Technology = 2 THEN  'Low'   
                    WHEN ci.Technology = 3 THEN  'Medium'     
                    WHEN ci.Technology = 4 THEN  'High'     
                    WHEN ci.Technology = 5 THEN  'Very High'   
                END AS TechnologyLevel,  
                -- Pre-calculated PptCategory based on average of People, Process, and Technology  
                CAST((ci.People + ci.Process + ci.Technology) / 3.0 AS decimal(10,6)) AS PptAverage,    
                CASE     
                    WHEN (CAST((ci.People + ci.Process + ci.Technology) / 3.0 AS decimal(10,6))) = 0 THEN 'No Impact'   
                    WHEN (CAST((ci.People + ci.Process + ci.Technology) / 3.0 AS decimal(10,6))) BETWEEN 0.01 and 1 THEN 'Very Low'  
                    WHEN (CAST((ci.People + ci.Process + ci.Technology) / 3.0 AS decimal(10,6))) BETWEEN 1.01 AND 2 THEN 'Low'    
                    WHEN (CAST((ci.People + ci.Process + ci.Technology) / 3.0 AS decimal(10,6))) BETWEEN 2.01 AND 3 THEN 'Medium'    
                    WHEN (CAST((ci.People + ci.Process + ci.Technology) / 3.0 AS decimal(10,6))) BETWEEN 3.01 AND 4 THEN 'High'    
                    WHEN (CAST((ci.People + ci.Process + ci.Technology) / 3.0 AS decimal(10,6))) BETWEEN 4.01 AND 5 THEN 'Very High'    
                END AS PptCategory  
            FROM   
                ChangeImpact ci  
            WHERE   
                ci.ProjectUId = @Id   
                AND ci.RowStatusUId = '00100000-0000-0000-0000-000000000000'
                AND ci.ChangeImpactStatus <> 'Descoped'  
        )  
  
        -- Main query with pre-calculated categories  
        SELECT  
            -- CiScoreForPpt Calculation  
            CASE  
                WHEN COUNT(CASE WHEN tb.PptCategory <> 'No Impact' THEN 1 END) = 0 THEN NULL  
                ELSE ROUND(CAST(  
                    (COUNT(CASE WHEN tb.PptCategory = 'Very Low' THEN 1 END)*2.0 +  
                     COUNT(CASE WHEN tb.PptCategory = 'Low' THEN 1 END)*3.0 +  
                     COUNT(CASE WHEN tb.PptCategory = 'Medium' THEN 1 END)*5.0 +  
                     COUNT(CASE WHEN tb.PptCategory = 'High' THEN 1 END)*7.0 +  
                     COUNT(CASE WHEN tb.PptCategory = 'Very High' THEN 1 END)*10.0) /   
                    COUNT(CASE WHEN tb.PptCategory <> 'No Impact' THEN 1 END) AS FLOAT), 2)  
            END AS CiScoreForPpt,  
  
            -- CiScoreProcessWeightedAvg Calculation  
            CASE  
                WHEN COUNT(CASE WHEN tb.ProcessLevel <> 'No Impact' THEN 1 END) = 0 THEN NULL  
                ELSE ROUND(CAST(  
                    (COUNT(CASE WHEN tb.ProcessLevel = 'Very Low' THEN 1 END)*2.0 +  
                     COUNT(CASE WHEN tb.ProcessLevel = 'Low' THEN 1 END)*3.0 +  
                     COUNT(CASE WHEN tb.ProcessLevel = 'Medium' THEN 1 END)*5.0 +  
                     COUNT(CASE WHEN tb.ProcessLevel = 'High' THEN 1 END)*7.0 +  
                     COUNT(CASE WHEN tb.ProcessLevel = 'Very High' THEN 1 END)*10.0) /   
                    COUNT(CASE WHEN tb.ProcessLevel <> 'No Impact' THEN 1 END) AS FLOAT), 2)  
            END AS CiScoreProcessWeightedAvg,  
  
            -- CiScoreTechnologyWeightedAvg Calculation  
            CASE  
                WHEN COUNT(CASE WHEN tb.TechnologyLevel <> 'No Impact' THEN 1 END) = 0 THEN NULL  
                ELSE ROUND(CAST(  
                    (COUNT(CASE WHEN tb.TechnologyLevel = 'Very Low' THEN 1 END)*2.0 +  
                     COUNT(CASE WHEN tb.TechnologyLevel = 'Low' THEN 1 END)*3.0 +  
                     COUNT(CASE WHEN tb.TechnologyLevel = 'Medium' THEN 1 END)*5.0 +  
                     COUNT(CASE WHEN tb.TechnologyLevel = 'High' THEN 1 END)*7.0 +  
                     COUNT(CASE WHEN tb.TechnologyLevel = 'Very High' THEN 1 END)*10.0) /   
                    COUNT(CASE WHEN tb.TechnologyLevel <> 'No Impact' THEN 1 END) AS FLOAT), 2)  
            END AS CiScoreTechnologyWeightedAvg  
        FROM CTE tb  
    END TRY  
    BEGIN CATCH  
        SELECT ERROR_MESSAGE() AS ERROR  
    END CATCH  
END  