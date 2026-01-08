CREATE TABLE [dbo].[Communication] (
    [CommunicationUId]   UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [CommunicationId]    INT              IDENTITY (1, 1) NOT NULL,
    [Title]              NVARCHAR (256)   NOT NULL,
    [Description]        NVARCHAR (MAX)   NOT NULL,
    [Status]             NVARCHAR (256)   NOT NULL,
    [ChannelUId]         UNIQUEIDENTIFIER NOT NULL,
    [StartDate]          DATETIME         NOT NULL,
    [EndDate]            DATETIME         NULL,
    [Priority]           NVARCHAR (256)   NOT NULL,
    [Frequency]          NVARCHAR (256)   NULL,
    [Owner]              NVARCHAR (MAX)   NULL,
    [Approver]           NVARCHAR (MAX)   NULL,
    [Sender]             NVARCHAR (256)   NOT NULL,
    [LegalContact]       NVARCHAR (256)   NULL,
    [InternalOrExternal] NVARCHAR (256)   NULL,
    [ContentSources]     NVARCHAR (MAX)   NULL,
    [EngagementLevel]    FLOAT (53)       NULL,
    [Notes]              NVARCHAR (2000)  NULL,
    [ProjectUId]         UNIQUEIDENTIFIER NULL,
    [RowStatusUId]       UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]     UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]          UNIQUEIDENTIFIER NULL,
    [ModifiedBy]         UNIQUEIDENTIFIER NULL,
    [CreatedOn]          DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedOn]         DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([CommunicationUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000' OR [RowStatusUId]='00300000-0000-0000-0000-000000000000'),
    CONSTRAINT [chk_EngagementLevel] CHECK ([EngagementLevel]>=(0) AND [EngagementLevel]<=(100)),
    FOREIGN KEY ([ChannelUId]) REFERENCES [dbo].[MasterListItem] ([MasterListItemUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId])
);


GO

CREATE NONCLUSTERED INDEX [communication__fk_filtered]
    ON [dbo].[Communication]([ProjectUId] ASC, [ChannelUId] ASC, [CommunicationUId] ASC)
    INCLUDE([Title], [Status], [StartDate], [EndDate], [Priority], [Frequency], [Owner], [Approver], [Sender], [LegalContact], [InternalOrExternal]) WHERE ([RowStatusUId]='00100000-0000-0000-0000-000000000000');
GO




CREATE NONCLUSTERED INDEX [Communication1]
    ON [dbo].[Communication]([RowStatusUId] ASC, [Status] ASC)
    INCLUDE([StartDate], [ProjectUId]);
GO

CREATE NONCLUSTERED INDEX [Communication_1]
    ON [dbo].[Communication]([RowStatusUId] ASC, [ProjectUId] ASC)
    INCLUDE([CommunicationUId], [CommunicationId], [Title], [Description], [Status], [StartDate], [EndDate], [Frequency], [Priority], [Approver], [Sender], [ChannelUId], [ContentSources], [EngagementLevel], [Owner], [InternalOrExternal], [LegalContact]);
GO

CREATE NONCLUSTERED INDEX [IX_Communication_Filtered]
    ON [dbo].[Communication]([ProjectUId] ASC) WHERE ([RowStatusUId]='00100000-0000-0000-0000-000000000000');
GO


CREATE NONCLUSTERED INDEX [IX_Communication_ProjectUId_RowStatusUId]
    ON [dbo].[Communication]([RowStatusUId] ASC)
    INCLUDE([ProjectUId], [ModifiedOn]);
GO


CREATE NONCLUSTERED INDEX [idx_comm_commuid_rowstatus] ON [dbo].[Communication]
(
	[CommunicationUId] ASC,
	[RowStatusUId] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO

CREATE NONCLUSTERED INDEX [IDX_Communication_Title_Project_RowStatus] ON [dbo].[Communication]
(
	[Title] ASC,
	[ProjectUId] ASC,
	[RowStatusUId] ASC
)
INCLUDE([CommunicationUId]) WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO

CREATE NONCLUSTERED INDEX [IX_RowStatusUId_Status_1_6_25] ON [dbo].[Communication]
(
	[RowStatusUId] ASC,
	[Status] ASC
)WITH (STATISTICS_NORECOMPUTE = OFF, DROP_EXISTING = OFF, ONLINE = OFF, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO


