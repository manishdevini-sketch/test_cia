CREATE TABLE [dbo].[ChangeImpact] (
    [ChangeImpactUId]     UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ChangeImpactId]      INT              IDENTITY (1, 1) NOT NULL,
    [Title]               NVARCHAR (256)   NOT NULL,
    [ChangeSummary]       NVARCHAR (MAX)   NULL,
    [CurrentState]        NVARCHAR (MAX)   NULL,
    [FutureState]         NVARCHAR (MAX)   NULL,
    [Owner]               NVARCHAR (MAX)   NOT NULL,
    [People]              INT              NOT NULL,
    [Technology]          INT              NOT NULL,
    [Process]             INT              NOT NULL,
    [StartDate]           DATETIME         NOT NULL,
    [EndDate]             DATETIME         NULL,
    [RiskLevel]           NVARCHAR (256)   NOT NULL,
    [RiskLikelihood]      NVARCHAR (256)   NOT NULL,
    [ProjectUId]          UNIQUEIDENTIFIER NOT NULL,
    [ProjectDependencies] NVARCHAR (MAX)   NULL,
    [Notes]               NVARCHAR (MAX)   NULL,
    [DraftStatus]         NVARCHAR (256)   NULL,
    [RowStatusUId]        UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]      UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]           UNIQUEIDENTIFIER NULL,
    [CreatedOn]           DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]          UNIQUEIDENTIFIER NULL,
    [ModifiedOn]          DATETIME         DEFAULT (getdate()) NOT NULL,
    [Creator]             NVARCHAR (256)   NULL,
    [AIProcess]           VARCHAR (255)    NULL,
    [ChangeImpactStatus]  NVARCHAR(256) NOT NULL DEFAULT 'Draft',
    [ChangeImpactState]   NVARCHAR(256) NULL
    PRIMARY KEY CLUSTERED ([ChangeImpactUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId])
);

GO
CREATE NONCLUSTERED INDEX [changeImpactProjectUID]
    ON [dbo].[ChangeImpact]([ProjectUId] ASC, [RowStatusUId] ASC)
    INCLUDE([Title], [ChangeSummary], [CurrentState], [FutureState], [Owner], [People], [Technology], [Process], [StartDate], [EndDate], [RiskLevel], [RiskLikelihood], [Notes]);
GO


CREATE NONCLUSTERED INDEX [ChangeImpactIndex]
    ON [dbo].[ChangeImpact]([RowStatusUId] ASC)
    INCLUDE([ProjectUId]);
GO


CREATE NONCLUSTERED INDEX [changeImpactProjectFiltered]
    ON [dbo].[ChangeImpact]([ProjectUId] ASC, [ChangeImpactUId] ASC)
    INCLUDE([Title], [ChangeSummary], [CurrentState], [FutureState], [Owner], [People], [Technology], [Process], [StartDate], [EndDate], [RiskLevel], [RiskLikelihood]) WHERE ([RowStatusUId]='00100000-0000-0000-0000-000000000000');
GO


CREATE NONCLUSTERED INDEX [IX_ChangeImpact_ProjectUId_RowStatusUId]
    ON [dbo].[ChangeImpact]([ProjectUId] ASC, [RowStatusUId] ASC);
GO


CREATE NONCLUSTERED INDEX [IX_ChangeImpact_ChangeImpactUId_RowStatusUId]
    ON [dbo].[ChangeImpact]([ChangeImpactUId] ASC, [RowStatusUId] ASC);
GO

CREATE NONCLUSTERED INDEX IDX_ChangeImpactStatus_ChangeImpact
ON ChangeImpact (RowStatusUId,ChangeImpactStatus) INCLUDE(Title,People,Technology,Process,ProjectUId)
GO

CREATE NONCLUSTERED INDEX [IX_changeimpact_TPRC] ON [dbo].[ChangeImpact](Title,ProjectUId,ChangeImpactUId,RowStatusUId)
GO

CREATE NONCLUSTERED INDEX [IX_title] ON [dbo].[ChangeImpact]([Title])

GO