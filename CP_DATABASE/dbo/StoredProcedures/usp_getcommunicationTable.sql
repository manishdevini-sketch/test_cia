/****** Object:  StoredProcedure [dbo].[usp_getcommunicationTable]    Script Date: 28-3-25 14:40:42 ******/    
       
-- =============================================                      
/*                      
Procedure:          [usp_getcommunicationTable]                      
Create Date:        2025-03-17                     
Author:              Neeraj Kumar                   
Description:        This SP will get communication details for Comms Table                 
Call by:            Repo - [CP_Communication]                         
Affected table(s):                            
Used By:           Communication Table                           
Usage:                       
@Id = 'B822E382-8396-4536-88EB-96AF0ECD59F8', @Level ='PROJECT',      
@Id = '3983DCF8-3C9A-4EA6-B08B-5D0FB9102F95',  @Level ='PROGRAM',        
EXEC [usp_getcommunicationTable]                  
@Id = 'BFE2034A-AC99-45CE-BED9-C183DB9CEC07', @Level ='PROGRAM',              
@restrictedUserUid=NULL,      
@title=true,        
@owner=true ,      
@status=true,      
@startDate=true,      
@endDate=true,      
@frequency=true,      
@priority=true,@approver=true,@sender=true,@legalContact=true,@contentSources=true,@engagementLevel=true,@projectname=true,@projectuid=true,      
@level04=true,@channel=true,@languages=true,@content=true,@ChangeImpact=true, @ChangeImpactCount=true,@level03=true,@level02=true,@level01=true,      
@workstreams=true,      
@location3=true,@location2=true,      
@internalOrExternal=true,      
@location1=true      
*/            
        
