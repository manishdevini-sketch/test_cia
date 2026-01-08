CREATE TABLE [dbo].[Level04LocationMap] (
    [Level04LocationMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [Level04LocationMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [Location1UId]          UNIQUEIDENTIFIER NOT NULL,
    [Location2UId]          UNIQUEIDENTIFIER NULL,
    [Location3UId]          UNIQUEIDENTIFIER NULL,
    [RowStatusUId]          UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]        UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]             UNIQUEIDENTIFIER NULL,
    [CreatedOn]             DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]            UNIQUEIDENTIFIER NULL,
    [ModifiedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ProjectLevel04MapUId]  UNIQUEIDENTIFIER NOT NULL,
    PRIMARY KEY CLUSTERED ([Level04LocationMapUId] ASC),
    FOREIGN KEY ([Location1UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([Location2UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([Location3UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([ProjectLevel04MapUId]) REFERENCES [dbo].[ProjectLevel04Map] ([ProjectLevel04MapUId])
);



GO
