CREATE TABLE [dbo].[ProjectPrioritizationByLevel04] (
    [ProjectPrioritizationByLevel04UId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectPrioritizationByLevel04Id]  INT              IDENTITY (1, 1) NOT NULL,
    [Level04UId]                        UNIQUEIDENTIFIER NOT NULL,
    [Level04Name]                       NVARCHAR (256)   NOT NULL,
    [InfluenceLevel]                    INT              NOT NULL,
    [EstimateNoOfEmployees]             NVARCHAR (256)   NOT NULL,
    [Level04Average]                    FLOAT (53)       NULL,
    [Level04AttentionScore]             FLOAT (53)       NULL,
    [ChangeImpactLevel]                 NVARCHAR (256)   NOT NULL,
    [PeopleAverage]                     FLOAT (53)       NULL,
    [TechnologyAverage]                 FLOAT (53)       NULL,
    [ProcessAverage]                    FLOAT (53)       NULL,
    [PersonaId]                         NVARCHAR (MAX)   NULL,
    [PersonaDetail]                     NVARCHAR (MAX)   NULL,
    [ProjectUId]                        UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]                      UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                    UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                         DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                        DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectPrioritizationByLevel04UId] ASC)
);
GO

