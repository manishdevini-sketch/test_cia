CREATE TABLE [dbo].[ChangeImpactSubCategoriesScores] (
    [ChangeImpactSubCategoriesScoresUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ChangeImpactSubCategoriesScoresId]  INT              IDENTITY (1, 1) NOT NULL,
    [ChangeImpactUId]                    UNIQUEIDENTIFIER NOT NULL,
    [EmployeeExperience]                 INT              NULL,
    [Leadership]                         INT              NULL,
    [CultureBehaviorChange]              INT              NULL,
    [LearningSkilling]                   INT              NULL,
    [IDE]                                INT              NULL,
    [OpModel]                            INT              NULL,
    [ProcessProcedures]                  INT              NULL,
    [OrgDesign]                          INT              NULL,
    [RolesResponsibilities]              INT              NULL,
    [WorkingWays]                        INT              NULL,
    [Governance]                         INT              NULL,
    [Sustainability]                     INT              NULL,
    [DataAnalytics]                      INT              NULL,
    [InsightsReporting]                  INT              NULL,
    [Security]                           INT              NULL,
    [SystemPlatform]                     INT              NULL,
    [ToolsTemplate]                      INT              NULL,
    [AIGeneratedFields]                   NVARCHAR (MAX)   NULL,   
    [CreatedBy]                          UNIQUEIDENTIFIER NULL,
    [ModifiedBy]                         UNIQUEIDENTIFIER NULL,
    [CreatedOn]                          DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                         DATETIME         DEFAULT (getdate()) NOT NULL,
    [RowStatusUId]                       UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                     UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    PRIMARY KEY CLUSTERED ([ChangeImpactSubCategoriesScoresUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    CONSTRAINT FK_ChangeImpactSubCategoriesScores_ChangeImpact FOREIGN KEY ([ChangeImpactUId]) REFERENCES [dbo].[ChangeImpact] ([ChangeImpactUId]),
    CONSTRAINT FK_ChangeImpactSubCategoriesScores_CreatedBy FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    CONSTRAINT FK_ChangeImpactSubCategoriesScores_ModifiedBy FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    UNIQUE NONCLUSTERED ([ChangeImpactSubCategoriesScoresId] ASC)
);


GO


CREATE NONCLUSTERED INDEX IX_ChangeImpactUId_RowStatusUid ON ChangeImpactSubCategoriesScores (ChangeImpactUId,RowStatusUid)
GO

CREATE NONCLUSTERED INDEX [idx_ChangeImpactSubCategoriesScores_chr] ON [dbo].[ChangeImpactSubCategoriesScores]
(
	[RowStatusUId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO