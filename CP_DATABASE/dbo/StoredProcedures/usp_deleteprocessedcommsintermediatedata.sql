 
/* 
Procedure:          [usp_deleteprocessedcommsintermediatedata] 
Create Date:        2025-05-06 
Author:             Ramesh Ganiger 
Description:        This SP will delete the CommsIntermediate and CommsIntermediateLocation records 
                    where IsDataProcessed = 'Y'.
Call by:            Repo - [CP_Communication] 
Affected table(s):  CommsIntermediate, CommsIntermediateLocation
Used By:            timer-delete-processed-comms - [CP_Communication] 
Usage:              EXEC [dbo].[usp_deleteprocessedcommsintermediatedata]
             . 
**************************************************************************************************** 
SUMMARY OF CHANGES 
Date(yyyy-mm-dd)    Author              Comments 
------------------- ------------------- ------------------------------------------------------------ 
2025-05-06          Ramesh Ganiger     Created SP

************************************************************************************************** 
*/ 
CREATE PROCEDURE [dbo].[usp_deleteprocessedcommsintermediatedata]
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Delete from CommsIntermediateLocation 
        DELETE loc
        FROM [dbo].[CommsIntermediateLocation] loc
        JOIN [dbo].[CommsIntermediate] comm
            ON loc.FileProcessingDetailUId = comm.FileProcessingDetailUId
        WHERE (comm.IsDataProcessed = 'Y')
            OR (comm.IsDataProcessed = 'N' AND comm.CreatedOn < DATEADD(HOUR, -24, GETDATE()));

        -- Delete from CommsIntermediate where IsDataProcessed = 'Y'
        DELETE FROM [dbo].[CommsIntermediate]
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
