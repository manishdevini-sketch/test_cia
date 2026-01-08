CREATE TABLE [dbo].[FileProcessingDetail] (
    [FileProcessingDetailUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [FileProcessingDetailId]  INT              IDENTITY (1, 1) NOT NULL,
    [Topic]                   NVARCHAR (20)    NOT NULL,
    [ClientUId]               UNIQUEIDENTIFIER NOT NULL,
    [ProjectUId]              UNIQUEIDENTIFIER NOT NULL,
    [FileName]                NVARCHAR (1000)  NOT NULL,
    [Status]                  NVARCHAR (15)    NOT NULL,
    [TotalNumberOfRecords]    INT              NULL,
    [SuccessRecordsCount]     INT              NULL,
    [FailedRecordsCount]      INT              NULL,
    [CreatedOn]               DATETIME         DEFAULT (getdate()) NOT NULL,
    [CreatedBy]               UNIQUEIDENTIFIER NOT NULL,
    [ModifiedOn]              DATETIME         NULL,
    [ModifiedBy]              UNIQUEIDENTIFIER NULL,
    [errorfile]               NVARCHAR (MAX)   NULL,
    [ProgressIndicator]       NVARCHAR (25)    NULL,
    [NotificationStatus]      VARCHAR (25)     NULL,
    PRIMARY KEY CLUSTERED ([FileProcessingDetailUId] ASC),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId])
);
GO



