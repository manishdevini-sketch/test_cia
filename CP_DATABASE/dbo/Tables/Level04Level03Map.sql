CREATE TABLE [dbo].[Level04Level03Map] (
    [Level04Level03MapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [Level04Level03MapId]  INT              IDENTITY (1, 1) NOT NULL,
    [Level04UId]           UNIQUEIDENTIFIER NOT NULL,
    [Level03UId]           UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]            UNIQUEIDENTIFIER NULL,
    [ModifiedBy]           UNIQUEIDENTIFIER NULL,
    [CreatedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]           DATETIME         DEFAULT (getdate()) NULL,
    PRIMARY KEY CLUSTERED ([Level04Level03MapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([Level03UId]) REFERENCES [dbo].[LevelHierarchy] ([LevelUId]),
    FOREIGN KEY ([Level04UId]) REFERENCES [dbo].[Level04] ([Level04UId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);
GO

CREATE NONCLUSTERED INDEX [level04Level03Map__fk_filtered]
    ON [dbo].[Level04Level03Map]([Level04UId], [Level03UId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO

CREATE NONCLUSTERED INDEX [IX_level04level03map_Level04UId_RowStatusUId]
    ON [dbo].[Level04Level03Map]([Level04UId] ASC, [RowStatusUId] ASC);
GO

CREATE NONCLUSTERED INDEX [Level04Level031Map] ON [dbo].[Level04Level03Map]
(
	[Level03UId] ASC,
	[RowStatusUId] ASC
)
INCLUDE([Level04UId]) WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO