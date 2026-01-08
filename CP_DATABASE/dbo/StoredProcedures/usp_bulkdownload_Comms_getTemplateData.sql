                                      
/*                                                    
Procedure:          [dbo].[usp_bulkdownload_Comms_getTemplateData]                                                    
Create Date:        2024-03-07                                                  
Author:             Micah Aves                                                   
Description:        Created SP for getting the data for templatecommunicationbulkupload.                                              
Call by:            Repo - [CP_Communication]                                                    
Affected table(s):  Communication, MasterListItem, CommContentTypeMap, CommLevel04Map, CommWorkstreamMap, ProjectWorkStreamMap                                              
     Level04, CommCIMap, ChangeImpact, CommLanguageMap, ClientLanguageMap, CommLevel04Location                                              
    LocationHierarchy, Project                                              
                                                         
Parameter(s):   @ProjectId, @UserInfoUId                                                  
Usage1:    EXEC [usp_bulkdownload_Comms_getTemplateData] @ProjectId='2422F3C2-F042-4D4B-8627-600A77FC8C5A',      
@UserInfoUId='C091418E-0B8E-42F0-91C4-16950EEAD413'                          
                                          
                                           
  select * from bulkhistory                                            
*****************************************************************************************************************                                                    
SUMMARY OF CHANGES                                                    
Date(yyyy-mm-dd)    Author              Comments                                                    
------------------- ------------------- -------------------------------------------------------------------------                                                   
                                           
*****************************************************************************************************************/                                      
 CREATE PROCEDURE [dbo].[usp_bulkdownload_Comms_getTemplateData]                                              
    @ProjectId uniqueidentifier,                                              
    @UserInfoUId uniqueidentifier,                                              
    @restrictedUserUid UNIQUEIDENTIFIER = NULL                                              
                                              
AS                                              
BEGIN                                              
    SET NOCOUNT ON;                                              
                                          
    BEGIN TRY                                                              
        DECLARE @error VARCHAR(MAX)                              
        SET @error = dbo.fn_convert_error('422', 'Provide a valid user info uid')                                                       
                                                            
        BEGIN TRANSACTION;                              
          Declare @ActiveRowStatusUID  UNIQUEIDENTIFIER ='00100000-0000-0000-0000-000000000000'                            
                              
        Declare @Delimiter NVARCHAR(1)='|'                                      
            DEclare @lowestlocation int;                        
       DECLARE @ProjectsWithAccess TABLE (id uniqueidentifier);                                              
        IF @restrictedUserUid IS NOT NULL                                              
            BEGIN                                              
        INSERT INTO @ProjectsWithAccess                                              
        select a.id                                              
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a            
    END                                             
    
        declare @clientid uniqueidentifier                                                      
                                                  
            select @clientid = clientUID                                                      
            from Program P                              
                inner join Project PR                                                      
                  on P.ProgramUId = PR.ProgramUId                                                      
         and PR.ProjectUID = @ProjectId                                                      
        --  select @lowestlocation = max(level) from LocationHierarchy where ClientUID =@clientid            
   SELECT @lowestlocation = dbo.fn_getClientLowestLocation(@clientid)      
                                          
   IF                             
        (                                                      
            select count(userInfo.userInfoUID)                                              
    from UserInfo userInfo                                              
        INNER JOIN UserRoleMap rolemap on rolemap.UserInfoUId = userInfo.UserInfoUId and rolemap.RowStatusUId = @ActiveRowStatusUID             
    where userInfo.userInfoUId = @UserInfoUId                                    
        and userInfo.RowStatusUId = @ActiveRowStatusUID            
  ) = 0                                                      
            THROW 50000, @error, 1;                           
      
      
 Select          
         comm.CommunicationUId, proj.name as Name                
   into #communication                
        FROM Communication comm                                              
                                                         
            INNER JOIN Project proj ON proj.ProjectUId = comm.ProjectUId AND proj.RowStatusUId = @ActiveRowStatusUID            
                                              
        WHERE comm.ProjectUId = @ProjectId AND comm.RowStatusUId = @ActiveRowStatusUID            
            AND                                              
            (                                              
        @restrictedUserUid IS NULL OR                                              
            (@restrictedUserUid IS NOT NULL AND comm.ProjectUId IN (select id                                              
            from @ProjectsWithAccess))                                              
        )                                              
                                            
              SELECT CLM.CommunicationUId, STRING_AGG(CAST(shg.Name as NVARCHAR(MAX)),@Delimiter) AS Level4                 
     into #CommLevel04Map                
   FROM #communication C               
  inner join  CommLevel04Map  CLM    on CLM.CommunicationUId = C.CommunicationUId   and CLM.RowStatusUId    = @ActiveRowStatusUID            
    INNER JOIN Level04 shg ON shg.Level04UId = CLM.Level04UId AND shg.RowStatusUId = @ActiveRowStatusUID            
             WHERE CLM.RowStatusUId = @ActiveRowStatusUID            
            GROUP BY CLM.communicationUId                  
                
   SELECT  CIM.CommunicationUId, STRING_AGG(CAST(ci.Title as NVARCHAR(MAX)), @Delimiter) AS ChangeImpacts                                              
          into #CommCIMap                
    FROM #communication C               
 inner join CommCIMap CIM    on CIM.CommunicationUId = C.CommunicationUId   and CIM.RowStatusUId    = @ActiveRowStatusUID            
                INNER JOIN ChangeImpact ci ON ci.ChangeImpactUId = CIM.ChangeImpactUId AND ci.RowStatusUId = @ActiveRowStatusUID            
            WHERE CIM.RowStatusUId = @ActiveRowStatusUID    and ci.ProjectUId =@ProjectId                                          
            GROUP BY CIM.CommunicationUId                
                
