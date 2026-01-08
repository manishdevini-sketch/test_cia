CREATE TABLE [dbo].[Level03] (
    [Level03UId]     UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [Level03Id]      INT              IDENTITY (1, 1) NOT NULL,
    [Name]           NVARCHAR (256)   NOT NULL,
    [Level02UId]     UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId] UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]      UNIQUEIDENTIFIER NULL,
    [CreatedOn]      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]     UNIQUEIDENTIFIER NULL,
    [ModifiedOn]     DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([Level03UId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([Level02UId]) REFERENCES [dbo].[Level02_To_be_Removed] ([Level02UId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO


