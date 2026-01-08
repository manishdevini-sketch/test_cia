CREATE TABLE [dbo].[CommunicationRecommendationRibbon] (
    [CommunicationRecommendationRibbonUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CommunicationRecommendationRibbonId]  INT              IDENTITY (1, 1) NOT NULL,
    [Title]                                NVARCHAR (2000)  NOT NULL,
    [Description]                          NVARCHAR (2000)  NOT NULL,
    [WhyUseIt]                             NVARCHAR (2000)  NOT NULL,
    [Link]                                 NVARCHAR (1000)  NULL,
    [RowStatusUId]                         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]                            NVARCHAR (256)   NULL,
    [CreatedOn]                            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]                           NVARCHAR (256)   NULL,
    [ModifiedOn]                           DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CommunicationRecommendationRibbonUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000')
);
GO

