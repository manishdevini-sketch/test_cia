CREATE PROCEDURE usp_grantexecutepermissions      
@name nvarchar(max) = null    
AS          
BEGIN          
    -- Temporary table to store function app users          
    SELECT name          
    INTO #functionappusers          
    FROM sys.database_principals          
    WHERE authentication_type_desc = 'EXTERNAL'          
    AND name != 'dbo';          
          
    -- Cursor to iterate over all procedures          
    DECLARE @procName NVARCHAR(MAX);        
 DECLARE @userName NVARCHAR(MAX);        
DECLARE @functionApp1 NVARCHAR(MAX);      
 DECLARE @sql NVARCHAR(MAX);      
      
 DECLARE functionapp CURSOR FOR          
 SELECT name FROM #functionappusers;      
      
    DECLARE @functionName NVARCHAR(MAX);      
       
 OPEN functionapp;      
 FETCH NEXT FROM functionapp INTO @functionApp1;      
      
 WHILE @@FETCH_STATUS = 0          
 BEGIN      
        
    DECLARE functionCursor CURSOR FOR      
       SELECT QUOTENAME(s.name) + '.' + QUOTENAME(o.name) AS function_name      
       FROM sys.objects o      
       INNER JOIN sys.schemas s ON o.schema_id = s.schema_id      
       WHERE o.type_desc = 'SQL_SCALAR_FUNCTION' AND s.name = 'dbo';      
       
 OPEN functionCursor;      
    FETCH NEXT FROM functionCursor INTO @functionName;      
      
  WHILE @@FETCH_STATUS = 0      
    BEGIN      
             
        SET @sql = 'GRANT EXECUTE ON ' + @functionName +' TO ' + QUOTENAME(@functionApp1) + ';';    -- Replace [user_or_role] with the desired user or role      
      
        EXEC sp_executesql @sql;      
  print @sql      
      
        FETCH NEXT FROM functionCursor INTO @functionName;      
    END;      
      
 CLOSE functionCursor;          
 DEALLOCATE functionCursor;        
      
 FETCH NEXT FROM functionapp INTO @functionApp1;        
 END      
  CLOSE functionapp;          
 DEALLOCATE functionapp;      
 select 'granted scalar function permission'    
    
------------------------------------------------------------------------------------------------------------------------------------    
-----------------------------------------------------------------------------------------------------------------------------------    
    
    
 DECLARE userCur CURSOR FOR          
        SELECT name FROM #functionappusers;          
          
        OPEN userCur;          
        FETCH NEXT FROM userCur INTO @userName;          
          
        WHILE @@FETCH_STATUS = 0          
        BEGIN          
  DECLARE cur CURSOR FOR          
  SELECT QUOTENAME(SCHEMA_NAME(schema_id)) + '.' + QUOTENAME(name)          
  FROM sys.procedures;          
          
  OPEN cur;          
  FETCH NEXT FROM cur INTO @procName;          
   WHILE @@FETCH_STATUS = 0          
        BEGIN          
            SET @sql = 'GRANT EXECUTE ON ' + @procName + ' TO ' + QUOTENAME(@userName) + ';';          
            EXEC sp_executesql @sql;          
          
            -- Print message after execution          
            PRINT 'Execution completed for ' + @userName+' Procedure '+@procName;          
  print @sql    
   --select @userName as FunctionAppName,@procName as ProcedureName        
            FETCH NEXT FROM cur INTO @procName;         
  END        
  CLOSE cur;          
        DEALLOCATE cur;          
          
        FETCH NEXT FROM userCur INTO @userName;          
        
  END        
  CLOSE userCur;          
  DEALLOCATE userCur;    
   select 'granted stored Procrdure permission'    
    
      
-------------------------------------------------------------------------------------------------------------------    
--------------------------------------------------------------------------------------------------------------------    
    
    
    
    DECLARE @functionNames NVARCHAR(MAX);    
 DECLARE @functionApp2 NVARCHAR(MAX);    
    
    
  DECLARE functionapp CURSOR FOR          
  SELECT name FROM #functionappusers;      
      
   -- DECLARE @functionName NVARCHAR(MAX);      
       
 OPEN functionapp;      
 FETCH NEXT FROM functionapp INTO @functionApp2;     
   
     
      
 WHILE @@FETCH_STATUS = 0          
 BEGIN      
    
    DECLARE functionCursor CURSOR FOR    
    
  SELECT     
    ROUTINE_SCHEMA + '.' + ROUTINE_NAME AS function_name    
    FROM     
     INFORMATION_SCHEMA.ROUTINES    
    WHERE     
     ROUTINE_TYPE = 'FUNCTION'    
     AND DATA_TYPE = 'TABLE'    
     AND ROUTINE_SCHEMA = 'dbo'; -- Change this to your schema if it's not dbo    
    
    
    OPEN functionCursor;      
    FETCH NEXT FROM functionCursor INTO @functionNames;      
    
  WHILE @@FETCH_STATUS = 0      
    BEGIN      
    
    
      
        --DECLARE @sql NVARCHAR(MAX);    
        SET @sql = 'GRANT SELECT ON ' + @functionNames + ' TO '+QUOTENAME(@functionApp2) + ';';  -- Replace [user_or_role] with the desired user or role    
    
    
        EXEC sp_executesql @sql;    
  print @sql    
    
        FETCH NEXT FROM functionCursor INTO @functionNames;    
    END;    
    
   CLOSE functionCursor;          
 DEALLOCATE functionCursor;        
      
 FETCH NEXT FROM functionapp INTO @functionApp2;        
 END    
   CLOSE functionapp;          
 DEALLOCATE functionapp;      
    
      select 'granted  Tabular function permission'    
  
IF @name != null  
BEGIN  
 SET @SQL = 'CREATE USER ' + QUOTENAME(@name) + ' FROM EXTERNAL PROVIDER;'  
    EXEC sp_executesql @SQL  
  
    -- Add user to db_datareader role  
    SET @SQL = 'ALTER ROLE db_datareader ADD MEMBER ' + QUOTENAME(@name) + ';'  
    EXEC sp_executesql @SQL  
  
    -- Add user to db_datawriter role  
    SET @SQL = 'ALTER ROLE db_datawriter ADD MEMBER ' + QUOTENAME(@name) + ';'  
    EXEC sp_executesql @SQL  
END  
    
    
    
    
 SELECT 'Execution completed for all users' AS Message;          
 END 