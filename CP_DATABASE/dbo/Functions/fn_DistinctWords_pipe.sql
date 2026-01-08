-- modified

CREATE FUNCTION [dbo].[fn_DistinctWords_pipe]
(
  @String NVARCHAR(MAX)  
)
RETURNS NVARCHAR(MAX)
WITH SCHEMABINDING
AS
BEGIN
  DECLARE @Result NVARCHAR(MAX);
  WITH MY_CTE AS ( SELECT Distinct(value) FROM STRING_SPLIT(@String, '|')  )
  SELECT @Result = STRING_AGG(value, '|') FROM MY_CTE
  RETURN @Result
END
GO

