CREATE TABLE [dbo].[CINotesMap] (
    [CINotesMapUId]    UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CINotesMapId]     INT              IDENTITY (1, 1) NOT NULL,
    [ChangeImpactUId]  UNIQUEIDENTIFIER NOT NULL,
    [NotesDescription] NVARCHAR (MAX)   NULL,
    [Reaction]         NVARCHAR (256)   NOT NULL,
    [ParentId]         INT              NULL,
    [RowStatusUId]     UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]   UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]        UNIQUEIDENTIFIER NOT NULL,
    [ModifiedBy]       UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]       DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CINotesMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ChangeImpactUId]) REFERENCES [dbo].[ChangeImpact] ([ChangeImpactUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

CREATE NONCLUSTERED INDEX [ciNotesMap__fk_filtered]
    ON [dbo].[CINotesMap]([ChangeImpactUId], [CINotesMapUId])
    INCLUDE([Reaction], [ParentId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO
CREATE NONCLUSTERED INDEX [CINotesMap_fk_filtered]
    ON [dbo].[CINotesMap]([CINotesMapUId] ASC)
    INCLUDE([ChangeImpactUId], [RowStatusUId]);
GO

