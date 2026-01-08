CREATE TABLE [dbo].[CIBPHMap] (
    [CIBPHMapUId]                 UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CIBPHMapId]                  INT              IDENTITY (1, 1) NOT NULL,
    [ChangeImpactUId]             UNIQUEIDENTIFIER NOT NULL,
    [BusinessProcessHierarchyUId] UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]                UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]              UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]                   UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]                   DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]                  UNIQUEIDENTIFIER NOT NULL,
    [ModifiedOn]                  DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CIBPHMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([BusinessProcessHierarchyUId]) REFERENCES [dbo].[BusinessProcessHierarchy] ([BusinessProcessHierarchyUId]),
    FOREIGN KEY ([ChangeImpactUId]) REFERENCES [dbo].[ChangeImpact] ([ChangeImpactUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);
GO


CREATE NONCLUSTERED INDEX [BPH]
    ON [dbo].[CIBPHMap]([ChangeImpactUId] ASC)
    INCLUDE([BusinessProcessHierarchyUId]);
GO


CREATE NONCLUSTERED INDEX [IX_CIBOHMap_Name]
    ON [dbo].[CIBPHMap]([ChangeImpactUId] ASC);
GO


CREATE NONCLUSTERED INDEX [CIBPHMap]
    ON [dbo].[CIBPHMap]([ChangeImpactUId] ASC)
    INCLUDE([BusinessProcessHierarchyUId], [RowStatusUId]);
GO

CREATE NONCLUSTERED INDEX [cibph__fk_filtered]
    ON [dbo].[CIBPHMap]([ChangeImpactUId], [BusinessProcessHierarchyUId], [CIBPHMapUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO

CREATE NONCLUSTERED INDEX [cibph__fk_filtered_for_bph]
    ON [dbo].[CIBPHMap]([BusinessProcessHierarchyUId])
    INCLUDE([ChangeImpactUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO

CREATE NONCLUSTERED INDEX [CIBPHMap_fk_filtered1]
    ON [dbo].[CIBPHMap]([ChangeImpactUId] ASC)
    INCLUDE([RowStatusUId]);
GO

CREATE NONCLUSTERED INDEX IX_CIBPH_ChangeImpactUId_RowStatusUid ON CIBPHMap (ChangeImpactUId,RowStatusUid)
GO



CREATE NONCLUSTERED INDEX [NIX_ChangeImpactUId]
ON [dbo].[CIBPHMap] ([RowStatusUId])
INCLUDE ([ChangeImpactUId],[BusinessProcessHierarchyUId])
GO




