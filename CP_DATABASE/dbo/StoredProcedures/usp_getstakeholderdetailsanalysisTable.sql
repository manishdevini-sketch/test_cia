
  /*                  
EXEC dbo.usp_getstakeholderdetailsanalysisTable                                                        
@id=N'3983DCF8-3C9A-4EA6-B08B-5D0FB9102F95',                                               
@level = 'PROGRAM',                                       
@stakeholderIds = '',                                            
@workstreamIds = '',                                            
@location1Ids = '',                                            
@location2Ids = '',                                             
@location3Ids = '',                                            
@bph1Ids = '',                                            
@bph2Ids = '',                                            
@bph3Ids = '',                                            
@restrictedUserUid = NULL,               
@location1IdsFlag = 0,              
@location2IdsFlag = 0,                  
@location3IdsFlag = 0,                  
 @bphFlag  = 0,                    
 @bphQuery = '',                    
 @stakeholderIdsFlag = 0   
                         
 */                  
                  
CREATE PROCEDURE [dbo].[usp_getstakeholderdetailsanalysisTable]                                                            
    @id uniqueidentifier,                                                            
    @level nvarchar(max),                                                            
    @stakeholderIds NVARCHAR(MAX),                                                            
    @workstreamIds NVARCHAR(MAX),                                                            
    @location1Ids NVARCHAR(MAX),                                                            
    @location2Ids NVARCHAR(MAX),                                                            
    @location3Ids NVARCHAR(MAX),                                                            
    @bph1Ids NVARCHAR(MAX),                                                            
    @bph2Ids NVARCHAR(MAX),                                                            
    @bph3Ids NVARCHAR(MAX),                                                                           
 @restrictedUserUid UNIQUEIDENTIFIER = NULL,             
    @RowstatusUId NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000',                    
  @location1IdsFlag BIT,                    
    @location2IdsFlag BIT,                            
    @location3IdsFlag BIT,                          
 @bphFlag  BIT,                          
 @bphQuery NVARCHAR(MAX),                          
 @stakeholderIdsFlag BIT,                      
  @projectStatus NVARCHAR(MAX) ='PROJECT',                       
   @programStatus NVARCHAR(MAX) ='PROGRAM'          
AS                          
BEGIN                                                                                                         
    DECLARE @conditions NVARCHAR(MAX); 
	
    SET NOCOUNT ON;                                                                                                        
    BEGIN TRY                                                                                                                                  
BEGIN TRANSACTION;        

