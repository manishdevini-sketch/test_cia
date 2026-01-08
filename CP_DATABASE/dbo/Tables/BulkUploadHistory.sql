CREATE TABLE [dbo].[BulkUploadHistory] (
    [BulkUploadHistoryUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [BulkUploadHistoryId]  INT              IDENTITY (1, 1) NOT NULL,
    [ClientUId]       UNIQUEIDENTIFIER NULL,
    [FileName]             NVARCHAR (1000)  NOT NULL,
    [Type]                 NVARCHAR (256)   NOT NULL,
    [RecordsCount]         INT              NOT NULL,
    [Status]               NVARCHAR (256)   NOT NULL,
    [RowStatusUId]         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]            UNIQUEIDENTIFIER NOT NULL,
    [ModifiedBy]           UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]           DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([BulkUploadHistoryUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

