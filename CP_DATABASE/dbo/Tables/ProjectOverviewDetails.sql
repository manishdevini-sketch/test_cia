CREATE TABLE [dbo].[ProjectOverviewDetails] (
    [ProjectOverviewUId]   UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectOverviewId]    INT              IDENTITY (1, 1) NOT NULL,
    [ClientUId]            UNIQUEIDENTIFIER NOT NULL,
    [ProjectUId]           UNIQUEIDENTIFIER NOT NULL,
    [RiskProfileScore]     NUMERIC (7, 4)   NOT NULL,
    [RiskProfileCategory]  NVARCHAR (256)   NULL,
    [CompletionPercentage] INT              CONSTRAINT [df_projectCompletionPercentage] DEFAULT ((0)) NOT NULL,
    [CompletionStatus]     NVARCHAR (256)   NOT NULL,
    [LastModified]         DATETIME         NOT NULL,
    [RowStatusUId]         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]           DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectOverviewUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId])
);


GO



CREATE NONCLUSTERED INDEX [IX_ProjectOverviewDetails_rowstatusid]
    ON [dbo].[ProjectOverviewDetails]([RowStatusUId] ASC)
    INCLUDE([ModifiedOn]);
GO

