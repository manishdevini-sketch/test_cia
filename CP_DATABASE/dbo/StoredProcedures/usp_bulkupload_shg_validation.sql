-- sp_helptext usp_bulkupload_shg_validation

/*

EXEC usp_bulkupload_shg_validation
@jsoncsvdata=N'[{"ID":"315D308E-EE10-4D53-9CE0-FAD7B1E9AF25","StakeholderID":"","ActionType":"Edit","Involvement":"High",
"ShgLoc":"{\"SHGLocjson\":[\"1\",\"1\",\"1\",\"1\",\"1\",\"1\",\"10\"]}",
"Level03":"A1",
"Location3":"USA/Ohio/Springfield|USA/Ohio/Springfield|Africa/Nigeria/Abuja|USA/Illinois/Springfield|USA/Ohio/Springfield1|USA/Ohio/Springfield2|USA/Ohio/Springfield3","Name":"Test Stakeholder001","EstimateNoOfEmployees":"[1-10]","InfluenceLevel":"Medium","GroupDesc":"Test","MotivationsDesc":"[1-10]","ConcernsDesc":"Not Any","Level04UId":"315D308E-EE10-4D53-9CE0-FAD7B1E9AF25","Personas":"Test"},{"ID":null,"StakeholderID":"","ActionType":"Add","Involvement":"Medium","ShgLoc":"{\"SHGLocjson\":[\"8F656469-2D81-47B1-AD05-00231E6B49A5\"]}","Level03":"assitant","Location3":"Location 1.1/Location2.5/Location 3.50","Name":"ABC2","EstimateNoOfEmployees":"[11-50]","InfluenceLevel":"Medium","GroupDesc":"Test","MotivationsDesc":"[1-10]","ConcernsDesc":"Not Any","Level04UId":null,"Personas":""}]',
@ProjectUId=N'32DE5C14-FF5F-496F-A029-2F079EA2638F',
@FileProcessingDetailId=N'0192EA27-4083-490E-9526-5E0018158FFF'


*/          
        
        
CREATE PROCEDURE [dbo].usp_bulkupload_shg_validation                         
    @JsonCsvData NVARCHAR(MAX),                                
    @ProjectUId uniqueidentifier,                                
    @FileProcessingDetailId uniqueidentifier                                
