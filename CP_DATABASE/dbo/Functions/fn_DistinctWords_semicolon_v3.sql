CREATE FUNCTION [dbo].[fn_DistinctWords_semicolon_v3]  
(  
  @String NVARCHAR(MAX)  
)  
RETURNS NVARCHAR(MAX)  
WITH SCHEMABINDING  
AS  
BEGIN  
  RETURN (  
    SELECT STRING_AGG(value, ',')   
    FROM (SELECT DISTINCT value FROM STRING_SPLIT(@String, '␟')) AS MY_CTE  
  );  
END