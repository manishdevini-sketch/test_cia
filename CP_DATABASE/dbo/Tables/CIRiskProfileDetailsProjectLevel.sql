CREATE TABLE [dbo].[CIRiskProfileDetailsProjectLevel] (
    [CIRiskProfileDetailsProjectLevelUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CIRiskProfileDetailsProjectLevelId]  INT              IDENTITY (1, 1) NOT NULL,
    [ClientUId]                           UNIQUEIDENTIFIER NOT NULL,
    [ProgramUId]                          UNIQUEIDENTIFIER NOT NULL,
    [ProjectUId]                          UNIQUEIDENTIFIER NOT NULL,
    [RiskProfileScore]                    NUMERIC (5, 2)   NULL,
    [PercentageOfTotalCI]                 NUMERIC (5, 2)   NULL,
    [BusinessImpactRisk]                  NUMERIC (5, 2)   NULL,
    [UnmitigatedChangeImpact]             NUMERIC (5, 2)   NULL,
    [AvgPerceptionOfCIShg]                NUMERIC (5, 2)   NULL,
    [RowStatusUId]                        UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                      UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [ModifiedOn]                          DATETIME         DEFAULT (getdate()) NULL,
    [CreatedOn]                           DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CIRiskProfileDetailsProjectLevelUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([ProgramUId]) REFERENCES [dbo].[Program] ([ProgramUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId])
);
GO

