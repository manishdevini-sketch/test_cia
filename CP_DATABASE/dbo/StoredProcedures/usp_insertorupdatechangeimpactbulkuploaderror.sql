-- =============================================
/*
Procedure:          [usp_insertorupdatechangeimpactbulkuploaderror]
Create Date:        2025-03-17
Author:             CHOUDHARY, SIDRA
Description:        This SP will insert/update the ChangeImpact Bulkupload validation error in temp table
Call by:            Repo - [CP_Changeimpact]
*/

-- =============================================
/*
exec usp_insertorupdatechangeimpactbulkuploaderror
     @FileProcessingDetailUId=:fileProcessingDetailId,
     @ErrorResponse=:errorResponseString,
     @ErrorFileName=:ciErroFileNameResult
*/

CREATE PROCEDURE usp_insertorupdatechangeimpactbulkuploaderror
    @FileProcessingDetailUId UNIQUEIDENTIFIER,
    @ErrorResponse NVARCHAR(MAX),
    @ErrorFileName NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
 
    MERGE INTO ChangeImpactBulkUploadError AS target
    USING (VALUES 
            (@FileProcessingDetailUId, @ErrorResponse, @ErrorFileName)
          ) AS source (FileProcessingDetailUId, ErrorResponse, ErrorFileName)
    ON target.FileProcessingDetailUId = source.FileProcessingDetailUId
    WHEN MATCHED THEN
        UPDATE SET ErrorResponse = source.ErrorResponse, ErrorFileName = source.ErrorFileName
    WHEN NOT MATCHED BY TARGET THEN
        INSERT (FileProcessingDetailUId, ErrorResponse, ErrorFileName)
        VALUES (source.FileProcessingDetailUId, source.ErrorResponse, source.ErrorFileName);

    UPDATE CIFileProcessingDetail
    SET Status = 'Failed',
        modifiedon = GETDATE()
    WHERE FileProcessingDetailUid = @FileProcessingDetailUId;
END;