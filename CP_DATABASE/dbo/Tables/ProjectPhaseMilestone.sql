CREATE TABLE [dbo].[ProjectPhaseMilestone] (
    [ProjectPhaseMilestoneUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectPhaseMilestoneId]  INT              IDENTITY (1, 1) NOT NULL,
    [MilestoneTitle]           NVARCHAR (256)   NOT NULL,
    [ProjectPhaseUId]          UNIQUEIDENTIFIER NOT NULL,
    [Milestonedate]            DATETIME         NOT NULL,
    [RowStatusUId]             UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]           UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]                UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]                DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]               UNIQUEIDENTIFIER NOT NULL,
    [ModifiedOn]               DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectPhaseMilestoneUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProjectPhaseUId]) REFERENCES [dbo].[ProjectPhaseMap] ([ProjectPhaseUId])
);


GO

