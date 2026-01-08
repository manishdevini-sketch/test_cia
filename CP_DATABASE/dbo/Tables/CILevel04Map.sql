CREATE TABLE [dbo].[CILevel04Map] (
    [CILevel04MapUId]    UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CILevel04MapId]     INT              IDENTITY (1, 1) NOT NULL,
    [ChangeImpactUId]    UNIQUEIDENTIFIER NOT NULL,
    [Level04UId]         UNIQUEIDENTIFIER NOT NULL,
    [PerceptionOfChange] NVARCHAR (256)   NOT NULL,
    [RowStatusUId]       UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]     UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]          UNIQUEIDENTIFIER NULL,
    [ModifiedBy]         UNIQUEIDENTIFIER NULL,
    [CreatedOn]          DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]         DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CILevel04MapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ChangeImpactUId]) REFERENCES [dbo].[ChangeImpact] ([ChangeImpactUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([Level04UId]) REFERENCES [dbo].[Level04] ([Level04UId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO


CREATE NONCLUSTERED INDEX [CILevel04MapIndex]
    ON [dbo].[CILevel04Map]([Level04UId] ASC, [RowStatusUId] ASC)
    INCLUDE([ChangeImpactUId]);
GO


CREATE NONCLUSTERED INDEX [CILevel04MapPerceptioindex]
    ON [dbo].[CILevel04Map]([PerceptionOfChange] ASC, [RowStatusUId] ASC)
    INCLUDE([ChangeImpactUId], [Level04UId]);
GO


CREATE NONCLUSTERED INDEX [PeceptionofChangeRowStatus]
    ON [dbo].[CILevel04Map]([PerceptionOfChange] ASC, [RowStatusUId] ASC)
    INCLUDE([ChangeImpactUId], [Level04UId]);
GO


CREATE NONCLUSTERED INDEX [CILevel04MapIndex1]
    ON [dbo].[CILevel04Map]([ChangeImpactUId] ASC, [PerceptionOfChange] ASC, [RowStatusUId] ASC)
    INCLUDE([Level04UId]);
GO


CREATE NONCLUSTERED INDEX [CILevel04MapIndex2]
    ON [dbo].[CILevel04Map]([ChangeImpactUId] ASC, [PerceptionOfChange] ASC, [RowStatusUId] ASC)
    INCLUDE([Level04UId]);
GO


CREATE NONCLUSTERED INDEX [CILevel04MapIndex3]
    ON [dbo].[CILevel04Map]([RowStatusUId] ASC)
    INCLUDE([ChangeImpactUId], [Level04UId]);
GO

CREATE NONCLUSTERED INDEX [ciLevel04Map__fk_filtered]
    ON [dbo].[CILevel04Map]([ChangeImpactUId], [Level04UId], [CILevel04MapUId])
INCLUDE([PerceptionOfChange])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO
CREATE NONCLUSTERED INDEX [IX_CILevel04Map_ChangeImpactUId_Level04UId_RowStatusUId]
    ON [dbo].[CILevel04Map]([ChangeImpactUId] ASC, [Level04UId] ASC, [RowStatusUId] ASC);
GO