CREATE PROCEDURE [dbo].[usp_getcommunicationTable] (                          
 @Level NVARCHAR(MAX), @Id NVARCHAR(MAX), @restrictedUserUid UNIQUEIDENTIFIER = NULL,@title bit='false',@owner bit='false',          
 @status bit='false', @startDate bit='false', @endDate bit='false', @frequency bit='false', @priority bit='false',        
 @approver bit='false', @sender bit='false', @internalOrExternal bit='false', @legalContact bit='false',      
 @contentSources bit='false',        
 @engagementLevel bit='false', @projectname bit='false', @projectuid bit='false', @channel bit='false',        
 @workstreams bit='false', @languages bit='false', @content bit='false', @ChangeImpactCount bit='false',        
 @ChangeImpact bit='false',     
 @level04 bit='false', @level03 bit='false', @level02 bit='false', @level01 bit='false',        
 @location1 bit='false',@location2 bit='false',@location3 bit='false',@personas bit='false'        
)                          
AS                          
BEGIN          
BEGIN TRY       
                           
  DECLARE @Error NVARCHAR(MAX)         
 SET NOCOUNT ON            
 DECLARE @inActive UNIQUEIDENTIFIER = '00200000-0000-0000-0000-000000000000'           
 DECLARE @active UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000'                         
 DECLARE @clientId UNIQUEIDENTIFIER;                   
 DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);           
                          
 IF @restrictedUserUid IS NOT NULL                          
 BEGIN                          
  INSERT INTO @ProjectsWithAccess                          
  SELECT a.id                          
  FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a;                          
 END           

 -- Assign clientId based on level
  IF @Level = 'PROJECT'
  BEGIN
      SET @clientId = (
          SELECT pr.ClientUID
          FROM Project p
          JOIN Program pr ON p.ProgramUId = pr.ProgramUId
          WHERE p.ProjectUId = @Id
      );
  END
  ELSE
  BEGIN
      SET @clientId = (
          SELECT pr.ClientUID
          FROM Program pr
          WHERE pr.ProgramUId = @Id
      );
  END
          
 CREATE TABLE #comms (                          
  CommunicationId INT,                          
  CommunicationUId UNIQUEIDENTIFIER,                          
  Title NVARCHAR(250),                          
  STATUS NVARCHAR(256),                          
  StartDate DATETIME,                          
  EndDate DATETIME,                          
  Channel UNIQUEIDENTIFIER,                          
  Priority NVARCHAR(256),                          
  OWNER NVARCHAR(MAX),                          
  Frequency NVARCHAR(256),                          
  Sender NVARCHAR(256),                          
  Approver NVARCHAR(MAX),                          
  LegalContact NVARCHAR(256),                          
  InternalOrExternal NVARCHAR(256),                       
  ContentSources NVARCHAR(MAX),                          
  EngagementLevel INT,                          
  ProjectUId UNIQUEIDENTIFIER,                          
  CommRowstatusUId UNIQUEIDENTIFIER,                          
  ProjRowstatusUId UNIQUEIDENTIFIER,                        
  ProjectName NVARCHAR(256)            
  )             
                  
 INSERT INTO #comms (                          
  CommunicationId,                          
  CommunicationUId,                          
  Title,                          
  STATUS,                          
  StartDate,                          
  EndDate,                          
  Channel,                          
  Priority,                          
  OWNER,                          
  Frequency,                          
  Sender,                          
  Approver,                          
  LegalContact,                          
  InternalOrExternal,                          
  ContentSources,                          
  EngagementLevel,                          
  ProjectUId,                          
  CommRowstatusUId,                          
  ProjRowStatusUId,                        
  ProjectName          
  )                          
 SELECT comm.CommunicationId,                         
  comm.CommunicationUId,                          
  comm.Title,            
  comm.STATUS,                          
  comm.StartDate,                          
  comm.EndDate,                          
  comm.ChannelUId,                          
  comm.Priority,                          
  comm.OWNER,                          
  comm.Frequency,                          
  comm.Sender,                          
  comm.Approver,                          
  comm.LegalContact,                          
  comm.InternalOrExternal,                          
  comm.ContentSources,                          
  comm.EngagementLevel,                          
  comm.ProjectUId,                          
  comm.RowStatusUId AS CommRowStatusUId,                          
  proj.RowstatusUId AS ProjRowStatusUId,                        
  proj.Name       
 FROM [dbo].Communication AS comm                          
 JOIN Project proj ON proj.projectUId = comm.projectUId            
  AND proj.RowStatusUId=@active          
  AND comm.RowStatusUId=@active                        
  AND (                          
  (      
  @Level = 'PROJECT' AND proj.ProjectUId = @id)                         
  OR                         
  (@Level = 'PROGRAM' AND proj.ProgramUId=@id)                         
                     
 )                    
  WHERE (                          
   @restrictedUserUid IS NULL                           
   OR                           
   (@restrictedUserUid IS NOT NULL AND comm.ProjectUId IN (select id from @ProjectsWithAccess))                          
  )            
          
 SELECT comm.CommunicationUId,                        
   (STRING_AGG(JSON_OBJECT('name' :pws.WorkStreamName, 'id' :ciw.WorkstreamUId), '|')) AS Workstreams,                        
   ciw.RowStatusUId AS CiwRowStatusUId,                        
   pws.RowStatusUId AS PwsRowStatusUId            
   INTO #workstreams           
  FROM #comms comm                        
  JOIN [dbo].CommWorkstreamMap ciw ON ciw.CommunicationUId = comm.CommunicationUId             
  and ciw.RowStatusUId = @active          
  JOIN [dbo].ProjectWorkStreamMap pws ON pws.ProjectWorkStreamMapUId = ciw.WorkstreamUId                
  and pws.RowStatusUId = @active          
  GROUP BY comm.CommunicationUId,                        
   ciw.RowStatusUId,                        
   pws.RowStatusUId                  
             
                      
 SELECT comm.CommunicationUId,                        
   (string_agg(CAST(cltlm.LanguageName AS NVARCHAR(MAX)), '|')) AS languages,             
   clm.RowStatusUId AS clmRowStatusUId            
   INTO #language           
  FROM #comms comm                        
  JOIN CommLanguageMap AS clm ON clm.CommunicationUId = comm.CommunicationUId             
  and clm.RowStatusUId = @active             
  JOIN ClientLanguageMap AS cltlm ON clm.ClientLanguageMapUId = cltlm.ClientLanguageMapUId            
  and cltlm.RowStatusUId = @active             
  GROUP BY comm.communicationuid,                        
  clm.RowStatusUId             
          
