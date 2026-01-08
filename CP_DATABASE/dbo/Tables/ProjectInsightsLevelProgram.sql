CREATE TABLE [dbo].[ProjectInsightsLevelProgram] (
    [ProjectInsightsLevelProgramUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectInsightsLevelProgramId]  INT              IDENTITY (1, 1) NOT NULL,
    [ProgramUId]                     UNIQUEIDENTIFIER NULL,
    [ProgramName]                    NVARCHAR (MAX)   NULL,
    [MostImpactedSHG]                NVARCHAR (MAX)   NULL,
    [HighestCICurrentMonth]          NVARCHAR (MAX)   NULL,
    [StakeholderNeedsAttention]      NVARCHAR (MAX)   NULL,
    [RowStatusUId]                   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                 UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                     DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectInsightsLevelProgramUId] ASC)
);
GO

