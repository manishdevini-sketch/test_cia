CREATE TABLE [dbo].[CommLocationMap] (
    [CommLocationMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CommLocationMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [CommunicationUId]   UNIQUEIDENTIFIER NOT NULL,
    [Location1UId]       UNIQUEIDENTIFIER NOT NULL,
    [Location2UId]       UNIQUEIDENTIFIER NULL,
    [Location3UId]       UNIQUEIDENTIFIER NULL,
    [Level04UId]        UNIQUEIDENTIFIER   DEFAULT ('00100000-0000-0000-0000-000000000000')  NULL,
    [CommLevel04MapUId] UNIQUEIDENTIFIER   DEFAULT ('00100000-0000-0000-0000-000000000000')  NULL,
    [RowStatusUId]       UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]     UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]          UNIQUEIDENTIFIER NOT NULL,
    [ModifiedBy]         UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]          DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]         DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CommLocationMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CommunicationUId]) REFERENCES [dbo].[Communication] ([CommunicationUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([Location1UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([Location2UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([Location3UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([Level04UId]) REFERENCES [dbo].[Level04] ([Level04UId]),
    FOREIGN KEY ([CommLevel04MapUId]) REFERENCES [dbo].[CommLevel04Map] ([CommLevel04MapUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);
GO

CREATE NONCLUSTERED INDEX [CommLocationMap_fk_filtered]
    ON [dbo].[CommLocationMap]([CommunicationUId] ASC)
    INCLUDE([RowStatusUId], [Location1UId], [Location2UId], [Location3UId]);
GO


CREATE NONCLUSTERED INDEX [CommLocationMap_fk_filtered1]
    ON [dbo].[CommLocationMap]([CommunicationUId] ASC, [RowStatusUId] ASC)
    INCLUDE([Location1UId], [Location2UId], [Location3UId]);
GO


CREATE NONCLUSTERED INDEX [CommLocationMap_fk_filtered_1]
    ON [dbo].[CommLocationMap]([CommunicationUId] ASC, [RowStatusUId] ASC, [Location1UId] ASC, [Location2UId] ASC, [Location3UId] ASC);
GO

CREATE NONCLUSTERED INDEX [CommLocationLevel]
    ON [dbo].[commlocationmap] ([RowStatusUId])
    INCLUDE ([CommunicationUId],[Location1UId],[Location2UId],[Location3UId],[Level04UId])
GO
 
 
CREATE NONCLUSTERED INDEX [commlocationrowstatus]
    ON [dbo].[commlocationmap] ([CommunicationUId],[RowStatusUId])
    INCLUDE ([Location1UId],[Location2UId],[Location3UId],[Level04UId])
GO

CREATE NONCLUSTERED INDEX [idx_commlocationmap_loc]
ON [dbo].[commlocationmap] ([Location3UId],[RowStatusUId])
INCLUDE ([CommunicationUId],[Location1UId],[Location2UId],[Level04UId])
GO
