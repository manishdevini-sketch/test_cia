CREATE TABLE [dbo].[ClientLabelMap]
(
    [ClientLabelMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ClientLabelMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [ClientUId]         UNIQUEIDENTIFIER NOT NULL,
    [Field]             NVARCHAR (256)   NOT NULL,
    [LabelName]         NVARCHAR (256)   NOT NULL,
    [RowStatusUId]      UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]    UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]         UNIQUEIDENTIFIER NULL,
    [CreatedOn]         DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]        UNIQUEIDENTIFIER NULL,
    [ModifiedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([ClientLabelMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

CREATE NONCLUSTERED INDEX [clientLabelMap__fk_filtered]
    ON [dbo].[ClientLabelMap]([ClientUId], [ClientLabelMapUId])
    INCLUDE([Field], [LabelName])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO

CREATE NONCLUSTERED INDEX IX_ClientLabelMap_PR ON ClientLabelMap (clientuid,rowstatusuid);
GO