declare @clientuid nvarchar(max)=
(select distinct pr.ClientUId from program as pr

join project p on

pr.programuid=p.programuid and p.RowStatusUId=@RowstatusUId

where pr.RowStatusUId=@RowstatusUId and ((@level='PROGRAM' and p.ProgramUId=@id)or(@level='PROJECT' and p.projectuid=@id))
 
)
 
                                                                               
        DECLARE @ProjectsWithAccess TABLE (id uniqueidentifier);                                                            
        IF @restrictedUserUid IS NOT NULL                                                            
            BEGIN                                                            
        INSERT INTO @ProjectsWithAccess                                                            
        select a.id                                                            
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a                                                            
    END                                         
                                               
                                    
        select                                   
        l4.Level04UId as stakeholderGroups,                                                            
       l4.Level04Id as level04Id,                                                            
        l4.Name as stakeholderGroupName,                                                            
        pl4.GroupDescription as groupDesc,                                                            
        pl4.MotivationsDesc as motivationsDesc,                                                            
        pl4.ConcernsDesc as concernsDesc,                                                            
        pl4.EstimateNoOfEmployees as numEmployees,                                                            
        pl4.TGPSLink as tgpsLink,                                                            
        pl4.TGPSMapZone as tgpsStatus,                                                            
        pl4.ProjectLevel04MapUId,                                                            
        CASE                                                                          
     WHEN pl4.InfluenceLevel=1 THEN 'Low'                                                                          
     WHEN pl4.InfluenceLevel=2 THEN 'Medium'                                                                          
     WHEN pl4.InfluenceLevel=3 THEN 'High'                                                                          
     WHEN pl4.InfluenceLevel = 0 THEN 'TBD'                                                                          
    END AS influence,                                                            
        CASE                                                                          
     WHEN pl4.Involvement=1 THEN 'Low'                                                                          
     WHEN pl4.Involvement=2 THEN 'Medium'                 
     WHEN pl4.Involvement=3 THEN 'High'                                                                          
     WHEN pl4.Involvement = 0 THEN 'TBD'                                                                          
    END AS involvement ,                                                            
        prj.ProjectUId,                                                    
  prj.Name                                                    
    into #ProjectLevel04                               
 from project prj  join ProjectLevel04Map pl4 on prj.ProjectUId=pl4.ProjectUId  and pl4.RowStatusUId =@RowstatusUId                               
     join Level04 l4  on pl4.Level04UId=l4.Level04UId and prj.RowStatusUId =@RowstatusUId and l4.RowStatusUId = @RowstatusUId                               
                                                             
                                                            
    WHERE ((@Level = @projectStatus AND prj.ProjectUId = @id) OR (@Level = @programStatus AND prj.ProgramUId= @id)   )                                                         
        and l4.RowStatusUId=@RowstatusUId                                                            
     and ((@stakeholderIdsFlag = 1 AND l4.Level04UId IN(select value as Level04UId                                 
        from STRING_SPLIT(@stakeholderIds,',')) OR (@stakeholderIdsFlag = 0)))                                                            
        AND                                                        
        (                                                            
        @restrictedUserUid IS NULL OR                                                            
        (@restrictedUserUid IS NOT NULL AND prj.ProjectUId IN (select id                                                            
       from @ProjectsWithAccess))                                                    
        )                                                             
                         
                       
                        
                                                     
         -------Workstreams-----------------------------------                                    
                                                                
      DECLARE @workstreamFlag BIT;                                         
      DECLARE @workstreamCondition NVARCHAR(MAX);                                                                      
                                               
      if(LEN(@workstreamIds) > 0)                                                           
  BEGIN                                                       
        SET @workstreamFlag = 1                                                                
    END                                                                    
  ELSE                                                                    
   BEGIN                                                                
        SET @workstreamFlag = 0                                                                
    END;                                                                
       with wscte as( select                                                                
        distinct                                                         
plm.stakeholderGroups,  
ciwm.WorkStreamUId  
    from #ProjectLevel04 as plm   
 INNER JOIN cilevel04map as cl4 on cl4.level04uid = plm.stakeholderGroups and cl4.rowstatusuid = @RowstatusUId  
 INNER JOIN CIWorkstreamMap as ciwm on ciwm.ChangeImpactUId = cl4.ChangeImpactUId and ciwm.rowstatusuid = @RowstatusUId  
      WHERE ((@workstreamFlag = 1 AND ciwm.WorkStreamUId IN(select value as ProjectWorkstreamMapUId                                                                
        from STRING_SPLIT(@workstreamIds,',')) OR (@workstreamFlag = 0))))                                                                
                                                                
  select                                                                
        distinct                                 
        plm.stakeholderGroups,                                                                
        (STRING_AGG(JSON_OBJECT('id':wscte.WorkStreamUId ,'name':pws.WorkstreamName),',')) as workstreams                                                  
    into #workstream                                                                
    from #ProjectLevel04 as plm                                                                
  JOIN wscte on wscte.stakeholderGroups =plm.stakeholderGroups                                                                
   INNER JOIN ProjectWorkstreamMap as pws                                                                
        on pws.ProjectWorkstreamMapUId=wscte.WorkStreamUId and                                                                
            pws.RowStatusUId =@RowstatusUId                                                                    
    group by plm.stakeholderGroups                     
        if(LEN(@workstreamIds) > 0)                                                                  
  BEGIN                                                                
        SET @workstreamCondition = ' INNER JOIN #workstream as w on plm.stakeholderGroups=w.stakeholderGroups'                                                                
    END                       
  ELSE                                                                  
  BEGIN                                          
        SET @workstreamCondition = ' LEFT JOIN #workstream as w on plm.stakeholderGroups=w.stakeholderGroups'                                                                
    END                        
                           
        ------------------get communication details--------------------------                                                                
                                                            
                                                            
        select pl4.stakeholderGroups , pl4.ProjectUId ,                                             
        COUNT(DISTINCT(comml4.CommLevel04MapUId)) as stakeholderGroupsNoComms                                                         
    into #communication                                                
    from #ProjectLevel04 pl4                                                            
 left join CommLevel04Map comml4 on comml4.Level04UId=pl4.stakeholderGroups                                                            
            and comml4.RowStatusUId =@RowstatusUId                                                       
        inner join Communication comm on comm.CommunicationUId=comml4.CommunicationUId   and comm.status!='Descoped'                                                         
            and pl4.ProjectUId=comm.ProjectUId                                                            
            and comm.RowStatusUId =@RowstatusUId                                                           
    group by pl4.stakeholderGroups,pl4.ProjectUId        
                  
                  
    
              ------------------------------------- location 3 ---------------------------------------    
    
 SELECT              
    l04map.projectlevel04mapuid ,          
 (STRING_AGG(JSON_OBJECT('id': loc3.LocationUId ,'name':  loc3.Name) ,',')) location3           
   INTO #location3  -- Creates a temporary table named #location3          
  FROM             
    Program AS pr                
