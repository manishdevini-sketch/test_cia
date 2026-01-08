CREATE TABLE [dbo].[BulkHistory] (
    [BulkHistoryUId]  UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [BulkHistoryId]   INT              IDENTITY (1, 1) NOT NULL,
    [ClientUId]       UNIQUEIDENTIFIER NULL,
    [ProgramUId]      UNIQUEIDENTIFIER NULL,
    [ProjectUId]      UNIQUEIDENTIFIER NULL,
    [FileName]        NVARCHAR (1000)  NULL,
    [Type]            NVARCHAR (100)   NOT NULL,
    [TransactionType] NVARCHAR (100)   NOT NULL,
    [RecordsCount]    INT              NULL,
    [Status]          NVARCHAR (256)   NOT NULL,
    [RowStatusUId]    UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]  UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]       UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]       DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([BulkHistoryUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);
GO

