/****** Object:  Table [dbo].[ValidCOMMS]    Script Date: 2/18/2025 8:35:30 PM ******/

CREATE TABLE [dbo].[ValidCOMMS](
	[CommunicationUId] [uniqueidentifier] NULL,
	[Title] [nvarchar](255) NULL,
	[Description] [nvarchar](max) NULL,
	[Status] [nvarchar](max) NULL,
	[Channel] [nvarchar](255) NULL,
	[Content] [nvarchar](255) NULL,
	[Level04] [nvarchar](max) NULL,
	[Workstreams] [nvarchar](max) NULL,
	[StartDate] [nvarchar](max) NULL,
	[EndDate] [nvarchar](max) NULL,
	[Priority] [nvarchar](max) NULL,
	[Location1] [nvarchar](max) NULL,
	[Location2] [nvarchar](max) NULL,
	[Location3] [nvarchar](max) NULL,
	[Changeimpacts] [nvarchar](max) NULL,
	[Frequency] [nvarchar](max) NULL,
	[Owner] [nvarchar](max) NULL,
	[Approver] [nvarchar](max) NULL,
	[Sender] [nvarchar](max) NULL,
	[RequiresLegalPointofContact] [nvarchar](max) NULL,
	[InternalorExternal] [nvarchar](max) NULL,
	[Languages] [nvarchar](255) NULL,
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

CREATE NONCLUSTERED INDEX IX_ValidCOMMS_CommunicationUId     
ON ValidCOMMS (CommunicationUId)
GO    
 CREATE NONCLUSTERED INDEX IX_ValidCOMMS_Channel    
ON ValidCOMMS (Channel,Title,Languages) 
GO
 CREATE NONCLUSTERED INDEX IX_ValidCOMMS_Content    
ON ValidCOMMS (Content) 
GO