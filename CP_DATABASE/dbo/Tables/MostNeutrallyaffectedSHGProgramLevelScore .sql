CREATE TABLE [dbo].[MostNeutrallyaffectedSHGProgramLevelScore_To_Be_Removed ] (
    [MostNeutrallyaffectedSHGProgramLevelScoreUid] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [MostNeutrallyaffectedSHGProgramLevelScoreId]  INT              IDENTITY (1, 1) NOT NULL,
    [ProgramUId]                                   UNIQUEIDENTIFIER NULL,
    [ProgramName]                                  NVARCHAR (MAX)   NULL,
    [Level04UId]                                   UNIQUEIDENTIFIER NULL,
    [LevelName]                                    NVARCHAR (MAX)   NULL,
    [NoofNeutralScore]                             NVARCHAR (MAX)   NULL,
    [RowStatusUId]                                 UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                               UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                                    DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                                   DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([MostNeutrallyaffectedSHGProgramLevelScoreId] ASC)
);
GO

