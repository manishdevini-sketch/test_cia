CREATE PROCEDURE [dbo].[usp_getunmitigatechangeimpact_rbac]                  
    @ProjectIds NVARCHAR(MAX)                  
AS                      
BEGIN   
DECLARE @ActiveRowStatusId nvarchar(max) = N'00100000-0000-0000-0000-000000000000';   
      BEGIN try      
  DECLARE @ProjectLevel TABLE      
  (             
   ProjectUId NVARCHAR(max),      
   totalcountci FLOAT,      
   CommsNotConnectedCI FLOAT      
  )      
      
  DECLARE @ProgramLevel TABLE      
        (                    
            ProgramUId NVARCHAR(max),      
            totalcountci FLOAT,      
   CommsNotConnectedCI FLOAT      
        )      
      
  INSERT INTO @ProjectLevel (projectuid,totalcountci,CommsNotConnectedCI)      
  select proj.ProjectUId,COUNT(DISTINCT ci.ChangeImpactUId) AS totalcountci,      
  COUNT(DISTINCT CASE WHEN ccm.ChangeImpactUId IS NULL THEN ci.ChangeImpactUId END) AS CommsNotConnectedCI        
  from project proj      
  inner join ChangeImpact ci on ci.ProjectUId=proj.ProjectUId and ci.RowStatusUId=@ActiveRowStatusId     
   AND ci.ChangeImpactStatus != 'Descoped'      
  left join CommCIMap ccm on ccm.ChangeImpactUId=ci.ChangeImpactUId and ccm.RowStatusUId=@ActiveRowStatusId     
  LEFT JOIN Communication comm ON comm.CommunicationUId = ccm.CommunicationUId AND comm.Status != 'Descoped'      
  where proj.RowStatusUId=@ActiveRowStatusId       
  and proj.ProjectUId in (SELECT value FROM String_split(@projectIds, ','))      
  group by proj.ProjectUId      
      
  INSERT INTO @ProgramLevel (ProgramUId,totalcountci,CommsNotConnectedCI)      
  select proj.ProgramUId,COUNT(DISTINCT ci.ChangeImpactUId) AS totalcountci,      
  COUNT(DISTINCT CASE WHEN ccm.ChangeImpactUId IS NULL THEN ci.ChangeImpactUId END) AS CommsNotConnectedCI        
  from project proj      
  inner join ChangeImpact ci on ci.ProjectUId=proj.ProjectUId and ci.RowStatusUId=@ActiveRowStatusId    
  AND ci.ChangeImpactStatus != 'Descoped'         
  left join CommCIMap ccm on ccm.ChangeImpactUId=ci.ChangeImpactUId and ccm.RowStatusUId=@ActiveRowStatusId    
  LEFT JOIN Communication comm ON comm.CommunicationUId = ccm.CommunicationUId AND comm.Status != 'Descoped'       
  where proj.RowStatusUId=@ActiveRowStatusId       
  and proj.ProjectUId in (SELECT value FROM String_split(@projectIds, ','))      
  group by proj.ProgramUId      
      
        
        
  SELECT ProjectUId,totalcountci,CommsNotConnectedCI,      
   ROUND(CAST(CommsNotConnectedCI AS FLOAT) / NULLIF(CAST(totalcountci AS FLOAT),0), 4,1) AS unmitigatedChangeImpacts       
  from @ProjectLevel      
      
  SELECT ProgramUId,totalcountci,CommsNotConnectedCI,      
   ROUND(CAST(CommsNotConnectedCI AS FLOAT) / NULLIF(CAST(totalcountci AS FLOAT),0), 4,1) AS unmitigatedChangeImpacts       
  from @ProgramLevel      
        
      END try      
      BEGIN catch      
          SELECT Error_message() AS Error      
      END catch      
END
GO
