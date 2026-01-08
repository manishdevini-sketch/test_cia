CREATE TABLE [dbo].[Project] (
    [ProjectUId]            UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [ProjectId]             INT              IDENTITY (1, 1) NOT NULL,
    [Name]                  NVARCHAR (256)   NOT NULL,
    [ProgramUId]            UNIQUEIDENTIFIER NOT NULL,
    [ProjectDescription]    NVARCHAR (MAX)   NULL,
    [ProjectSponsers]       NVARCHAR (2000)  NULL,
    [ChangeManagementLeads] NVARCHAR (256)   NULL,
    [ProjectLocations]      NVARCHAR (256)   NULL,
    [RestrictedAccess]      INT              NULL,
    [EndDate]               DATETIME         NULL,
    [StartDate]             DATETIME         NULL,
    [RowStatusUId]          UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]        UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]             UNIQUEIDENTIFIER NULL,
    [CreatedOn]             DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]            UNIQUEIDENTIFIER NULL,
    [ModifiedOn]            DATETIME         DEFAULT (getdate()) NOT NULL,
    [Status]                NVARCHAR (256)   NULL,
    PRIMARY KEY CLUSTERED ([ProjectUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProgramUId]) REFERENCES [dbo].[Program] ([ProgramUId])
);


GO


CREATE NONCLUSTERED INDEX [project__fk_filtered]
    ON [dbo].[Project]([ProgramUId] ASC, [ProjectUId] ASC)
    INCLUDE([Name], [ChangeManagementLeads], [ProjectLocations], [RestrictedAccess], [EndDate], [StartDate], [Status]) WHERE ([RowStatusUId]='00100000-0000-0000-0000-000000000000');
GO


CREATE NONCLUSTERED INDEX [IX_Project_RowStatusUId]
    ON [dbo].[Project]([RowStatusUId] ASC)
    INCLUDE([Name], [Status], [ProjectUId]);
GO


CREATE NONCLUSTERED INDEX [IX_Project_ProjectUId_RowStatusUId]
    ON [dbo].[Project]([ProjectUId] ASC, [RowStatusUId] ASC);
GO

