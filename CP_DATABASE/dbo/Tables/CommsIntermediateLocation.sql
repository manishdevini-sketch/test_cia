

CREATE TABLE [dbo].[CommsIntermediateLocation](
    [IntermediateUId] [uniqueidentifier] DEFAULT (newid()) NOT NULL,
    [IntermediateId] [int] IDENTITY(1,1) NOT NULL,
    [FileProcessingDetailUId] [uniqueidentifier] NOT NULL,
    [CommunicationUID] [uniqueidentifier] NOT NULL,
    [Title] [nvarchar](256) NOT NULL,
    [Level04UID] [uniqueidentifier] NOT NULL,
    [LocationID] [int] NOT NULL,
    [startdate] [nvarchar](max) NULL,
    PRIMARY KEY CLUSTERED ([IntermediateUId] ASC),
    FOREIGN KEY ([FileProcessingDetailUId]) REFERENCES [dbo].[FileProcessingDetail] ([FileProcessingDetailUId]),
    FOREIGN KEY ([Level04UID]) REFERENCES [dbo].[Level04] ([Level04UID])
)
GO
CREATE NONCLUSTERED INDEX [IDX_Communication_Level04UID] ON [dbo].[CommsIntermediateLocation]
(
	[CommunicationUID] ASC,
	[Level04UID] ASC
)
GO
CREATE NONCLUSTERED INDEX [IDX_Communication_Title_IntermediateId] ON [dbo].[CommsIntermediateLocation]
(
	[Title] ASC,
	[IntermediateId] ASC
)
GO
CREATE NONCLUSTERED INDEX [IDX_fileprocessingdetailuid] ON [dbo].[CommsIntermediateLocation] (fileprocessingdetailuid)
GO