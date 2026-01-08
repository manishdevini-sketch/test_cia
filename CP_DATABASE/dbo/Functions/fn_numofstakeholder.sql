
/**  
-- =============================================  
Function:          [fn_numofstakeholder]  
Create Date:        2024-02-22  
Author:             Gaurav Bansal
Description:        This function will sum higher ends of ranges
					of Estm#OfEmployees for SHG related to a CI 
					and return the range 
Call by:            StoredProcedure - [usp_getchangeimpact]  
-- =============================================  
  
Usage :
*/

CREATE  FUNCTION [dbo].[fn_numofstakeholder]
(
  @ChangeImpactUId uniqueidentifier
)
RETURNS NVARCHAR(100)
AS
BEGIN
  DECLARE @TOTAL_SUM INT = 0;
  DECLARE @bucket VARCHAR(100);
  
  DECLARE @TempRangeTable TABLE (upper_value INT);
  INSERT INTO @TempRangeTable (upper_value)
  SELECT 
	CASE
		WHEN (CAST(prj.EstimateNoOfEmployees AS NVARCHAR(MAX)) LIKE '%TBD%') THEN 0
		WHEN (CAST(prj.EstimateNoOfEmployees AS NVARCHAR(MAX)) LIKE '%5001+%') THEN 5001
		WHEN (CAST(prj.EstimateNoOfEmployees AS NVARCHAR(MAX)) LIKE '%5000%') THEN 5000
		WHEN (CAST(prj.EstimateNoOfEmployees AS NVARCHAR(MAX)) LIKE '%2000%') THEN 2000
		WHEN (CAST(prj.EstimateNoOfEmployees AS NVARCHAR(MAX)) LIKE '%500%') THEN 500
		WHEN (CAST(prj.EstimateNoOfEmployees AS NVARCHAR(MAX)) LIKE '%100%') THEN 100
		WHEN (CAST(prj.EstimateNoOfEmployees AS NVARCHAR(MAX)) LIKE '%50%') THEN 50
		WHEN (CAST(prj.EstimateNoOfEmployees AS NVARCHAR(MAX)) LIKE '%10%') THEN 10
	END from changeimpact ci
		inner join CILevel04Map cimap on cimap.ChangeImpactUId = ci.ChangeImpactUId
		inner join ProjectLevel04Map prj on prj.level04UId = cimap.level04UId AND prj.ProjectUId = ci.ProjectUId
		where ci.ChangeImpactUId = @ChangeImpactUId AND ci.RowStatusUId = '00100000-0000-0000-0000-000000000000' AND cimap.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
		AND cimap.RowStatusUId = '00100000-0000-0000-0000-000000000000' AND prj.RowStatusUId = '00100000-0000-0000-0000-000000000000' GROUP BY cimap.Level04UId, prj.EstimateNoOfEmployees;
  
  SELECT @TOTAL_SUM = SUM(upper_value) from @TempRangeTable
  SET @bucket = CASE
	WHEN @TOTAL_SUM = 0 THEN 'TBD'
	WHEN @TOTAL_SUM BETWEEN 1 AND 10 THEN '[1-10]'  
    WHEN @TOTAL_SUM BETWEEN 11 AND 50 THEN '[11-50]'   
    WHEN @TOTAL_SUM BETWEEN 51 AND 100 THEN '[51-100]'   
    WHEN @TOTAL_SUM BETWEEN 101 AND 500 THEN '[101-500]' 
    WHEN @TOTAL_SUM BETWEEN 501 AND 2000 THEN '[501-2000]'   
    WHEN @TOTAL_SUM BETWEEN 2001 AND 5000 THEN '[2001-5000]' 
    WHEN @TOTAL_SUM > 5000 THEN '5001+' 
    END
  RETURN @bucket
END
GO

