CREATE FUNCTION dbo.fn_convert_error(@errorNumber VARCHAR(MAX),@errorMessage VARCHAR(MAX))
RETURNS NVARCHAR(MAX)
AS
BEGIN
DECLARE @JSON NVARCHAR(MAX)
    SET @JSON = '{"status": ' + @errorNumber + ', "message": ' + '"' + @errorMessage + '"' + '}'
    RETURN @JSON;
END
GO

