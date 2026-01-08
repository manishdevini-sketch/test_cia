CREATE TABLE [dbo].[Client] (
    [ClientUId]      UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ClientId]       INT              IDENTITY (1, 1) NOT NULL,
    [Name]           NVARCHAR (256)   NOT NULL,
    [RowStatusUId]   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId] UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]      UNIQUEIDENTIFIER NULL,
    [CreatedOn]      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]     UNIQUEIDENTIFIER NULL,
    [ModifiedOn]     DATETIME         DEFAULT (getdate()) NOT NULL,
    [Industry]       NVARCHAR (256)   NULL,
    [Logo]           NVARCHAR (256)   NULL,
    PRIMARY KEY CLUSTERED ([ClientUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    UNIQUE NONCLUSTERED ([Name] ASC)
);


GO