SELECT comm.CommunicationUId,                        
   (string_agg(CAST(mlm.Name AS NVARCHAR(MAX)), '|')) AS content,                        
   ccm.RowStatusUId AS CcmRowStatusUId              
   INTO #contentType                        
  FROM #comms comm                        
  JOIN [dbo].CommContentTypeMap ccm ON ccm.CommunicationUId = comm.CommunicationUId               
  and ccm.RowStatusUId = @active             
  JOIN [dbo].MasterListItem mlm ON mlm.MasterListItemUId = ccm.ContentTypeUId             
  and mlm.RowStatusUId = @active             
  GROUP BY comm.communicationuid,                        
   ccm.RowStatusUId           
          
   SELECT comm.CommunicationUId,                          
   (string_agg(CAST(ci.title AS NVARCHAR(MAX)), '|')) AS ChangeImpact,                          
   ISNULL(count(ci.ChangeImpactUId),0) AS ChangeImpactCount            
   INTO #changeimp           
  FROM #comms comm                          
  JOIN [dbo].CommCIMap comci ON comci.CommunicationUId = comm.CommunicationUId              
  and comci.RowStatusUId = @active            
  JOIN [dbo].ChangeImpact ci ON ci.ChangeImpactUId = comci.ChangeImpactUId              
  and ci.RowStatusUId = @active  AND ci.ChangeImpactStatus not like 'Descoped'            
            
  GROUP BY comm.communicationuid,                          
   comci.RowStatusUId            
      
   SELECT comm.CommunicationUId ,        
   (string_agg(CAST(l4.Name AS NVARCHAR(MAX)), '|'))    AS Level04,      
   (string_agg(CAST(case when ld.level=1 then ld.name end AS NVARCHAR(MAX)), '|')) as Level01,      
   (string_agg(CAST(case when lc.level=2 then lc.name end AS NVARCHAR(MAX)), '|')) as Level02,      
   (string_agg(CAST(case when lv.level=3 then lv.name end AS NVARCHAR(MAX)), '|')) as Level03      
   INTO #stakeholders        
   FROM #comms comm             
   JOIN [dbo].CommLevel04Map cl4 ON cl4.CommunicationUId = comm.CommunicationUId    
   AND cl4.RowStatusUId = @active         
   JOIN [dbo].Level04Level03Map l4l3 ON cl4.level04UId = l4l3.level04UId        
   AND l4l3.RowstatusUId=@active           
   JOIN [dbo].Level04 l4 ON l4l3.level04UId = l4.level04UId            
   INNER JOIN LevelHierarchy AS lv ON lv.LevelUId=l4l3.Level03UId AND                               
   lv.RowstatusUId=@active       
   INNER JOIN LevelHierarchy AS lc ON lc.LevelUId=lv.parentid AND                                
   lc.RowstatusUId=@active          
   INNER JOIN LevelHierarchy AS ld ON ld.LevelUId=lc.parentid AND                                
   ld.RowstatusUId=@active      
   group by comm.CommunicationUId       
      
   SELECT                            
 STRING_AGG(CONVERT(VARCHAR(MAX), cloc.Location1), ' | ') AS Location1,               
 STRING_AGG(CONVERT(VARCHAR(MAX), cloc.Location2), ' | ') AS Location2,       
 STRING_AGG(CONVERT(VARCHAR(MAX), cloc.Location3), ' | ') AS Location3,       
 cloc.CommunicationUId                           
 INTO #locations       
 FROM (SELECT                            
        DISTINCT comm.CommunicationUId as CommunicationUId,                        
        case when l1.level=1 then l1.name end as Location1,       
  case when l2.level=2 then l2.name end as Location2,         
  case when l3.level=3 then l3.name end as Location3                        
                                
  FROM #comms comm  inner join CommLocationMap clm         
  on comm.CommunicationUId=clm.CommunicationUId and clm.RowStatusUId = @active
	INNER JOIN LocationHierarchy l3 ON l3.LocationUId = clm.Location3UId   and l3.level=3 
	INNER JOIN LocationHierarchy l2 on  l2.LocationUId=l3.ParentId  and l2.ClientUId=l3.ClientUId  and l2.level=2   
	INNER JOIN LocationHierarchy l1 on  l1.LocationUId=l2.ParentId and l1.ClientUId=l2.ClientUId and l1.level=1
  AND l1.ClientUId = @clientId                         
 ) as cloc           
  GROUP BY cloc.CommunicationUId       

   SELECT comm.CommunicationUId,                      
   (STRING_AGG(JSON_OBJECT('name' :l4p.PersonaName, 'id' :l4p.Level04PersonaMapUId), '|')) AS personas,                      
   cl4.RowStatusUId AS Cl4RowStatusUId,                      
   pl4.RowStatusUId AS Pl4RowStatusUId,                      
   l4p.RowStatusUId AS L4pRowStatusUId           
   INTO #persona                      
  FROM #comms comm               
  JOIN [dbo].CommLevel04Map cl4 ON cl4.CommunicationUId = comm.CommunicationUId            
  and cl4.RowStatusUId = @active           
  JOIN [dbo].ProjectLevel04Map pl4 ON pl4.Level04UId = cl4.Level04UId                      
   AND pl4.projectUId = comm.projectUId             
   and pl4.RowStatusUId = @active           
  JOIN [dbo].Level04PersonaMap l4p ON l4p.ProjectLevel04MapUId = pl4.ProjectLevel04MapUId              
  and l4p.RowStatusUId = @active           
  GROUP BY comm.CommunicationUId,                      
   cl4.RowStatusUId,                      
   pl4.RowStatusUId,                      
   l4p.RowStatusUId            
        
           
 declare @columns nvarchar(max)         
 if (@title='true') begin set @columns=',comm.title' end        
 if (@owner='true') begin set @columns+=',comm.owner' end        
 if (@status='true') begin set @columns+=',comm.status' end        
 if (@startDate='true') begin set @columns+=',comm.startDate' end        
 if (@endDate='true') begin set @columns+=',comm.endDate' end        
 if (@frequency='true') begin set @columns+=',comm.frequency' end        
 if (@priority='true') begin set @columns+=',comm.priority' end        
 if (@approver='true') begin set @columns+=',comm.approver' end        
 if (@sender='true') begin set @columns+=',comm.sender' end        
 if (@internalOrExternal='true') begin set @columns+=',comm.internalOrExternal' end        
 if (@legalContact='true') begin set @columns+=',comm.legalContact' end        
 if (@contentSources='true') begin set @columns+=',comm.contentSources' end        
 if (@engagementLevel='true') begin set @columns+=',comm.engagementLevel' end        
 if (@projectName='true') begin set @columns+=',comm.projectname' end        
 if (@projectuid='true') begin set @columns+=',comm.projectuid' end        
 if (@channel='true') begin set @columns+=',mlm.Name as channel' end        
 if (@workstreams='true') begin set @columns+=',ws.workstreams' end        
 if (@languages='true') begin set @columns+=',l.languages' end        
 if (@content='true') begin set @columns+=',ct.content' end        
 if (@changeImpact='true') begin set @columns+=',ci1.ChangeImpact as changeImpact ' end     
 if (@changeImpactCount='true') begin set @columns+=',ci1.ChangeImpactCount as changeImpactCount ' end        
 if (@level04='true') begin set @columns+=',s.Level04' end        
 if (@level03='true') begin set @columns+=',s.Level03' end        
 if (@level02='true') begin set @columns+=',s.Level02' end        
 if (@level01='true') begin set @columns+=',s.Level01' end        
 if (@location1='true') begin set @columns+=',lc.Location1' end        
 if (@location2='true') begin set @columns+=',lc.Location2' end        
 if (@location3='true') begin set @columns+=',lc.Location3' end        
 if (@personas='true') begin set @columns+=',pa.personas' end        
        
 declare @conditions nvarchar(max)         
 set @conditions=' '        
 if (@workstreams='true') begin set @conditions+=' left join #workstreams ws on comm.CommunicationUId=ws.CommunicationUId' end        
 if (@languages='true') begin set @conditions+=' left join #language l on l.CommunicationUId=comm.CommunicationUId' end        
 if (@content='true') begin set @conditions+=' inner join #contentType ct on comm.CommunicationUId=ct.CommunicationUId' end        
 if (@changeImpactCount='true' or @changeImpact='true') begin set @conditions+=' left join #changeimp ci1 on comm.CommunicationUId=ci1.CommunicationUId  ' end        
 if (@level04='true' or @level03='true' or @level02='true' or @level01='true' ) begin set @conditions+=' left join #stakeholders s on comm.CommunicationUId=s.CommunicationUId' end        
 if (@location1='true' or @location2='true' or @location3='true') begin set @conditions+=' left join #locations lc on comm.CommunicationUId=lc.CommunicationUId' end        
 if (@personas='true') begin set @conditions+=' left join #persona pa on comm.CommunicationUId=pa.CommunicationUId' end        
        
 declare @sqlQuery nvarchar(max)         
 SET @sqlQuery='select comm.CommunicationUId as id,          
 CONCAT(''CO-'',comm.CommunicationId) as communicationId  '+@columns+'          
from #comms comm Join [dbo].MasterListItem mlm on mlm.MasterListItemUId=comm.Channel         
AND mlm.RowStatusUId = '''+convert(nvarchar(50), @active)+''' '+@conditions+''    
EXEC sp_executesql @sqlQuery         
        
  DROP TABLE #comms                       
                        
 DROP TABLE #workstreams                        
                        
 DROP TABLE #stakeholders                        
                        
 DROP TABLE #persona                        
                        
 DROP TABLE #contentType                        
                        
 DROP TABLE #locations                        
               
 DROP TABLE #changeimp                        
                        
 DROP TABLE #language          
      
END TRY                              
BEGIN CATCH                        
                     
       select (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) as Error                              
END CATCH       
END
GO