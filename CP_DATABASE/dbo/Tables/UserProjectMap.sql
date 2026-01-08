CREATE TABLE [dbo].[UserProjectMap]
(
    [UserProjectMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [UserProjectMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [UserRoleMapUId]    UNIQUEIDENTIFIER NOT NULL,
    [ProjectUId]        UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]      UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]    UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]         UNIQUEIDENTIFIER NULL,
    [CreatedOn]         DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]        UNIQUEIDENTIFIER NULL,
    [ModifiedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    [View]              BIT              DEFAULT (0) NOT NULL,
    [Create]            BIT              DEFAULT (0) NOT NULL,
    PRIMARY KEY CLUSTERED ([UserProjectMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId]),
    FOREIGN KEY ([UserRoleMapUId]) REFERENCES [dbo].[UserRoleMap] ([UserRoleMapUId]),
    UNIQUE NONCLUSTERED ([UserProjectMapId] ASC)
);

GO

CREATE NONCLUSTERED INDEX [userProjectMap__fk_filtered]
    ON [dbo].[UserProjectMap]([UserRoleMapUId], [ProjectUId], [UserProjectMapUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO
