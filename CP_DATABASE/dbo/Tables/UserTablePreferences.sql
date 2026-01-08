CREATE TABLE [dbo].[UserTablePreferences]
(
    [UserTablePreferencesUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [UserTablePreferencesId]  INT IDENTITY (1, 1) NOT NULL,
    [UserInfoUId]    UNIQUEIDENTIFIER NOT NULL,
	[TableName] NVARCHAR(255) NOT NULL, 
	[Level] NVARCHAR(255) NOT NULL,
    [Columns] NVARCHAR(MAX) NULL,
    [RowStatusUId]   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId] UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]      UNIQUEIDENTIFIER NULL,
    [CreatedOn]      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]     UNIQUEIDENTIFIER NULL,
    [ModifiedOn]     DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([UserTablePreferencesUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([UserInfoUId]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);
GO