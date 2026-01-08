CREATE TABLE [dbo].[ProjectPersonaInfluence] (
    [ProjectPersonaInfluenceUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectPersonaInfluenceId]  INT              IDENTITY (1, 1) NOT NULL,
    [Level04PersonaMapUId]       UNIQUEIDENTIFIER NOT NULL,
    [PersonaName]                NVARCHAR (MAX)   NOT NULL,
    [InfluenceLevel]             NVARCHAR (MAX)   NOT NULL,
    [ProjectUId]                 UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]               UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]             UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                  DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                 DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectPersonaInfluenceUId] ASC)
);
GO

