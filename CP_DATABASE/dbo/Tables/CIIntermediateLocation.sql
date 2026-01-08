CREATE TABLE [dbo].[CIIntermediateLocation](
	[IntermediateUId] [uniqueidentifier] DEFAULT (newid()) NOT NULL,
	[IntermediateId] [int] IDENTITY(1,1) NOT NULL,
	[FileProcessingDetailUId] [uniqueidentifier] NOT NULL,
	[ChangeImpactUID] [uniqueidentifier] NOT NULL,
	[Title] [nvarchar](256) NOT NULL,
	[Level04UID] [uniqueidentifier] NOT NULL,
	[LocationID] [int] NOT NULL,
    PRIMARY KEY CLUSTERED (	[IntermediateUId] ASC),
    FOREIGN KEY ([FileProcessingDetailUId]) REFERENCES [dbo].[CIFileProcessingDetail] ([FileProcessingDetailUId]),
    FOREIGN KEY ([Level04UID]) REFERENCES [dbo].[Level04] ([Level04UID])
)
GO

CREATE NONCLUSTERED INDEX [IDX_CIfileprocessingdetailuid] ON [dbo].[CIIntermediateLocation] (fileprocessingdetailuid)