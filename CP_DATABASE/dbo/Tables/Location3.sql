CREATE TABLE [dbo].[Location3]
(
    [Location3UId]   UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [Location3Id]    INT              IDENTITY (1, 1) NOT NULL,
    [LocationLevel3] NVARCHAR (256)   NOT NULL,
    [Location2UId]   UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId] UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]      UNIQUEIDENTIFIER NULL,
    [CreatedOn]      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]     UNIQUEIDENTIFIER NULL,
    [ModifiedOn]     DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([Location3UId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([Location2UId]) REFERENCES [dbo].[Location2_To_be_Removed] ([Location2UId]),
    FOREIGN KEY ([Location2UId]) REFERENCES [dbo].[Location2_To_be_Removed] ([Location2UId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

CREATE NONCLUSTERED INDEX [location3__fk_filtered]
    ON [dbo].[Location3_To_be_Removed]([Location2UId], [Location3UId])
    INCLUDE([LocationLevel3])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO

CREATE NONCLUSTERED INDEX [IX_Location3_Location3UId_Location2UId_RowStatusUId] ON [dbo].[Location3_To_be_Removed]
(
	[Location3UId] ASC,
	[Location2UId] ASC,
	[RowStatusUId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
