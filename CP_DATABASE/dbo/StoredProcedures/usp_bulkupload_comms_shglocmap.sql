CREATE PROCEDURE [dbo].[usp_bulkupload_comms_shglocmap]                                
    (                                
    @JsonCsvData NVARCHAR(MAX),                                
    @projectUId uniqueidentifier                               
)                                
AS                                
BEGIN                                
                               
    -- Insert statements for procedure here                                                                                            
    BEGIN TRY                                                                              
     SET NOCOUNT ON;                                                                          
  BEGIN TRANSACTION                                                                              
                                                                              
                                                                              
        Begin                                
        DECLARE @RowStatusId uniqueidentifier = '00100000-0000-0000-0000-000000000000';                                
        DECLARE @clientLabelLocation1 NVARCHAR(MAX);                                
        DECLARE @clientLabelLocation2 NVARCHAR(MAX);                                
        DECLARE @clientLabelLocation3 NVARCHAR(MAX);                               
        DECLARE @clientLabelShgLowestLoc NVARCHAR(MAX);                               
        Declare @clientLabelLevel04 NVARCHAR(MAX);                                
        DECLARE @Delimiter NVARCHAR(MAX)='|'                                                      
                                  
        declare @ShgLocCount int                              
        declare @ContentCount int                                
        declare @Level04Count int                                
        declare @clientid uniqueidentifier                                
        DECLARE @Error NVARCHAR(MAX)             
            
        select @clientid = clientUID                                
        from Program P                                
            inner join Project PR WITH (NOLOCK)                               
            on P.ProgramUId = PR.ProgramUId                                
                and PR.ProjectUID = @projectUID                                
                and PR.RowStatusUId = @RowStatusId                                
                and P.RowStatusUId = @RowStatusId                                
                                
        -----------------------------------------------------------------------------                                                            
        ---ProjectId Validation                                                            
        ----------------------------------------------------------------------------                                                            
       SET @error = dbo.fn_convert_error('422', 'ProjectId is not valid')                                
        IF @clientid IS NULL                                                                    
                THROW 50000, @error, 1;                                
                             
                              
                                        
        SELECT j.CommunicationUID,                                
            j.Title,                                                       
            j.Level04,                    
            j.ShgLoc,                                
            j.ErrorDescription          
  into #COMMS        
         FROM                                
            OPENJSON(@JsonCsvData)                                                                
                WITH                                                               
                (                                                                
                    CommunicationUId uniqueidentifier '$.ID',                              
               Title nvarchar(max) '$.Title',                                                            
       Level04 nvarchar(max) '$.Level04',                                                                                     
       ShgLoc nvarchar(max) '$.ShgLoc',                                                                                 
       ErrorDescription NVARCHAR(MAX) '$.ErrorDescription'                                                            
       ) As j          
        
    
  DECLARE @ShgLocJSON table(Communicationid UNIQUEIDENTIFIER NULL, Title NVarchar(MAX), LocationId INT NULL, Level04Id INT NULL);                            
  Insert into @ShgLocJSON      
(      
    Communicationid,      
    title,      
    LocationId,      
    Level04Id      
)      
SELECT distinct t.CommunicationUId,      
       t.Title,      
       lbs.LocationId,      
       lbs.Level04Id      
FROM #COMMS AS t      
    CROSS APPLY      
(      
    SELECT s.value AS Level04,      
           lh.LocationId,      
           l4.Level04Id      
    FROM string_split(t.Level04, @Delimiter)s      
        INNER JOIN Level04 l4      
            ON l4.name = s.value      
               and l4.RowStatusUId = @RowStatusId      
        INNER join ProjectLevel04Map as plm      
            on plm.Level04UId = l4.Level04UId      
               and plm.ProjectUId = @projectUID      
               and plm.RowStatusUId = @RowStatusId      
        INNER JOIN Level04LocationHierarchyMap llm      
            ON plm.ProjectLevel04MapUId = llm.ProjectLevel04MapUId      
               and llm.RowStatusUId = @RowStatusId      
        INNER JOIN LocationHierarchy lh      
            ON lh.LocationUId = llm.LocationUId      
               and lh.RowStatusUId = @RowStatusId      
) AS lbs      
      
SELECT distinct t.CommunicationUID as CommunicationUID,      
       t.Title as Title,      
       TRY_CAST(loc.value AS INT) AS locId      
INTO #loc      
FROM #COMMS t      
    CROSS APPLY OPENJSON(t.ShgLoc) AS loc;      
      
select distinct slj.Communicationid,      
       slj.Level04Id,      
       slj.LocationId,      
       slj.Title      
INTO #shgloccombine      
from @ShgLocJSON slj      
    INNER JOIN #loc l      
        ON slj.Communicationid = l.CommunicationUID      
           AND slj.Title = l.Title      
           AND slj.LocationId = l.locId        
       
       SELECT t.title,        
       t.Communicationid,        
       JSON_QUERY(CONCAT(        
           '{ "stakeholders": ',        
           (        
               SELECT sh.Level04Id AS shg,       
                      JSON_QUERY(CONCAT('[', [dbo].[fn_uniquewords](STRING_AGG(CAST(locs.locationid AS NVARCHAR(MAX)), ','), ','), ']')) AS loc        
               FROM #shgloccombine locs        
               JOIN (    
                   SELECT DISTINCT title, Level04Id, Communicationid     
                   FROM #shgloccombine    
               ) AS sh        
                   ON sh.title = t.title        
                      AND sh.Level04Id = locs.Level04Id        
                      AND sh.Communicationid = t.Communicationid    
                      AND locs.Communicationid = t.Communicationid    
      and locs.Title =t.title  
               GROUP BY sh.Level04Id        
               FOR JSON PATH        
           ),        
           '}'        
       )) AS stakeholder_json        
FROM        
    (SELECT DISTINCT title, Communicationid FROM #shgloccombine) AS t;    
                                                
        commit TRANSACTION;                                                                  
                                                                      
                                                                
 Drop table IF EXISTS #level04main                                       
 Drop table IF EXISTS #InvalidLocations            
    END                                                   
    END TRY                                 
    BEGIN CATCH                                                                       
                                                                              
        -- Handle any errors that occur during the execution.                                                            
        -- Roll back the transaction and return an error message.                                                                                            
        PRINT 'ROLLBACK'                
        --ROLLBACK TRANSACTION                                                                     
        ROLLBACK                  
        PRINT ERROR_MESSAGE()                                                             
        --PRINT dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())                                                                    
        select (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) AS Error                                                                              
                                                                              
    End CATCH                                
                                
END