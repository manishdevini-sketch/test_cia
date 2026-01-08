CREATE TABLE [dbo].[Level04PersonaMap] (
    [Level04PersonaMapUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [Level04PersonaMapId]  INT              IDENTITY (1, 1) NOT NULL,
    [PersonaName]          NVARCHAR (256)   NOT NULL,
    [RowStatusUId]         UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]       UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]            UNIQUEIDENTIFIER NULL,
    [CreatedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]           UNIQUEIDENTIFIER NULL,
    [ModifiedOn]           DATETIME         DEFAULT (getdate()) NOT NULL,
    [ProjectLevel04MapUId] UNIQUEIDENTIFIER NOT NULL,
    PRIMARY KEY CLUSTERED ([Level04PersonaMapUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProjectLevel04MapUId]) REFERENCES [dbo].[ProjectLevel04Map] ([ProjectLevel04MapUId])
);


GO

CREATE NONCLUSTERED INDEX [level04PersonaMap__fk_filtered]
    ON [dbo].[Level04PersonaMap]([ProjectLevel04MapUId], [Level04PersonaMapUId])
    INCLUDE([PersonaName])
    WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'

GO

CREATE NONCLUSTERED INDEX [level04personamap_fk_filtered1]
    ON [dbo].[Level04PersonaMap]([ProjectLevel04MapUId] ASC)
    INCLUDE([RowStatusUId], [PersonaName]);
GO

