CREATE TABLE [dbo].[CILocationMap]
(
    [CILocationMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CILocationMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [ChangeImpactUId]  UNIQUEIDENTIFIER NOT NULL,
    [Location1UId]     UNIQUEIDENTIFIER NOT NULL,
    [Location2UId]     UNIQUEIDENTIFIER NULL,
    [Location3UId]     UNIQUEIDENTIFIER NULL,
    [Level04UId]        UNIQUEIDENTIFIER   NULL,
    [CILevel04MapUId]   UNIQUEIDENTIFIER   NULL,
    [RowStatusUId]     UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]   UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]        UNIQUEIDENTIFIER NOT NULL,
    [ModifiedBy]       UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]       DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CILocationMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ChangeImpactUId]) REFERENCES [dbo].[ChangeImpact] ([ChangeImpactUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([Location1UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([Location2UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([Location3UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([Level04UId]) REFERENCES [dbo].[Level04] ([Level04UId]),
    FOREIGN KEY ([CILevel04MapUId]) REFERENCES [dbo].[CILevel04Map] ([CILevel04MapUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);
GO


CREATE NONCLUSTERED INDEX [CILocationMapIndex]
    ON [dbo].[CILocationMap]([RowStatusUId] ASC)
    INCLUDE([ChangeImpactUId], [Location1UId], [Location2UId], [Location3UId]);
GO


CREATE NONCLUSTERED INDEX [CILocationMapIndex1]
    ON [dbo].[CILocationMap]([ChangeImpactUId] ASC, [RowStatusUId] ASC)
    INCLUDE([Location2UId]);
GO

CREATE NONCLUSTERED INDEX [ciLocationMap__fk_filtered]
    ON [dbo].[CILocationMap]([ChangeImpactUId], [Location1UId], [Location2UId], [Location3UId], [CILocationMapUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO

CREATE NONCLUSTERED INDEX [ciLocationMap__fk_filtered_for_location1]
    ON [dbo].[CILocationMap]([Location1UId])
    INCLUDE ([ChangeImpactUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO

CREATE NONCLUSTERED INDEX [ciLocationMap__fk_filtered_for_location2]
    ON [dbo].[CILocationMap]([Location2UId])
    INCLUDE ([ChangeImpactUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO

CREATE NONCLUSTERED INDEX [ciLocationMap__fk_filtered_for_location3]
    ON [dbo].[CILocationMap]([Location3UId])
    INCLUDE ([ChangeImpactUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO


CREATE NONCLUSTERED INDEX [NCX_CILocationMap]
ON [dbo].[CILocationMap] ([Location3UId],[RowStatusUId])
INCLUDE ([ChangeImpactUId])
GO

CREATE NONCLUSTERED INDEX [idx_ChangeImpactSubCategoriesScores_chr] ON [dbo].[CILocationMap]
(
	[ChangeImpactUId] ASC,
	[RowStatusUId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO



