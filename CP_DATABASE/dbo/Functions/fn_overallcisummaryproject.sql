CREATE function [dbo].[fn_overallcisummaryproject] (@ProjectId uniqueidentifier)
Returns Table
As
Return(
SELECT title as Title,ProjectUId as ProjectID,ChangeImpactUId as ChangeImpactID,CAST((people+process+technology)/3.0 AS decimal(10,6)) AS Average,
    CASE WHEN (CAST((people+process+technology) / 3.0 AS decimal(10,6)))=0 THEN 'NoImpact' 
    WHEN (CAST((people+process+technology) / 3.0 AS decimal(10,6)))>0 AND (CAST((people+process+technology) / 3.0 AS decimal(10,6)))<=1 THEN 'VeryLow'
    WHEN (CAST((people+process+technology) / 3.0 AS decimal(10,6)))>1 AND (CAST((people+process+technology) / 3.0 AS decimal(10,6)))<=2 THEN 'Low'
    WHEN (CAST((people+process+technology) / 3.0 AS decimal(10,6)))>2 AND (CAST((people+process+technology) / 3.0 AS decimal(10,6)))<=3 THEN 'Medium'
    WHEN (CAST((people+process+technology) / 3.0 AS decimal(10,6)))>3 AND (CAST((people+process+technology) / 3.0 AS decimal(10,6)))<=4 THEN 'High'
    WHEN (CAST((people+process+technology) / 3.0 AS decimal(10,6)))>4 AND (CAST((people+process+technology) / 3.0 AS decimal(10,6)))<=5 THEN 'VeryHigh' 
	END AS Category FROM ChangeImpact where ProjectUId=@ProjectId)
GO