INNER JOIN           
    Project AS prj                  
    ON pr.programuid = prj.programuid                      
    AND pr.rowstatusuid = @RowstatusUId                  
INNER JOIN           
    projectlevel04map pmap                      
    ON prj.ProjectUId = pmap.ProjectUId                      
    AND prj.RowStatusUId = @RowstatusUId                  
INNER JOIN           
    Level04LocationHierarchyMap l04map                      
    ON l04map.projectlevel04mapuid = pmap.projectlevel04mapuid                      
    AND l04map.rowstatusuid = @RowstatusUId                  
 JOIN           
    LocationHierarchy loc3                     
    ON loc3.locationUid = l04map.locationUid                      
    AND loc3.rowstatusuid = @RowstatusUId and  loc3.Level = 3          
              left JOIN           
    LocationHierarchy loc2                     
    ON loc2.locationUid = loc3.parentid                      
    AND loc2.rowstatusuid = @RowstatusUId and  loc2.Level = 2      
              left JOIN           
    LocationHierarchy loc1                     
    ON loc1.locationUid = loc2.parentid                      
    AND loc1.rowstatusuid = @RowstatusUId and  loc1.Level = 1      
WHERE           
    pmap.rowstatusuid = @RowstatusUId             
    AND ((prj.projectuid = @id)           
    OR (pr.ProgramUId = @id))            
   group by l04map.ProjectLevel04MapUId           
    
          
   -------------------------------  get location2 details ---------------------------           
 SELECT              
    l04map.projectlevel04mapuid ,          
 (STRING_AGG(JSON_OBJECT('id': loc2.LocationUId ,'name':  loc2.Name) ,',')) location2           
   INTO #location2           
   FROM             
    Program AS pr                
INNER JOIN           
    Project AS prj                  
    ON pr.programuid = prj.programuid                      
    AND pr.rowstatusuid = @RowstatusUId                 
INNER JOIN           
    projectlevel04map pmap                      
    ON prj.ProjectUId = pmap.ProjectUId                      
  AND prj.RowStatusUId = @RowstatusUId                   
INNER JOIN           
    Level04LocationHierarchyMap l04map                      
    ON l04map.projectlevel04mapuid = pmap.projectlevel04mapuid                      
    AND l04map.rowstatusuid = @RowstatusUId                     
LEFT JOIN            
    LocationHierarchy loc3                     
    ON loc3.locationUid = l04map.locationUid                       
    AND loc3.rowstatusuid = @RowstatusUId    and loc3.Level = 3     
