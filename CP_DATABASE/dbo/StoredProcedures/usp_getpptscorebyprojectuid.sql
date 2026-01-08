
/*        
Procedure:          [usp_getpptscorebyprojectuid]        
Create Date:        2024-10-25        
Author:             Nidhi Jawa       
Description:        This SP will get ppt score for projectuid       
Call by:            Repo - [CP_StakeHolder]     


EXEC usp_getpptscorebyprojectuid 
@projectIds="7D9648AB-1057-4677-B667-A10B66C951EC" ,
@workstreams='',
@stakeholders= '',
 @orgUIds = '',  
 @baUIds  = '',  
 @sbaUIds = '', 
@location1 =''  ,
@location2 ='' ,
@location3='',
@bph1='' ,
@bph2='' ,
@bph3='' 
  
****************************************************************************************************   
SUMMARY OF CHANGES   
Date(yyyy-mm-dd)    Author              Comments   
------------------- ------------------- ------------------------------------------------------------   
2024-10-25         NIDHI JAWA           BUG : 26835,26840   
2024-10-29         Amiel Romeo          BUG : 26977  
**************************************************************************************************  
*/  
  
Create procedure [dbo].[usp_getpptscorebyprojectuid]  
    @projectIds nvarchar(max),  
    @workstreams nvarchar(max),  
    @stakeholders nvarchar(max),  
 @orgUIds NVARCHAR(MAX),  
 @baUIds NVARCHAR(MAX),  
 @sbaUIds NVARCHAR(MAX),  
    @location1 nvarchar(max),  
    @location2 nvarchar(max),  
    @location3 nvarchar(max),  
    @bph1 nvarchar(max),  
    @bph2 nvarchar(max),  
    @bph3 nvarchar(max),  
    @restrictedUserUid UNIQUEIDENTIFIER = NULL  
as  
begin  
  
    CREATE TABLE #ProjectsWithAccess ([id] uniqueidentifier);  
    IF @restrictedUserUid IS NOT NULL  
    BEGIN  
        INSERT INTO #ProjectsWithAccess  
        select a.id  
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a  
    END  
  
    declare @sqlQuery as nvarchar(max)  
    declare @conditionQuery as nvarchar(MAX)  
    declare @groupByQuery as nvarchar(MAX)  
    declare @val as nvarchar(250)  
    DECLARE @outerSQL AS NVARCHAR(MAX)  
 DECLARE @orglevelConditions NVARCHAR(MAX) = '';  
 DECLARE @locationConditions NVARCHAR(MAX) = '';  
  
  
    set @sqlQuery  
        = 'SELECT     
    DISTINCT cism.Level04UId as stakeholderID,            
          shg.Name as stakeholderGroupName,             
          tb.personaGroup, tb.personaIds,        
           ci.ChangeImpactUId,        
          ci.People,    
          ci.Technology,            
          ci.Process           
          FROM [dbo].[ChangeImpact] as ci            
          INNER JOIN [dbo].[CILevel04Map] as cism on ci.ChangeImpactUId = cism.ChangeImpactUId and cism.[RowStatusUId] = ''00100000-0000-0000-0000-000000000000''           
          INNER JOIN [dbo].[Level04] as shg on cism.Level04UId = shg.Level04UId and shg.[RowStatusUId] = ''00100000-0000-0000-0000-000000000000''           
      INNER JOIN [dbo].[ProjectLevel04Map] as plm on plm.Level04UId = shg.Level04UId  and plm.[RowStatusUId] = ''00100000-0000-0000-0000-000000000000''        
    inner join level04level03map l4l3 on l4l3.level04uid = plm.level04uid AND l4l3.[RowStatusUId] = ''00100000-0000-0000-0000-000000000000''   
 inner join LevelHierarchy l3 on l3.LevelUId = l4l3.level03uid  AND l3.[RowStatusUId] = ''00100000-0000-0000-0000-000000000000''      
    inner join LevelHierarchy l2 on l3.ParentId = l2.leveluid AND l2.[RowStatusUId] = ''00100000-0000-0000-0000-000000000000''      
    inner join LevelHierarchy l1 on l1.LevelUId = l2.LevelUId AND l1.[RowStatusUId] = ''00100000-0000-0000-0000-000000000000''        
    LEFT OUTER JOIN (SELECT ProjectLevel04MapUId, STRING_AGG(PersonaName, '','') AS personaGroup,        
 STRING_AGG(cast(Level04PersonaMapUId as nvarchar(max)), '','') AS personaIds             
    FROM Level04PersonaMap where [RowStatusUId] = ''00100000-0000-0000-0000-000000000000''        
 GROUP BY ProjectLevel04MapUId) tb on tb.ProjectLevel04MapUId = plm.ProjectLevel04MapUId'             
    set @conditionQuery  
        = ' where ci.ProjectUId in         
