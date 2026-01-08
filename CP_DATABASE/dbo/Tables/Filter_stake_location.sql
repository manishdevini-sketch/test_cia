create table Filter_stake_location
(
location1uid	uniqueidentifier,
locationlevel1	nvarchar(max),
location2uid	uniqueidentifier,
locationlevel2	nvarchar(max),
location3uid	uniqueidentifier,
locationlevel3	nvarchar(max),
createdon	datetime,
ClientUId	uniqueidentifier,
ProjectUId	uniqueidentifier,
ProgramUId	uniqueidentifier,
level	nvarchar(max),
pagetype	nvarchar(max),
level1type	int,
level2type	int,
level3type	int,
level04uid	uniqueidentifier,
Level04Name	nvarchar(max),
To_be_removed	int
);


GO

create NONCLUSTERED index IDX_Filter_stake_location_cpp on dbo.Filter_stake_location(ClientUID,projectuid,ProgramUId);
GO

create NONCLUSTERED index IDX_Filter_stake_location_PT on dbo.Filter_stake_location(projectuid,To_be_removed);
GO
