CREATE TABLE [dbo].[Program] (
    [ProgramUId]     UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProgramId]      INT              IDENTITY (1, 1) NOT NULL,
    [Name]           NVARCHAR (256)   NOT NULL,
    [Description]    NVARCHAR (MAX)   NULL,
    [Sponsor]        NVARCHAR (256)   NULL,
    [ProgramLead]    NVARCHAR (256)   NULL,
    [ClientUId]      UNIQUEIDENTIFIER NOT NULL,
    [RowStatusUId]   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId] UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]      UNIQUEIDENTIFIER NULL,
    [CreatedOn]      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]     UNIQUEIDENTIFIER NULL,
    [ModifiedOn]     DATETIME         DEFAULT (getdate()) NOT NULL,
    [Status]         NVARCHAR (256)   NULL,
    [ProgramType]    NVARCHAR (255)   NULL,
    PRIMARY KEY CLUSTERED ([ProgramUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);


GO

CREATE NONCLUSTERED INDEX [program__fk_filtered]
    ON [dbo].[Program]([ClientUId], [ProgramUId])
INCLUDE([Name], [Sponsor], [ProgramLead], [Status], [ProgramType])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO
CREATE NONCLUSTERED INDEX [IX_Program_ProgramUId_RowStatusUId]
    ON [dbo].[Program]([ProgramUId] ASC, [RowStatusUId] ASC);
GO

CREATE NONCLUSTERED INDEX [IDX_Program_CPR] ON [dbo].[Program]
(
	[ClientUId] ASC,
	[ProgramUId] ASC,
	[RowStatusUId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
