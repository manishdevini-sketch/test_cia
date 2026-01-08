create table Filter_comm_level
(
Level01UId	uniqueidentifier,
Level01Name	nvarchar(max),
Level01type int,
Level02UId	uniqueidentifier,
Level02Name	nvarchar(max),
Level02type int,
Level03UId	uniqueidentifier,
Level03Name	nvarchar(max),
Level03type int,
Level04UId	uniqueidentifier,
Level04Name	nvarchar(max),
Level04type int,
PageType nvarchar(max),
ClientUId uniqueidentifier,
Projectuid uniqueidentifier,
Programuid uniqueidentifier,
CreatedOn	datetime,
To_be_removed int,
ModifiedOn	datetime
)
