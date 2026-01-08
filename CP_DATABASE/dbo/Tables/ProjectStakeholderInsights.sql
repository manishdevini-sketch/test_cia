CREATE TABLE [dbo].[ProjectStakeholderInsights] (
    [ProjectStakeholderInsightsUId]    UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectStakeholderInsightsId]     INT              IDENTITY (1, 1) NOT NULL,
    [ProjectUId]                       UNIQUEIDENTIFIER NULL,
    [ProjectName]                      NVARCHAR (MAX)   NULL,
    [TotalStakeholderGroupCount]       INT              NULL,
    [MostImpactedStakeholderCurrMonth] NVARCHAR (MAX)   NULL,
    [StakeholderNeedsAttention]        NVARCHAR (MAX)   NULL,
    [RowStatusUId]                     UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                   UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                        DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                       DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectStakeholderInsightsUId] ASC)
);
GO

