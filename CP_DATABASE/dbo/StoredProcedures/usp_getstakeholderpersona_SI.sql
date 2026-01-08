/*                    
Procedure:          [usp_getstakeholderpersona_SI]                    
Create Date:        2025-04-07                          
Author:             Sasikala Rudra                      
Description:        This SP will get Persona data for stakeholder                    
Call by:            Repo - [CP_StakeHolder]                    
                    
****************************************************************************************************                     
SUMMARY OF CHANGES                     
Date(yyyy-mm-dd)    Author              Comments                     
------------------- ------------------- ------------------------------------------------------------                     
2024-10-25         NIDHI JAWA           BUG : 26835,26840                
2024-12-26          NIDHI               US : 28439     
2025-04-07          SASIKALA            Redisigned tables used    
**************************************************************************************************                    
       EXEC [dbo].[usp_getstakeholderpersona_SI]        
    @projectIds = N'33ED5C45-3B24-4551-8F58-927CCC522EAC',        
    @workstreams = N'',        
    @stakeholders = N'',        
    @orgUIds = N'',        
    @baUIds = N'',        
    @sbaUIds = N'',        
    @location1 = N'',        
    @location2 = N'',        
    @location3 = N'',        
    @bph1 = N'',        
    @bph2 = N'',        
    @bph3 = N''             
*/                    
CREATE PROCEDURE [dbo].[usp_getstakeholderpersona_SI]                    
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
                    
