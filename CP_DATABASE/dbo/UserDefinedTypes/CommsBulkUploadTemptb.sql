/****** Object:  UserDefinedTableType [dbo].[CommsBulkUploadTemptb]    Script Date: 3/16/2025 6:29:07 PM ******/
CREATE TYPE [dbo].[CommsBulkUploadTemptb] AS TABLE(
	[CommunicationUId] [uniqueidentifier] NULL,
	[Title] [nvarchar](max) NULL,
	[Description] [nvarchar](max) NULL,
	[Status] [nvarchar](max) NULL,
	[Channel] [nvarchar](max) NULL,
	[Content] [nvarchar](max) NULL,
	[Level01] [nvarchar](max) NULL,
	[Level02] [nvarchar](max) NULL,
	[Level03] [nvarchar](max) NULL,
	[Persona] [nvarchar](max) NULL,
	[Level04] [nvarchar](max) NULL,
	[Workstreams] [nvarchar](max) NULL,
	[StartDate] [nvarchar](max) NULL,
	[EndDate] [nvarchar](max) NULL,
	[Priority] [nvarchar](max) NULL,
	[Location1] [nvarchar](max) NULL,
	[Location2] [nvarchar](max) NULL,
	[Location3] [nvarchar](max) NULL,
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
	[ChannelUID] [uniqueidentifier] NULL,
	[ErrorDescription] [nvarchar](max) NULL
)
GO