(select TRY_CAST(value AS uniqueidentifier) from STRING_SPLIT(''' + @projectIds  
          + ''', '','')        
where TRY_CAST(value AS uniqueidentifier) is not null) AND ci.[RowStatusUId] = ''00100000-0000-0000-0000-000000000000'' and plm.projectUId = ci.ProjectUId '  
    set @groupByQuery  
        = ' GROUP BY cism.Level04UId, shg.Name, tb.personaIds, tb.personaGroup , ci.ChangeImpactUId,    
   ci.people,    
   ci.process,    
   ci.Technology '  
    if (LEN(@workstreams) > 0)  
    begin  
        set @sqlQuery  
            = @sqlQuery  
              + ' INNER JOIN [dbo].[CIWorkstreamMap]            
  as ciwsm on ciwsm.ChangeImpactUId=ci.ChangeImpactUId'  
        set @conditionQuery  
            = @conditionQuery + ' and ciwsm.WorkstreamUId IN (select * from STRING_SPLIT(''' + @workstreams  
              + ''', '','')) AND ciwsm.[RowStatusUId] = ''00100000-0000-0000-0000-000000000000'' '  
    end  
  
  IF LEN(@stakeholders) > 0  
            BEGIN  
                SET @orglevelConditions += N' cism.Level04UId in (select * from STRING_SPLIT(''' + @stakeholders + ''', '',''))'  
            END  
  
 IF LEN(@orgUIds) > 0  
    BEGIN  
        IF (LEN(@stakeholders) > 0)   
            SET @orglevelConditions += ' OR'  
        SET @orglevelConditions +=N' l1.level01uid in (select * from STRING_SPLIT(''' + @orgUIds + ''', '',''))'  
    END  
  
    IF LEN(@baUIds) > 0  
    BEGIN  
        IF ((LEN(@orgUIds) > 0) OR (LEN(@stakeholders) > 0))  
            SET @orglevelConditions += ' OR'  
        SET @orglevelConditions += N' l2.level02uid in (select * from STRING_SPLIT(''' + @baUIds + ''', '',''))'  
    END  
  
    IF LEN(@sbaUIds) > 0  
    BEGIN  
        IF ((LEN(@orgUIds) > 0) OR (LEN(@baUIds) > 0) OR (LEN(@stakeholders) > 0))   
            SET @orglevelConditions += ' OR'  
        SET @orglevelConditions += N' l3.level03uid in (select * from STRING_SPLIT(''' + @sbaUIds + ''', '',''))'  
    END  
  
    if (LEN(@location1) > 0 OR LEN(@location2) > 0 OR LEN(@location3) > 0)  
    begin         
        set @sqlQuery  
            = @sqlQuery  
              + ' INNER JOIN Level04LocationMap slm ON slm.ProjectLevel04MapUId = plm.ProjectLevel04MapUId and slm.[RowStatusUId] = ''00100000-0000-0000-0000-000000000000'' '           
          
  IF (LEN(@location1) > 0)  
            BEGIN  
                 SET  @locationConditions += N'  slm.Location1UID in (select * from STRING_SPLIT(''' + @location1+ ''', '',''))'  
            END  
  
            IF (LEN(@location2) > 0)  
            BEGIN  
    IF (LEN(@location1) > 0)   
     SET @locationConditions += ' OR'  
              SET @locationConditions += N' slm.Location2UID in (select * from STRING_SPLIT(''' + @location2+ ''', '',''))'  
            END  
  
            IF (LEN(@location3) > 0)  
            BEGIN  
    IF ((LEN(@location1) > 0) OR (LEN(@location2) > 0))   
     SET @locationConditions += ' OR'  
               SET @locationConditions += N' slm.Location3UID in (select * from STRING_SPLIT(''' + @location3+ ''', '','')) ';  
            END  
  
    END  
    IF (LEN(@BPH1) > 0 OR LEN(@BPH2) > 0 OR LEN(@BPH3) > 0)  
    BEGIN  
        SET @sqlQuery += N' INNER JOIN CIBPHMap BPH on ci.ChangeImpactUId=BPH.ChangeImpactUId and BPH.RowStatusUId= ''00100000-0000-0000-0000-000000000000'''  
        Declare @BHPQuery NVARCHAR(MAX)  
        IF (LEN(@bph1) > 0)  
            set @BHPQuery = @bph1  
        IF (LEN(@bph2) > 0 and LEN(@bph1) = 0)  
            SET @BHPQuery = @bph2  
        ELSE IF (LEN(@BPH2) > 0)  
            set @BHPQuery = @BHPQuery + ',' + @bph2  
        IF (LEN(@bph3) > 0 and LEN(@bph1) = 0 and LEN(@bph1) = 0)  
            set @BHPQuery = @bph3  
        ELSE IF (LEN(@bph3) > 0)  
            set @BHPQuery = @BHPQuery + ',' + @bph3  
        SET @conditionQuery += N'AND BPH.BusinessProcessHierarchyUId in (select * from STRING_SPLIT(''' + @BHPQuery  
                               + ''', '',''))'  
  
    END  
    
  
    IF @restrictedUserUid IS NOT NULL  
    BEGIN  
        SET @conditionQuery += ' AND ci.ProjectUId IN (select id        
    from #ProjectsWithAccess) '  
    END  
  
 SET @sqlQuery += ' ' + @conditionQuery  
     
   IF ((LEN(@location1) > 0)  OR (LEN(@location2) > 0) OR (LEN(@location3) > 0)) BEGIN  
        SET @sqlQuery += ' AND  ( '+ @locationConditions + ' ) '   
   END   
  
   IF ((LEN(@orgUIds) > 0)  OR (LEN(@baUIds) > 0) OR (LEN(@sbaUIds) > 0) OR (LEN(@stakeholders) > 0)) BEGIN  
   SET @sqlQuery += ' AND  ( '+ @orglevelConditions + ' ) '  
   END  
  
    set @sqlQuery +=  ' ' + @groupByQuery  
  
    SET @outerSQL  
        = 'SELECT distinct tb2.stakeholderID,             
          tb2.stakeholderGroupName,             
          tb2.personaGroup, tb2.personaIds,        
          string_agg(cast(tb2.ChangeImpactUId as nvarchar(max)), '','') as change_impact_id,            
          ROUND(AVG(CAST(ISNULL(tb2.People, 0) AS FLOAT)), 2) AS peopleAvg,            
          ROUND(AVG(CAST(ISNULL(tb2.Technology, 0) AS FLOAT)), 2) AS techAvg,            
          ROUND(AVG(CAST(ISNULL(tb2.Process, 0) AS FLOAT)), 2) AS processAvg  FROM ('  
  
    DECLARE @finalQuery as NVARCHAR(MAX)  
  
    SET @finalQuery  
        = @outerSQL + @sqlQuery  
          + ' ) tb2    
  GROUP BY stakeholderID,    
         stakeholderGroupName,    
         personaIds,    
         personaGroup'  
    print @finalQuery  
    execute sp_executesql @finalQuery,  
                          N'@projectIds nvarchar(250),@workstreams nvarchar(250),@stakeholders nvarchar(250), @location1 nvarchar(250), @location2 nvarchar(250),         
 @location3 nvarchar(250)',  
                          @projectIds,  
                          @workstreams,  
                          @stakeholders,  
                          @location1,  
                          @location2,  
                          @location3  
    DROP TABLE #ProjectsWithAccess  
end;