AS                    
BEGIN               
DECLARE @Active VARCHAR(36)= '00100000-0000-0000-0000-000000000000'          
    CREATE TABLE #ProjectsWithAccess                    
    (                    
        [id] uniqueidentifier                    
    );                    
    IF @restrictedUserUid IS NOT NULL                    
        BEGIN                    
        INSERT INTO #ProjectsWithAccess                    
        select a.id                    
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a                    
    END                    
                    
    DECLARE @SQLQuery nvarchar(max);                    
    DECLARE @ConditionalQuery nvarchar(max)                    
    DECLARE @orglevelConditions NVARCHAR(MAX) = '';                    
    DECLARE @locationConditions NVARCHAR(MAX) = '';                    
                    
                    
    SET @SQLQuery                    
        = N'                      
     SELECT distinct                
        pl4m.projectlevel04mapuid,                
        cis.Level04UId,                
        pl4m.InfluenceLevel,                
        ci.changeimpactuid,                
        ci.title,                
        ci.people,                
        ci.process,                
        ci.technology,                
        pl4m.EstimateNoOfEmployees                    
    FROM ChangeImpact AS ci                    
   JOIN CILevel04Map AS cis ON cis.changeimpactuid= ci.changeimpactuid                    
   JOIN ProjectLevel04map pl4m ON pl4m.level04uid=cis.level04uid AND pl4m.projectuid=ci.projectuid                    
   inner join level04level03map l4l3 on l4l3.level04uid = pl4m.level04uid AND l4l3.[RowStatusUId] = '''+@Active+'''                     
   INNER JOIN LevelHierarchy L3 on L3.LevelUId = l4l3.level03uid  AND L3.[RowStatusUId] = '''+@Active+'''    AND  L3.Level =3                       
   INNER JOIN LevelHierarchy L2 ON L2.LevelUId  = L3.ParentId AND L2.[RowStatusUId] = '''+@Active+'''  AND  L2.Level =2                      
   INNER JOIN LevelHierarchy L1 ON L1.LevelUId = L2. ParentId  AND L1.[RowStatusUId] = '''+@Active+'''    AND  L1.Level =1                      
   JOIN Project prj ON prj.Projectuid=pl4m.projectUId                    
                       
 ';                    
                    
    SET @ConditionalQuery                    
        = N'                      
  WHERE ci.[RowStatusUId] = '''+@Active+''' AND cis.[RowStatusUId] = '''+@Active+''' AND                      
  prj.[RowStatusUId] = '''+@Active+''' AND                       
  pl4m.[RowStatusUId] = '''+@Active+'''                    
  '                    
                    
    IF (LEN(@location1) > 0 OR LEN(@location2) > 0 OR LEN(@location3) > 0)                    
    BEGIN                    
                          
    SET @SQLQuery += N' INNER JOIN Level04LocationHierarchyMap slm on slm.ProjectLevel04MapUId = pl4m.ProjectLevel04MapUId  '                    
        SET @ConditionalQuery                    
       = @ConditionalQuery + N'                      
  AND slm.[RowStatusUId] = '''+@Active+''' '                    
    END                    
                    
    IF LEN(@workstreams) > 0                    
 BEGIN                    
        SET @SQLQuery += N' INNER JOIN CIWorkstreamMap AS ciwsm ON ciwsm.ChangeImpactUId = ci.ChangeImpactUId';                    
        SET @ConditionalQuery                    
            = @ConditionalQuery + N'                      
  AND ciwsm.[RowStatusUId] = '''+@Active+''' '                    
    END                    
                    
    SET @ConditionalQuery += N' AND ci.ProjectUId IN (select * from STRING_SPLIT(''' + @ProjectIds + ''', '','') )';                    
                    
    IF LEN(@workstreams) > 0                    
    BEGIN                    
        SET @ConditionalQuery += N' AND ciwsm.WorkstreamUId IN (select * from STRING_SPLIT(''' + @workstreams + ''', '',''))';                    
    END                    
                    
                        
 IF LEN(@stakeholders) > 0                    
            BEGIN                    
                SET @orglevelConditions += N' cis.Level04UId in (select * from STRING_SPLIT(''' + @stakeholders + ''', '',''))'                    
            END                    
                    
 IF LEN(@orgUIds) > 0                    
    BEGIN                    
        IF (LEN(@stakeholders) > 0)                     
            SET @orglevelConditions += ' OR'                    
        SET @orglevelConditions +=N' L1.leveluid in (select * from STRING_SPLIT(''' + @orgUIds + ''', '',''))'                    
    END                    
                    
    IF LEN(@baUIds) > 0                    
    BEGIN                    
        IF ((LEN(@orgUIds) > 0) OR (LEN(@stakeholders) > 0))                    
            SET @orglevelConditions += ' OR'                    
        SET @orglevelConditions += N' L2.leveluid in (select * from STRING_SPLIT(''' + @baUIds + ''', '',''))'                    
    END                    
                    
    IF LEN(@sbaUIds) > 0                    
    BEGIN                    
        IF ((LEN(@orgUIds) > 0) OR (LEN(@baUIds) > 0) OR (LEN(@stakeholders) > 0))                     
            SET @orglevelConditions += ' OR'                    
        SET @orglevelConditions += N' L3.leveluid in (select * from STRING_SPLIT(''' + @sbaUIds + ''', '',''))'                    
    END                    
                    
    IF (LEN(@location1) > 0)                    
            BEGIN                    
                 SET  @locationConditions += N'  slm.LocationUID in (select * from STRING_SPLIT(''' + @location1+ ''', '',''))'                    
  END                    
                    
    IF (LEN(@location2) > 0)                    
    BEGIN                    
        IF (LEN(@location1) > 0)                     
            SET @locationConditions += ' OR'                    
     SET @locationConditions += N' slm.LocationUID in (select * from STRING_SPLIT(''' + @location2+ ''', '',''))'                    
    END                    
                    
    IF (LEN(@location3) > 0)                    
    BEGIN                    
        IF ((LEN(@location1) > 0) OR (LEN(@location2) > 0))                     
            SET @locationConditions += ' OR'                    
        SET @locationConditions += N' slm.LocationUID in (select * from STRING_SPLIT(''' + @location3+ ''', '','')) ';                    
    END                    
                    
                    
    IF(LEN(@bph1)>0 OR LEN(@bph2)>0 OR LEN(@bph3)>0)                       
    BEGIN                    
        SET @SQLQuery+=N' INNER JOIN CIBPHMap BPH on ci.ChangeImpactUId=BPH.ChangeImpactUId and BPH.RowStatusUId= '''+@Active+''''                    
        Declare @BHPQuery NVARCHAR(MAX)                    
        IF(LEN(@bph1)>0)                    
     set  @BHPQuery=@bph1                    
        IF(LEN(@bph2)>0 and LEN(@bph1)=0)                    
       SET  @BHPQuery=@bph2                    
       ELSE IF(LEN(@bph2)>0)                    
         set  @BHPQuery=@BHPQuery+','+@bph2                    
        IF(LEN(@bph3)>0 and LEN(@bph1)=0 and LEN(@bph1)=0)                    
       set @BHPQuery=@bph3                    
    ELSE IF(LEN(@BPH3)>0)                    
         set  @BHPQuery=@BHPQuery+','+@bph3                    
        SET @ConditionalQuery+=N'AND BPH.BusinessProcessHierarchyUId in (select * from STRING_SPLIT(''' + @BHPQuery + ''', '',''))'                    
                    
    END                    
                    
    IF @restrictedUserUid IS NOT NULL                    
        BEGIN                    
        SET @ConditionalQuery+=' AND ci.ProjectUId IN (select id                    
            from #ProjectsWithAccess) '                    
    END                    
                    
  SET @SQLQuery += ' ' + @ConditionalQuery                    
                 
 IF ((LEN(@orgUIds) > 0)  OR (LEN(@baUIds) > 0) OR (LEN(@sbaUIds) > 0) OR (LEN(@stakeholders) > 0)) BEGIN                    
   SET @sqlQuery += ' AND  ( '+ @orglevelConditions + ' ) '                    
 END                    
                    
 IF ((LEN(@location1) > 0)  OR (LEN(@location2) > 0) OR (LEN(@location3) > 0)) BEGIN                    
        SET @sqlQuery += ' AND  ( '+ @locationConditions + ' ) '                     
   END                     
                    
    SET @SQLQuery += + N'  GROUP BY pl4m.projectlevel04mapuid,                
             cis.Level04UId,                
             pl4m.InfluenceLevel,                
             ci.changeimpactuid,                
             ci.title,                
             ci.people,                
             ci.process,                
             ci.technology,                
             pl4m.EstimateNoOfEmployees';                 
                    
 DECLARE @finalQuery nvarchar(max);                    
 SET @finalQuery = 'SELECT tb.Level04UId,                
       tb.InfluenceLevel,                
       AVG(CAST((tb.People + tb.Process + tb.Technology) AS DECIMAL(10, 2)) / 3) AS score,                
       SUM(CAST((tb.People + tb.Process + tb.Technology) AS DECIMAL(10, 2)) / 3) AS impactTotal,                
       spp.Level04PersonaMapUId,                
       spp.PersonaName,                
       tb.EstimateNoOfEmployees                
from                
( '+ @SQLQuery + ' ) tb                
    JOIN Level04PersonaMap spp                
        ON spp.projectlevel04mapuid = tb.projectlevel04mapuid                
           AND spp.[RowStatusUId] = '''+@Active+'''                
group by tb.Level04UId,            
         tb.InfluenceLevel,                
         spp.Level04PersonaMapUId,                
         spp.PersonaName,                
         tb.EstimateNoOfEmployees'                
                   
 print @finalQuery                  
    EXEC sp_executesql @finalQuery;                    
    DROP TABLE #ProjectsWithAccess                    
END