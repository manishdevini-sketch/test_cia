CREATE TABLE [dbo].[ProjectPlannedTimestampKPIS] (
    [ProjectPlannedTimestampKPISUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectPlannedTimestampKPISId]  INT              IDENTITY (1, 1) NOT NULL,
    [ProgramUId]                     UNIQUEIDENTIFIER NULL,
    [ProgramName]                    NVARCHAR (MAX)   NULL,
    [ProjectUId]                     UNIQUEIDENTIFIER NULL,
    [ProjectName]                    NVARCHAR (MAX)   NULL,
    [CommunicationUId]               UNIQUEIDENTIFIER NULL,
    [Status]                         NVARCHAR (MAX)   NULL,
    [StartDate]                      DATETIME         NULL,
    [RowStatusUId]                   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                 UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                     DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectPlannedTimestampKPISUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000')
);
GO

