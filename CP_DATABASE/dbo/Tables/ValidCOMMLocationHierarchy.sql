/****** Object:  Table [dbo].[ValidCOMMLocationHierarchy]    Script Date: 3/21/2025 4:59:12 PM ******/

CREATE TABLE [dbo].[ValidCOMMLocationHierarchy](
	[CommunicationUId] [uniqueidentifier] NULL,
	[Title] [nvarchar](max) NULL,
	[Description] [nvarchar](max) NULL,
	[Status] [nvarchar](max) NULL,
	[Channel] [nvarchar](max) NULL,
	[Content] [nvarchar](max) NULL,
	[Level04] [nvarchar](max) NULL,
	[Workstreams] [nvarchar](max) NULL,
	[StartDate] [nvarchar](max) NULL,
	[EndDate] [nvarchar](max) NULL,
	[Priority] [nvarchar](max) NULL,
	[ShgLoc] [nvarchar](max) NULL,
	[Changeimpacts] [nvarchar](max) NULL,
	[Frequency] [nvarchar](max) NULL,
	[ShgLocAllKeys] [nvarchar](max) NULL,
	[Owner] [nvarchar](max) NULL,
	[Approver] [nvarchar](max) NULL,
	[Sender] [nvarchar](max) NULL,
	[RequiresLegalPointofContact] [nvarchar](max) NULL,
	[InternalorExternal] [nvarchar](max) NULL,
	[Languages] [nvarchar](max) NULL,
	[ContentSources] [nvarchar](max) NULL,
	[Persona] [nvarchar](max) NULL,
	[EngagementLevel] [nvarchar](max) NULL,
	[ChannelUID] [uniqueidentifier] NULL,
	[ErrorDescription] [nvarchar](max) NULL,
	[CreatedBy] [uniqueidentifier] NULL,
	[CreatedOn] [datetime] NULL,
	[ModifiedBy] [uniqueidentifier] NULL,
	[ModifiedOn] [datetime] NULL,
	[TransactionUID] [uniqueidentifier] NULL
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO


