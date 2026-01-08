CREATE TABLE [dbo].[CommsIntermediate](
	[IntermediateUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
	[IntermediateId] [int] IDENTITY(1,1) NOT NULL,
	[FileProcessingDetailUId] [uniqueidentifier] NOT NULL,
	[ActionType] [nvarchar](20) NULL,
	[CommunicationUID] [uniqueidentifier] NOT NULL,
	[Title] [nvarchar](256) NOT NULL,
	[Description] [nvarchar](max) NULL,
	[Status] [nvarchar](max) NULL,
	[Channel] [nvarchar](max) NULL,
	[Content] [nvarchar](max) NOT NULL,
	[Level1] [nvarchar](max) NULL,
	[Level2] [nvarchar](max) NULL,
	[Level3] [nvarchar](max) NULL,
	[Level4] [nvarchar](max) NULL,
	[Persona] [nvarchar](max) NULL,
	[Workstreams] [nvarchar](max) NULL,
	[StartDate] [nvarchar](max) NULL,
	[EndDate] [nvarchar](max) NULL,
	[Priority] [nvarchar](max) NULL,
	[LocationsLevel1] [nvarchar](max) NULL,
	[LocationsLevel2] [nvarchar](max) NULL,
	[LocationsLevel3] [nvarchar](max) NULL,
	[ShgLoc] [nvarchar](max) NULL,
	[Changeimpacts] [nvarchar](max) NULL,
	[Frequency] [nvarchar](max) NULL,
	[Owner] [nvarchar](max) NULL,
	[Approver] [nvarchar](max) NULL,
	[Sender] [nvarchar](max) NULL,
	[RequiresLegalPointofContact] [nvarchar](max) NULL,
	[InternalorExternal] [nvarchar](max) NULL,
	[Languages] [nvarchar](max) NULL,
	[ContentSources] [nvarchar](max) NULL,
	[EngagementLevel] [nvarchar](max) NULL,
	[ChannelUID] [nvarchar](max) NULL,
	[ErrorDescription] [nvarchar](max) NULL,
	[ProjectUId] [uniqueidentifier] NOT NULL,
	[IsSPError] [char](1) NULL,
	[IsDataProcessed] [char](1) NULL,
	[CreatedBy] [uniqueidentifier] NULL,
	[CreatedOn] [datetime] NOT NULL,
	[ModifiedBy] [uniqueidentifier] NULL,
	[ModifiedOn] [datetime] NULL,
PRIMARY KEY CLUSTERED ([IntermediateUId] ASC),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([FileProcessingDetailUId]) REFERENCES [dbo].[FileProcessingDetail] ([FileProcessingDetailUId]),
    FOREIGN KEY ([ProjectUId]) REFERENCES [dbo].[Project] ([ProjectUId])
)
GO

CREATE NONCLUSTERED INDEX IX_fileprocessingdetailuid ON CommsIntermediate (fileprocessingdetailuid)
GO

CREATE NONCLUSTERED INDEX IX_fileprocessingdetailuid_IntermediateUId ON CommsIntermediate (fileprocessingdetailuid,IntermediateUId)
GO

