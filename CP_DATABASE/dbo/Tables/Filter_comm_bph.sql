create table Filter_comm_bph
(
BphId uniqueidentifier,
bphlevel	int,
Level04Name	nvarchar(max),
Level01UId	uniqueidentifier,
Level01Name	nvarchar(max),
Level02UId	uniqueidentifier,
Level02Name	nvarchar(max),
Level03UId	uniqueidentifier,
Level03Name	nvarchar(max),
UserName nvarchar(max),
PageType nvarchar(max),
ClientUId uniqueidentifier,
Level04UId	uniqueidentifier,
Projectuid uniqueidentifier,
Programuid uniqueidentifier,
CreatedOn	datetime,
To_be_removed int,
ModifiedOn	datetime
)