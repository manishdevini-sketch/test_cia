CREATE TABLE [dbo].[ProjectPhaseMap] (
    [ProjectPhaseUId]  UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectPhaseId]   INT              IDENTITY (1, 1) NOT NULL,
    [PhaseDescription] NVARCHAR (256)   NOT NULL,
    [StartDate]        DATETIME         NOT NULL,
    [EndDate]          DATETIME         NOT NULL,
    [ProjectUId]       UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]     UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]   UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]        UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]       UNIQUEIDENTIFIER NOT NULL,
    [ModifiedOn]       DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectPhaseUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId])
);


GO


CREATE NONCLUSTERED INDEX [projectPhaseMap__fk_filtered]
    ON [dbo].[ProjectPhaseMap]([ProjectUId] ASC, [ProjectPhaseUId] ASC)
    INCLUDE([PhaseDescription], [StartDate], [EndDate]) WHERE ([RowStatusUId]='00100000-0000-0000-0000-000000000000');
GO

