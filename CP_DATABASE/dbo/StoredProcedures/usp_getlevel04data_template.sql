
/*    
Procedure:          [dbo].[usp_getlevel04data_v1]                  
Create Date:        2024-01-02                 
Author:             Nidhi Jawa                
Description:        Created SP for getting the data for level04            
Call by:            Repo - [CP_Stakeholder]                  
Affected table(s):  Level04,Level04PersonaMap,Level04LocationMap,Level04Level03Map,ProjectLevel04Map,            
      Location2, Location3, Project            
                       
Parameter(s):       @Id, @level               
Usage1:    EXEC [usp_getlevel04data] @Id='A5E560B6-6BE9-4EBD-A49F-DE611CAC9184', @Level = 'PROJECT';            
                  
Usage2:    EXEC [usp_getlevel04data] @Id='FE754BE1-FF8C-4965-A5C2-AAC884208CA9', @Level = 'PROGRAM';            
    EXEC [usp_getlevel04data_v1_khushbu]  @Id='86D80363-CD3E-44E4-AD54-AE86D16765D5',  @Level = 'PROJECT', @UserInfoUId='A2D47BF0-0F70-4CE7-94E7-9CC77D6366F7'        
*****************************************************************************************************************                  
SUMMARY OF CHANGES                  
Date(yyyy-mm-dd)    Author              Comments                  
------------------- ------------------- -------------------------------------------------------------------------                 
2024-01-01        Nidhi Jawa            Created SP for getting the data for level04            
*****************************************************************************************************************/            
            
CREATE PROCEDURE [dbo].[usp_getlevel04data_template]            
            
    @Id uniqueidentifier,            
    @Level nvarchar(max),            
    @UserInfoUId uniqueidentifier,            
    @restrictedUserUid UNIQUEIDENTIFIER = NULL            
            
