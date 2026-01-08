CREATE FUNCTION fn_getClientLowestLocation (@clientuid UNIQUEIDENTIFIER)      
RETURNS INT      
AS      
BEGIN   
DECLARE @Active VARCHAR(36)= '00100000-0000-0000-0000-000000000000'   
    DECLARE @lowest_location INT;      
    select @lowest_location = max(level)  FROM client c      
        LEFT JOIN locationhierarchy l1 ON l1.clientuid = c.clientuid  AND 
			l1.rowstatusuid = @Active      
            AND c.rowstatusuid = @Active  
			where l1.clientuid= @clientuid       
    RETURN @lowest_location;      
END;