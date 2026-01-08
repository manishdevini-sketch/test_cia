CREATE FUNCTION dbo.fn_GetSecondElements(@inputString NVARCHAR(MAX))
RETURNS NVARCHAR(MAX)
AS
BEGIN
    DECLARE @result NVARCHAR(MAX) = '';
    DECLARE @tempString NVARCHAR(MAX);
    DECLARE @firstPart NVARCHAR(100), @secondPart NVARCHAR(100);
    DECLARE @pos INT;

    -- Split the input string by the semicolon first
    WHILE CHARINDEX('|', @inputString) > 0
    BEGIN
        -- Extract the part before the semicolon
        SET @tempString = LEFT(@inputString, CHARINDEX('|', @inputString) - 1);
        SET @inputString = RIGHT(@inputString, LEN(@inputString) - CHARINDEX('|', @inputString));

        -- Split this part by the slash
        SET @pos = CHARINDEX('/', @tempString);

        IF @pos > 0
        BEGIN
            SET @firstPart = LEFT(@tempString, @pos - 1);
            SET @secondPart = RIGHT(@tempString, LEN(@tempString) - @pos);
            
            -- Append the second element to result, separated by semicolon
            IF LEN(@result) > 0
                SET @result = @result + '|' + @secondPart;
            ELSE
                SET @result = @secondPart;
        END
    END

    -- Handle the last part (after the last semicolon)
    IF LEN(@inputString) > 0
    BEGIN
        SET @tempString = @inputString;
        SET @pos = CHARINDEX('/', @tempString);

        IF @pos > 0
        BEGIN
            SET @firstPart = LEFT(@tempString, @pos - 1);
            SET @secondPart = RIGHT(@tempString, LEN(@tempString) - @pos);
            
            -- Append the second element to result
            IF LEN(@result) > 0
                SET @result = @result + '|' + @secondPart;
            ELSE
                SET @result = @secondPart;
        END
    END

    RETURN @result;
END;
GO

