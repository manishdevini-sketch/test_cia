CREATE TYPE [dbo].[UpdatePhase] AS TABLE (
    [programphaseUID]  UNIQUEIDENTIFIER NULL,
    [phasedescription] NVARCHAR (MAX)   NULL,
    [startDate]        DATETIME         NULL,
    [endDate]          DATETIME         NULL,
    [milestoneUID]     UNIQUEIDENTIFIER NULL,
    [milestone]        NVARCHAR (MAX)   NULL,
    [milstonedate]     DATETIME         NULL,
    [validDate]        INT              NULL);
GO

