CREATE TABLE [dbo].[ProjectOverAllCISummary] (
    [ProjectOverAllCISummaryUId] UNIQUEIDENTIFIER NOT NULL,
    [ProjectOverAllCISummaryId]  INT              IDENTITY (1, 1) NOT NULL,
    [projectUID]                 UNIQUEIDENTIFIER NULL,
    [Title]                      NVARCHAR (MAX)   NULL,
    [ChangeImpactID]             UNIQUEIDENTIFIER NULL,
    [People]                     NVARCHAR (MAX)   NULL,
    [Process]                    NVARCHAR (MAX)   NULL,
    [Technology]                 NVARCHAR (MAX)   NULL,
    [Average]                    NVARCHAR (MAX)   NULL,
    [Category]                   NVARCHAR (MAX)   NULL,
    [RowStatusUId]               UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]             UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [Timestamp]                  DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectOverAllCISummaryUId] ASC)
);
GO

ALTER TABLE [dbo].[ProjectOverAllCISummary]
    ADD CONSTRAINT [DF_ProjectOverAllCISummary_ProjectOverAllCISummaryUId] DEFAULT (newid()) FOR [ProjectOverAllCISummaryUId];
GO

