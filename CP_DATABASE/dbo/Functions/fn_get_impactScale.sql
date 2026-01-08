CREATE FUNCTION dbo.fn_get_impactScale (@Impact INT NULL)    
RETURNS NVARCHAR(20)    
AS    
BEGIN    
    RETURN     
        CASE @Impact    
            WHEN 0  THEN 'No Impact'    
            WHEN  1 THEN  'Very Low'   
            WHEN 2  THEN 'Low'    
            WHEN 3  THEN 'Medium'    
            WHEN 4  THEN 'High'   
            WHEN 5  THEN 'Very High'   
            ELSE NULL -- Handle unexpected values    
        END;    
END; 