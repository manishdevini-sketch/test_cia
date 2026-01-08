
CREATE function [dbo].[fn_overallcisummaryprogram] (@ProjectIds varchar(max))
Returns Table
As
Return(
	SELECT ProjectUId as ProjectID,(AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0 as Average,
    CASE WHEN (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0=0 THEN 'NoImpact' 
            WHEN (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0>0 AND (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0<=1 THEN 'VeryLow'
            WHEN (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0>1 AND (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0<=2 THEN 'Low'
            WHEN (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0>2 AND (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0<=3 THEN 'Medium'
            WHEN (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0>3 AND (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0<=4 THEN 'High'
            WHEN (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0>4 AND (AVG(CAST(NULLIF(people,0) AS Float))+AVG(CAST(NULLIF(process,0) AS Float))+
	AVG(CAST(NULLIF(technology,0) AS Float)) )/3.0<=5 THEN 'VeryHigh' 
        END AS Category FROM ChangeImpact where ProjectUId in 
		(SELECT value FROM STRING_SPLIT(@ProjectIds, ',',1))              
       group by ProjectUId
);
GO

