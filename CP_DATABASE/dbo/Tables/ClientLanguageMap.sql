CREATE TABLE [dbo].[ClientLanguageMap] (
    [ClientLanguageMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ClientLanguageId]     INT              IDENTITY (1, 1) NOT NULL,
    [ClientUId]            UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]            UNIQUEIDENTIFIER NULL,
    [CreatedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]           UNIQUEIDENTIFIER NULL,
    [ModifiedOn]           DATETIME         DEFAULT (getdate()) NOT NULL,
    [LanguageName]         NVARCHAR (256)   NULL,
    PRIMARY KEY CLUSTERED ([ClientLanguageMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO


CREATE NONCLUSTERED INDEX [IX_ClientLanguageMap]
    ON [dbo].[ClientLanguageMap]([ClientLanguageMapUId] ASC, [RowStatusUId] ASC) WHERE ([RowStatusUId]='00100000-0000-0000-0000-000000000000');
GO

