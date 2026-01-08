CREATE FUNCTION dbo.fn_normalizedImpactFormula (    
    @CIRaw FLOAT,    
    @MinVal FLOAT,    
    @MaxVal FLOAT    
)      
RETURNS FLOAT      
AS      
BEGIN        
    DECLARE @result FLOAT;      
    
    -- Avoid division by zero by setting result to a default value when @MinVal = @MaxVal    
    SET @result = CASE     
                    WHEN @MinVal = @MaxVal THEN 2.5    
                    ELSE ((@CIRaw - @MinVal) / NULLIF(@MaxVal - @MinVal, 0)) * 5    
                  END;    
    
    -- Return the result      
    RETURN @result;      
END;