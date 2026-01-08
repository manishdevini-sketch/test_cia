CREATE TABLE [dbo].[UserProgramMap]
(
    [UserProgramMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [UserProgramMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [UserRoleMapUId]    UNIQUEIDENTIFIER NOT NULL,
    [ProgramUId]        UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]      UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]    UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]         UNIQUEIDENTIFIER NULL,
    [CreatedOn]         DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]        UNIQUEIDENTIFIER NULL,
    [ModifiedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    [View]              BIT              DEFAULT (0) NOT NULL,
    [Create]            BIT              DEFAULT (0) NOT NULL,
    PRIMARY KEY CLUSTERED ([UserProgramMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProgramUId]) REFERENCES [dbo].[Program] ([ProgramUId]),
    FOREIGN KEY ([UserRoleMapUId]) REFERENCES [dbo].[UserRoleMap] ([UserRoleMapUId]),
    UNIQUE NONCLUSTERED ([UserProgramMapId] ASC)
);


GO

CREATE NONCLUSTERED INDEX [userProgramMap__fk_filtered]
    ON [dbo].[UserProgramMap]([UserRoleMapUId], [ProgramUId], [UserProgramMapUId])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO
