CREATE TABLE [dbo].[CommLanguageMap] (
    [CommLanguageMapUId]   UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CommLanguageMapId]    INT              IDENTITY (1, 1) NOT NULL,
    [CommunicationUId]     UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]            UNIQUEIDENTIFIER NULL,
    [ModifiedBy]           UNIQUEIDENTIFIER NULL,
    [CreatedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]           DATETIME         DEFAULT (getdate()) NOT NULL,
    [ClientLanguageMapUId] UNIQUEIDENTIFIER NULL,
    PRIMARY KEY CLUSTERED ([CommLanguageMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ClientLanguageMapUId]) REFERENCES [dbo].[ClientLanguageMap] ([ClientLanguageMapUId]),
    FOREIGN KEY ([CommunicationUId]) REFERENCES [dbo].[Communication] ([CommunicationUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

CREATE NONCLUSTERED INDEX [commLanguageMap__fk_filtered]
    ON [dbo].[CommLanguageMap]([CommunicationUId], [ClientLanguageMapUId], [CommLanguageMapUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO
CREATE NONCLUSTERED INDEX [CommLanguageMap_fk_filtered1]
    ON [dbo].[CommLanguageMap]([CommunicationUId] ASC)
    INCLUDE([ClientLanguageMapUId], [RowStatusUId]);
GO


CREATE NONCLUSTERED INDEX [CommLanguageMap_fk_filtered1_1]
    ON [dbo].[CommLanguageMap]([CommunicationUId] ASC, [RowStatusUId] ASC);
GO

