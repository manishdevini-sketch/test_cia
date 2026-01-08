CREATE TABLE [dbo].[CIWorkstreamMap]
(
    [CIWorkstreamMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CIWorkstreamMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [ChangeImpactUId]    UNIQUEIDENTIFIER NOT NULL,
    [WorkstreamUId]      UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]       UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]     UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]          UNIQUEIDENTIFIER NULL,
    [ModifiedBy]         UNIQUEIDENTIFIER NULL,
    [CreatedOn]          DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]         DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CIWorkstreamMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ChangeImpactUId]) REFERENCES [dbo].[ChangeImpact] ([ChangeImpactUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    CONSTRAINT [FK__CIWorkstr__Works__1975C517] FOREIGN KEY ([WorkstreamUId]) REFERENCES [dbo].[ProjectWorkStreamMap] ([ProjectWorkStreamMapUId])
);


GO




CREATE NONCLUSTERED INDEX [CIWorkstreamMapIndex]
    ON [dbo].[CIWorkstreamMap]([RowStatusUId] ASC)
    INCLUDE([ChangeImpactUId], [WorkstreamUId]);
GO

CREATE NONCLUSTERED INDEX [ciWorkstreamMap__fk_filtered]
    ON [dbo].[CIWorkstreamMap]([ChangeImpactUId], [WorkstreamUId], [CIWorkstreamMapUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO