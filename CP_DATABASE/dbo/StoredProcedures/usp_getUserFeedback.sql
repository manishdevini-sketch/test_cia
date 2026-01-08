
CREATE PROCEDURE [dbo].[usp_getUserFeedback]
    @UserInfoUId UNIQUEIDENTIFIER
AS
BEGIN
    -- Validate that UserInfoUId is not NULL
    IF @UserInfoUId IS NULL
    BEGIN
        THROW 50000, 'UserInfoUId parameter cannot be NULL.', 1;
        RETURN;
    END

    -- Select all columns from UserFeedback table where UserInfoUId matches the provided parameter
    SELECT 
        [UserFeedbackUId],
        [UserFeedbackId],
        [UserInfoUId],
        [ClientUId],
        [review],
        [feedback],
        [RowStatusUId],
        [CreatedBy],
        [CreatedOn],
        [ModifiedBy],
        [ModifiedOn]
    FROM 
        [dbo].[UserFeedback]
    WHERE
        [UserInfoUId] = @UserInfoUId
		AND [RowStatusUId] = '00100000-0000-0000-0000-000000000000'

END
GO

