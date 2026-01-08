CREATE TYPE [dbo].[Level01BulkTemp] AS TABLE (
    [Level01UId] UNIQUEIDENTIFIER NULL,
    [Org]        NVARCHAR (256)   NULL,
    [Level02UId] UNIQUEIDENTIFIER NULL,
    [BA]         NVARCHAR (256)   NULL,
    [Level03UId] UNIQUEIDENTIFIER NULL,
    [SBA]        NVARCHAR (256)   NULL,
    [isNew]      CHAR (1)         NULL);
GO

