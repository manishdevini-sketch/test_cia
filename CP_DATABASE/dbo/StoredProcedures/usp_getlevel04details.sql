/*
Procedure:          [usp_getlevel04details]
Create Date:        2024-05-08
Author:             Anshul Gupta
Description:        Created SP for getting the data for level04 by id
Call by:            Repo - [CP_Stakeholder]          
Affected table(s):  Level04,Level04PersonaMap,Level04LocationHierarchyMap,Level04Level03Map,ProjectLevel04Map,    
					LocationHierarchy, Project, program   
               
Parameter(s):       @Level04UId  
Usage1:				EXEC [usp_getlevel04details] @Level04UId=null, @ClientId= null
Usage2:				EXEC [usp_getlevel04details] @Level04UId='26FEDDD5-3B92-469E-BCAD-C5CE58B9CA4F',
					@ClientId='BF21B0F0-3C20-4287-A62C-269A85069956'


****************************************************************************************************
SUMMARY OF CHANGES
Date(yyyy-mm-dd)    Author              Comments
------------------- ------------------- ------------------------------------------------------------
2024-05-08			Anshul Gupta	Created SP for getting the data for level04 by id 
2025-04-08    Madikonda Ajay Kumar  US35928: added redesigned table changes and removed json response
**************************************************************************************************
*/

CREATE PROCEDURE [dbo].[usp_getlevel04details] 
    @Level04UId uniqueidentifier,  
    @restrictedUserUid UNIQUEIDENTIFIER = NULL,
	@ClientId uniqueidentifier
