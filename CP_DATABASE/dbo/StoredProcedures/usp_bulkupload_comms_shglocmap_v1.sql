CREATE PROCEDURE [dbo].[usp_bulkupload_comms_shglocmap_v1]                                  
    (                                  
    @JsonCsvData NVARCHAR(MAX),                                  
    @projectUId uniqueidentifier ,  
 @FileProcessingDetailUId uniqueidentifier  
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
   j.startdate,  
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
       StartDate nvarchar(max) '$.StartDate',                                
      
       ErrorDescription NVARCHAR(MAX) '$.ErrorDescription'                                                              
       ) As j            
          
      
  DECLARE @ShgLocJSON table(Communicationid UNIQUEIDENTIFIER NULL, Title NVarchar(MAX), LocationId INT NULL, Level04Id UNIQUEIDENTIFIER NULL ,startdate nvarchar(max) null);                              
  Insert into @ShgLocJSON        
(        
    Communicationid,        
    title,        
    LocationId,        
    Level04Id ,  
 startdate  
)        
SELECT distinct t.CommunicationUId,        
       t.Title,        
       lbs.LocationId,        
       lbs.Level04UId   ,  
   t.startdate  
FROM #COMMS AS t        
    CROSS APPLY        
(        
    SELECT s.value AS Level04,        
           lh.LocationId,        
           l4.Level04UId        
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
  
  
  
        
  
--select distinct  
  
        
--       slj.LocationId      
              
-- from @ShgLocJSON slj        
--    INNER JOIN #loc l        
--        ON slj.Communicationid = l.CommunicationUID        
--           AND slj.Title = l.Title        
--           AND slj.LocationId = l.locId      
   
insert into CommsIntermediateLocation (FileProcessingDetailUId,    CommunicationUID, Title, Level04UID  , LocationID,startdate)  
select distinct  
  
@FileProcessingDetailUId ,  
slj.Communicationid,    
         slj.Title,  
       slj.Level04Id,        
       slj.LocationId ,  
     slj.startdate        
              
 from @ShgLocJSON slj        
    INNER JOIN #loc l        
        ON slj.Communicationid = l.CommunicationUID        
           AND slj.Title = l.Title        
           AND slj.LocationId = l.locId          
             
                                                  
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

        -- Updating FileProcessingDetail with Failed status
        update [dbo].[FileProcessingDetail]
        set Status = 'Failed'
        where FileProcessingDetailUId = @FileProcessingDetailUId

        --PRINT dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())                                                                      
        select (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) AS Error                                                                                
                                                                                
    End CATCH                                  
                                  
END
GO