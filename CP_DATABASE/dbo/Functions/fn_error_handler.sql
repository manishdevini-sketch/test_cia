CREATE FUNCTION dbo.fn_error_handler(@errorNumber INT,@errorMessage VARCHAR(MAX))
RETURNS NVARCHAR(MAX)
AS
BEGIN
DECLARE @JSON NVARCHAR(MAX),@status INT
DECLARE @error VARCHAR(MAX) = @errorMessage;
    SET @status = CASE WHEN @errorNumber = 50000 THEN 422 ELSE 500 END
    SET @JSON = CASE WHEN @errorNumber = 50000 THEN (
        SELECT *
		FROM OPENJSON(@error) WITH (
				[status] INT '$.status',
				message VARCHAR(MAX) '$.message'
				)
		FOR JSON PATH
    ) ELSE (
        SELECT [status] = @status,
			message = (
				SELECT ERROR_MESSAGE()
				)
		FOR JSON PATH
    ) END
    RETURN @JSON;
END
GO