LEFT JOIN           
    LocationHierarchy loc2                      
    ON (loc2.locationUid =  CASE     
                            WHEN loc3.parentid IS NOT NULL THEN   loc3.parentid    
                            ELSE  l04map.locationUid     
                          END)    
    AND loc2.rowstatusuid = @RowstatusUId   and loc2.Level = 2       
   LEFT JOIN           
    LocationHierarchy loc1                      
    ON loc1.locationUid = loc2.parentid                       
    AND loc1.rowstatusuid = @RowstatusUId  and loc1.Level = 1                      
WHERE           
    pmap.rowstatusuid = @RowstatusUId            
    AND ((prj.projectuid = @id)           
    OR (pr.ProgramUId = @id))           
   group by l04map.ProjectLevel04MapUId           
    
    
    
   ---------------------------------  get location1 details ---------------------------      
     
         SELECT              
    l04map.projectlevel04mapuid ,          
 (STRING_AGG(JSON_OBJECT('id': loc1.LocationUId ,'name':  loc1.Name) ,',')) location1           
   INTO #location1           
   FROM             
    Program AS pr                
INNER JOIN           
    Project AS prj                  
    ON pr.programuid = prj.programuid                      
    AND pr.rowstatusuid = @RowstatusUId                  
INNER JOIN           
    projectlevel04map pmap                      
    ON prj.ProjectUId = pmap.ProjectUId                      
    AND prj.RowStatusUId = @RowstatusUId                   
INNER JOIN           
    Level04LocationHierarchyMap l04map                      
    ON l04map.projectlevel04mapuid = pmap.projectlevel04mapuid                      
    AND l04map.rowstatusuid = @RowstatusUId                      
LEFT JOIN            
    LocationHierarchy loc3                     
    ON loc3.locationUid = l04map.locationUid                       
    AND loc3.rowstatusuid = @RowstatusUId     and loc3.Level = 3     
LEFT JOIN           
    LocationHierarchy loc2                      
    ON (loc2.locationUid =  CASE     
                            WHEN loc3.parentid IS NOT NULL THEN   loc3.parentid    
 ELSE  l04map.locationUid     
                          END)    
    AND loc2.rowstatusuid = @RowstatusUId   and loc2.Level = 2       
   LEFT JOIN           
    LocationHierarchy loc1                      
    ON (loc1.locationUid =    CASE     
                            WHEN loc2.parentid IS NOT NULL THEN   loc2.parentid    
                            ELSE  l04map.locationUid     
                          END)                           
    AND loc1.rowstatusuid = @RowstatusUId   and loc1.Level = 1       
 WHERE           
    pmap.rowstatusuid = @RowstatusUId            
    AND ((prj.projectuid = @id)           
    OR (pr.ProgramUId = @id))            
GROUP BY     
    l04map.ProjectLevel04MapUId    
                  
                                                            
