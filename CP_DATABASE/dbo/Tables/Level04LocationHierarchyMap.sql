CREATE TABLE [dbo].[Level04LocationHierarchyMap] (
    [Level04LocationMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [Level04LocationMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [LocationUId]           UNIQUEIDENTIFIER NOT NULL,    
    [RowStatusUId]          UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]        UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]             UNIQUEIDENTIFIER NULL,
    [CreatedOn]             DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]            UNIQUEIDENTIFIER NULL,
    [ModifiedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ProjectLevel04MapUId]  UNIQUEIDENTIFIER NOT NULL,
    PRIMARY KEY CLUSTERED ([Level04LocationMapUId] ASC), 
	FOREIGN KEY ([LocationUId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([ProjectLevel04MapUId]) REFERENCES [dbo].[ProjectLevel04Map] ([ProjectLevel04MapUId])
);

GO

CREATE NONCLUSTERED INDEX IDX_LocationUId_Level04LocationHierarchyMap
ON Level04LocationHierarchyMap (RowStatusUId) INCLUDE(LocationUId, ProjectLevel04MapUId)

GO

CREATE NONCLUSTERED INDEX IDX_Level04LocationHierarchyMap_RPL 
ON Level04LocationHierarchyMap(RowStatusUId,ProjectLevel04MapUId) INCLUDE(LocationUId)

GO