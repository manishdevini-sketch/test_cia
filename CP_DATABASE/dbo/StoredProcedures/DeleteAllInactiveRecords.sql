CREATE PROCEDURE DeleteAllInactiveRecords          
    @days_threshold INT            
AS            
BEGIN        
    -- Calculate the threshold date            
    DECLARE @threshold_date DATETIME;            
    DECLARE @inactive NVARCHAR(40) = '00200000-0000-0000-0000-000000000000';          
    SET @threshold_date = DATEADD(DAY, -@days_threshold, GETDATE());            
      
    -- Table names to delete from      
    DECLARE @tables TABLE (TableName NVARCHAR(255));      
    INSERT INTO @tables (TableName)      
    VALUES       
        ('CommLocationMap'), ('CommLevel04Map'), ('CommContentTypeMap'), ('CommWorkstreamMap'),           
        ('CommLanguageMap'), ('CommCIMap'), ('CILocationMap'), ('CILevel04Map'),           
        ('CIBPHMap'), ('CIWorkstreamMap'), ('CINotesMap'), ('ChangeImpactSubCategoriesScores'),           
        ('Level04PersonaMap'), ('Level04LocationHierarchyMap'), ('Level04Level03Map'), ('ProjectLevel04Map'),           
        ('ProjectPhaseMilestone'), ('ProjectPhaseMap'), ('ProjectWorkStreamMap'),           
        ('ProgramPhaseMilestone'), ('ProgramPhaseMap'), ('ClientLabelMap'), ('ClientLanguageMap'),           
        ('DataConsent'),  ('UserProjectMap'), ('UserProgramMap'), ('UserRolemap'),          
        ('ProjectOverviewDetails'), ('ProgramOverviewDetails'), ('Communication'),           
        ('ChangeImpact'), ('Level04'), ('Project'), ('Program'),         
        ('LevelHierarchy'),          
        ('LocationHierarchy'),           
        ('BusinessProcessHierarchy'), ('Userinfo');        
      
    DECLARE @tableName NVARCHAR(255);      
    DECLARE @sql NVARCHAR(MAX);      
      
  
    DECLARE table_cursor CURSOR FOR       
    SELECT TableName FROM @tables;      
      
    OPEN table_cursor;      
    FETCH NEXT FROM table_cursor INTO @tableName;  
  
 IF @tableName = 'ChangeImpact'  
 BEGIN  
  
 DELETE c   FROM CIFileProcessingDetail AS c  JOIN project AS p ON p.projectuid = c.projectuid  WHERE p.RowStatusUId = @inactive  
  
 Delete c from ChangeImpactIntermediate as c  
 join ChangeImpact as ci on  
 c.changeimpactuid = ci.changeimpactuid  
 where ci.rowstatusuid = @inactive  
  
 END  
   
 IF @tableName = 'ChangeImpactSubCategoriesScores'  
 BEGIN  
 update c set c.rowstatusuid = '00200000-0000-0000-0000-000000000000'   
 from ChangeImpactSubCategoriesScores c  
 join ChangeImpact as ci  
 on ci.changeimpactuid=c.ChangeImpactUId  
 where ci.RowStatusUId = @inactive  
 and c.RowStatusUId ='00100000-0000-0000-0000-000000000000'  
  
  
 END  
   
      
    WHILE @@FETCH_STATUS = 0      
    BEGIN      
        SET @sql = 'BEGIN TRY     
    
                        DELETE FROM ' + @tableName + ' WHERE rowstatusuid = @inactive AND modifiedon < @threshold_date;      
                    END TRY      
                    BEGIN CATCH      
                        INSERT INTO Inactiverecordsaudit (ErrorNumber, ErrorMessage, ErrorProcedure, ErrorLine, ErrorTime)            
                        VALUES (ERROR_NUMBER(), ERROR_MESSAGE(), ERROR_PROCEDURE(), ERROR_LINE(), GETDATE());      
                    END CATCH';          
        EXEC sp_executesql @sql, N'@inactive NVARCHAR(40), @threshold_date DATETIME', @inactive, @threshold_date;   
    
  print @tableName      
  print @sql      
        FETCH NEXT FROM table_cursor INTO @tableName;      
    END;      
      
    CLOSE table_cursor;      
    DEALLOCATE table_cursor;      
      
    PRINT 'All inactive records deleted successfully.';           
    SELECT 'Success' AS outputs;      
END;