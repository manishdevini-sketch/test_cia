CREATE TABLE [dbo].[MostNegativelyaffectedSHGProgramLevelScore_To_Be_Removed ] (
    [MostNegativelyaffectedSHGProgramLevelScoreUid] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [MostNegativelyaffectedSHGProgramLevelScoreId]  INT              IDENTITY (1, 1) NOT NULL,
    [ProgramUId]                                    UNIQUEIDENTIFIER NULL,
    [ProgramName]                                   NVARCHAR (MAX)   NULL,
    [Level04UId]                                    UNIQUEIDENTIFIER NULL,
    [LevelName]                                     NVARCHAR (MAX)   NULL,
    [NoofNegativeScore]                             NVARCHAR (MAX)   NULL,
    [RowStatusUId]                                  UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                                UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                                     DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                                    DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([MostNegativelyaffectedSHGProgramLevelScoreId] ASC)
);
GO

