CREATE PROCEDURE  [dbo].[usp_updateClient]
    @clientUid uniqueidentifier,     -- Client ID to update
    @jsonData NVARCHAR(MAX)          -- JSON data containing 'logo'
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @logo NVARCHAR(255)

    SELECT 
        @logo = JSON_VALUE(@jsonData, '$.logo')

    UPDATE client
    SET
        logo = CASE 
                  WHEN @logo IS NOT NULL THEN @logo
                  ELSE logo -- Keep the existing logo if no new logo provided
               END
    WHERE clientUid = @clientUid;
    
    -- Optionally, you can check if the update was successful:
    IF @@ROWCOUNT = 0
    BEGIN
        RAISERROR('Client with the specified ID not found.', 16, 1);
    END
END;
GO