SELECT CIM.CommunicationUId, STRING_AGG(CAST(pwm.WorkStreamName AS NVARCHAR(MAX)), @Delimiter) As Workstreams                                              
           into #CommWorkstreamMap                
     FROM  #communication C               
 inner join CommWorkstreamMap  CIM    on CIM.CommunicationUId = C.CommunicationUId   and CIM.RowStatusUId    = @ActiveRowStatusUID            
                INNER JOIN ProjectWorkStreamMap pwm ON pwm.ProjectWorkStreamMapUId = CIM.WorkstreamUId AND pwm.ProjectUId in (@ProjectId)                                              
                    AND pwm.RowStatusUId = @ActiveRowStatusUID            
            WHERE CIM.RowStatusUId = @ActiveRowStatusUID            
           GROUP BY CIM.CommunicationUId                    
                     
CREATE TABLE #Location1                
(                
    CommunicationUId UNIQUEIDENTIFIER PRIMARY KEY,                
    LowestLocation NVARCHAR(max),                
                    
);                
if @lowestlocation=1                 
Begin                
insert into #Location1 (CommunicationUId , LowestLocation)                
     SELECT CommLocationMap.CommunicationUId, STRING_AGG(CAST(TRIM(l1.Name) as NVARCHAR(MAX)), '|') AS LowestLocation                
                    
            FROM #communication c INNER JOIN                
   CommLocationMap CommLocationMap ON CommLocationMap.CommunicationUId   =c.CommunicationUId                                          
                INNER JOIN LocationHierarchy l1 ON l1.LocationUId = CommLocationMap.Location1UId AND l1.RowStatusUId = @ActiveRowStatusUID AND l1.level = 1            
            WHERE CommLocationMap.RowStatusUId = @ActiveRowStatusUID  and l1.clientuid = @clientid                                            
            GROUP BY CommLocationMap.CommunicationUId                                                            
END                
                  
  if @lowestlocation=2                 
Begin                
   insert into #Location1 (CommunicationUId , LowestLocation)                
                
   SELECT CommLocationMap.CommunicationUId, STRING_AGG(CAST(CONCAT(TRIM(l1.Name), '/', TRIM(l2.Name)) as NVARCHAR(MAX)), '|') AS Location2                                              
        FROM #communication c INNER JOIN                
    CommLocationMap     ON CommLocationMap.CommunicationUId   =c.communicationUId                                           
                INNER JOIN LocationHierarchy l2 ON l2.LocationUId = CommLocationMap.Location2UId and l2.Level=2                        
    AND l2.RowStatusUId = @ActiveRowStatusUID      
    and l2.clientuid = @clientid             
              INNER JOIN LocationHierarchy l1 on l1.LocationUId= CommLocationMap.Location1UId                           
     and l2.ParentId = l1.LocationUId and l1.Level=1                        
                 and l1.RowStatusUId = @ActiveRowStatusUID            
                -- l1.Location1UId=l2.Location1UId                                              
            WHERE CommLocationMap.RowStatusUId = @ActiveRowStatusUID and l1.clientuid = @clientid                                            
            GROUP BY CommLocationMap.CommunicationUId                 
                
end                
                
