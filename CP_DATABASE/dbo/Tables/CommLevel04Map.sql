CREATE TABLE [dbo].[CommLevel04Map] (
    [CommLevel04MapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CommLevel04MapId]  INT              IDENTITY (1, 1) NOT NULL,
    [CommunicationUId]  UNIQUEIDENTIFIER NOT NULL,
    [Level04UId]        UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]      UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]    UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]         UNIQUEIDENTIFIER NULL,
    [ModifiedBy]        UNIQUEIDENTIFIER NULL,
    [CreatedOn]         DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CommLevel04MapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CommunicationUId]) REFERENCES [dbo].[Communication] ([CommunicationUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([Level04UId]) REFERENCES [dbo].[Level04] ([Level04UId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

CREATE NONCLUSTERED INDEX [commLevel04Map__fk_filtered]
    ON [dbo].[CommLevel04Map]([CommunicationUId], [Level04UId], [CommLevel04MapUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO

CREATE NONCLUSTERED INDEX [commlevel04map_fk_filtered1]
    ON [dbo].[CommLevel04Map]([CommunicationUId] ASC)
    INCLUDE([Level04UId], [RowStatusUId]);
GO


CREATE NONCLUSTERED INDEX [commlevel04map1]
    ON [dbo].[CommLevel04Map]([CommunicationUId] ASC)
    INCLUDE([Level04UId], [RowStatusUId]);
GO


CREATE NONCLUSTERED INDEX [commlevel04map_1]
    ON [dbo].[CommLevel04Map]([CommunicationUId] ASC, [RowStatusUId] ASC, [Level04UId] ASC);
GO

CREATE NONCLUSTERED INDEX [CommLevel04Index] ON [dbo].[CommLevel04Map]
(
	[Level04UId] ASC,
	[RowStatusUId] ASC
)
INCLUDE([CommunicationUId]) WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO

CREATE NONCLUSTERED INDEX [IDX_CommLevel04Map_CommUid_RowStatus] ON [dbo].[CommLevel04Map]
(
	[CommunicationUId] ASC,
	[RowStatusUId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO


CREATE NONCLUSTERED INDEX [IX_CommLevel04Map_CommunicationUId_1_6_25] ON [dbo].[CommLevel04Map]
(
	[Level04UId] ASC,
	[RowStatusUId] ASC,
	[CommunicationUId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO

CREATE NONCLUSTERED INDEX [IX_RowStatusUId_Level04UId_1_6_25] ON [dbo].[CommLevel04Map]
(
	[RowStatusUId] ASC,
	[CommunicationUId] ASC,
	[Level04UId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO

