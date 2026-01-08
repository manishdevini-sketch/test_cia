create table Filter_stake_workstream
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


create NONCLUSTERED index IDX_Filter_stake_workstream_cpp on dbo.Filter_stake_workstream(ClientUID,projectuid,ProgramUId);
GO

create NONCLUSTERED index IDX_Filter_stake_workstream_PT on dbo.Filter_stake_workstream(projectuid,To_be_removed);
GO