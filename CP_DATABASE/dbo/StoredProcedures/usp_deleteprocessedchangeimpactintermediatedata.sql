 
/* 
Procedure:          [usp_deleteprocessedchangeimpactintermediatedata] 
Create Date:        2025-05-07 
Author:             Ramesh Ganiger 
Description:        This SP will delete the ChangeImpactIntermediate and CIIntermediateLocation records 
                    where IsDataProcessed = 'Y'.
Call by:            Repo - [CP_ChangeImpact] 
Affected table(s):  ChangeImpactIntermediate, CIIntermediateLocation
Used By:            timer-delete-processed-Changeimpact - [CP_ChangeImpact] 
Usage:              EXEC [dbo].[usp_deleteprocessedchangeimpactintermediatedata]
             . 
**************************************************************************************************** 
SUMMARY OF CHANGES 
Date(yyyy-mm-dd)    Author              Comments 
------------------- ------------------- ------------------------------------------------------------ 
2025-05-07          Ramesh Ganiger     Created SP

************************************************************************************************** 
*/ 
CREATE PROCEDURE [dbo].[usp_deleteprocessedchangeimpactintermediatedata]
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Delete from CIIntermediateLocation 
        DELETE loc
        FROM [dbo].[CIIntermediateLocation] loc
        JOIN [dbo].[ChangeImpactIntermediate] ci
            ON loc.FileProcessingDetailUId = ci.FileProcessingDetailUId
        WHERE (ci.IsDataProcessed = 'Y')
            OR (ci.IsDataProcessed = 'N' AND ci.CreatedOn < DATEADD(HOUR, -24, GETDATE()));

        -- Delete from ChangeImpactIntermediate where IsDataProcessed = 'Y'
        DELETE FROM [dbo].[ChangeImpactIntermediate]
        WHERE IsDataProcessed = 'Y'
            OR (IsDataProcessed = 'N' AND CreatedOn < DATEADD(HOUR, -24, GETDATE()));

        COMMIT TRANSACTION;
        SELECT 'Success: Processed records deleted successfully.' AS Result;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS Error;
    END CATCH
END;
GO
