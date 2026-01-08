CREATE TABLE [dbo].[ProgramOverallCiScore] (
    [ProgramOverallCiScoreUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProgramOverallCiScoreId]  INT              IDENTITY (1, 1) NOT NULL,
    [Label]                    NVARCHAR (MAX)   NULL,
    [Count]                    INT              NULL,
    [AverageScore]             NVARCHAR (MAX)   NULL,
    [ImpactLevel]              NVARCHAR (MAX)   NULL,
    [Percentage]               NVARCHAR (MAX)   NULL,
    [TotalCICount]             NVARCHAR (MAX)   NULL,
    [RowStatusUId]             UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]           UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]               DATETIME         DEFAULT (getdate()) NOT NULL,
    [ProgramUId]               UNIQUEIDENTIFIER NULL,
    PRIMARY KEY CLUSTERED ([ProgramOverallCiScoreUId] ASC)
);
GO

