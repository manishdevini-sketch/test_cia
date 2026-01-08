CREATE TABLE [dbo].[ProjectChangeImpactsKPIS_To_Be_Removed] (
    [ProjectChangeImpactsKPISUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectChangeImpactsKPISId]  INT              IDENTITY (1, 1) NOT NULL,
    [ProgramUId]                  UNIQUEIDENTIFIER NULL,
    [ProgramName]                 NVARCHAR (MAX)   NULL,
    [ProjectUId]                  UNIQUEIDENTIFIER NULL,
    [ProjectName]                 NVARCHAR (MAX)   NULL,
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
    PRIMARY KEY CLUSTERED ([ProjectChangeImpactsKPISUId] ASC)
);
GO

