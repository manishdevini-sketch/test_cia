CREATE TABLE [dbo].[CILocationMap_unique]
(
    [CILocationMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CILocationMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [ChangeImpactUId]  UNIQUEIDENTIFIER NOT NULL,
    [Location1UId]     UNIQUEIDENTIFIER NOT NULL,
    [Location2UId]     UNIQUEIDENTIFIER NULL,
    [Location3UId]     UNIQUEIDENTIFIER NULL,
    [Level04UId]        UNIQUEIDENTIFIER  NOT NULL,
    [CILevel04MapUId]   UNIQUEIDENTIFIER  NOT NULL,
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
    FOREIGN KEY ([Location1UId]) REFERENCES [dbo].[Locationhierarchy] ([LocationUId]),
    FOREIGN KEY ([Location2UId]) REFERENCES [dbo].[Locationhierarchy] ([LocationUId]),
    FOREIGN KEY ([Location3UId]) REFERENCES [dbo].[Locationhierarchy] ([LocationUId]),
    FOREIGN KEY ([Level04UId]) REFERENCES [dbo].[Level04] ([Level04UId]),
    FOREIGN KEY ([CILevel04MapUId]) REFERENCES [dbo].[CILevel04Map] ([CILevel04MapUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);
GO