
CREATE TABLE [dbo].[CommLocationMap_unique](
	[CommLocationMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
	[CommLocationMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [CommunicationUId]   UNIQUEIDENTIFIER NOT NULL,
    [Location1UId]       UNIQUEIDENTIFIER NOT NULL,
    [Location2UId]       UNIQUEIDENTIFIER NULL,
    [Location3UId]       UNIQUEIDENTIFIER NULL,
    [Level04UId]        UNIQUEIDENTIFIER  NULL,
    [CommLevel04MapUId] UNIQUEIDENTIFIER  NULL,
    [RowStatusUId]       UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]     UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]          UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]          DATETIME         DEFAULT (getdate()) NOT NULL,
	[ModifiedBy]         UNIQUEIDENTIFIER NOT NULL,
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