CREATE TABLE [dbo].[CommWorkstreamMap] (
    [CommWorkstreamMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CommWorkstreamMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [CommunicationUId]     UNIQUEIDENTIFIER NOT NULL,
    [WorkstreamUId]        UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]            UNIQUEIDENTIFIER NULL,
    [ModifiedBy]           UNIQUEIDENTIFIER NULL,
    [CreatedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]           DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CommWorkstreamMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CommunicationUId]) REFERENCES [dbo].[Communication] ([CommunicationUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    CONSTRAINT [FK__CommWorks__Works__3EA749C6] FOREIGN KEY ([WorkstreamUId]) REFERENCES [dbo].[ProjectWorkStreamMap] ([ProjectWorkStreamMapUId])
);


GO





CREATE NONCLUSTERED INDEX [CommWorkstreamMap1_fk_filtered1]
    ON [dbo].[CommWorkstreamMap]([RowStatusUId] ASC)
    INCLUDE([CommunicationUId], [WorkstreamUId]);
GO


CREATE NONCLUSTERED INDEX [CommWorkstreamMap1_fk_filtered2]
    ON [dbo].[CommWorkstreamMap]([WorkstreamUId] ASC, [RowStatusUId] ASC)
    INCLUDE([CommunicationUId]);
GO

CREATE NONCLUSTERED INDEX IX_CommWorkstreamMap_CR ON CommWorkstreamMap (CommunicationUId,RowStatusUId)
GO

