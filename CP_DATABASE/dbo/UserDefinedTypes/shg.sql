CREATE TYPE [dbo].[shg] AS TABLE (
    [title]              NVARCHAR (MAX) NULL,
    [value]              NVARCHAR (MAX) NULL,
    [PerceptionOfChange] VARCHAR (MAX)  NULL,
    [ChangeImpactUID]    NVARCHAR (MAX) NULL);
GO

