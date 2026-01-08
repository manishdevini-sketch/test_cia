create table Filter_comm_workstream
(
Projectworkstreammapuid	uniqueidentifier,
WorkStreamName	nvarchar(max),
PageType nvarchar(max),
Project_nm nvarchar(max),
Level04UId	uniqueidentifier,
Level04Name	nvarchar(max),
Level01UId	uniqueidentifier,
Level01Name	nvarchar(max),
Level02UId	uniqueidentifier,
Level02Name	nvarchar(max),
Level03UId	uniqueidentifier,
Level03Name	nvarchar(max),
ClientUId uniqueidentifier,
projectuid uniqueidentifier,
programuid uniqueidentifier,
CreatedOn	datetime,
ModifiedOn	datetime,
To_be_removed int
)