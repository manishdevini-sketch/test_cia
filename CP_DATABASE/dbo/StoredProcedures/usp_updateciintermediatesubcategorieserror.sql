/******                        
Procedure:          [dbo].[usp_updateciintermediatesubcategorieserror]      
Create Date:        2024-11-268                   
Author:             Nidhi Jawa                     
Description:        This SP is used for updating error message for intermediate change impact cat & sub categories scores      
Call by:            Repo - [CP_ChangeImpact]                     
Affected table(s):  ChangeImpactIntermediate      
                                         
Usage:                                   
exec usp_updateciintermediatesubcategorieserror                             
 SELECT * FROM changeimpactintermediate order by intermediateid 
 SELECT * FROM cifileprocessingdetail where fileprocessingdetailuid ='46E2A2C8-D9C7-4466-A20F-0655B9239141'
****************************************************************************************************                       
SUMMARY OF CHANGES                       
Date(yyyy-mm-dd)    Author                     Comments                       
------------------- ------------------- ------------------------------------------------------------                       
2024-11-28          Nidhi Jawa              Created new sp      
***************************************************************************************************/
CREATE PROCEDURE [dbo].[usp_updateciintermediatesubcategorieserror]
    @JsonArray NVARCHAR(MAX), -- The JSON string containing the change impact details     
    @errorMessage NVARCHAR(MAX)
AS
BEGIN
    --SET NOCOUNT ON                                                  
    BEGIN TRY
        BEGIN TRANSACTION

        BEGIN

            SET NOCOUNT ON;

            -- Create a temporary table to hold the parsed JSON data      
            CREATE TABLE #TempChangeImpactData (IntermediateUId UNIQUEIDENTIFIER);

            -- Parse the input JSON and insert into the temporary table      
            INSERT INTO #TempChangeImpactData
            SELECT CAST(JSON_VALUE(value, '$.ChangeImpactUId') AS UNIQUEIDENTIFIER) AS IntermediateUId
            FROM OPENJSON(@JsonArray);

            DECLARE @CountRow INT;
            DECLARE @FileProcessingDetailUId UNIQUEIDENTIFIER;
            SET @CountRow =
            (
                SELECT count(*) from #TempChangeImpactData
            );
            SET @FileProcessingDetailUId =
            (
                SELECT top 1
                    cii.FileProcessingDetailUId
                FROM #TempChangeImpactData t
                    inner join ChangeImpactIntermediate cii
                        on cii.IntermediateUId = t.IntermediateUId
            )
            -- Update the target table using the data from the temporary table      
            UPDATE t
            SET t.AIStatus = 'Failed',
                t.IsValidRecord = 'Y',
                t.IsSPError = 'N',
                t.ErrorDescription = @errorMessage,
                t.ModifiedOn = GETDATE()
            FROM ChangeImpactIntermediate t
                JOIN #TempChangeImpactData temp
                    ON t.IntermediateUId = temp.IntermediateUId;

			UPDATE ci
            SET --ci.Status = 'Failed',
                ci.ModifiedOn = GETDATE(),
                ci.failedrecordscount = ci.failedrecordscount + @CountRow
            FROM CIfileprocessingdetail ci
				INNER JOIN ChangeImpactIntermediate t on t.fileprocessingdetailuid =  ci.fileprocessingdetailuid
                JOIN #TempChangeImpactData temp
                    ON t.IntermediateUId = temp.IntermediateUId;

            DECLARE @totalrecordscount INT;  
			DECLARE @AIFailedCount INT;
			SELECT @totalrecordscount = totalnumberofrecords from CIfileprocessingdetail where fileprocessingdetailuid = @FileProcessingDetailUId
			SELECT @AIFailedCount = count (*) from ChangeImpactIntermediate where AIStatus = 'Failed' AND fileprocessingdetailuid = @FileProcessingDetailUId

			IF(@totalrecordscount = @AIFailedCount)
			BEGIN
				UPDATE CIfileprocessingdetail SET Status = 'Failed' where fileprocessingdetailuid = @FileProcessingDetailUId
			END
 

            -- Clean up: Drop the temporary table      
            DROP TABLE #TempChangeImpactData;
            COMMIT TRANSACTION

        END
    END TRY
    BEGIN CATCH
        -- Handle any errors that occur during the execution.                                                
        -- Roll back the transaction and return an error message.                                                
        PRINT 'ROLLBACK'
        ROLLBACK TRANSACTION
        PRINT 'Error: ' + ERROR_MESSAGE();
        THROW
    END CATCH
END