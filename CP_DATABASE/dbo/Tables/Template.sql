CREATE TABLE [dbo].[Template] (
    [TemplateUId]    UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [TemplateId]     INT              IDENTITY (1, 1) NOT NULL,
    [TemplateName]   NVARCHAR (256)   NOT NULL,
    [RowStatusUId]   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId] UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]      NVARCHAR (256)   NULL,
    [CreatedOn]      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]     NVARCHAR (256)   NULL,
    [ModifiedOn]     DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([TemplateUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000')
);
GO

CREATE NONCLUSTERED INDEX Template_RowStatusUId
ON [dbo].[Template] ([RowStatusUId])
GO

CREATE NONCLUSTERED INDEX Template
ON [dbo].[Template] ([TemplateName])
GO

