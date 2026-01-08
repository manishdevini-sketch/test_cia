CREATE TABLE [dbo].[MasterListItem]
(
    [MasterListItemUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [MasterListItemId]  INT              IDENTITY (1, 1) NOT NULL,
    [MasterListUId]     UNIQUEIDENTIFIER NOT NULL,
    [Name]              NVARCHAR (256)   NOT NULL,
    [Description]       NVARCHAR (256)   NOT NULL,
    [RowStatusUId]      UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]    UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]         UNIQUEIDENTIFIER NULL,
    [CreatedOn]         DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]        UNIQUEIDENTIFIER NULL,
    [ModifiedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([MasterListItemUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([MasterListUId]) REFERENCES [dbo].[MasterList] ([MasterListUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

CREATE NONCLUSTERED INDEX [masterListItem__fk_filtered]
    ON [dbo].[MasterListItem]([MasterListUId], [MasterListItemUId])
    INCLUDE([Name], [Description])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO

CREATE NONCLUSTERED INDEX IX_MasterListItem_NMR ON MasterListItem (Name,MasterListUId,RowStatusUId)
GO
