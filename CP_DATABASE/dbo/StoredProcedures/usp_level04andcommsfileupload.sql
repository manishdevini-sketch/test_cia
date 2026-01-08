CREATE PROCEDURE [dbo].[usp_level04andcommsfileupload]        
(        
    @jsonData NVARCHAR(MAX),        
    @topic NVARCHAR(MAX),        
    @userInfoUId UNIQUEIDENTIFIER      
)        
AS              
BEGIN              
    BEGIN TRY          
        BEGIN TRANSACTION;        
      
        DECLARE @status NVARCHAR(MAX);      
        DECLARE @fileprocessingId UNIQUEIDENTIFIER = NULL;       
        DECLARE @error NVARCHAR(MAX);   
  DECLARE @errorFileName NVARCHAR(MAX); 
  Declare @projectId NVARCHAR(MAX); 
  DECLARE @InsertedFileProcessingDetailUIds TABLE (FileProcessingDetailUid UNIQUEIDENTIFIER);
       Declare @ActiveId NVARCHAR(MAX)='00100000-0000-0000-0000-000000000000' ; 

        SELECT *        
        INTO #main         
        FROM OPENJSON(@jsonData)        
        WITH        
        (      
            clientUId UNIQUEIDENTIFIER '$.clientId',        
            projectUId UNIQUEIDENTIFIER '$.projectId',        
            fileName NVARCHAR(MAX) '$.fileName',        
            status NVARCHAR(MAX) '$.status',        
            FileProcessingDetailUId NVARCHAR(MAX) '$.fileProcessingDetailId',  
   ErrorFileName NVARCHAR(MAX) '$.errorFileName'  
        );        
      
        SELECT @status = status,      
               @fileprocessingId = FileProcessingDetailUId,  
      @errorFileName = ErrorFileName,  
		@projectId=  projectUId
        FROM #main;      
      
        SET @error = dbo.fn_convert_error('422', 'ProjectId or clientId is not valid');          
          
        IF NOT EXISTS       
        (      
            SELECT 1       
            FROM #main AS m        
            JOIN Client AS cl ON cl.clientuid = m.clientUId         
            JOIN program AS pr ON pr.clientUId = cl.clientuid        
            JOIN project AS p ON p.projectUId = m.projectUId AND pr.ProgramUId = p.ProgramUId        
            WHERE cl.RowStatusUId = @ActiveId      
              AND p.Rowstatusuid = @ActiveId       
              AND pr.Rowstatusuid = @ActiveId     
        )        
        THROW 50000, @error, 1;       

         
  IF @status = 'Draft'  
  BEGIN  

   SET @error = dbo.fn_convert_error('422', 'The file is already present in InProgress status. Please wait while we process the existing file.'); 
  if EXISTS (Select top 1 * from fileprocessingdetail 
		where ProjectUId = @projectId 
		and status!='Completed' and status != 'Failed' and status != 'Seen'  
		and CreatedBy=@userInfoUId and topic = @topic)
		THROW 50000, @error, 1;   

        INSERT INTO FileProcessingDetail         
        (Topic, ClientUId, ProjectUId, FileName, Status, CreatedBy,ProgressIndicator) 
		OUTPUT INSERTED.FileProcessingDetailUid INTO @InsertedFileProcessingDetailUIds (FileProcessingDetailUid)
        SELECT         
            @topic,        
            clientUId,        
            projectUId,        
            fileName,        
            'InProgress',        
            @userInfoUId,'Uploading'        
        FROM #main;   
  END  
      
    
        UPDATE FileProcessingDetail
SET 
    Status = @status,
    ModifiedBy = @userInfoUId,
    ModifiedOn = GETDATE(),
    errorfile = CASE WHEN @status = 'Failed' THEN @errorFileName ELSE errorfile END
WHERE FileProcessingDetailUId = @fileprocessingId
  AND (@status IN ('InProgress', 'Completed', 'Failed'));   
      
		
	        
       IF @topic = 'COMMUNICATION'
	BEGIN
        IF @status = 'Draft'   
        BEGIN  
            SELECT FileProcessingDetailUid as fileProcessingDetailId   
            FROM @InsertedFileProcessingDetailUIds;  
        END  
        ELSE   
        BEGIN  
            SELECT 'Updated the record' AS message;  
        END;
	END
	IF @topic = 'STAKEHOLDER'
	BEGIN
		
        SELECT 
            'true' AS success, 
            CASE 
                WHEN @status = 'Draft' 
                THEN (SELECT FileProcessingDetailUid as fileProcessingDetailId FROM @InsertedFileProcessingDetailUIds 
				FOR JSON PATH, WITHOUT_ARRAY_WRAPPER)
                ELSE (SELECT 'Updated the record' AS message FOR JSON PATH, WITHOUT_ARRAY_WRAPPER)
            END AS data
        
	END
      
        COMMIT TRANSACTION;             
    END TRY              
    BEGIN CATCH              
                                                
        PRINT 'ROLLBACK';              
        ROLLBACK TRANSACTION;              
        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error;              
    END CATCH;              
END;