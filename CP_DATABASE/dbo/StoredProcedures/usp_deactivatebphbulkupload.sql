/**
Procedure:  [dbo].[usp_deactivatebphbulkupload]                            
 Created Date: December 14, 2024                  
 Author:     Gaurav Bansal                 
 Description:   THIS SP ALLOWS SOFT-DELETION/DEACTIVATION OF BPH DATA USING TEMPLATE            
 Call By:       Repo - [CP_Admin]                              
 Execution:    EXEC [dbo].[usp_deactivatebphbulkupload]
@JsonData = N'[{
    "level1id": "DDF96EE7-50FF-4123-81C8-26A547F4E589",
	"level1": "BPH_01_Test",
    "level2id": "22558901-AD5E-4CFC-A5BB-6C4979F1C1EA",
	"level2": "BPH_02_Test",
    "level3id": "BAA8BC8B-5459-40AC-B52F-343B52F750BF",
	"level3": "BPH_03_Test"
},{
    "level1id": "DDF96EE7-50FF-4123-81C8-26A547F4E589",
	"level1": "BPH_01_Test",
    "level2id": "22558901-AD5E-4CFC-A5BB-6C4979F1C1EA",
	"level2": "BPH_02_Test",
    "level3id": "21F2ED19-764D-4FD6-B275-0BC90795BAA1",
	"level3": "BPH_02_Test"
},{
    "level1id": "DDF96EE7-50FF-4123-81C8-26A547F4E589",
	"level1": "BPH_01_Test",
    "level2id": "22558901-AD5E-4CFC-A5BB-6C4979F1C1EA",
	"level2": "BPH_02_Test",
    "level3id": "D3F1C193-F7D7-4F03-A79E-6F51E3742FEB",
	"level3": "BPH_02_Test"
}]',
@UserInfoUId = 'B321B585-F91E-4923-8530-1DFF1B193E87',
@ClientUId = '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',
@FileName = 'BPH_Export_1_14-Nov-2023_13-00.csv'
**/
CREATE PROCEDURE [dbo].[usp_deactivatebphbulkupload]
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
            Level1UId UNIQUEIDENTIFIER,
            Level1 NVARCHAR(255),
            Level2UId UNIQUEIDENTIFIER,
            Level2 NVARCHAR(255),
            Level3UId UNIQUEIDENTIFIER,
            Level3 NVARCHAR(255),
            ValidationError NVARCHAR(MAX)
        );

        -- Step 3: Parse the JSON into the temporary table
        INSERT INTO #TempDataBPH (level1UId, Level1, level2UId, Level2, level3UId, Level3)
        SELECT 
            level1UId = JSONData.level1id,
            Level1 = JSONData.level1,
            level2UId = JSONData.level2id,
            Level2 = JSONData.level2,
            level3UId = JSONData.level3id,
            Level3 = JSONData.level3
        FROM OPENJSON(@JsonData) 
        WITH (
            level1id UNIQUEIDENTIFIER,
            level1 NVARCHAR(255),
            level2id UNIQUEIDENTIFIER,
            level2 NVARCHAR(255),
            level3id UNIQUEIDENTIFIER,
            level3 NVARCHAR(255)
        ) AS JSONData;

		-- Step 4: Temporary table to hold the BPH Mappings data (from BPH table)
        SELECT 
			bph1.BusinessProcessHierarchyId AS level1Id, 
			bph1.Name AS level1name,
			bph1.BusinessProcessHierarchyUId AS level1UId,
			bph2.BusinessProcessHierarchyId AS level2Id,
			bph2.Name AS level2name,
			bph2.BusinessProcessHierarchyUId AS level2UId,
			bph3.BusinessProcessHierarchyId AS level3Id, 
			bph3.Name AS level3name,
			bph3.BusinessProcessHierarchyUId AS level3UId
		INTO #BPHMappingData
		FROM BusinessProcessHierarchy bph1
		LEFT JOIN BusinessProcessHierarchy bph2 ON bph1.BusinessProcessHierarchyId = bph2.ParentId AND bph1.RowStatusUId LIKE '%01%'
		LEFT JOIN BusinessProcessHierarchy bph3 ON bph2.BusinessProcessHierarchyId = bph3.ParentId AND bph2.RowStatusUId LIKE '%01%'
		AND bph3.RowStatusUId LIKE '%01%' WHERE bph1.ClientUId = @ClientUId;

		-- Step 5: Validate fields for null values
        UPDATE #TempDataBPH
        SET ValidationError = 'Level1 Id and Name cannot be null. '
        WHERE level1UId IS NULL OR Level1 IS NULL;

        -- Step 6: Validate Level1 Data in BPH Table
        UPDATE #TempDataBPH
        SET ValidationError = 'Level1 Id and Name does not exist. '
        WHERE #TempDataBPH.ValidationError IS NULL
		AND NOT EXISTS (
            SELECT 1
            FROM #BPHMappingData
            WHERE level1UId = #TempDataBPH.level1UId
              AND level1name = #TempDataBPH.Level1
        );

        -- Step 7: Validate BPHLevel2UId and Name in BPH Table
        UPDATE #TempDataBPH
        SET ValidationError = 'Level2 Id and Name does not exist. '
        WHERE #TempDataBPH.level2UId <> '00000000-0000-0000-0000-000000000000' AND #TempDataBPH.Level2 IS NOT NULL
		AND #TempDataBPH.ValidationError IS NULL
		AND NOT EXISTS (
            SELECT 1
            FROM #BPHMappingData
            WHERE level2UId = #TempDataBPH.level2UId
              AND level2name = #TempDataBPH.Level2
        );

        -- Step 8: Validate Level1 Mapping to Level2 in BPH Table
		UPDATE #TempDataBPH
		SET ValidationError = 'Level2 is not correctly mapped with Level1. '
		WHERE #TempDataBPH.level2UId <> '00000000-0000-0000-0000-000000000000' AND #TempDataBPH.Level2 IS NOT NULL
		AND #TempDataBPH.ValidationError IS NULL
		AND EXISTS (
		    SELECT 1
		    FROM #BPHMappingData
		    WHERE Level2UId = #TempDataBPH.level2UId
		      AND Level1UId != #TempDataBPH.level1UId
		);

		-- Step 9: Validate Level03 Name and level3UId in Level3 Table have level2 mapped
        UPDATE #TempDataBPH
        SET ValidationError = 'Level3 cannot be without Level2. '
        WHERE #TempDataBPH.level3UId <> '00000000-0000-0000-0000-000000000000' AND #TempDataBPH.Level3 IS NOT NULL
  		AND (#TempDataBPH.level2UId IS NULL OR #TempDataBPH.Level2 IS NULL);

        -- Step 10: Validate Level03 Name and level3UId in Level3 Table
        UPDATE #TempDataBPH
        SET ValidationError = 'Level3 Id and Name does not exist. '
        WHERE #TempDataBPH.level3UId <> '00000000-0000-0000-0000-000000000000' AND #TempDataBPH.Level3 IS NOT NULL
		AND #TempDataBPH.ValidationError IS NULL
		AND NOT EXISTS (
            SELECT 1
            FROM #BPHMappingData
            WHERE Level3UId = #TempDataBPH.level3UId
              AND Level3name = #TempDataBPH.Level3
        );

        -- Step 11: Validate Parent Mapping in Level2 and Level03
        UPDATE #TempDataBPH
        SET ValidationError = 'Level3 is not correctly mapped with Level2. '
        WHERE #TempDataBPH.level3UId <> '00000000-0000-0000-0000-000000000000' AND #TempDataBPH.Level3 IS NOT NULL
		AND #TempDataBPH.level2UId <> '00000000-0000-0000-0000-000000000000' AND #TempDataBPH.Level2 IS NOT NULL
		AND #TempDataBPH.ValidationError IS NULL
		AND EXISTS (
            SELECT 1
            FROM #BPHMappingData
            WHERE Level3UId = #TempDataBPH.level3UId
              AND Level2UId != #TempDataBPH.level2UId
        );

---------------------------------------------------------CHECK AND UPDATE LEVEL03 STATUS---------------------------------------------------------------
		-- Step 12: Check active BPHLevel03 in CIBPHMap
		UPDATE #TempDataBPH
        SET ValidationError = 'Cannot deactivate. Level3 has active association with Change Impact and BPH. '
        WHERE #TempDataBPH.ValidationError IS NULL
		AND EXISTS (
            SELECT 1
            FROM CIBPHMap
            WHERE BusinessProcessHierarchyUId = #TempDataBPH.level3UId
              AND RowStatusUId = @RowStatusUId
        );

        -- Step 13: Deactivate the rows without validation errors
        UPDATE BusinessProcessHierarchy
        SET RowStatusUId = '00200000-0000-0000-0000-000000000000',
		ModifiedBy = @UserInfoUId,
		ModifiedOn = getdate()  
        FROM BusinessProcessHierarchy AS L3
        JOIN #TempDataBPH AS T ON L3.BusinessProcessHierarchyUId = T.level3UId
        WHERE T.ValidationError IS NULL;

---------------------------------------------------------CHECK AND UPDATE LEVEL02 STATUS---------------------------------------------------------------
		
		-- Step 14: Check active BPHLevel02 in CIBPHMap
		UPDATE #TempDataBPH
        SET ValidationError = 'Deactivated Level3. Cannot deactivate Level2 due to active association with Change Impact and BPH. '
        WHERE #TempDataBPH.ValidationError IS NULL
		AND EXISTS (
            SELECT 1
            FROM CIBPHMap
            WHERE BusinessProcessHierarchyUId = #TempDataBPH.level2UId
              AND RowStatusUId = @RowStatusUId
        );

		-- Step 15: Check active BPHLevel03 for BPHLevel02 in BusinessProcessHierarchy
		UPDATE #TempDataBPH
        SET ValidationError = 'Deactivated Level3. Cannot deactivate Level2 due to existing active association with Level3. '
        WHERE #TempDataBPH.ValidationError IS NULL
		AND EXISTS (
            SELECT 1
            FROM BusinessProcessHierarchy
			WHERE ParentId = (SELECT BusinessProcessHierarchyId from BusinessProcessHierarchy WHERE BusinessProcessHierarchyUId = #TempDataBPH.level2UId)
			AND Level = 3
            AND RowStatusUId = @RowStatusUId
        );

        -- Step 16: Deactivate the rows without validation errors
        UPDATE BusinessProcessHierarchy
        SET RowStatusUId = '00200000-0000-0000-0000-000000000000',
		ModifiedBy = @UserInfoUId,
		ModifiedOn = getdate()  
        FROM BusinessProcessHierarchy AS L2
        JOIN #TempDataBPH AS T ON L2.BusinessProcessHierarchyUId = T.level2UId
        WHERE T.ValidationError IS NULL;

---------------------------------------------------------CHECK AND UPDATE LEVEL01 STATUS---------------------------------------------------------------
		-- Step 17: Check active BPHLevel01 in CIBPHMap
		UPDATE #TempDataBPH
        SET ValidationError = 'Deactivated Level2. Cannot deactivate Level1 due to active association with Change Impact and BPH. '
        WHERE #TempDataBPH.ValidationError IS NULL
		AND EXISTS (
            SELECT 1
            FROM CIBPHMap
            WHERE BusinessProcessHierarchyUId = #TempDataBPH.level1UId
              AND RowStatusUId = @RowStatusUId
        );

		-- Step 18: Check active BPHLevel02 for BPHLevel01 in BusinessProcessHierarchy
		UPDATE #TempDataBPH
        SET ValidationError = 'Deactivated Level2. Cannot deactivate Level1 due to existing active association with Level2. '
        WHERE #TempDataBPH.ValidationError IS NULL
		AND EXISTS (
            SELECT 1
            FROM BusinessProcessHierarchy
			WHERE ParentId = (SELECT BusinessProcessHierarchyId from BusinessProcessHierarchy WHERE BusinessProcessHierarchyUId = #TempDataBPH.level1UId)
			AND Level = 2
            AND RowStatusUId = @RowStatusUId
        );

        -- Step 19: Deactivate the rows without validation errors
        UPDATE BusinessProcessHierarchy
        SET RowStatusUId = '00200000-0000-0000-0000-000000000000',
		ModifiedBy = @UserInfoUId,
		ModifiedOn = getdate()  
        FROM BusinessProcessHierarchy AS L1
        JOIN #TempDataBPH AS T ON L1.BusinessProcessHierarchyUId = T.level1UId
        WHERE T.ValidationError IS NULL;

		-- Step 20: Commit the transaction
		COMMIT TRANSACTION;

		-- Step 21: Return the validation errors
		select * from #TempDataBPH WHERE ValidationError IS NOT NULL;
		SET @ValidRecords = (SELECT COUNT(*) from #TempDataBPH WHERE ValidationError IS NULL);

		-- Step 22: Drop temporary tables
		DROP TABLE #TempDataBPH;
		DROP TABLE #BPHMappingData;

		-- Step 23: Update BulkHistory to track changes
		IF @ValidRecords > 0 
		BEGIN
		INSERT INTO BulkHistory           
		(ClientUId,FileName,Type,TransactionType,RecordsCount,Status,CreatedBy)          
		values(@ClientUId,@FileName,'BPH','Upload',@ValidRecords,'SUCCESS',@UserInfoUId)  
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