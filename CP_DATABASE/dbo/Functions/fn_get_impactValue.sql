CREATE FUNCTION dbo.fn_get_impactValue (@Impact NVARCHAR(MAX))    
RETURNS INT    
AS    
BEGIN    
    RETURN     
        CASE @Impact    
            WHEN 'No Impact' THEN 0    
            WHEN 'Very Low' THEN 1    
            WHEN 'Low' THEN 2    
            WHEN 'Medium' THEN 3    
            WHEN 'High' THEN 4    
            WHEN 'Very High' THEN 5    
            ELSE NULL -- Handle unexpected values    
        END;    
END; 