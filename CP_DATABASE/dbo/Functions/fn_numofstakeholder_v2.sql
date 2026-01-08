/**  
-- =============================================  
Function:          [fn_numofstakeholder_v2]  
Create Date:       2024-06-21
Author:            Vijayvardhan Reddy

Description:        This function will return sum of mid values
					of Estm#OfEmployees for SHG related to a CI 
					and return the range (Optimized the function )
Call by:            StoredProcedure - [usp_getchangeimpact_v2]  
-- =============================================  
SUMMARY OF CHANGES                            
Date(yyyy-mm-dd)    Author              Comments                            
------------------- ------------------- ------------------------------------------------------------                            
2025-04-07          Ekansh              SP optimized for performance

  
Usage :
*/

CREATE  FUNCTION [dbo].[fn_numofstakeholder_v2]
(
  @ChangeImpactUId uniqueidentifier
)
RETURNS NVARCHAR(100)
AS
BEGIN
  DECLARE @TOTAL_SUM INT = 0;
  DECLARE @bucket VARCHAR(100);
  DECLARE @ActiveRowStatusUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';
  DECLARE @TempRangeTable TABLE (mid_value INT);
  INSERT INTO @TempRangeTable (mid_value)
  SELECT 
	CASE 
        WHEN EstimateNoOfEmployees <> '5001+' AND EstimateNoOfEmployees <> 'TBD' THEN 
			
            (CAST(SUBSTRING(EstimateNoOfEmployees, CHARINDEX('[', EstimateNoOfEmployees) + 1, CHARINDEX('-', EstimateNoOfEmployees) - CHARINDEX('[', EstimateNoOfEmployees) - 1) AS INT)
            + 
            CAST(SUBSTRING(EstimateNoOfEmployees, CHARINDEX('-', EstimateNoOfEmployees) + 1, CHARINDEX(']', EstimateNoOfEmployees) - CHARINDEX('-', EstimateNoOfEmployees) - 1) AS INT))
            / 2.0			
        WHEN EstimateNoOfEmployees = '5001+' THEN 5001
		WHEN EstimateNoOfEmployees = 'TBD' THEN 0
    END from changeimpact ci
		inner join CILevel04Map cimap on cimap.ChangeImpactUId = ci.ChangeImpactUId
		inner join ProjectLevel04Map prj on prj.level04UId = cimap.level04UId AND prj.ProjectUId = ci.ProjectUId
		where ci.ChangeImpactUId = @ChangeImpactUId 
		AND ci.RowStatusUId = @ActiveRowStatusUId
		AND cimap.RowStatusUId = @ActiveRowStatusUId 
		AND prj.RowStatusUId = @ActiveRowStatusUId
		GROUP BY cimap.Level04UId, prj.EstimateNoOfEmployees;
  
  SELECT @TOTAL_SUM = SUM(mid_value) from @TempRangeTable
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

