CREATE TABLE [dbo].[ProjectLevel04Map] (
    [ProjectLevel04MapUId]  UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectLevel04MapId]   INT              IDENTITY (1, 1) NOT NULL,
    [ProjectUId]            UNIQUEIDENTIFIER NOT NULL,
    [Level04UId]            UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]          UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]        UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]             UNIQUEIDENTIFIER NULL,
    [ModifiedBy]            UNIQUEIDENTIFIER NULL,
    [CreatedOn]             DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [GroupDescription]      NVARCHAR (MAX)   NULL,
    [MotivationsDesc]       NVARCHAR (MAX)   NULL,
    [ConcernsDesc]          NVARCHAR (MAX)   NULL,
    [TGPSLink]              NVARCHAR (2048)  NULL,
    [TGPSMapZone]           NVARCHAR (256)   NULL,
    [EstimateNoOfEmployees] NVARCHAR (256)   NOT NULL,
    [InfluenceLevel]        INT              NOT NULL,
    [Involvement]           INT              NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectLevel04MapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([Level04UId]) REFERENCES [dbo].[Level04] ([Level04UId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId])
);


GO




CREATE NONCLUSTERED INDEX [ProjectLevel04Map]
    ON [dbo].[ProjectLevel04Map]([RowStatusUId] ASC)
    INCLUDE([ProjectUId], [Level04UId]);
GO


CREATE NONCLUSTERED INDEX [ProjectLevel04MapIndex]
    ON [dbo].[ProjectLevel04Map]([ProjectUId] ASC, [Level04UId] ASC, [RowStatusUId] ASC);
GO

CREATE NONCLUSTERED INDEX [projectLevel04Map__fk_filtered]
    ON [dbo].[ProjectLevel04Map]([ProjectUId], [Level04UId], [ProjectLevel04MapUId])
INCLUDE([TGPSLink], [TGPSMapZone], [EstimateNoOfEmployees], [InfluenceLevel], [Involvement])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO

CREATE NONCLUSTERED INDEX [Level04UIdIndex]
ON [dbo].[ProjectLevel04Map] ([Level04UId],[RowStatusUId])

GO
CREATE NONCLUSTERED INDEX [IX_ProjectLevel04Map_ProjectUId_Level04UId_RowStatusUId]
    ON [dbo].[ProjectLevel04Map]([ProjectUId] ASC, [Level04UId] ASC, [RowStatusUId] ASC);
GO

CREATE NONCLUSTERED INDEX [idx_projectlevel04map_rowstatusuid] ON [dbo].[ProjectLevel04Map]
(
	[RowStatusUId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO

CREATE NONCLUSTERED INDEX [IX_PL4_ProjectUId_RowStatusUId] ON [dbo].[ProjectLevel04Map]
(
	[ProjectUId] ASC
)
INCLUDE([RowStatusUId]) WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO

CREATE NONCLUSTERED INDEX [IX_ProjectLevel04Map_EstimateNoOfEmployees_1_6_25] ON [dbo].[ProjectLevel04Map]
(
	[ProjectUId] ASC,
	[Level04UId] ASC,
	[RowStatusUId] ASC,
	[EstimateNoOfEmployees] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO




