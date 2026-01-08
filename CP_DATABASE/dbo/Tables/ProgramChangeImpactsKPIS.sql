CREATE TABLE [dbo].[ProgramChangeImpactsKPIS_To_Be_Removed] (
    [ProgramChangeImpactsKPISUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProgramChangeImpactsKPISId]  INT              IDENTITY (1, 1) NOT NULL,
    [ProgramUId]                  UNIQUEIDENTIFIER NULL,
    [ProgramName]                 NVARCHAR (MAX)   NULL,
    [NumberofPeople]              INT              NULL,
    [NumberofProcess]             INT              NULL,
    [NumberofTechonology]         INT              NULL,
    [MaxNumofPeople]              INT              NULL,
    [MaxNumofProcess]             INT              NULL,
    [MaxNumofTechonology]         INT              NULL,
    [RowStatusUId]                UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]              UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                   DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                  DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProgramChangeImpactsKPISUId] ASC)
);
GO

