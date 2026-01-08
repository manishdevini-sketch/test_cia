CREATE TABLE [dbo].[ProgramPlannedvsActual] (
    [ProgramPlannedvsActualUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProgramPlannedvsActualId]  INT              IDENTITY (1, 1) NOT NULL,
    [Year]                      INT              NOT NULL,
    [Quarter]                   NVARCHAR (56)    NOT NULL,
    [Month]                     INT              NOT NULL,
    [PlannedCommsCount]         INT              NOT NULL,
    [ActualCommsCount]          INT              NOT NULL,
    [ProgramUId]                UNIQUEIDENTIFIER NOT NULL,
    [ProgramName]               NVARCHAR (256)   NOT NULL,
    [RowStatusUId]              UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]            UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                 DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProgramPlannedvsActualUId] ASC)
);
GO

