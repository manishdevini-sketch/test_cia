/*
View:               [vw_changeimpact_most_ci_current_month]
Create Date:        2023-10-31
Author:             Ramesh BG
Description:        This view will given CI data 
Call by:            Stored Procedure [sp_most_ci_current_month]
Affected table(s): 
Usage:              SELECT * FROM vw_changeimpact_most_ci_current_month
                      
****************************************************************************************************
SUMMARY OF CHANGES
Date(yyyy-mm-dd)    Author              Comments
------------------- ------------------- ------------------------------------------------------------
2023-10-31          Ramesh BG   Added to new table design 
**************************************************************************************************
*/
CREATE VIEW [dbo].[vw_changeimpactmostcicurrentmonth] AS
with cte as (SELECT  
		ci.ChangeImpactUId as change_impact_id, 
		p.ProgramUId as program_id,
		ci.ProjectUId as project_id, 
		ci.People, 
		ci.Process,
		ci.Technology, 
		ci.StartDate as start_date, 
		ci.EndDate as end_date, 
		p.EndDate as project_end_date , 
		ci.Title, 
		ci.RiskLevel as risk_level,
		ci.RiskLikelihood as risk_likelihood
    FROM ChangeImpact ci
	LEFT outer JOIN Project p  ON ci.ProjectUId = p.ProjectUId
	WHERE ci.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
	and p.RowStatusUId= '00100000-0000-0000-0000-000000000000')
	select change_impact_id,program_id, project_id, People, Process, Technology, start_date, 
	IsNull(end_date,project_end_date) as end_date, project_end_date , Title, risk_level,risk_likelihood
	from cte
GO

