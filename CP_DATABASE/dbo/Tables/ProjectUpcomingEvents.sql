CREATE TABLE [dbo].[ProjectUpcomingEvents] (
    [ProjectUpcomingEventsUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectUpcomingEventsId]  INT              IDENTITY (1, 1) NOT NULL,
    [CommunicationUId]         NVARCHAR (MAX)   NULL,
    [Title]                    NVARCHAR (MAX)   NOT NULL,
    [StartDate]                DATETIME         NOT NULL,
    [RowStatusUId]             UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]           UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]               DATETIME         DEFAULT (getdate()) NOT NULL,
    [ProjectUId]               UNIQUEIDENTIFIER NULL,
    PRIMARY KEY CLUSTERED ([ProjectUpcomingEventsUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000')
);
GO