------------ get persona details ---------------------                                                                                                
        select                                                            
        distinct                                                            
        PM.stakeholderGroups ,                                                            
        (STRING_AGG(JSON_OBJECT('id': LM.Level04PersonaMapUId ,'name':LM.PersonaName),',')) personas                                                            
    into #persona      
    from                                                            
        #ProjectLevel04 PM                                                            
        join Level04PersonaMap LM on Lm.ProjectLevel04MapUId = PM.ProjectLevel04MapUId                                                            
            and                                                            
            LM.RowStatusUId =@RowstatusUId                                                            
    group by  PM.stakeholderGroups                                                                                           
                                                            
        ----------get organisation details----------------------                                                                    
                                                            
      select                                                            
        distinct                                                            
        pm.stakeholderGroups,                                                            
        [dbo].[fn_DistinctWords_pipe_out_comma](STRING_AGG(JSON_OBJECT('id':ld.LevelUId ,'name':ld.Name),'|')) as organizations                                                            
              into #organization                                            
    from #ProjectLevel04 pm                                           
        INNER JOIN Level04Level03Map as l4l3 on pm.stakeholderGroups=l4l3.Level04UId                                            
            and l4l3.RowstatusUId=@RowstatusUId                                            
        INNER JOIN LevelHierarchy as lv on lv.LevelUId=l4l3.Level03UId and                                          
            lv.RowstatusUId=@RowstatusUId  and lv.Level=3   
			and lv.ClientUId=@clientuid
        INNER JOIN LevelHierarchy AS lc ON lc.LevelUId=lv.parentid AND                                      
            lv.RowstatusUId=@RowstatusUId  and lc.Level=2    
			and lc.ClientUId=@clientuid
     INNER JOIN LevelHierarchy AS ld ON ld.LevelUId=lc.parentid AND                                      
            ld.RowstatusUId=@RowstatusUId and ld.Level=1
			and ld.ClientUId=@clientuid
    group by pm.stakeholderGroups                                            
          
        ---- get sub bussiness details ------------------------------------                                                                    
                                                            
        select                                                            
        distinct                                                            
        pm.stakeholderGroups,     
        [dbo].[fn_DistinctWords_pipe_out_comma](STRING_AGG(JSON_OBJECT('id':lv.LevelUId ,'name':lv.Name),'|')) as subBusinessAreas                               
         into #subbussinessarea                                            
    from #ProjectLevel04 pm                                            
        INNER JOIN Level04Level03Map as l4l3 on pm.stakeholderGroups=l4l3.Level04UId                                            
            and l4l3.RowstatusUId=@RowstatusUId                                            
        INNER JOIN LevelHierarchy AS lv ON lv.LevelUId=l4l3.Level03UId AND                                      
            lv.RowstatusUId=@RowstatusUId   
			and lv.Level=3    
			and lv.ClientUId=@clientuid
    group by pm.stakeholderGroups            
                                                                                                           
        ------------ get bussiness details -----------------------------------                                                                
        select                                                            
        distinct                                                            
        pm.stakeholderGroups,                                                            
       [dbo].[fn_DistinctWords_pipe_out_comma](STRING_AGG(JSON_OBJECT('id':lc.LevelUId ,'name':lc.Name),'|')) as businessAreas                                                            
           into #business                
    from #ProjectLevel04 pm                                            
        INNER JOIN Level04Level03Map as l4l3 on pm.stakeholderGroups=l4l3.Level04UId                                            
            and l4l3.RowstatusUId=@RowstatusUId                                            
        INNER JOIN LevelHierarchy AS lv ON lv.LevelUId=l4l3.Level03UId AND                                      
            lv.RowstatusUId=@RowstatusUId   
			and lv.Level=3    
			and lv.ClientUId=@clientuid
  INNER JOIN LevelHierarchy AS lc ON lc.LevelUId=lv.parentid AND                                      
            lv.RowstatusUId=@RowstatusUId   
			and lc.Level=2   
			and lc.ClientUId=@clientuid
    group by pm.stakeholderGroups            
                           
                                                            
          ------------------- get columns details data UserTablePreferences -----------             
              
          
        DECLARE @location1IdsCondition NVARCHAR(MAX)                                                            
        DECLARE @location2IdsCondition NVARCHAR(MAX)                                                            
        DECLARE @location3IdsCondition NVARCHAR(MAX)                                           
        DECLARE @cicondition NVARCHAR(MAX)                                 
                                  
                    
        if(LEN(@location1Ids) > 0)                                                                
  BEGIN                                                    
        SET @location1IdsCondition = ' INNER JOIN  #location1 as t on plm.ProjectLevel04MapUId = t.ProjectLevel04MapUId'                                                          
    END                                                                
  ELSE                                                                
   BEGIN                                                            
        SET @location1IdsCondition = ' LEFT JOIN  #location1 as t on plm.ProjectLevel04MapUId = t.ProjectLevel04MapUId'                                                            
    END                                                            
                                                            
        if(LEN(@location2Ids) > 0)                 
  BEGIN                                                      
        SET @location2IdsCondition = ' INNER JOIN  #location2 as t1 on plm.ProjectLevel04MapUId = t1.ProjectLevel04MapUId'                                                            
    END                                                                
  ELSE                         
   BEGIN                                                            
     SET @location2IdsCondition = ' LEFT JOIN  #location2 as t1 on plm.ProjectLevel04MapUId = t1.ProjectLevel04MapUId'                                                            
    END                                                            
        if(LEN(@location3Ids) > 0)                                       
  BEGIN                                                            
        SET @location3IdsCondition = ' INNER JOIN  #location3 as t2 on plm.ProjectLevel04MapUId = t2.ProjectLevel04MapUId'                                                            
    END                                                                
  ELSE                            
   BEGIN                                                            
        SET @location3IdsCondition = ' LEFT JOIN  #location3 as t2 on plm.ProjectLevel04MapUId = t2.ProjectLevel04MapUId'                                                            
    END                                                            
                                                            
        IF(LEN(@bph1Ids)>0 OR LEN(@bph2Ids)>0 OR LEN(@bph3Ids)>0)                                                                  
  BEGIN                                         
        SET @cicondition = ' INNER JOIN  #changeimpact as c on c.stakeholderGroups=plm.stakeholderGroups and c.ProjectUId=plm.ProjectUId                                                      
 inner join cilevel04map cil04 on cil04.level04uid=c.stakeholdergroups                                                      
  inner join changeimpact ci1 on ci1.changeimpactuid=cil04.changeimpactuid                                                      
  inner join CIBPHMap BPH on ci1.ChangeImpactUId=BPH.ChangeImpactUId  and BPH.rowstatusuid=''00100000-0000-0000-0000-000000000000''                                                       
  and  BPH.BusinessProcessHierarchyUId in (select value as BusinessProcessHierarchyUId                                                 
        from STRING_SPLIT('''+@bphQuery+''','',''))                                                      
  '                                                            
    END                                                                
  ELSE                                                                
   BEGIN                                                            
        SET @cicondition = ' LEFT JOIN #changeimpact as c on c.stakeholderGroups=plm.stakeholderGroups and c.ProjectUId=plm.ProjectUId'                                                            
    END                                                            
                                              
                                                            
        DECLARE @mainQuery NVARCHAR(MAX);                                                            
        DECLARE @noFilterCondition NVARCHAR(MAX);                                                            
        set @noFilterCondition = '                                                              
