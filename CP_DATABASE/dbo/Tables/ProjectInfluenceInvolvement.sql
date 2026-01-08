CREATE TABLE [dbo].[ProjectInfluenceInvolvement_To_Be_Removed] (
    [ProjectInfluenceInvolvementUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectInfluenceInvolvementId]  INT              IDENTITY (1, 1) NOT NULL,
    [Level04UId]                     UNIQUEIDENTIFIER NOT NULL,
    [Name]                           NVARCHAR (MAX)   NOT NULL,
    [InfluenceLevel]                 NVARCHAR (32)    NOT NULL,
    [Involvement]                    NVARCHAR (32)    NOT NULL,
    [ProjectUId]                     UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]                   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]                 UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedOn]                      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]                     DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ProjectInfluenceInvolvementUId] ASC)
);
GO

