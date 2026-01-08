CREATE TABLE [dbo].[ProjectStakeholderGroupPerception] (
    [ProjectStakeholderGroupPerceptionUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectStakeholderGroupPerceptionId]  INT              IDENTITY (1, 1) NOT NULL,
    [StakeholderGroupName]                 NVARCHAR (MAX)   NULL,
    [StakeholderId]                        UNIQUEIDENTIFIER NULL,
    [PerceptionOfChange]                   NVARCHAR (MAX)   NULL,
    [Count]                                INT              NULL,
    [Positive]                             INT              NULL,
    [Negative]                             INT              NULL,
    [Neutral]                              INT              NULL,
    [TBD]                                  INT              NULL,
    [RowStatusUId]                         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                           DATETIME         DEFAULT (getdate()) NOT NULL,
    [projectUID]                           UNIQUEIDENTIFIER NULL,
    [projectName]                          NVARCHAR (MAX)   NULL,
    PRIMARY KEY CLUSTERED ([ProjectStakeholderGroupPerceptionUId] ASC)
);
GO

