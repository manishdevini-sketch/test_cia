-- =============================================
-- Author: Veena Gangal
-- Create Date: 2024-02-20
-- Description: This SP is used to insert languages for ClientLanguageMap table
-- =============================================

/*
exec usp_languagebulkupload_v2    
  @JsonCsvData = N'[
    {
    "ID": "",
    "Languages":"French"
    },
    {
    "ID": "869516af-3c94-43a9-8e3e-3ee73947d68e",
    "Languages":"English"
    }
  ]',  
  @FileName = 'Language_Export_21-Feb-2024_13-00.csv',
  @UserInfoUId = '63221600-7F3D-4868-A7E8-CB762F4F4846',
  @ClientUId = '70247FCD-7ABC-41E2-8C33-81A8158BD714',
  @ValidRecords = 2
*/
CREATE PROCEDURE [dbo].[usp_lanugagebulkupload_v2]
(
  @JsonCsvData NVARCHAR(MAX),
  @FileName NVARCHAR(256),
  @UserInfoUId UNIQUEIDENTIFIER,
  @ClientUId UNIQUEIDENTIFIER,
  @ValidRecords INT
)
AS
BEGIN
  BEGIN TRY
    BEGIN TRANSACTION
    BEGIN
      DECLARE @activeRowId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000'
      DECLARE @error VARCHAR(MAX)
      DECLARE @csvData TABLE (ID UNIQUEIDENTIFIER, Language NVARCHAR(MAX)); 
      
      SET @error = dbo.fn_convert_error('422', 'ClientId is invalid.');
      IF EXISTS (SELECT 1 FROM Client WHERE ClientUId = @ClientUId AND RowStatusUId = @activeRowId)
      BEGIN
        SET @error = dbo.fn_convert_error('422', 'UserInfoUId is invalid.');
        IF EXISTS (SELECT 1 FROM UserInfo WHERE UserInfoUId = @UserInfoUId AND RowStatusUId = @activeRowId)
        BEGIN
          -- Check whether no. of records in @JsonCsvData = @ValidRecords
          DECLARE @NumRecords INT = (
            SELECT COUNT(*)
            FROM OPENJSON(@JsonCsvData)
          );
          
          IF @NumRecords <> @ValidRecords
          BEGIN
            SET @error = dbo.fn_convert_error('422', 'Count of Records in JsonCsvData are not matching with value in ValidRecords parameter');
            THROW 50000, @error, 1;
          END

          INSERT INTO @csvData
          SELECT 
            NULLIF(ID, ''), 
            LANGUAGE 
          FROM OPENJSON(@JsonCsvData)
          WITH (
            ID NVARCHAR(MAX) '$.ID',
            Language NVARCHAR(MAX) '$.Language'
          )
          
          IF EXISTS (
            SELECT 1
            FROM @csvData t
            INNER JOIN ClientLanguageMap clm 
              ON clm.ClientUId = @ClientUId
            WHERE 
              -- Inserting a new language and the language already exists in ClientLanguageMap
              (t.ID IS NULL AND clm.LanguageName = t.Language AND clm.RowStatusUId = @activeRowId)
              OR 
              -- Updating an record to a different language but the language already exists in ClientLanguageMap
              (t.ID IS NOT NULL AND t.ID <> clm.ClientLanguageMapUId AND clm.LanguageName = t.Language AND clm.RowStatusUId = @activeRowId)
          )
          BEGIN
            -- Throw an error if records are already present
            SET @error = dbo.fn_convert_error('422', 'Language already present in ClientLanguageMap for this client');
            THROW 50000, @error, 1;
          END
          
          IF EXISTS (
            SELECT 1 FROM @csvData t
            LEFT JOIN ClientLanguageMap clm ON t.ID = clm.ClientLanguageMapUId
            AND clm.ClientUId = @ClientUId
            AND clm.RowStatusUId = @activeRowId
            WHERE t.ID IS NOT NULL AND clm.ClientLanguageMapUId IS NULL
          )
          BEGIN
            -- Throw an error if ID does not exist in ClientLanguageMap
            SET @error = dbo.fn_convert_error('422', 'ID does not exist in ClientLanguageMap for this client');
            THROW 50000, @error, 1;
          END

          BEGIN
            -- Update existing records
            UPDATE ClientLanguageMap
            SET
              LanguageName = t.Language,
              ModifiedBy = @UserInfoUId,
              ModifiedOn = GETDATE()
            FROM @csvData t
            WHERE t.ID IS NOT NULL
              AND ClientLanguageMap.ClientLanguageMapUId = t.ID
              AND ClientLanguageMap.ClientUId = @ClientUId 
              AND ClientLanguageMap.RowStatusUId = @activeRowId;

            -- Insert new records
            INSERT INTO ClientLanguageMap
            (
              LanguageName,  
              ClientUId,  
              CreatedBy,
              ModifiedBy
            )
            SELECT t.Language, @ClientUId, @UserInfoUId, @UserInfoUId
            FROM @csvData t
            WHERE t.ID IS NULL
          END

          -- Log bulk upload in BulkUploadHistory TABLE
          INSERT INTO BulkHistory
          (
            ClientUId,
            FileName,
            Type,
            TransactionType,
            RecordsCount,
            Status,
            CreatedBy
          )
          VALUES
          (@ClientUId, @FileName, 'Language', 'Upload', @ValidRecords, 'SUCCESS', @UserInfoUId)

          SELECT TRY_CAST(
            (
              SELECT 'Success!' AS OutputMessage,
              1 AS OutputCode
              FOR JSON PATH
            ) AS VARCHAR(MAX)) AS Output_JSON

          -- COMMIT the transaction
          COMMIT TRANSACTION
        END
        ELSE
          -- THROW 50000, 'UserInfoUId is invalid.', 1;
          THROW 50000, @error, 1;
      END
      ELSE
        -- THROW 50000, 'ClientUId is invalid.', 1;
        THROW 50000, @error, 1;
    END
  END TRY
  BEGIN CATCH
    -- Handle any errors that occur during the execution
    -- Roll back the transaction and return an error message
    PRINT 'ROLLBACK'
    ROLLBACK TRANSACTION
    SELECT 
      (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error, 
      ERROR_LINE() AS errorLine
  END CATCH
END
GO
