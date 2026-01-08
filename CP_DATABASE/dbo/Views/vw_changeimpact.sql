/*
View:          [vw_changeimpact]
Create Date:        2023-10-31
Author:             Nidhi Jawa
Description:        This view will given CI data 
Call by:            Stored Procedure [usp_calculateciriskaverage]
Affected table(s): 
Usage:              SELECT * FROM vw_changeimpact
                      
             .
****************************************************************************************************
SUMMARY OF CHANGES
Date(yyyy-mm-dd)    Author              Comments
------------------- ------------------- ------------------------------------------------------------
2023-10-31          Nidhi Jawa   Added to new table design
 
 
**************************************************************************************************
*/
CREATE VIEW [dbo].[vw_changeimpact] AS

	 SELECT  ci.ChangeImpactUId as change_impact_id, 
		        p.ProgramUId as program_id, ci.ProjectUId as project_id , 
				ci.People as people, 
				ci.Process as process,
				ci.Technology as technology, 
				ci.StartDate as start_date, 
				IsNull(ci.EndDate, p.EndDate) as end_date,
				ci.Title as  title, 
				ci.RiskLevel as risk_level,
				ci.RiskLikelihood as risk_likelihood
      FROM ChangeImpact ci
	  INNER JOIN Project p  ON ci.ProjectUId = p.ProjectUId
	  WHERE ci.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
	    and p.RowStatusUId= '00100000-0000-0000-0000-000000000000';
GO