Left join #communication as comm on plm.stakeholderGroups=comm.stakeholderGroups and comm.ProjectUId=plm.ProjectUId                                                              
left join #persona ps on ps.stakeholderGroups = plm.stakeholderGroups                                                              
 join  #organization  o on o.stakeholderGroups = plm.stakeholderGroups                                                                   
 join  #subbussinessarea  s on  s.stakeholderGroups = plm.stakeholderGroups                                                                 
 join  #business  b on  b.stakeholderGroups = plm.stakeholderGroups                                            
'          
                                      
                                                          
        select pl4.stakeholderGroups , pl4.ProjectUId ,                                    
        COUNT(DISTINCT(cil4.CILevel04MapUId)) as noOfCILinked,                                                  
        SUM(CAST(ci.[People] AS FLOAT)) AS ciScorePeople,                                                            
        SUM(CAST(ci.[Technology] AS FLOAT)) AS ciScoreTech,                                                            
        SUM(CAST(ci.[Process] AS FLOAT)) AS ciScoreProcess                                                               
    into #changeimpact                                                            
    from #ProjectLevel04 pl4                        
        left join CILevel04Map cil4 on cil4.level04UId=pl4.stakeholderGroups                                                            
            and cil4.RowStatusUId =@RowstatusUId                                             
        inner join ChangeImpact ci on ci.ChangeImpactUId=cil4.ChangeImpactUId                                                             
            and pl4.ProjectUId=ci.ProjectUId                                                            
            and ci.RowStatusUId =@RowstatusUId                                                            
                              
    WHERE ( @level = @projectStatus                                                        
        AND ci.ProjectUId = @id  ) or ( @level = @programStatus                                                        
     AND ci.ProjectUId in (select Projectuid from project where                                                       
  programuid= @id and RowStatusUId =@RowstatusUId ))                                                       
    group by pl4.stakeholderGroups,pl4.ProjectUId                                            
                                                    
        set @mainQuery ='select                                                                       
 plm.stakeholderGroups,                                                              
 plm.Level04Id,                                                          
 plm.stakeholderGroupName,                                                              
 plm.groupDesc,                                                                      
 plm.concernsDesc,                                                                      
 plm.motivationsDesc,                                                                      
 plm.tgpsLink,                                                     
 plm.tgpsStatus,                                                                      
 plm.influence,                                                                   
 plm.numEmployees,                                                                  
 plm.involvement,                                                                      
 ''[''+w.workstreams+'']'' as workstreams,                                                                                           
 c.noOfCILinked,                                         
 c.ciScorePeople,                                        
 c.ciScoreTech,                                        
 c.ciScoreProcess,                                                               
 comm.stakeholderGroupsNoComms,                                                              
 ''[''+ps.personas+'']'' as personas,                                                              
 ''[''+t.location1+'']'' as location1,                                                                    
 ''[''+t1.location2+'']'' as location2,                                          
