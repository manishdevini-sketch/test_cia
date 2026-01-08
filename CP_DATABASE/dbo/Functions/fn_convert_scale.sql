CREATE FUNCTION [dbo].[fn_convert_scale]
(@value FLOAT)
RETURNS NVARCHAR(MAX)
AS
BEGIN
DECLARE @scale NVARCHAR(MAX)    
	SET @scale = 
	CASE   
		WHEN @value = null THEN null 
		WHEN @value = 0 THEN 'No Impact' 
		WHEN @value >= 0.01 and @value < 1.01 THEN 'Very Low'
		WHEN @value >= 1.01 AND @value < 2.01 THEN 'Low'  
		WHEN @value >= 2.01 AND @value < 3.01 THEN 'Medium'  
		WHEN @value >= 3.01 AND @value < 4.01 THEN 'High'  
		WHEN @value >= 4.01 AND @value < 5.01 THEN 'Very High'  
	END
    RETURN @scale;
END
GO

