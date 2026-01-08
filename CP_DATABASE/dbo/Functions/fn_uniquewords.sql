
CREATE   FUNCTION [dbo].[fn_uniquewords]
(
  @String NVARCHAR(MAX) ,
  @Separator NVARCHAR(2)
)
RETURNS NVARCHAR(MAX)
WITH SCHEMABINDING
AS
BEGIN
  DECLARE @Result NVARCHAR(MAX);
  WITH MY_CTE AS ( SELECT Distinct(value) FROM STRING_SPLIT(@String, @Separator) where value is not null )
  SELECT @Result = STRING_AGG(value, @Separator) FROM MY_CTE
  RETURN @Result
END
GO

