CREATE TABLE [dbo].[ProgramPrioritizationByPersona] (
    [ProgramPrioritizationByPersonaUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProgramPrioritizationByPersonaId]  INT              IDENTITY (1, 1) NOT NULL,
    [PersonaName]                       NVARCHAR (256)   NOT NULL,
    [Influence]                         NVARCHAR (256)   NULL,
    [Impact]                            NVARCHAR (256)   NOT NULL,
    [PersonaAverage]                    FLOAT (53)       NOT NULL,
    [PersonaAttentionScore]             FLOAT (53)       NOT NULL,
    [PeopleAverage]                     FLOAT (53)       NOT NULL,
    [TechnologyAverage]                 FLOAT (53)       NOT NULL,
    [ProcessAverage]                    FLOAT (53)       NOT NULL,
    [EstimateNoOfEmployees]             NVARCHAR (256)   NOT NULL,
    [ProgramUId]                        UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]                      UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                    UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                         DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                        DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProgramPrioritizationByPersonaUId] ASC)
);
GO

