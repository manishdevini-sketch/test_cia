CREATE TABLE [dbo].[ProjectCommunicationInsights] (
    [ProjectCommunicationInsightsUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectCommunicationInsightsId]  INT              IDENTITY (1, 1) NOT NULL,
    [ProjectUId]                      UNIQUEIDENTIFIER NULL,
    [ProjectName]                     NVARCHAR (MAX)   NULL,
    [FatigueCommunication]            NVARCHAR (MAX)   NULL,
    [MostDelayedCommunication]        NVARCHAR (MAX)   NULL,
    [DaysOverDue]                     INT              NULL,
    [priorityEngagementCommunication] NVARCHAR (MAX)   NULL,
    [RowStatusUId]                    UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                  UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                       DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                      DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectCommunicationInsightsUId] ASC)
);
GO

