CREATE TABLE [dbo].[RecommendedCommunications] (
    [RecommendedCommunicationsUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [RecommendedCommunicationsId]  INT              IDENTITY (1, 1) NOT NULL,
    [ProjectUId]                   UNIQUEIDENTIFIER NOT NULL,
    [ProjectName]                  NVARCHAR (256)   NOT NULL,
    [Level04UId]                   UNIQUEIDENTIFIER NOT NULL,
    [Level04Name]                  NVARCHAR (256)   NOT NULL,
    [AverageCiScore]               NVARCHAR (256)   NOT NULL,
    [Location1UId]                 UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]                 UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]               UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                    DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                   DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([RecommendedCommunicationsUId] ASC)
);
GO