if @lowestlocation =3                
Begin                
     insert into #Location1 (CommunicationUId , LowestLocation)                
                
   SELECT CommLocationMap.CommunicationUId, STRING_AGG(CAST(Concat(TRIM(l1.Name),'/',TRIM(l2.Name),'/',TRIM(l3.Name)) as NVARCHAR(MAX)), '|') AS Location3                                              
                           
      FROM #communication c INNER JOIN                
    CommLocationMap     ON CommLocationMap.CommunicationUId   =c.communicationUId                                                   
                INNER JOIN LocationHierarchy l3 ON l3.LocationUId = CommLocationMap.Location3UId and l3.Level=3 and                                              
                 l3.RowStatusUId = @ActiveRowStatusUID       
                 and l3.clientuid = @clientid           
                INNER JOIN LocationHierarchy l2 ON l2.LocationUId = CommLocationMap.Location2UId                                               
                AND l2.RowStatusUId = @ActiveRowStatusUID            
            and l3.ParentId = l2.LocationUId  and l2.Level =2        
                and l2.clientuid = @clientid                                            
             INNER JOIN LocationHierarchy l1 ON l1.LocationUId = CommLocationMap.Location1UId AND                                              
        l1.RowStatusUId = @ActiveRowStatusUID and l2.ParentID=l1.LocationUId   and  l1.Level=1                                          
  and l1.clientuid = @clientid                                            
            WHERE CommLocationMap.RowStatusUId = @ActiveRowStatusUID            
              
            GROUP BY CommLocationMap.CommunicationUId                  
   end                
    SELECT                                           
           comm.CommunicationUId AS communicationId,                        
   comm.CommunicationId AS 'Communications Id',                      
   'No change' AS 'Action Type',                      
            comm.title, comm.description, comm.status,                                              
            mli.Name as channel,                                              
            STRING_AGG(CAST(mlc.Name as NVARCHAR(MAX)),@Delimiter) as content,                                              
            NULL as level01,                                              
            NULL as level02,                              
            NULL as level03,                                              
   NULL as persona,                                              
            Level4 AS level04,                                              
            workstreams,                                              
            ISNULL(FORMAT(comm.startDate, 'MM/dd/yyyy'), '') AS startdate,                                                  
            ISNULL(FORMAT(comm.endDate, 'MM/dd/yyyy'), '') AS enddate,                                              
            comm.priority,                            
    lowestlocation,                        
                                                 
                                            
            ChangeImpacts AS changeImpacts,                                              
            comm.frequency,                                              
            TRIM(REPLACE(comm.Owner, CHAR(13) + CHAR(10), '')) AS owner,                                              
            TRIM(REPLACE(comm.approver, CHAR(13) + CHAR(10), '')) AS approver,                                              
            TRIM(REPLACE(comm.sender, CHAR(13) + CHAR(10), '')) AS sender,                                              
            comm.legalContact, comm.internalOrExternal,                                              
            REPLACE(TRIM(REPLACE([dbo].[fn_DistinctWords](Languages), CHAR(13) + CHAR(10), '')), '|', @Delimiter) AS languages,                                              
            comm.contentSources, comm.engagementLevel                                              
        FROM  Communication Comm inner join                
  #communication comm1 on comm1.CommunicationUId =comm.CommunicationUId                                              
                                              
            -- --Channel                                                            
            INNER JOIN MasterListItem mli ON mli.MasterListItemUId = comm.ChannelUId AND mli.RowStatusUId = @ActiveRowStatusUID            
                                              
            ----Content Type                                                            
            INNER JOIN CommContentTypeMap cctm ON cctm.CommunicationUId = comm.CommunicationUId AND cctm.RowStatusUId =@ActiveRowStatusUID        
            INNER JOIN MasterListItem mlc ON mlc.MasterListItemUId = cctm.ContentTypeUId AND mlc.RowStatusUId = @ActiveRowStatusUID            
                                              
            --Level04                                                            
            INNER JOIN #CommLevel04Map AS cl4m ON cl4m.CommunicationUId = comm.CommunicationUId                                          
                                              
            --ChangeImpacts                                                            
            LEFT OUTER JOIN #CommCIMap AS ccim ON ccim.CommunicationUId = comm.CommunicationUId                                              
                                              
            --Workstream                
            LEFT OUTER JOIN #CommWorkstreamMap AS cwm ON cwm.CommunicationUId = comm.CommunicationUId                                              
                                              
            --Language                                                            
            LEFT OUTER JOIN (SELECT CommunicationUId, STRING_AGG(CAST(clangm.LanguageName as NVARCHAR(MAX)), '|') AS Languages                                              
            FROM CommLanguageMap                                              
                INNER JOIN ClientLanguageMap AS clangm ON clangm.ClientLanguageMapUId = CommLanguageMap.ClientLanguageMapUId and clangm.RowStatusUId = @ActiveRowStatusUID            
            WHERE CommLanguageMap.RowStatusUId = @ActiveRowStatusUID            
            GROUP BY CommunicationUId                                                              
      ) AS clm ON clm.CommunicationUId = comm.CommunicationUId                                              
                                              
            --Location1                                               
            LEFT OUTER JOIN #Location1 AS cll1 ON cll1.CommunicationUId = comm.CommunicationUId                                              
                                              
                                GROUP BY                                                              
        comm.CommunicationUId, comm.CommunicationId, comm.Title, comm.Description, comm.Status,                                                              
        mli.Name, comm.StartDate, comm.EndDate, comm.Priority, comm.Frequency, comm.Owner,                                                              
 comm.Approver, comm.Sender, comm.LegalContact,                                                              
        comm.InternalOrExternal, comm.ContentSources, comm.EngagementLevel,                                                            
     Level4,ChangeImpacts, Workstreams, Languages,LowestLocation,                                                  
     comm.ProjectUId, comm1.Name                                              
                      
  if @lowestlocation=1   
  Begin  
          
       SELECT                            
    Distinct    
 comm.CommunicationUID,                            
                               
        --    L4.Level04Id AS shg,                            
                                   
    ISNULL(l1.LocationId, '') AS LocationUId                         
         FROM #communication comm                         
  inner join CommLocationMap commmap on comm.CommunicationUID = commmap.CommunicationUID   AND commmap.RowStatusUId = @ActiveRowStatusUID                       
