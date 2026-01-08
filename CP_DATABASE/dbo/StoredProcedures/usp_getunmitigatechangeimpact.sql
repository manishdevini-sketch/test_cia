/*Procedure:        dbo.[usp_getunmitigatechangeimpact]

SUMMARY OF CHANGES    
Date(yyyy-mm-dd)    Author              Comments    
------------------- ------------------- ------------------------------------------------------------    
2025-04-03          Ekansh              Excluded the Descoped CI from the calculation of Unmitigated Change Impacts.
***************************************************************************************************/
CREATE PROCEDURE [dbo].[usp_getunmitigatechangeimpact]                
    @ProjectIds NVARCHAR(MAX)                
AS                
BEGIN              
 BEGIN TRY          
 BEGIN TRANSACTION  
 
DECLARE @calTable Table(              
ProgramUId NVARCHAR(MAX),              
ProjectUId NVARCHAR(MAX),              
CommsNotConnectedCI NVARCHAR(MAX)
) 

DECLARE @calProgramTable Table(              
ProgramUId NVARCHAR(MAX),              
CommsNotConnectedCI int
)     

              
INSERT INTO @calTable              
select ProgramUId,ProjectUId,Count(*) as CommsNotConnectedCI from 
(select commm.ProgramUId,commm.ProjectUId           
,clm.ChangeImpactUId            
from CommCIMap as clm            
INNER JOIN ChangeImpact ci on ci.ChangeImpactUId=clm.ChangeImpactUId and ci.ChangeImpactStatus != 'Descoped' 
INNER JOIN Communication com ON com.CommunicationUId = clm.CommunicationUId AND com.Status != 'Descoped'
RIGHT JOIN           
(select com.changeimpactuid,com.ProjectUId,p.ProgramUId from Changeimpact as com LEFT JOIN Project as p            
on com.ProjectUId=p.ProjectUId            
where com.ProjectUId in (select value from STRING_SPLIT(@ProjectIds,','))  
and com.ChangeImpactStatus != 'Descoped'                     
and com.RowStatusUId = '00100000-0000-0000-0000-000000000000') as commm            
on commm.changeimpactuid = clm.changeimpactuid and            
clm.RowStatusUId = '00100000-0000-0000-0000-000000000000'             
and ci.RowStatusUId = '00100000-0000-0000-0000-000000000000') final where ChangeImpactUId is null
group by ProgramUId,ProjectUId

SELECT 
    ci.ProjectUId, 
    ct.CommsNotConnectedCI, 
    COUNT(ci.ChangeImpactUId) AS TotalCountCI, 
    ct.CommsNotConnectedCI / ROUND(CAST(COUNT(ci.ChangeImpactUId) AS FLOAT), 4) AS UnmitigatedChangeImpacts 
FROM ChangeImpact AS ci 
FULL OUTER JOIN @calTable AS ct
ON ci.ProjectUId = ct.ProjectUId
WHERE ci.ProjectUId IN (SELECT value FROM STRING_SPLIT(@ProjectIds, ',')) 
  AND ci.ChangeImpactStatus != 'Descoped'
  AND ci.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
GROUP BY ci.ProjectUId, ct.CommsNotConnectedCI;

--===================================================================================================
--PROGRAM
--===================================================================================================

INSERT INTO @calProgramTable              
select ProgramUId,Count(*) as CommsNotConnectedCI from 
(select commm.ProgramUId,commm.ProjectUId           
,clm.ChangeImpactUId            
from CommCIMap as clm            
INNER JOIN ChangeImpact ci on ci.ChangeImpactUId=clm.ChangeImpactUId and ci.ChangeImpactStatus != 'Descoped' 
INNER JOIN Communication com ON com.CommunicationUId = clm.CommunicationUId AND com.Status != 'Descoped'
Right join             
(select com.changeimpactuid,com.ProjectUId,p.ProgramUId from Changeimpact as com LEFT JOIN Project as p            
on com.ProjectUId=p.ProjectUId            
where com.ProjectUId in (
select ProjectUId from Project where ProgramUId in (
select pr.ProgramUId from Project as pr
INNER JOIN Program as prg on pr.ProgramUId=prg.ProgramUId and prg.RowStatusUId = '00100000-0000-0000-0000-000000000000'
where pr.ProjectUId in (select value from STRING_SPLIT(@ProjectIds,','))
 and pr.RowStatusUId = '00100000-0000-0000-0000-000000000000'
) and RowStatusUId = '00100000-0000-0000-0000-000000000000'
)      
and com.ChangeImpactStatus != 'Descoped'                 
and com.RowStatusUId = '00100000-0000-0000-0000-000000000000') as commm            
on commm.changeimpactuid = clm.changeimpactuid and            
clm.RowStatusUId = '00100000-0000-0000-0000-000000000000'             
and ci.RowStatusUId = '00100000-0000-0000-0000-000000000000') final where ChangeImpactUId is null
group by ProgramUId


select prg.ProgramUId,cpt.CommsNotConnectedCI,count(ci.changeimpactuid) TotalCI,
cpt.CommsNotConnectedCI / Round(CAST(count(ci.changeimpactuid) as float),4) as UnmitigatedChangeImpacts
from changeimpact as ci
INNER JOIN Project as pr on ci.ProjectUId=pr.ProjectUId           
INNER JOIN Program as prg on pr.ProgramUId=prg.ProgramUId
full outer join @calProgramTable as cpt
on cpt.ProgramUId=prg.ProgramUId
where ci.ProjectUId in (select ProjectUId from Project where ProgramUId in (select pr.ProgramUId from Project as pr
INNER JOIN Program as prg on pr.ProgramUId=prg.ProgramUId and prg.RowStatusUId='00100000-0000-0000-0000-000000000000'
where pr.ProjectUId in (select value from STRING_SPLIT(@ProjectIds,',')) and pr.RowStatusUId='00100000-0000-0000-0000-000000000000') 
and ci.RowStatusUId='00100000-0000-0000-0000-000000000000' AND ci.ChangeImpactStatus != 'Descoped')  
Group by prg.ProgramUId,cpt.ProgramUId,cpt.CommsNotConnectedCI
     
          
COMMIT TRANSACTION          
              
 END TRY              
  BEGIN CATCH              
  ROLLBACK TRANSACTION;            
    SELECT              
      ERROR_MESSAGE() AS Error              
  END CATCH              
END;



