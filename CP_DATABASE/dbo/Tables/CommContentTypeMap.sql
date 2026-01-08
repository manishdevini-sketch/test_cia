CREATE TABLE [dbo].[CommContentTypeMap] (
    [CommContentTypeMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CommContentTypeMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [CommunicationUId]      UNIQUEIDENTIFIER NOT NULL,
    [ContentTypeUId]        UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]          UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]        UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]             UNIQUEIDENTIFIER NULL,
    [ModifiedBy]            UNIQUEIDENTIFIER NULL,
    [CreatedOn]             DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CommContentTypeMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CommunicationUId]) REFERENCES [dbo].[Communication] ([CommunicationUId]),
    FOREIGN KEY ([ContentTypeUId]) REFERENCES [dbo].[MasterListItem] ([MasterListItemUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

CREATE NONCLUSTERED INDEX [commContentTypeMap__fk_filtered]
    ON [dbo].[CommContentTypeMap]([CommunicationUId], [ContentTypeUId], [CommContentTypeMapUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO

CREATE NONCLUSTERED INDEX [CommContentTypeMap_fk_filtered1]
    ON [dbo].[CommContentTypeMap]([CommunicationUId] ASC)
    INCLUDE([ContentTypeUId], [RowStatusUId]);
GO


CREATE NONCLUSTERED INDEX [IX_CommContentTypeMap]
    ON [dbo].[CommContentTypeMap]([ContentTypeUId] ASC, [CommunicationUId] ASC, [RowStatusUId] ASC) WHERE ([RowStatusUId]='00100000-0000-0000-0000-000000000000');
GO

