CREATE TABLE [dbo].[UserRoleMap]
(
    [UserRoleMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [UserRoleMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [UserInfoUId]    UNIQUEIDENTIFIER NOT NULL,
    [RoleUId]        UNIQUEIDENTIFIER NOT NULL,
    [ClientUId]      UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId] UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]      UNIQUEIDENTIFIER NULL,
    [CreatedOn]      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]     UNIQUEIDENTIFIER NULL,
    [ModifiedOn]     DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([UserRoleMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([RoleUId]) REFERENCES [dbo].[MasterListItem] ([MasterListItemUId]),
    FOREIGN KEY ([UserInfoUId]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

CREATE NONCLUSTERED INDEX [userRoleMap__fk_filtered]
    ON [dbo].[UserRoleMap]([UserInfoUId], [ClientUId], [RoleUId], [UserRoleMapUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO