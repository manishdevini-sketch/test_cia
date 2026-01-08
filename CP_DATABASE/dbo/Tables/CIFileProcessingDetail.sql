CREATE TABLE [dbo].[CIFileProcessingDetail] (
    [FileProcessingDetailUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [FileProcessingDetailId]  INT              IDENTITY (1, 1) NOT NULL,
    [ClientUId]               UNIQUEIDENTIFIER NOT NULL,
    [ProjectUId]              UNIQUEIDENTIFIER NOT NULL,
    [FileName]                NVARCHAR (1000)  NOT NULL,
    [Status]                  NVARCHAR (15)    NOT NULL,
    [TotalNumberOfRecords]    INT              NOT NULL,
    [SuccessRecordsCount]     INT              NULL,
    [FailedRecordsCount]      INT              NULL,
    [CreatedOn]               DATETIME         DEFAULT (getdate()) NOT NULL,
    [CreatedBy]               UNIQUEIDENTIFIER NOT NULL,
    [ModifiedOn]              DATETIME         NULL,
    [ModifiedBy]              UNIQUEIDENTIFIER NULL,
    [ProgressIndicator]       VARCHAR (255)    NULL,
    [NotificationStatus]      VARCHAR (25)     NULL,
    PRIMARY KEY CLUSTERED ([FileProcessingDetailUId] ASC),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId])
);
GO

