CREATE TABLE [dbo].[HighestRiskLevel04] (
    [HighestRiskLevel04UId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [HighestRiskLevel04Id]  INT              IDENTITY (1, 1) NOT NULL,
    [Level04UId]            UNIQUEIDENTIFIER NOT NULL,
    [Name]                  NVARCHAR (MAX)   NOT NULL,
    [RiskScore]             FLOAT (53)       NOT NULL,
    [RowStatusUId]          UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]        UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]             DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([HighestRiskLevel04UId] ASC)
);
GO

