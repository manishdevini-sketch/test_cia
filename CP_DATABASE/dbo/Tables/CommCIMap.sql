CREATE TABLE [dbo].[CommCIMap]
(
    [CommCIMapUId]     UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CommCIMapId]      INT              IDENTITY (1, 1) NOT NULL,
    [CommunicationUId] UNIQUEIDENTIFIER NOT NULL,
    [ChangeImpactUId]  UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]     UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]   UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]        UNIQUEIDENTIFIER NULL,
    [ModifiedBy]       UNIQUEIDENTIFIER NULL,
    [CreatedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]       DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CommCIMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ChangeImpactUId]) REFERENCES [dbo].[ChangeImpact] ([ChangeImpactUId]),
    FOREIGN KEY ([CommunicationUId]) REFERENCES [dbo].[Communication] ([CommunicationUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO


CREATE NONCLUSTERED INDEX [CommCIMapIndex]
    ON [dbo].[CommCIMap]([ChangeImpactUId] ASC, [RowStatusUId] ASC);
GO

CREATE NONCLUSTERED INDEX [commCIMap__fk_filtered]
    ON [dbo].[CommCIMap]([CommunicationUId], [ChangeImpactUId], [CommCIMapUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO

CREATE NONCLUSTERED INDEX IX_CommWorkstreamMap_C ON CommCIMap (CommunicationUId)
GO

CREATE NONCLUSTERED INDEX [IX_CommCIMap_CommunicationUId_1_6_25] ON [dbo].[CommCIMap]
(
	[CommunicationUId] ASC,
	[ChangeImpactUId] ASC,
	[RowStatusUId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
