CREATE TYPE [dbo].[Phase] AS TABLE (
    [phaseDescription] NVARCHAR (MAX) NULL,
    [startdate]        DATETIME       NULL,
    [enddate]          DATETIME       NULL,
    [milestone]        VARCHAR (MAX)  NULL,
    [milstonedate]     DATETIME       NULL,
    [validdate]        INT            NULL);
GO