-- inner join Level04 L4 on L4.Level04UID =  commmap.Level04UId and  L4.RowStatusUId = @ActiveRowStatusUID     
 inner join LocationHierarchy l1 ON l1.LocationUId = commmap.Location1UId AND l1.RowStatusUId = @ActiveRowStatusUID        
  and l1.clientuid = @clientid and l1.level=1                     
     -- Drop temp tables                  
       End                             
               
  
      if @lowestlocation=2  
  Begin  
          
       SELECT                            
    Distinct    
 comm.CommunicationUID,                            
                               
        --    L4.Level04Id AS shg,                            
                                   
      ISNULL(l2.LocationId, '') AS LocationUId                         
        FROM #communication comm                         
  inner join CommLocationMap commmap on comm.CommunicationUID = commmap.CommunicationUID   AND commmap.RowStatusUId = @ActiveRowStatusUID                       
-- inner join Level04 L4 on L4.Level04UID =  commmap.Level04UId and  L4.RowStatusUId = @ActiveRowStatusUID     
 inner join LocationHierarchy l1 ON l1.LocationUId = commmap.Location1UId AND l1.RowStatusUId = @ActiveRowStatusUID        
  and l1.clientuid = @clientid and l1.level=1                     
  inner join LocationHierarchy l2 ON l2.LocationUId = commmap.Location2UId AND l2.RowStatusUId = @ActiveRowStatusUID       
  and l2.clientuid = @clientid and l2.level=2                 
    -- Drop temp tables                  
       End                             
               
  
  
      if @lowestlocation=3   
  Begin  
          
       SELECT                            
    Distinct    
 comm.CommunicationUID,                            
                               
        --    L4.Level04Id AS shg,                            
                                   
      ISNULL(l3.LocationId, '') AS LocationUId                          
        FROM #communication comm                         
  inner join CommLocationMap commmap on comm.CommunicationUID = commmap.CommunicationUID   AND commmap.RowStatusUId = @ActiveRowStatusUID                       
-- inner join Level04 L4 on L4.Level04UID =  commmap.Level04UId and  L4.RowStatusUId = @ActiveRowStatusUID     
 inner join LocationHierarchy l1 ON l1.LocationUId = commmap.Location1UId AND l1.RowStatusUId = @ActiveRowStatusUID        
  and l1.clientuid = @clientid and l1.level=1                     
  inner join LocationHierarchy l2 ON l2.LocationUId = commmap.Location2UId AND l2.RowStatusUId = @ActiveRowStatusUID       
  and l2.clientuid = @clientid and l2.level=2                 
  inner join LocationHierarchy l3 ON l3.LocationUId = commmap.Location3UId AND l3.RowStatusUId = @ActiveRowStatusUID        
  and l3.clientuid = @clientid and l3.level=3                                             
    -- Drop temp tables                  
       End                             
               
Drop Table #communication;          
Drop table #CommLevel04Map;          
Drop table #Location1;          
Drop table #CommCIMap;          
Drop table #CommWorkstreamMap;          
          
   COMMIT TRANSACTION;                                                             
                                                            
    END TRY                                                              
    BEGIN CATCH                                                              
        ROLLBACK TRANSACTION;                                                              
          select error = (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE()))                                
    END CATCH;                                              
END;