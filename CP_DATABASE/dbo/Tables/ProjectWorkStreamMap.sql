CREATE TABLE [dbo].[ProjectWorkStreamMap]
(
    [ProjectWorkStreamMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectWorkStreamMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [ProjectUId]              UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]            UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]          UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]               UNIQUEIDENTIFIER NULL,
    [CreatedOn]               DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]              UNIQUEIDENTIFIER NULL,
    [ModifiedOn]              DATETIME         DEFAULT (getdate()) NOT NULL,
    [WorkStreamName]          NVARCHAR (256)   NULL,
    [IdentityLead]            NVARCHAR (MAX)   NULL,
    PRIMARY KEY CLUSTERED ([ProjectWorkStreamMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId])
);


GO

CREATE NONCLUSTERED INDEX [projectWorkStreamMap__fk_filtered]
    ON [dbo].[ProjectWorkStreamMap]([ProjectUId], [ProjectWorkStreamMapUId])
INCLUDE([WorkStreamName])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO

CREATE NONCLUSTERED INDEX IX_WorkStreamName ON ProjectWorkStreamMap (WorkStreamName)
GO

CREATE NONCLUSTERED INDEX [IX_ProjectWorkStreamMap_ProjectWorkStreamMapUId_RowStatusUId] ON [dbo].[ProjectWorkStreamMap]
(
	[ProjectWorkStreamMapUId] ASC,
	[RowStatusUId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO