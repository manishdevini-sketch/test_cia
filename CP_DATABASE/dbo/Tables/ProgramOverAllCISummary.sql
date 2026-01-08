CREATE TABLE [dbo].[ProgramOverAllCISummary] (
    [ProgramOverAllCISummaryUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProgramOverAllCISummaryId]  INT              IDENTITY (1, 1) NOT NULL,
    [ProjectUID]                 UNIQUEIDENTIFIER NULL,
    [Average]                    NVARCHAR (MAX)   NULL,
    [Category]                   NVARCHAR (MAX)   NULL,
    [RowStatusUId]               UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]             UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [Timestamp]                  DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProgramOverAllCISummaryUId] ASC)
);
GO