AS                                
BEGIN                                
    BEGIN TRY                                                      
        BEGIN TRANSACTION;                                                      
                                                       
  DECLARE @RowStatusId NVARCHAR(255) = '00100000-0000-0000-0000-000000000000';                               
  DECLARE @error VARCHAR(MAX)                                 
  DECLARE @clientid uniqueidentifier                                
  DECLARE @clientLabelLocation1 NVARCHAR(MAX);                                                      
  DECLARE @clientLabelLocation2 NVARCHAR(MAX);                                                      
  DECLARE @clientLabelLocation3 NVARCHAR(MAX);                             
  DECLARE @clientLabelSHGLocJson NVARCHAR(MAX);                            
  DECLARE @clientLabelLevel03 NVARCHAR(MAX);                                   
  DECLARE @separator NVARCHAR(1) = '|'                                  
                                                      
      set @clientid =                                                          
            (                                                          
     select clientUID                                
    from Program P                                
        inner join Project PR                                
        on P.ProgramUId = PR.ProgramUId                                
            and PR.ProjectUID = @ProjectUId                                
            and PR.Rowstatusuid = @RowStatusId                               
    WHERE P.Rowstatusuid = @RowStatusId                                                         
            )                                                          
                                                          
                                                            
   SET @error = dbo.fn_convert_error('422', 'ProjectId is not valid')                                                          
            IF @clientid is NULL                                                          
                THROW 50000, @error, 1;                                                          
                                                         
                        
             DECLARE @SHG [dbo].[Level04BulkTemp]                            
            INSERT into @SHG               
    SELECT j.Level04UId,   
        j.StakeholderID,  
       j.ActionType,  
        j.Name as Name,                                
       j.EstimateNoOfEmployees EstimateNoOfEmployees,                                
        j.InfluenceLevel,                                
        j.Involvement,                                
        j.GroupDesc as GroupDesc,                                
        j.MotivationsDesc as MotivationsDesc,                                
        j.ConcernsDesc as ConcernsDesc,                  
        j.Location1 as Location1,  
        CASE WHEN j.Location2 is null or j.Location2 = ''       
        THEN null                                            
        ELSE j.Location2 END AS Location2,        
        CASE WHEN j.Location3 is null or j.Location3 = ''       
        THEN null                                            
        ELSE j.Location3 END AS Location3,                   
        j.ShgLoc AS ShgLoc,                              
        j.Level03 as Level03,                                
        j.Personas as Personas,                               
        null as ProjectLevel04MapUId,                                
        @ProjectUId,                                
     CASE WHEN j.ErrorDescription is null or j.ErrorDescription = ''       
          THEN NULL                                               
          ELSE j.ErrorDescription end As ErrorDescription                    
    FROM                                
     OPENJSON(@JsonCsvData)                                                     
                WITH                                         
                (                                                          
     Level04UId uniqueidentifier '$.ID',  
  StakeholderID NVARCHAR(MAX) '$.StakeholderID',  
  ActionType NVARCHAR(MAX)  '$.ActionType',                                      
     Name NVARCHAR(MAX) '$.Name',                                       
     EstimateNoOfEmployees NVARCHAR(50) '$.EstimateNoOfEmployees',                                      
     InfluenceLevel NVARCHAR(50) '$.InfluenceLevel',                                                          
     Involvement NVARCHAR(50) '$.Involvement',                                      
     GroupDesc NVARCHAR(MAX) '$.GroupDesc',                                                     
     MotivationsDesc NVARCHAR(MAX) '$.MotivationsDesc',                                                          
     ConcernsDesc NVARCHAR(MAX) '$.ConcernsDesc',                                       
     Location1 NVARCHAR(MAX) '$.Location1',      
     Location2 NVARCHAR(MAX) '$.Location2',                                                 
     Location3 NVARCHAR(MAX) '$.Location3',                               
     ShgLoc NVARCHAR(MAX) '$.ShgLoc',                             
     Level03 NVARCHAR(MAX) '$.Level03',                                                          
     Personas NVARCHAR(MAX) '$.Personas',       
     ErrorDescription NVARCHAR(MAX) '$.ErrorDescription'                                                      
                ) As j                                    
   
  
DECLARE @ShgLocJSON TABLE (                            
    Level04UId uniqueidentifier,                            
    Name NVARCHAR(MAX),                            
    ShgLocJson NVARCHAR(MAX)                            
);                       
INSERT INTO @ShgLocJSON (Level04UId, Name, ShgLocJson)                            
SELECT Level04UId, Name, ShgLoc                            
FROM @SHG;                            
                            
DECLARE @StakeholderLocations TABLE (                                
    LocationId int,                  
    Level04UId UNIQUEIDENTIFIER,                            
    Name NVARCHAR(MAX)       
);             
INSERT INTO @StakeholderLocations (Level04UId, Name, LocationId)        
SELECT         
    s.Level04UId,        
    s.Name,        
    TRY_CAST(loc.value AS int)        
FROM @ShgLocJSON s        
CROSS APPLY OPENJSON(s.ShgLocJson, '$.SHGLocjson') AS loc;  
--SELECT * FROM @StakeholderLocations
DECLARE @projectCount INT;
SELECT shgloc.Name, pmp.ClientUId
INTO #shgProjectCheck
from @StakeholderLocations shgloc
LEFT JOIN LocationHierarchy pmp on pmp.LocationId = shgloc.LocationId  AND pmp.rowstatusuid = @RowStatusId 

