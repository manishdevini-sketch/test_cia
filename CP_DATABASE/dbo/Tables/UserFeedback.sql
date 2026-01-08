CREATE TABLE [dbo].[UserFeedback] (
    [UserFeedbackUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [UserFeedbackId]  INT              IDENTITY (1, 1) NOT NULL,
    [UserInfoUId]     UNIQUEIDENTIFIER NULL,
    [ClientUId]       UNIQUEIDENTIFIER NULL,
    [review]          INT              NULL,
    [feedback]        NVARCHAR (MAX)   NULL,
    [RowStatusUId]    UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]  UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]       UNIQUEIDENTIFIER NULL,
    [CreatedOn]       DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]      UNIQUEIDENTIFIER NULL,
    [ModifiedOn]      DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([UserFeedbackUId] ASC),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([UserInfoUId]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);
GO