AS  
BEGIN    
    SET NOCOUNT ON;  	
	BEGIN TRY 
	BEGIN TRANSACTION;    

        DECLARE @ProjectsWithAccess TABLE (id uniqueidentifier);  

        IF @restrictedUserUid IS NOT NULL  
        BEGIN  
			INSERT INTO @ProjectsWithAccess  
			select a.id from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a  
		END  
  
		DECLARE @ClientUId uniqueidentifier 
		DECLARE @ProjectUId uniqueidentifier 
		DECLARE @RowStatusUId uniqueidentifier    
  		SET @RowStatusUId = '00100000-0000-0000-0000-000000000000' 

		
		SET @ProjectUId = (SELECT pl4.ProjectUId FROM level04 l4  
		JOIN ProjectLevel04Map pl4 ON pl4.Level04UId=l4.Level04UId AND pl4.RowStatusUId =@RowStatusUId
		WHERE l4.Level04UId = @Level04UId AND l4.RowStatusUId = @RowStatusUId)

		SET @ClientUId = (SELECT prg.ClientUId FROM level04 l4  
		JOIN ProjectLevel04Map pl4 ON pl4.Level04UId=l4.Level04UId AND pl4.RowStatusUId =@RowStatusUId
		JOIN Project prj ON prj.ProjectUId = pl4.ProjectUId AND prj.RowStatusUId = @RowStatusUId 
		JOIN Program prg ON prg.ProgramUId = prj.ProgramUId AND prg.RowStatusUId = @RowStatusUId
		WHERE l4.Level04UId = @Level04UId AND l4.RowStatusUId = @RowStatusUId)

		-------------------clientUId validation------------------
		DECLARE @error VARCHAR(MAX) 
		SET @error = dbo.fn_convert_error('403','Forbidden') 

		IF(@ClientUId <> @ClientId)
		BEGIN  
		THROW 50000, @error, 1;  
		END ;
		-------------------clientUId validation End ------------------
        SELECT  
        l4.Level04UId as stakeholderGroups,  
        l4.Level04Id as level04Id,  
        l4.Name as stakeholderGroupName,  
        pl4.GroupDescription as description,  
        pl4.MotivationsDesc as motivations,  
        pl4.ConcernsDesc as barriers,  
        pl4.EstimateNoOfEmployees as numOfEmployees,  
        pl4.TGPSLink as tgpsLink,  
        pl4.TGPSMapZone as tgpsStatus,  
        pl4.ProjectLevel04MapUId,  
        CASE                
			WHEN pl4.InfluenceLevel=1 THEN 'Low'                
			WHEN pl4.InfluenceLevel=2 THEN 'Medium'                
			WHEN pl4.InfluenceLevel=3 THEN 'High'                  
		END AS influence,  
        CASE                
			WHEN pl4.Involvement=1 THEN 'Low'                
			WHEN pl4.Involvement=2 THEN 'Medium'                
			WHEN pl4.Involvement=3 THEN 'High'                
			WHEN pl4.Involvement = 0 THEN 'TBD'                
		END AS involvement ,  
        @ProjectUId AS ProjectUId
		INTO #ProjectLevel04  
		FROM level04 l4  
        JOIN ProjectLevel04Map pl4 ON pl4.Level04UId=l4.Level04UId AND pl4.RowStatusUId =@RowStatusUId 
		WHERE l4.Level04UId = @Level04UId AND l4.RowStatusUId=@RowStatusUId  
        AND (@restrictedUserUid IS NULL OR (@restrictedUserUid IS NOT NULL AND @ProjectUId IN (SELECT id FROM @ProjectsWithAccess))); 
  
		 ----------------------------------------Workstreams-----------------------------------  

		WITH wscte AS(SELECT DISTINCT plm.stakeholderGroups FROM #ProjectLevel04 AS plm  
		INNER JOIN ProjectWorkstreamMap AS pws ON plm.ProjectUId=pws.ProjectUId 
		AND pws.RowStatusUId =@RowStatusUId)  
  
		SELECT DISTINCT plm.stakeholderGroups, STRING_AGG(CONVERT(VARCHAR(MAX),pws.ProjectWorkstreamMapUId)+','+pws.WorkstreamName,'|') as workstreams 
		INTO #workstream  
		FROM #ProjectLevel04 AS plm  
		JOIN wscte ON wscte.stakeholderGroups =plm.stakeholderGroups  
        INNER JOIN ProjectWorkstreamMap AS pws ON plm.ProjectUId=pws.ProjectUId 
			AND pws.RowStatusUId =@RowStatusUId      
		GROUP BY plm.stakeholderGroups  
		
		 ------------------get communication details--------------------------     
        SELECT pl4.stakeholderGroups, pl4.ProjectUId, COUNT(DISTINCT(comml4.CommLevel04MapUId)) as numLinkedComms   
		INTO #communication FROM #ProjectLevel04 pl4  
        LEFT JOIN CommLevel04Map comml4 on comml4.Level04UId=pl4.stakeholderGroups  
            AND comml4.RowStatusUId =@RowStatusUId  
        INNER JOIN Communication comm on comm.CommunicationUId=comml4.CommunicationUId  
            AND pl4.ProjectUId=comm.ProjectUId  
            AND comm.RowStatusUId =@RowStatusUId  
		GROUP BY pl4.stakeholderGroups, pl4.ProjectUId  

		 -----------------------get changeimpact details----------------------------------------------------      
  
        SELECT pl4.stakeholderGroups, pl4.ProjectUId, 
		COUNT(DISTINCT(cil4.CILevel04MapUId)) as numLinkedCI,  
        ROUND(SUM(CAST(ci.[People] AS FLOAT)) / COUNT(*), 2) AS ciScorePeople,  
        ROUND(SUM(CAST(ci.[Technology] AS FLOAT)) / COUNT(*), 2) AS ciScoreTech,  
        ROUND(SUM(CAST(ci.[Process] AS FLOAT)) / COUNT(*), 2) AS ciScoreProcess  
		INTO #changeimpact  
		FROM #ProjectLevel04 pl4  
        LEFT JOIN CILevel04Map cil4 on cil4.level04UId=pl4.stakeholderGroups  
            AND cil4.RowStatusUId =@RowStatusUId  
        INNER JOIN ChangeImpact ci on ci.ChangeImpactUId=cil4.ChangeImpactUId  
            AND pl4.ProjectUId=ci.ProjectUId  
            AND ci.RowStatusUId =@RowStatusUId  
		GROUP BY pl4.stakeholderGroups,pl4.ProjectUId  
		
        ---------------------------get location1,location2,location3 details--------------------------------------------------          
        
        SELECT DISTINCT PM.ProjectLevel04MapUId, LM.LocationUId location3uid, L3.Level,L3.Name,L1.LocationUId location1uid,L1.Level level1,L1.Name level1name,L2.LocationUId location2uid,L2.Level level2,L2.Name level2name    
		INTO #locationtemp3      
		FROM #ProjectLevel04 PM      
		LEFT JOIN 
			Level04LocationHierarchyMap LM 
		ON Lm.ProjectLevel04MapUId = PM.ProjectLevel04MapUId        
    	LEFT JOIN        
    		LocationHierarchy L3                 
    	ON L3.locationUid =  LM.locationUid 
        AND L3.rowstatusuid = @RowstatusUId    
		AND L3.Level = 3 
		LEFT JOIN       
    		LocationHierarchy L2                  
    	ON (L2.locationUid =  CASE 
                            WHEN L3.parentid IS NOT NULL THEN   L3.parentid
                            ELSE  LM.locationUid 
                          END)
    	AND L2.rowstatusuid = @RowstatusUId   
		AND L2.Level = 2   
   		LEFT JOIN       
    		LocationHierarchy L1                  
    	ON (L1.locationUid = CASE 
                            WHEN L2.parentid IS NOT NULL THEN   L2.parentid
                            ELSE  LM.locationUid 
                          END)
    	AND L1.rowstatusuid = @RowstatusUId  
		AND L1.Level = 1
		WHERE 
    		L1.ClientUId = @ClientUId 
    		AND LM.RowStatusUId = @RowStatusUId   ;    
			
		WITH loc3cte AS (SELECT DISTINCT lt3.ProjectLevel04MapUId FROM #locationtemp3 lt3)      

		SELECT DISTINCT lt3.ProjectLevel04MapUId, (STRING_AGG(CONVERT(VARCHAR(MAX), lt3.location3uid) +',' + CONVERT(VARCHAR(MAX), CASE WHEN lt3.Level = 3 THEN lt3.Name END),'|')) location3    
		INTO #location3      
		FROM #locationtemp3 lt3       
		JOIN loc3cte ON loc3cte.ProjectLevel04MapUId = lt3.ProjectLevel04MapUId      
		GROUP BY lt3.ProjectLevel04MapUId  ;
		
		WITH loc3cte AS (SELECT DISTINCT lt3.ProjectLevel04MapUId FROM #locationtemp3 lt3)      
		SELECT DISTINCT lt3.ProjectLevel04MapUId, (STRING_AGG(CONVERT(VARCHAR(MAX), lt3.location2uid) + ',' + CONVERT(VARCHAR(MAX), CASE WHEN lt3.level2 = 2 THEN lt3.level2name END),'|')) location2   
		INTO #location2      
		FROM #locationtemp3 lt3      
		JOIN loc3cte ON loc3cte.ProjectLevel04MapUId=lt3.ProjectLevel04MapUId      
		GROUP BY lt3.ProjectLevel04MapUId ;

		WITH loc3cte AS (SELECT DISTINCT lt3.ProjectLevel04MapUId FROM #locationtemp3 lt3)   
			
		SELECT DISTINCT lt3.ProjectLevel04MapUId, (STRING_AGG(CONVERT(VARCHAR(MAX), lt3.location1uid) + ',' + CONVERT(VARCHAR(MAX), CASE WHEN lt3.level1 = 1 THEN lt3.level1name END),'|')) location1   
		INTO #location1      
		FROM #locationtemp3 lt3      
		JOIN loc3cte ON loc3cte.ProjectLevel04MapUId=lt3.ProjectLevel04MapUId      
		GROUP BY lt3.ProjectLevel04MapUId ;  
		  
     -------------------------- get persona details -----------------------------          
  
        SELECT DISTINCT PM.stakeholderGroups, STRING_AGG(CONVERT(VARCHAR(MAX),LM.Level04PersonaMapUId)+','+LM.PersonaName,'|') personas
		INTO #persona  
		FROM #ProjectLevel04 PM  
        JOIN Level04PersonaMap LM ON Lm.ProjectLevel04MapUId = PM.ProjectLevel04MapUId  
			AND LM.RowStatusUId =@RowStatusUId  
		GROUP BY PM.stakeholderGroups  
				
		------------------------get organisation details----------------------          
  
        SELECT DISTINCT pm.stakeholderGroups, (STRING_AGG(CONVERT(VARCHAR(MAX), l1.LevelUId) + ',' + CONVERT(VARCHAR(MAX), CASE WHEN l1.Level = 1 THEN l1.Name END),'|')) as organizations
		INTO #organization  
		FROM #ProjectLevel04 pm      
        INNER JOIN Level04Level03Map as l4l3 on pm.stakeholderGroups=l4l3.Level04UId      
            AND l4l3.RowstatusUId=@RowStatusUId      
        INNER JOIN LevelHierarchy as l3 on l3.LevelUId=l4l3.Level03UId     
		AND l3.RowstatusUId=@RowStatusUId      
				INNER JOIN LevelHierarchy as l2 on l3.ParentId=l2.LevelUId     
		AND l2.RowstatusUId=@RowStatusUId      
				INNER JOIN LevelHierarchy as l1 on l1.LevelUId=l2.ParentId    
		AND l2.RowstatusUId=@RowStatusUId      
		AND l1.Clientuid=@ClientUId      
		GROUP BY pm.stakeholderGroups
		
		------------------------------- get bussiness details -----------------------------------         
		
        SELECT DISTINCT pm.stakeholderGroups, (STRING_AGG(CONVERT(VARCHAR(MAX), l2.LevelUId) + ',' + CONVERT(VARCHAR(MAX), CASE WHEN l2.Level = 2 THEN l2.Name END),'|')) as businessAreas
		INTO #business  
		FROM #ProjectLevel04 pm  
        INNER JOIN Level04Level03Map as l4l3 on pm.stakeholderGroups=l4l3.Level04UId      
            AND l4l3.RowstatusUId=@RowStatusUId      
        INNER JOIN LevelHierarchy as l3 on l3.LevelUId=l4l3.Level03UId     
		AND l3.RowstatusUId=@RowStatusUId      
				INNER JOIN LevelHierarchy as l2 on l3.ParentId=l2.LevelUId     
		AND l2.RowstatusUId=@RowStatusUId      
				INNER JOIN LevelHierarchy as l1 on l1.LevelUId=l2.ParentId     
		AND l2.RowstatusUId=@RowStatusUId      
		AND l1.clientuid=@ClientUId      
		GROUP BY pm.stakeholderGroups
				
  
        ------------------------get sub bussiness details ------------------------------------          
  
        SELECT DISTINCT pm.stakeholderGroups, (STRING_AGG(CONVERT(VARCHAR(MAX), l3.LevelUId) + ',' + CONVERT(VARCHAR(MAX), CASE WHEN l3.Level = 3 THEN l3.Name END),'|')) as subBusinessAreas      
		INTO #subbussinessarea      
		FROM #ProjectLevel04 pm      
				INNER JOIN Level04Level03Map as l4l3 on pm.stakeholderGroups=l4l3.Level04UId      
					AND l4l3.RowstatusUId=@RowStatusUId      
				INNER JOIN LevelHierarchy as l3 on l3.LevelUId=l4l3.Level03UId     
		AND l3.RowstatusUId=@RowStatusUId      
				INNER JOIN LevelHierarchy as l2 on l3.ParentId=l2.LevelUId     
		AND l2.RowstatusUId=@RowStatusUId      
				INNER JOIN LevelHierarchy as l1 on l1.LevelUId=l2.ParentId     
		AND l2.RowstatusUId=@RowStatusUId      
		AND l1.clientuid=@ClientUId      
		GROUP BY pm.stakeholderGroups     

	----------------------------------Aggregate all the queries-------------------
	
        DECLARE @mainQuery NVARCHAR(MAX);  
        DECLARE @Conditions NVARCHAR(MAX);
		DECLARE @finalQuery NVARCHAR(MAX)  
		DECLARE @groupby NVARCHAR(MAX)   
		
        
		SET @mainQuery ='select             
	plm.stakeholderGroups,    
	plm.Level04Id,    
	plm.stakeholderGroupName,              
	plm.description,            
	plm.barriers,            
	plm.motivations,            
	plm.tgpsLink,            
	plm.tgpsStatus,            
	plm.influence,         
	plm.numOfEmployees,        
	plm.involvement,            
	''[''+w.workstreams+'']'' as workstreams,
	CASE                
		WHEN c.ciScorePeople=0 THEN ''No Impact''                
		WHEN c.ciScorePeople>0 and c.ciScorePeople<=2 THEN ''Low''                
		WHEN c.ciScorePeople>2 and c.ciScorePeople<=3 THEN ''Medium''                
		WHEN c.ciScorePeople>3 and c.ciScorePeople<=5 THEN ''High''               
	END AS ciScorePeople,                
    CASE                
		WHEN c.ciScoreTech=0 THEN ''No Impact''               
		WHEN c.ciScoreTech>0 and c.ciScoreTech<=2 THEN ''Low''               
		WHEN c.ciScoreTech>2 and c.ciScoreTech<=3 THEN ''Medium''                
		WHEN c.ciScoreTech>3 and c.ciScoreTech<=5 THEN ''High''                
    END AS ciScoreTech,                
    CASE                
		WHEN c.ciScoreProcess=0 THEN ''No Impact''               
		WHEN c.ciScoreProcess>0 and c.ciScoreProcess<=2 THEN ''Low''                
		WHEN c.ciScoreProcess>2 and c.ciScoreProcess<=3 THEN ''Medium''                
		WHEN c.ciScoreProcess>3 and c.ciScoreProcess<=5 THEN ''High''                
    END AS ciScoreProcess,           
	c.numLinkedCI,         
	comm.numLinkedComms,    
	''[''+ps.personas+'']'' as personas,    
	''[''+t.location1+'']'' as location1,          
	''[''+t1.location2+'']'' as location2,              
	''[''+t2.location3+'']'' as location3,    
	''[''+o.organizations+'']'' as organizations,            
	''[''+b.businessAreas+'']'' as businessAreas,
	''[''+s.subBusinessAreas+'']'' as subBusinessAreas  
	FROM #ProjectLevel04 as plm'  


	SET @Conditions = '
 LEFT JOIN #workstream as w on plm.stakeholderGroups=w.stakeholderGroups   
 LEFT JOIN #location1 as t on plm.ProjectLevel04MapUId = t.ProjectLevel04MapUId   
 LEFT JOIN #location2 as t1 on plm.ProjectLevel04MapUId = t1.ProjectLevel04MapUId   
 LEFT JOIN #location3 as t2 on plm.ProjectLevel04MapUId = t2.ProjectLevel04MapUId  
 LEFT JOIN #changeimpact as c on c.stakeholderGroups=plm.stakeholderGroups and c.ProjectUId=plm.ProjectUId
 LEFT JOIN #communication as comm on plm.stakeholderGroups=comm.stakeholderGroups and comm.ProjectUId=plm.ProjectUId    
 LEFT JOIN #persona ps on ps.stakeholderGroups = plm.stakeholderGroups    
 LEFT JOIN #organization  o on o.stakeholderGroups = plm.stakeholderGroups          
 LEFT JOIN #subbussinessarea  s on  s.stakeholderGroups = plm.stakeholderGroups         
 LEFT JOIN #business  b on  b.stakeholderGroups = plm.stakeholderGroups      
'  

	SET @groupby = '    
	GROUP BY             
	plm.stakeholderGroups,     
	plm.Level04Id,    
	plm.stakeholderGroupName,            
	plm.description,            
	plm.barriers,            
	plm.motivations,            
	plm.tgpsLink,            
	plm.tgpsStatus,            
	plm.influence,            
	plm.involvement,    
	plm.numOfEmployees,       
	w.workstreams,
	comm.numLinkedComms, 
	ps.personas,    
	t.location1,          
	t1.location2,          
	t2.location3,    
	o.organizations,    
	s.subBusinessAreas,          
	b.businessAreas,    
	c.ciScorePeople,            
	c.ciScoreTech,            
	c.ciScoreProcess,            
	c.numLinkedCI
	' 
	
	SET @finalQuery = @mainQuery + @Conditions + @groupby  
    Execute sp_executesql @finalQuery;    
  
		drop table #workstream   
        drop table #locationtemp3  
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
    BEGIN CATCH              
        ROLLBACK TRANSACTION;    
		SELECT (dbo.fn_error_handler(ERROR_NUMBER(),ERROR_MESSAGE())) as error             
    END CATCH;  
END;
GO

