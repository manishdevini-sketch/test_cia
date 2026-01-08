CREATE TABLE [dbo].[ProgramPhaseMilestone] (
    [ProgramPhaseMilestoneUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProgramPhaseMilestoneId]  INT              IDENTITY (1, 1) NOT NULL,
    [MilestoneTitle]           NVARCHAR (256)   NOT NULL,
    [ProgramPhaseUId]          UNIQUEIDENTIFIER NOT NULL,
    [MilestoneDate]            DATETIME         NOT NULL,
    [RowStatusUId]             UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]           UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]                UNIQUEIDENTIFIER NULL,
    [ModifiedBy]               UNIQUEIDENTIFIER NULL,
    [CreatedOn]                DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]               DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProgramPhaseMilestoneUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProgramPhaseUId]) REFERENCES [dbo].[ProgramPhaseMap] ([ProgramPhaseUId])
);
    GO