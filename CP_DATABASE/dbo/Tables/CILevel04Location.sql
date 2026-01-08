CREATE TABLE [dbo].[CILevel04Location] (
    [CILevel04LocationUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CILevel04LocationId]  INT              IDENTITY (1, 1) NOT NULL,
    [ChangeImpactUId]      UNIQUEIDENTIFIER NOT NULL,
    [Level04UId]           UNIQUEIDENTIFIER NULL,
    [Location1UId]         UNIQUEIDENTIFIER NULL,
    [Location2UId]         UNIQUEIDENTIFIER NULL,
    [Location3UId]         UNIQUEIDENTIFIER NULL,
    [RowStatusUId]         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]            UNIQUEIDENTIFIER NULL,
    [ModifiedBy]           UNIQUEIDENTIFIER NULL,
    [CreatedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]           DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CILevel04LocationUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ChangeImpactUId]) REFERENCES [dbo].[ChangeImpact] ([ChangeImpactUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([Location1UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([Location2UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([Location3UId]) REFERENCES [dbo].[LocationHierarchy] ([LocationUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

CREATE NONCLUSTERED INDEX CILevel04LevelLocation
ON CILevel04Location (RowStatusUId,ChangeImpactUId,Level04UId,Location1UId,Location2UId,Location3UId); 

GO



