CREATE TABLE [dbo].[ChangeImpactBulkUploadError](
	[FileProcessingDetailUId] [uniqueidentifier] NOT NULL,
	[ErrorResponse] [varchar](max) NULL,
	[ErrorFileName] [varchar](255) NULL,
    [createdOn] [date]  DEFAULT getdate(),
PRIMARY KEY CLUSTERED 
(
	[FileProcessingDetailUId] ASC
)
)
GO

