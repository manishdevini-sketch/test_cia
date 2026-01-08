




CREATE PROCEDURE [dbo].[usp_insertUserFeedback]
    @JsonInput NVARCHAR(MAX)
AS
BEGIN
    -- Declare variables to hold the parsed values from the JSON
    DECLARE @UserFeedbackUId UNIQUEIDENTIFIER,
            @UserInfoUId UNIQUEIDENTIFIER,
            @ClientUId UNIQUEIDENTIFIER,
            @review INT,
            @feedback NVARCHAR(MAX),
            @RowStatusUId UNIQUEIDENTIFIER,
            @CorrelationUId UNIQUEIDENTIFIER,
            @CreatedBy UNIQUEIDENTIFIER,
            @CreatedOn DATETIME,
            @ModifiedBy UNIQUEIDENTIFIER,
            @ModifiedOn DATETIME;

    -- Parse the JSON and extract values into the declared variables
    SELECT 
        @UserFeedbackUId = JSON_VALUE(@JsonInput, '$.UserFeedbackUId'),
        @UserInfoUId = JSON_VALUE(@JsonInput, '$.UserInfoUId'),
        @ClientUId = JSON_VALUE(@JsonInput, '$.ClientUId'),
        @Review = JSON_VALUE(@JsonInput, '$.Review'),
        @Feedback = JSON_VALUE(@JsonInput, '$.Feedback'),
        @RowStatusUId = JSON_VALUE(@JsonInput, '$.RowStatusUId'),
        @CorrelationUId = JSON_VALUE(@JsonInput, '$.CorrelationUId'),
        @CreatedBy = JSON_VALUE(@JsonInput, '$.CreatedBy'),
        @CreatedOn = JSON_VALUE(@JsonInput, '$.CreatedOn'),
        @ModifiedBy = JSON_VALUE(@JsonInput, '$.ModifiedBy'),
        @ModifiedOn = JSON_VALUE(@JsonInput, '$.ModifiedOn');


    -- Validate if UserInfoUId exists
    IF NOT EXISTS (SELECT 1 FROM [dbo].[UserInfo] WHERE [UserInfoUId] = @UserInfoUId)
    BEGIN
        RAISERROR('UserInfoUId does not exist in UserInfo table.', 16, 1);
        RETURN;
    END

    -- Validate if ClientUId exists
    IF NOT EXISTS (SELECT 1 FROM [dbo].[Client] WHERE [ClientUId] = @ClientUId)
    BEGIN
        RAISERROR('ClientUId does not exist in Client table.', 16, 1);
        RETURN;
    END

    -- Validate if ModifiedBy exists (if provided)
    IF @ModifiedBy IS NOT NULL AND NOT EXISTS (SELECT 1 FROM [dbo].[UserInfo] WHERE [UserInfoUId] = @ModifiedBy)
    BEGIN
        RAISERROR('ModifiedBy does not exist in UserInfo table.', 16, 1);
        RETURN;
    END

    -- Insert the data into the UserFeedback table
    INSERT INTO [dbo].[UserFeedback] (
        [UserFeedbackUId],
        [UserInfoUId],
        [ClientUId],
        [Review],
        [Feedback],
        [RowStatusUId],
        [CorrelationUId],
        [CreatedBy],
        [CreatedOn],
        [ModifiedBy],
        [ModifiedOn]
    )
    VALUES (
        ISNULL(@UserFeedbackUId, NEWID()), -- Default to NEWID() if NULL
        @UserInfoUId,
        @ClientUId,
        @Review,
        @Feedback,
        ISNULL(@RowStatusUId, '00100000-0000-0000-0000-000000000000'), -- Default if NULL
        ISNULL(@CorrelationUId, '00000000-0000-0000-0000-000000000000'), -- Default if NULL
        ISNULL(@CreatedBy, @UserInfoUId),
        ISNULL(@CreatedOn, GETDATE()), -- Default to current date/time if NULL
        @ModifiedBy,
        ISNULL(@ModifiedOn, GETDATE()) -- Default to current date/time if NULL
    );
END;
GO