AS            
BEGIN            
    SET NOCOUNT ON;            
            
    BEGIN TRY                          
      BEGIN TRANSACTION;                   
       Declare @ActiveRowStatusUID  UNIQUEIDENTIFIER ='00100000-0000-0000-0000-000000000000'          
                
    DECLARE @ProjectsWithAccess TABLE (id uniqueidentifier);            
 DECLARE @delimiter nvarchar(1)='|';            
        IF @restrictedUserUid IS NOT NULL            
            BEGIN            
        INSERT INTO @ProjectsWithAccess            
        select a.id            
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a            
    END             
                   
   --check userinfo        
    IF                  
        (                  
            (select count(userInfoUID)            
    from UserInfo            
    where userInfoUId = @UserInfoUId            
        and RowStatusUId = '00100000-0000-0000-0000-000000000000' ) *              
      (select count(userInfoUID)            
    from userrolemap            
    where userInfoUId = @UserInfoUId            
        and RowStatusUId = '00100000-0000-0000-0000-000000000000')              
        ) = 0                  
            THROW 50000, 'Provide a valid userinfoUId', 1;                  
                             
      declare @clientId uniqueidentifier              
    declare @LowestLocation int          
   IF @Level='PROJECT'              
   set @clientId = (select clientuid            
    from project p join program pr            
        on p.ProgramUId=pr.ProgramUId and p.ProjectUId=@Id)              
   ElSE              
   set @clientId = (select clientuid            
    from program pr            
    where pr.ProgramUId=@Id)              
 select  @LowestLocation= max(Level)  from LocationHierarchy where ClientUID = @clientId  and RowStatusUId =@ActiveRowStatusUID                
            
      SELECT TRY_CAST(                          
       (                          
        SELECT            
            shg.level04uid as level04UId,        
   shg.Level04Id as ID ,      
   'No change' as 'Action Type',              
            shg.Name AS name,            
            ISNULL([dbo].[fn_uniquewords](string_agg(CAST(sba.Name AS nvarchar(max)), @delimiter), @delimiter), null) AS level03,            
            ISNULL([dbo].[fn_uniquewords](string_agg(CAST(psnMap.PersonaName AS nvarchar(max)), @delimiter), @delimiter), null) AS personas,            
            shgmap.GroupDescription AS groupDescription,            
            shgMap.MotivationsDesc AS motivationsDesc,            
            shgMap.ConcernsDesc AS concernsDesc,            
            shgMap.EstimateNoOfEmployees AS estimateNoOfEmployees,      
   case when @LowestLocation =1 then      
            [dbo].[fn_uniquewords](TRIM(Location1), @delimiter)       
   when @LowestLocation =2 then      
            [dbo].[fn_uniquewords](TRIM(Location2), @delimiter)      
      when @LowestLocation =3 then      
      
            [dbo].[fn_uniquewords](TRIM(Location3), @delimiter)             
      End AS lowestlocation,      
            CASE                          
                   WHEN (shgMap.InfluenceLevel = 1) THEN                 
                  'Low'                          
                   WHEN (shgMap.InfluenceLevel = 2) THEN                          
                       'Medium'                          
                   WHEN (shgMap.InfluenceLevel = 3) THEN                          
                       'High'                   
               END AS influenceLevel,            
            CASE               
       WHEN (shgMap.Involvement = 0) THEN                          
             'TBD'            
                   WHEN (shgMap.Involvement = 1) THEN                          
                       'Low'                          
                   WHEN (shgMap.Involvement = 2) THEN                          
                       'Medium'                          
                   WHEN (shgMap.Involvement = 3) THEN                          
                       'High'                          
               END AS involvement           
                
          
        FROM Level04 AS shg            
            INNER JOIN ProjectLevel04Map shgMap            
            ON shgMap.Level04UId = shg.Level04UId            
                AND shgMap.RowStatusUId = @ActiveRowStatusUID          
            INNER JOIN Project prj            
            ON prj.ProjectUId = shgMap.ProjectUId            
                AND prj.RowStatusUId = @ActiveRowStatusUID          
            INNER JOIN Level04Level03Map sbaMap            
            ON sbaMap.Level04UId = shg.Level04UId            
                AND sbaMap.RowStatusUId = @ActiveRowStatusUID          
            INNER JOIN LevelHierarchy sba            
            ON sba.LevelUId = sbaMap.Level03UId  and sba.Level=3          
                AND sba.RowStatusUId = @ActiveRowStatusUID  
                and sba.ClientUId =@clientId        
            INNER JOIN LevelHierarchy ba            
            ON ba.LevelUId = sba.ParentId  and ba.Level=2          
                AND ba.RowStatusUId = @ActiveRowStatusUID  
                and ba.ClientUId =@clientId        
            INNER JOIN LevelHierarchy org            
            ON org.LevelUId = ba.ParentId and org.Level =1            
                AND org.RowStatusUId = @ActiveRowStatusUID          
                AND org.ClientUId =@clientId            
                AND shg.RowStatusUId = @ActiveRowStatusUID          
    --left join ProjectLevel04Map PrjMap on PrjMap.LEvel04UId = Level04UID          
  --left join Level04LocationHierarchyMap Level04Loc on          
  --Level04Loc.ProjectLevel04MapUID =PrjMap.ProjectLevel04MapUID          
            --Location1                          
            LEFT OUTER JOIN            
            (                          
                SELECT ProjectLevel04MapUId,            
                STRING_AGG(CAST(TRIM(l1.Name) AS nvarchar(MAX)), @delimiter) AS Location1            
            
                --STRING_AGG(CAST(TRIM(l1.LocationUID) AS nvarchar(MAX)), @delimiter) AS LocationUID1            
  FROM Level04LocationHierarchyMap            
                INNER JOIN LocationHierarchy l1            
                ON l1.LocationUID = Level04LocationHierarchyMap.LocationUId            
             AND l1.RowStatusUId = @ActiveRowStatusUID          
            WHERE Level04LocationHierarchyMap.RowStatusUId = @ActiveRowStatusUID          
            and l1.Level=1 
            and l1.ClientUId =@clientId           
   GROUP BY ProjectLevel04MapUId                      
            ) AS cll1            
            ON cll1.ProjectLevel04MapUId = shgMap.ProjectLevel04MapUId            
            
            --Location2                          
            LEFT OUTER JOIN                          
            (                          
                SELECT ProjectLevel04MapUId,                          
                       STRING_AGG(CAST(CONCAT(TRIM(l1.Name), '/', TRIM(l2.Name)) AS nvarchar(MAX)), @delimiter) AS Location2                          
                FROM Level04LocationHierarchyMap                          
                    INNER JOIN LocationHierarchy l2                          
                        ON l2.LocationUID = Level04LocationHierarchyMap.LocationUID          
                           AND l2.RowStatusUId = @ActiveRowStatusUID and l2.Level=2 
                           and l2.ClientUId =@clientId         
     INNER JOIN LocationHierarchy l1             
      on  l1.LocationUId=l2.ParentID 
      and l1.ClientUId =@clientId   
      and l1.RowStatusUId = '00100000-0000-0000-0000-000000000000' and            
      L2.Level =2 and L1.Level=1           
                WHERE Level04LocationHierarchyMap.RowStatusUId = @ActiveRowStatusUID                        
                GROUP BY ProjectLevel04MapUId                          
            ) AS cll2                          
                ON cll2.ProjectLevel04MapUId = shgMap.ProjectLevel04MapUId                          
                          
            --Location3                          
            LEFT OUTER JOIN                          
            (                          
                SELECT ProjectLevel04MapUId,                          
                       STRING_AGG(CAST(Concat(TRIM(l1.Name),'/',TRIM(l2.Name),'/',TRIM(l3.Name)) AS nvarchar(MAX)), @delimiter) AS Location3                          
                FROM Level04LocationHierarchyMap                          
                    INNER JOIN LocationHierarchy l3                          
                        ON l3.LocationUId = Level04LocationHierarchyMap.LocationUId  and l3.level=3 
                        and l3.ClientUId =@clientId                       
                        AND l3.RowStatusUId = @ActiveRowStatusUID           
        INNER JOIN LocationHierarchy l2             
      ON l2.RowStatusUId = @ActiveRowStatusUID 
      and l2.ClientUId =@clientId          
      and l2.LocationUId = l3.ParentID and l2.Level =2 and l3.Level=3            
     INNER JOIN LocationHierarchy l1             
      ON  l1.RowStatusUId = @ActiveRowStatusUID           
      and l2.ParentID=l1.LocationUID and l1.level=1
      and l1.ClientUId =@clientId                        
                WHERE Level04LocationHierarchyMap.RowStatusUId = @ActiveRowStatusUID                        
                GROUP BY ProjectLevel04MapUId                          
            ) AS cll3                          
                ON cll3.ProjectLevel04MapUId = shgMap.ProjectLevel04MapUId             
            
            --Persona                          
            LEFT JOIN Level04PersonaMap psnMap            
            ON psnMap.ProjectLevel04MapUId = shgMap.ProjectLevel04MapUId            
                AND psnMap.RowStatusUId = @ActiveRowStatusUID          
        WHERE (                          
                  (                          
                      prj.ProjectUId = @Id            
            AND @Level = 'PROJECT'                          
                  )            
            OR (                          
                       prj.ProgramUId = @Id            
            AND @Level = 'PROGRAM'                          
                     )                          
              )            
            
            AND            
            (            
        @restrictedUserUid IS NULL OR            
            (@restrictedUserUid IS NOT NULL AND prj.ProjectUId IN (select id            
            from @ProjectsWithAccess))            
        )            
        GROUP BY shgMap.Level04UId,                    
                 shg.Name,      
                 shgmap.ProjectLevel04MapUId,                          
                 location1,                          
                 location2,                          
         location3,                          
                 shgmap.GroupDescription,                          
                 shgMap.MotivationsDesc,                          
                 shgMap.ConcernsDesc,                          
                 shgMap.TGPSLink,                       
                 shgMap.TGPSMapZone,                          
                 shgMap.EstimateNoOfEmployees,                          
                 shgMap.InfluenceLevel,                          
                 shgMap.Involvement,                          
                 shg.Level04UId,                          
                 shgMap.ProjectUId ,      
     shg.Level04Id       
        ORDER BY shg.Level04UId DESC            
        FOR JSON PATH, INCLUDE_NULL_VALUES                          
     ) AS NVARCHAR(MAX)) AS level04TableJSON;                   
                  
                
 --insert into bulkhistory table                        
  INSERT INTO BulkHistory            
        (ClientUId,ProgramUId,ProjectUID,FileName,Type,TransactionType,RecordsCount,Status,CreatedBy)            
    SELECT            
        pr.ClientUId,            
        Pr.ProgramUId,            
        p.projectUId,            
        FileName=null,            
        Type='Stakeholder',            
        TransactionType='Download',            
        count(c.Level04UId) as RecordsCount,            
        Status='SUCCESS',            
        CreatedBy=@UserInfoUId            
    From Project p             
        INNER JOIN Program Pr on Pr.ProgramUId = P.ProgramUId and Pr.RowStatusUId =@ActiveRowStatusUID          
   LEFT JOIN ProjectLevel04Map c ON p.ProjectUId = c.ProjectUId and c.RowStatusUId =@ActiveRowStatusUID           
    WHERE ((p.ProjectUId = @Id AND p.RowStatusUId = '00100000-0000-0000-0000-000000000000' AND @Level='PROJECT' )            
        OR            
        (p.ProgramUId = @Id AND p.RowStatusUId = '00100000-0000-0000-0000-000000000000' AND @Level='PROGRAM' ))            
        AND            
        (            
        @restrictedUserUid IS NULL OR            
        (@restrictedUserUid IS NOT NULL AND p.ProjectUId IN (select id            
        from @ProjectsWithAccess))            
        )            
    group by pr.ClientUId,                           
 Pr.ProgramUId,                           
 p.projectUId                          
                          
                          
        COMMIT TRANSACTION;                          
                
                        
    END TRY                          
    BEGIN CATCH                          
        ROLLBACK TRANSACTION;                          
  SELECT TRY_CAST(                          
               (                          
                   SELECT 'Error occured in retrieving data! ' + ERROR_MESSAGE() AS OutputMessage,            
            0 AS OutputCode            
        FOR JSON PATH                          
               ) AS VARCHAR(MAX)) AS Output_JSON                          
    END CATCH;            
END;