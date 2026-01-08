create table Filter_stake_level
(
Level01UId	uniqueidentifier,
Level01Name	nvarchar(max),
Level02UId	uniqueidentifier,
Level02Name	nvarchar(max),
Level03UId	uniqueidentifier,
Level03Name	nvarchar(max),
Level04UId	uniqueidentifier,
Level04Name	nvarchar(max),
createdon	date,
ClientUId	uniqueidentifier,
ProjectUId	uniqueidentifier,
ProgramUId	uniqueidentifier,
level	nvarchar(max),
level1type	int,
level2type	int,
level3type	int,
level4type	int,
pagetype	nvarchar(max),
To_be_removed	int
);


GO

create NONCLUSTERED index IDX_Filter_stake_level_cpp on dbo.Filter_stake_level(ClientUID,projectuid,ProgramUId);

GO

create NONCLUSTERED index IDX_Filter_stake_level_PT on dbo.Filter_stake_level(projectuid,To_be_removed);

GO