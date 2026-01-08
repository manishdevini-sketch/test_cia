CREATE PROCEDURE [dbo].[usp_insertchangeimpactfiledetails]    
(    
    @FileProcessingDetailUId UNIQUEIDENTIFIER = NULL,   
    @clientUID UNIQUEIDENTIFIER,    
    @projectUID UNIQUEIDENTIFIER,    
    @UserInfoUId UNIQUEIDENTIFIER,    
    @FileName NVARCHAR(256)    
)    
AS      
BEGIN      
    DECLARE @error VARCHAR(MAX)      
    DECLARE @activeRowStatusUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000'      
    BEGIN TRY      
        BEGIN TRANSACTION;      
        SET @error = dbo.fn_convert_error('403', 'Provide valid Client UID')      
                   
        IF NOT EXISTS      
        (      
            SELECT 1      
            FROM client      
            WHERE clientuid = @clientUID      
                  and rowstatusuid = @activeRowStatusUId      
        )      
            throw 50000, @error, 1      
      
      
        SET @error = dbo.fn_convert_error('403', 'Provide valid Project UID')      
                
        IF NOT EXISTS      
        (      
            SELECT 1      
            FROM project      
            WHERE ProjectUId = @projectUID      
                  and rowstatusuid = @activeRowStatusUId      
        )      
            throw 50000, @error, 1      
      
      
      
        BEGIN      
                        
            INSERT INTO CIFileProcessingDetail      
            (      
                clientuid,      
                projectuid,      
                FileName,      
                status,      
                totalnumberofrecords,      
                successrecordscount,      
                failedrecordscount,      
                createdon,      
                createdby,  
				ModifiedOn,
				ModifiedBy,
    ProgressIndicator  
            )      
            VALUES      
            (@clientUID, @projectUID, @FileName, 'Draft', 0, 0, 0, GETDATE(), @UserInfoUId,GETDATE(),@UserInfoUId, 'Uploading');      
        END;      
      
        COMMIT TRANSACTION;      
    END TRY      
    BEGIN CATCH      
                   
        ROLLBACK TRANSACTION;      
      
        SELECT error = dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE());      
    END CATCH      
END;