-- First, check if more than one distinct project exists
IF (
    (SELECT COUNT(DISTINCT ClientUId) FROM #shgProjectCheck) > 1
    OR
    (
        (SELECT COUNT(DISTINCT ClientUId) FROM #shgProjectCheck) = 1 AND
        (SELECT TOP 1 ClientUId FROM #shgProjectCheck) != @clientid
    )
)
BEGIN
    UPDATE t
    SET t.ErrorDescription = 'This file is for a different client. Please upload the correct one.'
    FROM @shg AS t
    JOIN #shgProjectCheck AS i
        ON t.Name = i.Name;
END

IF (
        (SELECT COUNT(DISTINCT ClientUId) FROM #shgProjectCheck) = 1 AND
        (SELECT TOP 1 ClientUId FROM #shgProjectCheck) = @clientid
)
   BEGIN
    ----------------------------------------------------------------------------                                                      
---- clientlabels storing in variables                                                      
-----------------------------------------------------------------------------                                          
SELECT                          
        @clientLabelLocation1 =MAX(CASE WHEN Field = 'Location1' THEN LabelName END),                                
        @clientLabelLocation2 =MAX(CASE WHEN Field = 'Location2' THEN LabelName END),                                
        @clientLabelLocation3 =MAX(CASE WHEN Field = 'Location3' THEN LabelName END),                         
        @clientLabelLevel03 = MAX(CASE WHEN Field = 'Level03' THEN LabelName END)                                
    FROM ClientLabelMap                                
    WHERE clientuid = @clientId                                
        AND rowstatusuid = @RowStatusId;                             
  SET                       
  @clientLabelSHGLocJson= COALESCE(@clientLabelLocation3, @clientLabelLocation2, @clientLabelLocation1, 'Lowest Location');                      
                        
 -- ----------------------------------------------------------------------------------                                                      
--------------------Level03 Validation -------------------------------------------                                                 
                                              
 UPDATE t
SET t.ErrorDescription = 
    ISNULL(t.ErrorDescription, '') + 
    CASE 
        WHEN ISNULL(t.ErrorDescription, '') <> '' AND invalid.invalidLevel03 IS NOT NULL THEN ', ' +   ISNULL(@clientLabelLevel03,'Level03') + ' '+ invalid.invalidLevel03+  + ' is invalid.' + invalid.invalidLevel03 + ' Select options from the list.'
        WHEN ISNULL(t.ErrorDescription, '') = '' AND invalid.invalidLevel03 IS NOT NULL THEN ISNULL(@clientLabelLevel03,'Level03') + ' '+ invalid.invalidLevel03+ ' is invalid.'   + ' Select options from the list.'
        ELSE null
    END 
FROM @shg AS t
CROSS APPLY (
    SELECT STRING_AGG(invalid_c, ', ') AS invalidLevel03
    FROM (
        SELECT DISTINCT s.value AS invalid_c
        FROM string_split(t.Level03, @separator) s
        LEFT JOIN LevelHierarchy l3 
            ON s.value = l3.Name  
            AND l3.RowStatusUId = @RowStatusId 
            AND l3.Level = 3 
            AND l3.clientuid = @clientid
        LEFT JOIN LevelHierarchy l2 
            ON l2.LevelUId = l3.ParentId    
            AND l2.RowStatusUId = @RowStatusId  
            AND l2.Level = 2
            AND l2.clientuid = @clientid
        LEFT JOIN LevelHierarchy l1 
            ON l1.LevelUId = l2.ParentId                          
            AND l1.RowStatusUId = @RowStatusId 
            AND l1.Level = 1
            AND l1.clientuid = @clientid
        WHERE l3.Name IS NULL
    ) AS invalid_values
) AS invalid
WHERE t.Level03 IS NOT NULL AND t.Level03 <> '';                           
                                           
     
select g.Name,g.LocationId,g.Level04UId ,      
llc.LocationUID                                       
 into #level04main                                            
 from @StakeholderLocations g   
 left join LocationHierarchy as llc       
    on llc.LocationId = g.LocationId   AND LLC.clientuid = @clientId                                         
    and llc.rowstatusuid  = @RowStatusId                            
                             
               
SELECT                                 
    ld.level04uid,                                          
    ld.Name,                                       
    ld.LocationId AS invalidlocations  ,               
 lh.Name as invalidnames                                       
 into #InvalidLocations                                        
FROM #level04main ld                                            
LEFT JOIN #level04main valid                                            
    ON valid.LocationId = ld.LocationId                             
Join LocationHierarchy lh                            
ON lh.LocationId = ld.LocationId                            
WHERE valid.locationUid IS NULL                            
;    
UPDATE t                                      
SET t.ErrorDescription = ISNULL(t.ErrorDescription, '') +                          
              CASE                                      
                  WHEN t.ErrorDescription IS NOT NULL AND t.ErrorDescription <> ''                                       
                  THEN ', ' + @clientLabelSHGLocJson + ' value '                                      
                  ELSE @clientLabelSHGLocJson + ' value '                                      
              END + invalid.invalid_locations + ' is invalid.'                                                
FROM @SHG AS t                                      
CROSS APPLY (                                      
    -- Step 4: Aggregate DISTINCT invalid locations                                      
    SELECT STRING_AGG(invalidnames, ' ,') AS invalid_locations                                      
    FROM (                                      
        SELECT DISTINCT invalidnames                                       
        FROM #InvalidLocations invalid                                      
        WHERE invalid.Name = t.Name                                      
    ) AS distinct_invalids                                      
) AS invalid                                      
WHERE invalid.invalid_locations IS NOT NULL;         
        END            
                        
      --------------------Location Validation end-------------------------------------------                                                 
            -----------------------------------------                                                            
            --updating for Success scenarios                                                           
            -----------------------------------------                                                
                                                         
            SELECT                                
            Level04UId,                  
   StakeholderID,  
         ActionType,  
            Name as Name,                                
            Level03 as Level03,                                
            Personas as Personas,                                
            GroupDesc as GroupDesc,                                
            MotivationsDesc as MotivationsDesc,                                
            ConcernsDesc as ConcernsDesc,                                
            EstimateNoOfEmployees as EstimateNoOfEmployees,        
            Location1 as Location1,       
            Location2 as Location2,                 
            Location3 as Location3,                               
            shgloc AS ShgLoc,                              
            InfluenceLevel,                                
            Involvement,                                
            ErrorDescription                                
        FROM @shg                                
             
  where  (ErrorDescription is null OR  ErrorDescription = ''  )      
          
            SELECT Level04UId,      
   StakeholderID,  
         ActionType,  
            Name as Name,                                
            Level03 as Level03,                                
            Personas as Personas,                                
            GroupDesc as GroupDesc,                                
            MotivationsDesc as MotivationsDesc,                                
            ConcernsDesc as ConcernsDesc,                                
            EstimateNoOfEmployees as EstimateNoOfEmployees,        
            Location1 as Location1,       
            Location2 as Location2,                 
            Location3 as Location3,                               
            InfluenceLevel,                                
            Involvement,    
   shgloc AS ShgLoc,   
            ErrorDescription                                   
        FROM @shg                                
            
  where  (ErrorDescription is not null and ErrorDescription <>'' )         
                                       
            -----------------------------------------                                                            
            --updating for failure scenarios                                                           
            -----------------------------------------                                             
                                            
 Update FileProcessingDetail set                                            
 FailedRecordsCount = (select count(*)                                
    from @SHG                                
    where  ErrorDescription is not null ),                                            
 TotalNumberOfRecords=(select count(*)                                
    from @SHG),                                       
 SuccessRecordsCount = 0,                                    
 ModifiedOn = GETDATE()                                            
 where FileProcessingDetailUId = @FileProcessingDetailId                           
                                      
  COMMIT TRANSACTION;                                                  
         
Drop table IF EXISTS #InvalidLocations                                  
Drop table IF EXISTS #level04main     
                                               
                                                      
    END TRY                                                      
                                                      
                            
    BEGIN CATCH                                                      
        -- Rollback in case of errors                          
        IF @@TRANCOUNT > 0                                                      
                                                             
       PRINT 'ROLLBACK'                                                          
        ROLLBACK TRANSACTION            
   print ERROR_LINE()          
        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error                                                        
                                                    
    END CATCH                                
END;