''[''+t2.location3+'']'' as location3,                                                             
''[''+o.organizations+'']'' as organizations,                                                              
''[''+s.subBusinessAreas+'']'' as subBusinessAreas,                                                       
''[''+b.businessAreas+'']'' as businessAreas,                                                    
plm.projectUId,                                                    
plm.name as projectName                            
                                                
 from                                                     
 #ProjectLevel04 as plm     '                                  
                                       
                                                            
        DECLARE @finalQuery NVARCHAR(MAX)                                                            
        DECLARE @groupby NVARCHAR(MAX)                                                            
        DECLARE @orderby NVARCHAR(MAX)                                                            
                                                                           
                                                                 
        set @groupby = '                                                              
  group by                                                             
 plm.stakeholderGroups,                                                               
 plm.Level04Id,                                                     
 plm.stakeholderGroupName,                                                                      
 plm.groupDesc,                                                          
 plm.concernsDesc,                                                                      
 plm.motivationsDesc,                                                                      
 plm.tgpsLink,                                                                 
 plm.tgpsStatus,                                                            
 plm.influence,                                                                
 plm.involvement,                                                              
 plm.numEmployees,                                                              
 comm.stakeholderGroupsNoComms,                                                              
 w.workstreams,                                                              
 ps.personas,                                                              
 t.location1,                                                                    
 t1.location2,                                                                    
 t2.location3,                                              
 o.organizations,                                                              
 s.subBusinessAreas,                                                                    
 b.businessAreas,                                                                                           
 c.noOfCILinked ,                                                    
 plm.projectUId,                                                    
 plm.name,                                         
 c.ciScorePeople,                                        
 c.ciScoreTech,                                        
 c.ciScoreProcess               '                                                          
        SET @orderby ='order by plm.Level04Id desc  '             
          
             set @finalQuery = @mainQuery + @noFilterCondition + @workstreamCondition +@location1IdsCondition          
    +@location2IdsCondition+@location3IdsCondition +@cicondition + @groupby + @orderby           
                                                          
          
      print @finalQuery;           
  Execute sp_executesql @finalQuery;           
                                          
        drop table #workstream                                                                                                                
        drop table #location1                                                            
        drop table #location2                                                            
        drop table #location3                                                            
        drop table #persona                                                            
        drop table #organization                                                            
        drop table #changeimpact                                                            
        drop table #subbussinessarea                                                        
        drop table #business                                                            
        drop table #communication                                                                                       
        COMMIT TRANSACTION;                                                                    
    END TRY                                                                        
    BEGIN CATCH                                                        ROLLBACK TRANSACTION;                                                                        
                                                                               
                   SELECT 'Error occured in retrieving data! ' + ERROR_MESSAGE() + CAST(ERROR_LINE() AS VARCHAR(50)) AS OutputMessage,                               
            0 AS OutputCode                                                            
                                   
    END CATCH;          
END;