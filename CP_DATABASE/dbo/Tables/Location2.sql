CREATE TABLE [dbo].[Location2]
(
    [Location2UId]   UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [Location2Id]    INT              IDENTITY (1, 1) NOT NULL,
    [LocationLevel2] NVARCHAR (256)   NOT NULL,
    [Location1UId]   UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId] UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]      UNIQUEIDENTIFIER NULL,
    [CreatedOn]      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]     UNIQUEIDENTIFIER NULL,
    [ModifiedOn]     DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([Location2UId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([Location1UId]) REFERENCES [dbo].[Location1_To_be_Removed] ([Location1UId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO
