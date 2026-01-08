           
/*            
Procedure:          [usp_getshgprioritizationdataTableSHG]            
Create Date:        2024-11-08           
Author:             Nidhi Jawa            
Description:        This SP will get SHG prioritization graph based on CI            
Call by:            Repo - [CP_StakeHolder]            
                  
exec [dbo].[usp_getshgprioritizationdataTableSHG]          
@id = '3BE86393-AEE5-401D-92BD-AA07624CC89D',                                                      
@level = 'PROGRAM',        
@workstreams ='',            
@stakeholders ='',          
@orgUIds= '',          
@baUIds = '',          
 @sbaUIds = '',          
 @location1 ='',            
 @location2 ='',            
 @location3 ='',            
 @bph1 ='',            
 @bph2 ='',            
 @bph3 ='',          
 @hasFilter = 'Y'        
              
*****************************************************************************************************************                
SUMMARY OF CHANGES                
Date(yyyy-mm-dd)    Author              Comments                
------------------- ------------------- -------------------------------------------------------------------------              
2024-11-08          NIDHI JAWA           US:26965          
2025-02-03   GAURAV BANSAL  US:31098      
2025-04-15   Madikonda Ajay Kumar       US:34945 added Level04LocationHierarchyMap changes and rowstatusuid declared as a variable      
***************************************************************************************************************          
**/          
-- =============================================             
CREATE PROCEDURE [dbo].[usp_getshgprioritizationdataTableSHG]          
    @id NVARCHAR(MAX),          
    @level NVARCHAR(MAX),          
    @workstreams NVARCHAR(MAX),          
    @stakeholders NVARCHAR(MAX),          
    @orgUIds NVARCHAR(MAX),          
    @baUIds NVARCHAR(MAX),          
    @sbaUIds NVARCHAR(MAX),          
    @location1 NVARCHAR(MAX),          
    @location2 NVARCHAR(MAX),          
    @location3 NVARCHAR(MAX),          
    @bph1 NVARCHAR(MAX),          
    @bph2 NVARCHAR(MAX),          
    @bph3 NVARCHAR(MAX),          
    @hasFilter CHAR(1) = NULL,          
    @restrictedUserUid UNIQUEIDENTIFIER = NULL        
AS          
BEGIN          
    CREATE TABLE #ProjectsWithAccess ([id] uniqueidentifier);          
    DECLARE @descopedCIStatus NVARCHAR(10) = 'Descoped';  
    DECLARE @active UNIQUEIDENTIFIER;      
    SET @active = '00100000-0000-0000-0000-000000000000';           
          
    IF @restrictedUserUid IS NOT NULL          
    BEGIN          
        INSERT INTO #ProjectsWithAccess          
        select a.id          
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a          
    END          
  
    DECLARE @LowestLocation int;     
    DECLARE @ConditionalQuery NVARCHAR(MAX) = '';                    
    DECLARE @BaseQuery NVARCHAR(MAX);          
    DECLARE @BHPQuery NVARCHAR(MAX);          
    DECLARE @locationConditions NVARCHAR(MAX) = '';          
    DECLARE @orglevelConditions NVARCHAR(MAX) = '';    
  
    SELECT @LowestLocation = max(Level) FROM LocationHierarchy H INNER JOIN Program Prg on H.ClientUId =Prg.ClientUId and H.RowStatusUId = @active      
  INNER JOIN Project Pj      
      on Prg.ProgramUId =Pj.ProgramUId and Pj.RowStatusUId = @active         
          
    SET @BaseQuery = N'             
    SELECT distinct          
      plm.level04uid,          
      l4.name as l4,          
      l3.name as l3,            
      l3.leveluid as level03uid,            
      l2.name as l2,            
      l2.leveluid as level02uid,            
      l1.name as l1,            
      l1.leveluid as level01uid,            
      ci.changeimpactuid,            
      ci.title as ci,            
      (CAST(ci.people AS FLOAT) + CAST(ci.process AS FLOAT) + CAST(ci.technology AS FLOAT)) / 3 as ciavg,            
      ci.people,            
      ci.process,            
      ci.technology,    
      plm.influenceLevel,          
         plm.EstimateNoOfEmployees,          
      prsn.personaGroup,          
      prsn.personaIds          
    FROM Program prm          
             INNER JOIN Project prj          
                 on prm.ProgramUId = prj.ProgramUId          
                   AND prm.RowStatusUId = @active         
                   AND prj.RowStatusUId = @active         
             INNER JOIN ProjectLevel04Map plm          
                 on prj.ProjectUId = plm.ProjectUId          
                   AND plm.RowStatusUId = @active         
             INNER JOIN level04 l4          
                 on l4.Level04UId = plm.Level04UId          
                   AND l4.RowStatusUId = @active          
             INNER JOIN level04level03map l4l3          
                 on l4l3.level04uid = plm.level04uid          
                   AND l4l3.RowStatusUId = @active          
             INNER JOIN LevelHierarchy l3                
                 on l3.leveluid = l4l3.Level03UId AND l3.level=3                
                   AND l3.RowStatusUId = @active                
             INNER JOIN LevelHierarchy l2                
                 on  l2.leveluid = l3.ParentId AND l2.level=2            
                   AND l2.RowStatusUId = @active                
             INNER JOIN LevelHierarchy l1                
                 on l1.leveluid = l2.ParentId  AND l1.level=1               
                   AND l1.RowStatusUId = @active        
             INNER JOIN ChangeImpact ci          
                 on ci.ProjectUId = prj.ProjectUId          
                   AND ci.RowStatusUId = @active         
             INNER JOIN CILevel04Map cilmap          
                 on ci.ChangeImpactUId = cilmap.ChangeImpactUId          
                   AND plm.Level04UId = cilmap.Level04UId          
                   AND cilmap.RowStatusUId = @active       
     LEFT OUTER JOIN (          
       SELECT           
        ProjectLevel04MapUId,           
        STRING_AGG(CAST(PersonaName as NVARCHAR(MAX)), '','') AS personaGroup,                
        STRING_AGG(cast(Level04PersonaMapUId as nvarchar(max)), '','') AS personaIds                     
                      FROM Level04PersonaMap           
       WHERE [RowStatusUId] = @active                
                      GROUP BY ProjectLevel04MapUId          
       ) prsn on prsn.ProjectLevel04MapUId = plm.ProjectLevel04MapUId'           
               
 IF(@level ='PROGRAM') BEGIN           
   SET @ConditionalQuery+= N' WHERE prm.ProgramUId = '''+@id+''' AND ci.ChangeImpactStatus != '''+@descopedCIStatus+''' '          
 END           
 ELSE IF(@level ='PROJECT') BEGIN          
   SET @ConditionalQuery+= N' WHERE ci.ProjectUId = '''+@id+''' AND ci.ChangeImpactStatus != '''+@descopedCIStatus+''' '          
 END          
          
    IF @restrictedUserUid IS NOT NULL          
    BEGIN          
        SET @ConditionalQuery += ' AND prj.ProjectUId IN (select id            
            from #ProjectsWithAccess) '          
    END   

          
     IF (LEN(@location1) > 0 OR LEN(@location2) > 0 OR LEN(@location3) > 0)                
    BEGIN                
        SET @BaseQuery += N' INNER JOIN Level04LocationHierarchyMap slm on slm.ProjectLevel04MapUId=plm.ProjectLevel04MapUId and slm.RowStatusUId = @active '
		--print @BaseQuery;
                    
    IF (LEN(@location1) > 0 and @LowestLocation = 1)                
   BEGIN                
    SET @locationConditions += N' slm.LocationUID in (select * from STRING_SPLIT(''' + @location1 + ''', '',''))'                
   END       
    IF (LEN(@location1) > 0 and @LowestLocation = 2)                
   BEGIN           
     Select * into #Location1 from STRING_SPLIT(@location1, ',');      
           
    SET @locationConditions += N' slm.LocationUID in (select L2.LocationUId from #Location1 L1 INNER JOIN LocationHierarchy L2 on L2.ParentId =L1.value)'       
   END       
     IF (LEN(@location1) > 0 and @LowestLocation = 3)                
   BEGIN 
     Select * into #Location_1 from STRING_SPLIT(@location1, ',');      
      --select * from #Location_1

    SET @locationConditions += N' slm.LocationUID in (select L3.Locationuid as LocationUId from #Location_1 L1 INNER JOIN LocationHierarchy L2 on L2.ParentId =L1.value
INNER JOIN LocationHierarchy L3 on L3.ParentId =L2.LocationUId and L3.RowStatusUId = @active and L2.RowStatusUId = @active )'  
    END                
   IF (LEN(@location2) > 0 and @LowestLocation = 2)                
    BEGIN                
     IF (LEN(@location1) > 0)                
      SET @locationConditions += ' OR'                
     SET @locationConditions += N'  slm.LocationUID in (select * from STRING_SPLIT(''' + @location2 + ''', '',''))'                
    END                
    IF (LEN(@location2) > 0 and @LowestLocation = 3 )               
    BEGIN    
IF (LEN(@location1) > 0) 
 SET @locationConditions += ' OR' 
      Select * into #Location2 from  STRING_SPLIT(@location2, ',')       
     SET @locationConditions += N'  slm.LocationUID in (select L2.LocationUId from #Location2 L1 INNER JOIN LocationHierarchy L2 on L2.ParentId =L1.value)'         
    END  
	IF (LEN(@location3) > 0)        
    BEGIN        
     IF ((LEN(@location1) > 0) OR (LEN(@location2) > 0))        
       SET @locationConditions += ' OR'

   Select * into #Location3 from  STRING_SPLIT(@location3,',')      
   SET @locationConditions += N' slm.LocationUID in (select L1.value from #Location3 L1)';         
    END        
--   IF (LEN(@location3) > 0  )                
--    BEGIN                
--     IF ((LEN(@location1) > 0) OR (LEN(@location2) > 0))  
--       SET @locationConditions += ' OR'

--   Select * into #Location3 from  STRING_SPLIT(@location3,',')      
--   SET @locationConditions += N' slm.LocationUID in (select L2.LocationUId from #Location3 L1 INNER JOIN LocationHierarchy L2 on L2.ParentId =L1.value)';                
--    END                
END         
          
    IF (LEN(@workstreams) > 0)          
    BEGIN          
        SET @BaseQuery+= N' INNER JOIN CIWorkstreamMap as ciwsm on ciwsm.ChangeImpactUId = ci.ChangeImpactUId and ciwsm.RowStatusUId = @active '          
  SET @ConditionalQuery+= N' and ciwsm.WorkstreamUId in (select * from STRING_SPLIT(''' + @workstreams + ''', '',''))'          
    END          
          
    IF (LEN(@bph1) > 0 OR LEN(@bph2) > 0 OR LEN(@bph3) > 0)          
    BEGIN          
        SET @BaseQuery += N' INNER JOIN CIBPHMap BPH on ci.ChangeImpactUId=BPH.ChangeImpactUId and BPH.RowStatusUId= @active'          
          
        IF (LEN(@bph1) > 0)          
            SET @BHPQuery = @bph1          
        IF (LEN(@bph2) > 0 and LEN(@bph1) = 0)          
            SET @BHPQuery = @bph2          
        ELSE IF (LEN(@bph2) > 0)          
         set @BHPQuery = @BHPQuery + ',' + @bph2          
        IF (LEN(@bph3) > 0 and LEN(@bph1) = 0 and LEN(@bph2) = 0)          
            set @BHPQuery = @bph3          
        ELSE IF (LEN(@bph3) > 0)          
            set @BHPQuery = @BHPQuery + ',' + @bph3          
        SET @ConditionalQuery += N'AND BPH.BusinessProcessHierarchyUId in (select * from STRING_SPLIT(''' + @BHPQuery          
                                 + ''', '',''))'          
    END          
          
 IF LEN(@stakeholders) > 0          
    BEGIN          
        SET @orglevelConditions += N' plm.level04uid in (select * from STRING_SPLIT(''' + @stakeholders + ''', '',''))'          
    END          
          
    IF LEN(@orgUIds) > 0          
    BEGIN          
  IF (LEN(@stakeholders) > 0)          
            SET @orglevelConditions += ' OR'          
        SET @orglevelConditions += N' l1.leveluid in (select * from STRING_SPLIT(''' + @orgUIds + ''', '',''))'          
    END          
          
    IF LEN(@baUIds) > 0          
    BEGIN          
        IF ((LEN(@orgUIds) > 0) OR (LEN(@stakeholders) > 0))          
            SET @orglevelConditions += ' OR'          
        SET @orglevelConditions += N' l2.leveluid in (select * from STRING_SPLIT(''' + @baUIds + ''', '',''))'          
    END          
          
    IF LEN(@sbaUIds) > 0          
    BEGIN          
        IF ((LEN(@orgUIds) > 0) OR (LEN(@baUIds) > 0) OR (LEN(@stakeholders) > 0))          
            SET @orglevelConditions += ' OR'          
        SET @orglevelConditions += N' l3.leveluid in (select * from STRING_SPLIT(''' + @sbaUIds + ''', '',''))'          
    END          
          
          
    DECLARE @groupBY NVARCHAR(MAX);          
    SET @groupBY          
        = ' group by           
          plm.level04uid,          
       l4.name,          
    l3.name,            
                l3.leveluid,            
                ci.title,            
        ci.people,            
                ci.process,            
                ci.technology,            
                ci.changeimpactuid,            
                l2.name,            
                l2.leveluid ,            
                l1.name,            
                l1.leveluid,          
    plm.influenceLevel,          
             plm.EstimateNoOfEmployees,          
    prsn.personaGroup,          
    prsn.personaIds';          
          
    DECLARE @FinalBaseQuery nvarchar(max);          
    DECLARE @personaSql nvarchar(max);          
    DECLARE @catScoresqlQueryLevel01 nvarchar(MAX);          
    DECLARE @catScoresqlQueryLevel02 nvarchar(MAX);          
    DECLARE @catScoresqlQueryLevel03 nvarchar(MAX);          
    DECLARE @catScoresqlQueryLevel04 nvarchar(MAX);          
          
 DECLARE @empInfluenceqlQueryLevel01 nvarchar(MAX);          
    DECLARE @empInfluenceqlQueryLevel02 nvarchar(MAX);          
    DECLARE @empInfluenceqlQueryLevel03 nvarchar(MAX);          
    DECLARE @empInfluenceqlQueryLevel04 nvarchar(MAX);          
          
    SET @FinalBaseQuery = @BaseQuery + ' ' + @ConditionalQuery          
          
    IF (          
           (LEN(@location1) > 0)          
           OR (LEN(@location2) > 0)          
           OR (LEN(@location3) > 0)          
       )          
    BEGIN          
        SET @FinalBaseQuery += ' AND  ( ' + @locationConditions + ' ) '          
    END          
          
    IF (          
           (LEN(@orgUIds) > 0)          
           OR (LEN(@baUIds) > 0)          
           OR (LEN(@sbaUIds) > 0)          
           OR (LEN(@stakeholders) > 0)          
       )          
    BEGIN          
  SET @FinalBaseQuery += ' AND  ( ' + @orglevelConditions + ' ) '          
    END          
          
    SET @FinalBaseQuery += ' ' + @groupBY          
 IF(@level = 'PROJECT') BEGIN          
  SET @catScoresqlQueryLevel04          
        = '            
  SELECT             
     tb2.level04uid as id,            
     tb2.l4 as name,            
     4 as level,           
     CASE WHEN tb2.countCI !=0 then CAST(tb2.sumCI as FLOAT) else 0 END as avgPPTScore,          
     CASE when tb2.countPeopleNotZero !=0 then CAST(tb2.sumPeople AS FLOAT) else 0 END as avgPeopleScore,          
     CASE when tb2.countProcessNotZero !=0 then CAST(tb2.sumProcess AS FLOAT) else 0  END as avgProcessScore,          
     CASE when tb2.countTechnologyNotZero !=0 then CAST(tb2.sumTechnology AS FLOAT) else 0 END as avgTechnologyScore,          
     CAST(tb2.sumCI as FLOAT) rawChangeIntensity          
   FROM             
     (            
   SELECT tb.l4,            
    tb.level04uid,            
  count(tb.ci) as countCI,            
    SUM(tb.ciavg) as sumCI,            
    SUM(tb.people) as sumPeople,            
    SUM(tb.process) as sumProcess,            
    SUM(tb.technology) as sumTechnology,            
    count(tb.people) AS countPeopleNotZero,             
    count(tb.process) AS countProcessNotZero,             
    count(tb.Technology) AS countTechnologyNotZero             
   FROM (          
    SELECT distinct           
     t.l4,            
     t.level04uid ,            
     t.changeimpactuid ,            
     t.ci,            
     t.ciavg,            
     t.people,            
     t.process,            
     t.technology          
    FROM           
         (' + @FinalBaseQuery + ' ) t )          
              tb              
             group by tb.l4, tb.level04uid            
    ) tb2';          
          
  SET @empInfluenceqlQueryLevel04          
        = ' SELECT distinct           
     t.level04uid as id,          
     t.l4 as name,            
     4 as level,          
     t.EstimateNoOfEmployees as EstimateNoOfEmployees,          
     t.InfluenceLevel as influenceLevel,          
     t.InfluenceLevel as absoluteInfluenceLevel          
     FROM           
    (' + @FinalBaseQuery + ' ) t ' ;          
           
  SET @personaSql          
   = 'SELECT distinct    
      tb2.level04uid as stakeholderID,                     
      tb2.l4 as stakeholderGroupName,                     
      tb2.personaGroup,           
      tb2.personaIds,                
      ROUND(CAST(ISNULL(tb2.People, 0) AS FLOAT), 2) AS peopleAvg,                    
      ROUND(CAST(ISNULL(tb2.Technology, 0) AS FLOAT), 2) AS techAvg,                    
      ROUND(CAST(ISNULL(tb2.Process, 0) AS FLOAT), 2) AS processAvg            
     FROM           
       (' + @FinalBaseQuery + ' ) tb2            
          GROUP BY tb2.level04uid,            
    tb2.l4,            
    tb2.personaIds,            
    tb2.personaGroup,          
    tb2.People,          
    tb2.Technology,          
    tb2.Process          
     '          
 END          
          
          
 /********************************** level03 data  **********************************************/          
    SET @catScoresqlQueryLevel03          
        = '            
  SELECT             
     tb2.level03uid as id,            
     tb2.l3 as name,            
     3 as level,           
     CASE WHEN tb2.countCI !=0 then CAST(tb2.sumCI as FLOAT) else 0 END as avgPPTScore,          
     CASE when tb2.countPeopleNotZero !=0 then CAST(tb2.sumPeople AS FLOAT) else 0 END as avgPeopleScore,          
     CASE when tb2.countProcessNotZero !=0 then CAST(tb2.sumProcess AS FLOAT) else 0  END as avgProcessScore,          
     CASE when tb2.countTechnologyNotZero !=0 then CAST(tb2.sumTechnology AS FLOAT) else 0 END as avgTechnologyScore,          
     CAST(tb2.sumCI as FLOAT) rawChangeIntensity          
   FROM             
     (            
   SELECT tb.l3,            
    tb.level03uid,            
    count(tb.ci) as countCI,            
    SUM(tb.ciavg) as sumCI,            
    SUM(tb.people) as sumPeople,            
    SUM(tb.process) as sumProcess,            
    SUM(tb.technology) as sumTechnology,            
    count(tb.people) AS countPeopleNotZero,             
    count(tb.process) AS countProcessNotZero,             
    count(tb.Technology) AS countTechnologyNotZero             
   FROM (          
    SELECT distinct           
     t.l3,            
     t.level03uid ,            
     t.changeimpactuid ,            
     t.ci,            
     t.ciavg,            
     t.people,            
     t.process,            
     t.technology          
    FROM           
         (' + @FinalBaseQuery + ' ) t )          
              tb              
             group by tb.l3, tb.level03uid            
    ) tb2';          
          
 set @empInfluenceqlQueryLevel03          
        = ' SELECT             
      tb.level03uid as id,            
      tb.l3 as name,            
      3 as level,           
      string_agg(CAST(tb.EstimateNoOfEmployees as NVARCHAR(MAX)), '','') as EstimateNoOfEmployees,          
     CASE WHEN (ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) >= 1 and ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) <= 1.67) THEN 1          
        WHEN (ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) >= 1.68 and ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) <= 2.33) THEN 2          
        WHEN ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) >= 2.34  THEN 3          
        ELSE 0          
      END  as influenceLevel,          
    (AVG(CAST(tb.InfluenceLevel as FLOAT))) as absoluteInfluenceLevel          
   FROM (          
    SELECT distinct           
      t.l3,            
      t.level03uid ,          
      t.level04uid,          
      t.EstimateNoOfEmployees,            
      t.InfluenceLevel          
    FROM           
      (' + @FinalBaseQuery + ' ) t )          
    tb               
     group by tb.l3, tb.level03uid            
    ' ;          
          
/********************************** level02 data  **********************************************/          
          
    set @catScoresqlQueryLevel02          
        = '            
  SELECT             
    tb2.level02uid as id,            
    tb2.l2 as name,            
    2 as level,          
    CASE WHEN tb2.countCI !=0 then CAST(tb2.sumCI as FLOAT) else 0 END as avgPPTScore,          
    CASE when tb2.countPeopleNotZero !=0 then CAST(tb2.sumPeople AS FLOAT) else 0 END as avgPeopleScore,          
    CASE when tb2.countProcessNotZero !=0 then CAST(tb2.sumProcess AS FLOAT) else 0  END as avgProcessScore,          
    CASE when tb2.countTechnologyNotZero !=0 then CAST(tb2.sumTechnology AS FLOAT) else 0 END as avgTechnologyScore,          
    CAST(tb2.sumCI as FLOAT) rawChangeIntensity          
        FROM            
     (            
   SELECT tb.l2,            
     tb.level02uid,            
     count(tb.ci) as countCI,            
     SUM(tb.ciavg) as sumCI,            
     SUM(tb.people) as sumPeople,            
     SUM(tb.process) as sumProcess,            
     SUM(tb.technology) as sumTechnology,          
     count(tb.people) AS countPeopleNotZero,             
     count(tb.process) AS countProcessNotZero,             
     count(tb.Technology) AS countTechnologyNotZero          
     FROM (          
    SELECT distinct           
      t.l2,            
      t.level02uid ,            
      t.changeimpactuid ,            
      t.ci,            
      t.ciavg,            
      t.people,            
      t.process,            
      t.technology          
     FROM           
        (' + @FinalBaseQuery + ' ) t )          
        tb             
        group by tb.l2, tb.level02uid            
    ) tb2';          
          
 set @empInfluenceqlQueryLevel02          
   = '            
     SELECT             
     tb.level02uid as id,            
     tb.l2 as name,            
     2 as level,          
     string_agg(CAST(tb.EstimateNoOfEmployees as NVARCHAR(MAX)), '','') as EstimateNoOfEmployees,          
     CASE WHEN (ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) >= 1 and ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) <= 1.67) THEN 1          
      WHEN (ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) >= 1.68 and ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) <= 2.33) THEN 2          
      WHEN ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) >= 2.34  THEN 3          
      ELSE 0          
      END  as influenceLevel,          
     (AVG(CAST(tb.InfluenceLevel as FLOAT))) as absoluteInfluenceLevel          
   FROM (          
    SELECT distinct           
      t.l2,            
      t.level02uid ,          
      t.level04uid,          
      t.EstimateNoOfEmployees,            
      t.InfluenceLevel          
    FROM           
     (' + @FinalBaseQuery + ' ) t )          
     tb                
      group by tb.l2, tb.level02uid   ' ;          
          
/********************************** level01 data  **********************************************/          
          
    set @catScoresqlQueryLevel01          
        = '            
    SELECT             
      tb2.level01uid as id,            
      tb2.l1 as name,            
      1 as level,           
      CASE WHEN tb2.countCI !=0 then CAST(tb2.sumCI as FLOAT) else 0 END as avgPPTScore,          
      CASE when tb2.countPeopleNotZero !=0 then CAST(tb2.sumPeople AS FLOAT) else 0 END as avgPeopleScore,          
      CASE when tb2.countProcessNotZero !=0 then CAST(tb2.sumProcess AS FLOAT) else 0  END as avgProcessScore,          
      CASE when tb2.countTechnologyNotZero !=0 then CAST(tb2.sumTechnology AS FLOAT) else 0 END as avgTechnologyScore,          
      CAST(tb2.sumCI as FLOAT) rawChangeIntensity          
     FROM            
      (            
    SELECT tb.l1,            
      tb.level01uid,            
      count(tb.ci) as countCI,            
      SUM(tb.ciavg) as sumCI,            
      SUM(tb.people) as sumPeople,            
      SUM(tb.process) as sumProcess,            
      SUM(tb.technology) as sumTechnology,          
      count(tb.people) AS countPeopleNotZero,             
      count(tb.process) AS countProcessNotZero,             
      count(tb.Technology) AS countTechnologyNotZero             
    FROM (          
    SELECT distinct           
 t.l1,            
       t.level01uid ,            
       t.changeimpactuid ,            
       t.ci,            
       t.ciavg,            
       t.people,            
       t.process,            
       t.technology          
      FROM           
         (' + @FinalBaseQuery + ' ) t )          
                  tb            
                   group by tb.l1, tb.level01uid            
     ) tb2';          
          
   set @empInfluenceqlQueryLevel01          
        = '            
     SELECT             
      tb.level01uid as id,            
      tb.l1 as name,            
      1 as level,           
      string_agg(CAST(tb.EstimateNoOfEmployees as NVARCHAR(MAX)), '','') as EstimateNoOfEmployees,          
     CASE WHEN (ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) >= 1 and ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) <= 1.67) THEN 1          
        WHEN (ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) >= 1.68 and ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) <= 2.33) THEN 2          
        WHEN ROUND((AVG(CAST(tb.InfluenceLevel as FLOAT))),2) >= 2.34  THEN 3          
        ELSE 0          
      END  as influenceLevel,          
      (AVG(CAST(tb.InfluenceLevel as FLOAT))) as absoluteInfluenceLevel          
    FROM (          
    SELECT distinct           
      t.l1,            
      t.level01uid ,            
      t.level04uid,          
      t.EstimateNoOfEmployees,            
      t.InfluenceLevel          
    FROM           
     (' + @FinalBaseQuery + ' ) t )          
    tb               
     group by tb.l1, tb.level01uid  ' ;          
         
    CREATE TABLE #temp_data          
    (          
        id UNIQUEIDENTIFIER,          
        name NVARCHAR(250),          
        level FLOAT,          
        avgPPTScore FLOAT NULL,          
        avgPeopleScore FLOAT NULL,          
        avgProcessScore FLOAT NULL,          
        avgTechnologyScore FLOAT NULL,          
        rawChangeIntensity FLOAT NULL          
    );          
          
 CREATE TABLE #temp_data2          
    (          
        id UNIQUEIDENTIFIER,          
        name NVARCHAR(250),          
        level INT,          
        influenceScore NVARCHAR(MAX),          
        estimateNoOfEmployees NVARCHAR(MAX),          
  absoluteInfluenceScore NVARCHAR(MAX)          
    )          
          
           
    INSERT INTO #temp_data          
    (          
        id,          
        name,          
        level,          
        avgPPTScore,          
        avgPeopleScore,          
        avgProcessScore,          
        avgTechnologyScore,          
        rawChangeIntensity          
    )          
    EXEC sp_executesql @catScoresqlQueryLevel01, N'@active UNIQUEIDENTIFIER', @active;          
          
    INSERT INTO #temp_data          
    (          
        id,          
        name,          
        level,          
        avgPPTScore,          
        avgPeopleScore,          
        avgProcessScore,              avgTechnologyScore,          
        rawChangeIntensity          
    )          
    EXEC sp_executesql @catScoresqlQueryLevel02, N'@active UNIQUEIDENTIFIER', @active;          
          
    INSERT INTO #temp_data          
    (          
        id,          
        name,          
        level,          
        avgPPTScore,          
        avgPeopleScore,          
        avgProcessScore,          
        avgTechnologyScore,          
        rawChangeIntensity          
    )          
    EXEC sp_executesql @catScoresqlQueryLevel03, N'@active UNIQUEIDENTIFIER', @active;           
          
 IF(@level = 'PROJECT') BEGIN          
  INSERT INTO #temp_data          
  (          
   id,          
   name,          
   level,          
   avgPPTScore,          
   avgPeopleScore,          
   avgProcessScore,          
   avgTechnologyScore,          
   rawChangeIntensity          
  )          
  EXEC sp_executesql @catScoresqlQueryLevel04, N'@active UNIQUEIDENTIFIER', @active;         
          
  INSERT INTO #temp_data2     
  (          
   id,          
   name,          
   level,          
   estimateNoOfEmployees,          
   influenceScore,          
   absoluteInfluenceScore          
  )          
  EXEC sp_executesql @empInfluenceqlQueryLevel04, N'@active UNIQUEIDENTIFIER', @active;          
          
  CREATE TABLE #temp_persona_data          
  (          
   stakeholderID UNIQUEIDENTIFIER,          
   stakeholderGroupName NVARCHAR(250),          
   personaGroup  NVARCHAR(MAX),          
   personaIds NVARCHAR(MAX),          
   peopleAvg FLOAT NULL,          
   technologyAvg FLOAT NULL,          
   processAvg FLOAT NULL          
  );          
          
  INSERT INTO #temp_persona_data          
  (          
   stakeholderID ,          
   stakeholderGroupName,          
   personaGroup,          
   personaIds,          
   peopleAvg,          
   technologyAvg,          
   processAvg          
  )          
  EXEC sp_executesql @personaSql, N'@active UNIQUEIDENTIFIER', @active;          
          
 END          
          
    INSERT INTO #temp_data2          
    (          
        id,          
        name,          
        level,          
        estimateNoOfEmployees,          
        influenceScore,          
  absoluteInfluenceScore          
    )          
    EXEC sp_executesql @empInfluenceqlQueryLevel01, N'@active UNIQUEIDENTIFIER', @active;         
          
    INSERT INTO #temp_data2          
    (          
        id,          
        name,          
        level,          
        estimateNoOfEmployees,          
        influenceScore,          
  absoluteInfluenceScore          
    )          
    EXEC sp_executesql @empInfluenceqlQueryLevel02, N'@active UNIQUEIDENTIFIER', @active;           
          
    INSERT INTO #temp_data2          
    (          
        id,          
        name,          
        level,          
        estimateNoOfEmployees,          
        influenceScore,          
  absoluteInfluenceScore          
    )        
        
             
     EXEC sp_executesql @empInfluenceqlQueryLevel03, N'@active UNIQUEIDENTIFIER', @active;             
                   
 SELECT *        
      FROM OPENJSON((SELECT * FROM #temp_data ORDER BY level, name FOR JSON PATH))        
         WITH (      
    id UNIQUEIDENTIFIER,          
        name NVARCHAR(250),          
        level FLOAT,          
        avgPPTScore FLOAT,          
        avgPeopleScore FLOAT,          
        avgProcessScore FLOAT,          
        avgTechnologyScore FLOAT,          
        rawChangeIntensity FLOAT        
   ) AS avgScoresTable        
        
        
    SELECT *        
      FROM OPENJSON((SELECT * FROM #temp_data2 ORDER BY level, name FOR JSON PATH))        
         WITH (        
 id UNIQUEIDENTIFIER,          
        name NVARCHAR(250),          
        level INT,          
        influenceScore NVARCHAR(MAX),          
        estimateNoOfEmployees NVARCHAR(MAX),          
  absoluteInfluenceScore NVARCHAR(MAX)        
   ) AS empInfluenceScoresJSON        
        
        
     IF(@level ='PROJECT') BEGIN           
  SELECT *        
      FROM OPENJSON((SELECT * FROM #temp_persona_data FOR JSON PATH))        
         WITH (        
 stakeholderID UNIQUEIDENTIFIER,          
   stakeholderGroupName NVARCHAR(250),          
   personaGroup  NVARCHAR(MAX),          
   personaIds NVARCHAR(MAX),          
   peopleAvg FLOAT,          
   technologyAvg FLOAT,          
   processAvg FLOAT        
   ) AS personaJSON      
           
  DROP TABLE #temp_persona_data               
   END               
    DROP TABLE #temp_data          
    DROP TABLE #temp_data2          
    DROP TABLE #ProjectsWithAccess          
          
END

