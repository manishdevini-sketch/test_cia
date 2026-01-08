create table Filter_ci_workstream
(
id	uniqueidentifier,
WorkStreamName	nvarchar(max),
Name	nvarchar(max),
createdon	datetime,
ClientUId	uniqueidentifier,
ProjectUId	uniqueidentifier,
ProgramUId	uniqueidentifier,
level	nvarchar(max),
pagetype	nvarchar(max),
level04uid	uniqueidentifier,
Level04Name	nvarchar(max),
To_be_removed	int
);


GO


create NONCLUSTERED index IDX_CI_workstream_cpp on dbo.Filter_ci_workstream(ClientUID,projectuid,ProgramUId);
GO

create NONCLUSTERED index IDX_CI_workstream_PT on dbo.Filter_ci_workstream(projectuid,To_be_removed);
GO