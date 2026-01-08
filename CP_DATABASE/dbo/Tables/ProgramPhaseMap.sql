CREATE TABLE [dbo].[ProgramPhaseMap]
(
    [ProgramPhaseUId]  UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProgramPhaseId]   INT              IDENTITY (1, 1) NOT NULL,
    [PhaseDescription] NVARCHAR (256)   NOT NULL,
    [StartDate]        DATETIME         NOT NULL,
    [EndDate]          DATETIME         NOT NULL,
    [ProgramUId]       UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]     UNIQUEIDENTIFIER CONSTRAINT [rowstatus] DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]   UNIQUEIDENTIFIER NOT NULL,
    [CreatedBy]        UNIQUEIDENTIFIER NULL,
    [ModifiedBy]       UNIQUEIDENTIFIER NULL,
    [CreatedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]       DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProgramPhaseUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProgramUId]) REFERENCES [dbo].[Program] ([ProgramUId])
);
GO

CREATE NONCLUSTERED INDEX [programPhaseMap__fk_filtered]
    ON [dbo].[ProgramPhaseMap]([ProgramUId], [ProgramPhaseUId])
    INCLUDE([PhaseDescription], [StartDate], [EndDate])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO
