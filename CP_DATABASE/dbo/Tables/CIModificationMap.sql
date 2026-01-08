CREATE TABLE [dbo].[CIModificationMap] (
    [CIModificationMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CIModificationMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [ChangeImpactUId]      UNIQUEIDENTIFIER NOT NULL,
    [ModificationDesc]     NVARCHAR (256)   NOT NULL,
    [Reaction]             NVARCHAR (256)   NOT NULL,
    [ParentId]             INT              NOT NULL,
    [RowStatusUId]         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]            UNIQUEIDENTIFIER NOT NULL,
    [ModifiedBy]           UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]           DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CIModificationMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ChangeImpactUId]) REFERENCES [dbo].[ChangeImpact] ([ChangeImpactUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO


CREATE NONCLUSTERED INDEX [CIModificationMap_fk_filtered]
    ON [dbo].[CIModificationMap]([CIModificationMapUId] ASC)
    INCLUDE([ChangeImpactUId], [RowStatusUId]);
GO



CREATE NONCLUSTERED INDEX [NIX_CIModificationMap]
ON [dbo].[CIModificationMap] ([RowStatusUId])
INCLUDE ([CIModificationMapId],[ChangeImpactUId],[ModificationDesc],[Reaction],[ParentId],[CreatedBy],[CreatedOn])
GO

