/**
Procedure:  [dbo].[usp_deactivatelanguagebulkupload]                            
 Created Date: December 16, 2024                  
 Author:     Gaurav Bansal                 
 Description:   THIS SP ALLOWS SOFT-DELETION/DEACTIVATION OF Language DATA USING TEMPLATE            
 Call By:       Repo - [CP_Admin]                              
 Execution:    EXEC [dbo].[usp_deactivatelanguagebulkupload]
@JsonData = N'[{
    "ID": "9D446DCB-3C34-4510-A0FC-E6FF1B423CDF",
	"Languages": "Sanskrit"
}]',
@UserInfoUId = 'B321B585-F91E-4923-8530-1DFF1B193E87',
@ClientUId = '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',
@FileName = 'Language_Export_1_14-Nov-2023_13-00.csv'
**/

CREATE PROCEDURE [dbo].[usp_deactivatelanguagebulkupload]
    @JsonData NVARCHAR(MAX),
    @UserInfoUId UNIQUEIDENTIFIER,
    @ClientUId UNIQUEIDENTIFIER,
    @FileName NVARCHAR(255)
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;

        -- Step 1: Declare variables
        DECLARE @RowStatusUId NVARCHAR(255) = '00100000-0000-0000-0000-000000000000';
		DECLARE @ValidRecords INT;

        IF NOT EXISTS (SELECT 1 FROM Client WHERE ClientUId = @ClientUId and RowStatusUId=@RowStatusUId  ) 
		THROW 50000, 'Invalid Client.', 1;

		IF NOT EXISTS (select 1 from UserInfo as us               
			join UserRoleMap as up on us.UserInfoUId=up.UserInfoUId              
			where us.UserInfoUId = @UserInfoUId              
			and up.ClientUId = @ClientUId              
			and us.RowStatusUId=@RowStatusUId              
			and up.RowStatusUId=@RowStatusUId)              
		THROW 50000, 'Invalid UserInfo.', 1 

        -- Step 2: Temporary table to hold the input data (JSON converted to table)
        CREATE TABLE #TempDataBPH (
            LanguageUId UNIQUEIDENTIFIER,
            Languages NVARCHAR(255),
            ValidationError NVARCHAR(MAX)
        );

        -- Step 3: Parse the JSON into the temporary table
        INSERT INTO #TempDataBPH (LanguageUId, Languages)
        SELECT 
            LanguageUId = JSONData.ID,
            Languages = JSONData.Languages
        FROM OPENJSON(@JsonData) 
        WITH (
            ID UNIQUEIDENTIFIER,
            Languages NVARCHAR(255)
        ) AS JSONData;
        
		-- Step 4: Validate fields for null values
        UPDATE #TempDataBPH
        SET ValidationError = 'Provided Language does not exist. '
        WHERE LanguageUId = '00000000-0000-0000-0000-000000000000' OR Languages IS NULL;

        -- Step 5: Validate Language Data in ClientLanguageMap Table
        UPDATE #TempDataBPH
        SET ValidationError = 'Language Id and Name does not exist. '
        WHERE #TempDataBPH.ValidationError IS NULL
		AND NOT EXISTS (
            SELECT 1
            FROM ClientLanguageMap
            WHERE ClientLanguageMapUId = #TempDataBPH.LanguageUId
              AND LanguageName = #TempDataBPH.Languages
			  AND ClientUId = @ClientUId
			  AND RowStatusUId = @RowStatusUId
        );

---------------------------------------------------------CHECK AND UPDATE Language ROWSTATUS---------------------------------------------------------------
		-- Step 6: Check active Language in CommLanguageMap
		UPDATE #TempDataBPH
        SET ValidationError = 'Cannot deactivate due to active association with Communication. '
        WHERE #TempDataBPH.ValidationError IS NULL
		AND EXISTS (
            SELECT 1
            FROM CommLanguageMap
            WHERE ClientLanguageMapUId = #TempDataBPH.LanguageUId
              AND RowStatusUId = @RowStatusUId
        );

        -- Step 7: Deactivate the rows without validation errors
        UPDATE ClientLanguageMap
        SET RowStatusUId = '00200000-0000-0000-0000-000000000000',
		ModifiedBy = @UserInfoUId,
		ModifiedOn = getdate()  
        FROM ClientLanguageMap AS Lang
        JOIN #TempDataBPH AS T ON Lang.ClientLanguageMapUId = T.LanguageUId
        WHERE T.ValidationError IS NULL;

		-- Step 8: Commit the transaction
		COMMIT TRANSACTION;

		-- Step 9: Return the validation errors
		select * from #TempDataBPH WHERE ValidationError IS NOT NULL;
		SET @ValidRecords = (SELECT COUNT(*) from #TempDataBPH WHERE ValidationError IS NULL);

		-- Step 10: Drop temporary tables
		DROP TABLE #TempDataBPH;

		-- Step 11: Update BulkHistory to track changes
		IF @ValidRecords > 0 
		BEGIN
		INSERT INTO BulkHistory           
		(ClientUId,FileName,Type,TransactionType,RecordsCount,Status,CreatedBy)          
		values(@ClientUId,@FileName,'Languages','Upload',@ValidRecords,'SUCCESS',@UserInfoUId)  
		END

	END TRY
BEGIN CATCH
        -- Rollback in case of errors
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        -- Rethrow the error
        THROW;
    END CATCH
END;