CREATE TABLE [dbo].[ProjectCIInsights] (
    [ProjectCIInsightsUId]               UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectCIInsightsId]                INT              IDENTITY (1, 1) NOT NULL,
    [ProjectUId]                         UNIQUEIDENTIFIER NULL,
    [ProjectName]                        NVARCHAR (MAX)   NULL,
    [MostImpactedSHG]                    NVARCHAR (MAX)   NULL,
    [HighestCICurrentMonth]              NVARCHAR (MAX)   NULL,
    [MostImpactedCategoryCurrMonthLabel] NVARCHAR (MAX)   NULL,
    [MostImpactedCategoryCurrMonthCount] INT              NULL,
    [RowStatusUId]                       UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                     UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                          DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                         DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectCIInsightsUId] ASC)
);
GO

