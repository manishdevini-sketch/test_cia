CREATE TYPE [dbo].[Level04Temp] AS TABLE (
    [Level04UId] [uniqueidentifier] NULL,
	[Name] [nvarchar](256) NULL,
	[EstimateNoOfEmployees] [nvarchar](256) NULL,
	[InfluenceLevel] [nvarchar](200) NULL,
	[Involvement] [nvarchar](200) NULL,
	[GroupDesc] [nvarchar](max) NULL,
	[MotivationsDesc] [nvarchar](max) NULL,
	[ConcernsDesc] [nvarchar](max) NULL,
	[Location1] [nvarchar](max) NULL,
	[Location2] [nvarchar](max) NULL,
	[Location3] [nvarchar](max) NULL,
	[ShgLoc] [nvarchar](max) NULL,
	[Level03] [nvarchar](max) NULL,
	[Personas] [nvarchar](max) NULL,
	[ProjectLevel04MapUId] [uniqueidentifier] NULL,
	[ProjectUId] [uniqueidentifier] NULL);
GO
