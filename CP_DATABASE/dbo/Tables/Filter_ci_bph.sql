create table Filter_ci_bph
(
id	uniqueidentifier,
name	nvarchar(max),
level	int,
createdon	datetime,
ClientUId	uniqueidentifier,
ProjectUId	uniqueidentifier,
ProgramUId	uniqueidentifier,
pagetype	nvarchar(max),
level04uid	uniqueidentifier,
Level04Name	nvarchar(max),
To_be_removed	int
);


GO

create NONCLUSTERED index IDX_CI_bph_cpp on dbo.Filter_CI_bph(ClientUID,projectuid,ProgramUId);

GO

create NONCLUSTERED index IDX_CI_bph_PT on dbo.Filter_CI_bph(projectuid,To_be_removed);

GO