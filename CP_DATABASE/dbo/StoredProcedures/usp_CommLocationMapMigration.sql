/**                
-- =============================================                      
Procedure:          [usp_CommLocationMapMigration]                      
Create Date:        2025-04-16                      
Author:             Ritesh Dubey
Description:        
Call by:            
-- =============================================                   
**/    
CREATE PROCEDURE [dbo].[usp_CommLocationMapMigration]
AS
BEGIN

IF EXISTS (SELECT TOP 1 1 FROM commlocationmap_Unique)
BEGIN
PRINT 'CommLocationMap Table has data. Migration cannot be done';
RETURN;
END
PRINT 'CommLocationMap Migration Started';


DECLARE @RowStatusUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';

;WITH BaseQuery AS (
SELECT DISTINCT
Comm.CommunicationUID,
CMAP.CommLevel04MapUId,
PAM.ProjectLevel04MapUId,
PAM.Level04UID
FROM Program PR
INNER JOIN Project Pro ON Pro.ProgramUId = PR.ProgramUId AND Pro.RowStatusUId = @RowStatusUId
INNER JOIN ProjectLevel04Map PAM ON PAM.ProjectUId = Pro.ProjectUID AND PAM.RowStatusUId = @RowStatusUId
INNER JOIN Level04 L4 ON L4.Level04UID = PAM.Level04UID AND L4.RowStatusUId = @RowStatusUId
INNER JOIN CommLevel04Map CMAP ON CMAP.Level04UID = L4.Level04UID AND CMAP.RowStatusUId = @RowStatusUId
INNER JOIN Communication Comm ON Comm.CommunicationUId = CMAP.CommunicationUId AND
Comm.ProjectUId = Pro.ProjectUId AND
Comm.RowStatusUId = @RowStatusUId
WHERE PR.RowStatusUId = @RowStatusUId
)

SELECT * INTO #MyCommList FROM BaseQuery;

CREATE NONCLUSTERED INDEX idx_MyCommList_CommUId_ProjectUID
ON #MyCommList(CommunicationUId, ProjectLevel04MapUId);


;WITH DistinctDataQuery AS (
select
null ProjectLevel04MapUId,
CLM.CommunicationUID,
CLM.Location1UId,
CLM.Location2UId,
CLM.Location3UId,
null Level04UID,
null CommLevel04MapUId,
CLM.RowStatusUId,
CLM.CorrelationUId,
CLM.CreatedBy,
CLM.CreatedOn,
CLM.ModifiedBy,
CLM.ModifiedOn
from CommLocationMap CLM
where CommunicationUId in (select CommunicationUId from #MyCommList
where ProjectLevel04MapUId in (select ProjectLevel04MapUId from Level04LocationMap
where RowStatusUId='00100000-0000-0000-0000-000000000000'))
and CLM.RowStatusUId='00100000-0000-0000-0000-000000000000'
)
INSERT INTO commlocationmap_Unique (
CommLocationMapUId,
CommunicationUID,
Location1UId,
Location2UId,
Location3UId,
Level04UID,
CommLevel04MapUId,
RowStatusUId,
CorrelationUId,
CreatedBy,
CreatedOn,
ModifiedBy,
ModifiedOn
)
SELECT
NEWID(),
d.CommunicationUID,
d.Location1UId,
d.Location2UId,
d.Location3UId,
b.Level04UID,
b.CommLevel04MapUId,
d.RowStatusUId,
d.CorrelationUId,
d.CreatedBy,
d.CreatedOn,
d.ModifiedBy,
d.ModifiedOn
FROM DistinctDataQuery d
inner JOIN #MyCommList b
ON d.CommunicationUID = b.CommunicationUID;

PRINT 'CommLocationMap Migration Completed Successfully';

END;
