CREATE TABLE [dbo].[ProgramOverviewDetails] (
    [ProgramOverviewUId]   UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProgramOverviewId]    INT              IDENTITY (1, 1) NOT NULL,
    [ClientUId]            UNIQUEIDENTIFIER NOT NULL,
    [ProgramUId]           UNIQUEIDENTIFIER NOT NULL,
    [RiskProfileScore]     NUMERIC (7, 4)   NOT NULL,
    [RiskProfileCategory]  NVARCHAR (256)   NULL,
    [CompletionPercentage] INT              CONSTRAINT [df_CompletionPercentage] DEFAULT ((0)) NOT NULL,
    [CompletionStatus]     NVARCHAR (256)   NOT NULL,
    [LastModified]         DATETIME         DEFAULT (getdate()) NOT NULL,
    [RowStatusUId]         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [ModifiedOn]           DATETIME         DEFAULT (getdate()) NOT NULL,
    [CreatedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProgramOverviewUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([ProgramUId]) REFERENCES [dbo].[Program] ([ProgramUId])
);


GO

