/*Procedure:        usp_getcompletedcommunicationandlevel04    
Create Date:        2025-03-10     
Author:             Anshul      
Description:        This SP gives completed communications    
Call by:            Repo - [CP_Communication], [CP_Admin]        
Affected table(s):          
Used By:            Communication page        
Parameter(s):       @ID - project or program uid        
                    @Level - PROJECT or PROGRAM    
    
Usage:              EXEC [usp_getcompletedcommunicationandlevel04]        
                        @ID = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',        
                        @Level = 'PROJECT',
						@period = 'This month'
					 EXEC [usp_getcompletedcommunicationandlevel04]        
                        @ID = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',        
                        @Level = 'PROGRAM',
						@period = 'This month'
                              
****************************************************************************************************        
SUMMARY OF CHANGES        
Date(yyyy-mm-dd)    Author              Comments        
***************************************************************************************************/    
CREATE PROCEDURE [dbo].[usp_getcompletedcommunicationandlevel04] (
@ID uniqueidentifier,            
@Level nvarchar(max),        
@period nvarchar(max),   
@restrictedUserUid UNIQUEIDENTIFIER = NULL        
)            
AS            
BEGIN              
  BEGIN TRY        
	DECLARE @RowStatusUId UNIQUEIDENTIFIER;
    SET @RowStatusUId = '00100000-0000-0000-0000-000000000000'

    DECLARE @ProjectsWithAccess TABLE (id uniqueidentifier);          
        IF @restrictedUserUid IS NOT NULL          
            BEGIN          
        INSERT INTO @ProjectsWithAccess          
        select a.id          
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a          
    END         
   
      -------------------contenttype------------
	  CREATE TABLE #ContentTypeTable
    ( 
	CommunicationUId NVARCHAR(MAX),
	ContentType NVARCHAR(MAX)
	)

	INSERT INTO #ContentTypeTable
		(
		CommunicationUId,
		ContentType
		)
select 
com.CommunicationUId,
STRING_AGG(CAST(mlItem.Name AS nvarchar(max)), ',') AS contentType
from communication com 
    INNER JOIN Project AS prj ON prj.ProjectUId = com.ProjectUId AND prj.RowStatusUId = @RowStatusUId 
	INNER JOIN CommContentTypeMap CtMap ON com.CommunicationUId = CtMap.CommunicationUId  AND CtMap.RowStatusUId = @RowStatusUId              
	INNER JOIN MasterListItem mlItem ON mlItem.MasterListItemUId = ctMap.ContentTypeUId AND mlItem.RowStatusUId = @RowStatusUId              
	INNER JOIN MasterList mlist ON mlist.MasterListUId = mlItem.MasterListUId AND mlist.Name = 'ContentType' AND mlist.RowStatusUId = @RowStatusUId              
WHERE 
	com.Status = 'Completed'
	AND
	(
	@Period = 'Previous month'
	AND (
        -- First Criteria: End Date <= Completed Date and End Date is in the previous month
        (	(com.EndDate IS NOT NULL 
			AND
            com.EndDate <= com.ModifiedOn 
            AND 
			datediff(month, com.EndDate, getdate()) = 1)
			OR
			(com.EndDate IS NULL 
			AND
            com.StartDate <= com.ModifiedOn 
            AND 
			datediff(month, com.StartDate, getdate()) = 1)
        )
        OR
        -- Second Criteria: Completed Date < End Date and Completed Date is in the previous month
        (
            (com.EndDate IS NOT NULL 
			AND 
			com.ModifiedOn < com.EndDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 1)
			OR
			(com.EndDate IS NULL 
			AND 
			com.ModifiedOn < com.StartDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 1)
        ))
	OR
	(
	@Period = 'This month' 
	AND (
        -- First Criteria: End Date <= Completed Date and End Date is in the previous month
        (	(com.EndDate IS NOT NULL 
			AND
            com.EndDate <= com.ModifiedOn 
            AND 
			datediff(month, com.EndDate, getdate()) = 0)
			OR
			(com.EndDate IS NULL 
			AND
            com.StartDate <= com.ModifiedOn 
            AND 
			datediff(month, com.StartDate, getdate()) = 0)
        )
        OR
        -- Second Criteria: Completed Date < End Date and Completed Date is in the previous month
        (
            (com.EndDate IS NOT NULL 
			AND 
			com.ModifiedOn < com.EndDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 0)
			OR
			(com.EndDate IS NULL 
			AND 
			com.ModifiedOn < com.StartDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 0)
        )
    )  )
	OR(
	@Period = 'Overall' 
	AND (
			(
			com.StartDate IS NOT NULL   
			AND com.EndDate IS NULL 
			)
			OR
			(com.EndDate IS NOT NULL)
        )
         
	)
	
	) 

	AND com.RowStatusUId = @RowStatusUId
	AND (              
    (@Level = 'PROJECT'              
    AND prj.ProjectUId = @ID)              
    OR (@Level = 'PROGRAM'              
     AND prj.ProgramUId = @ID)              
    )      
	AND          
        (          
        @restrictedUserUid IS NULL OR          
        (@restrictedUserUid IS NOT NULL AND prj.ProjectUId IN (select id from @ProjectsWithAccess))          
        ) 

	GROUP BY com.CommunicationUId;

	  --------------end--------------------------------




	  -------------employee----------

	   CREATE TABLE #EmpTable (CommunicationUId NVARCHAR(MAX), empSum FLOAT )

	  INSERT INTO #EmpTable(CommunicationUId,empSum)
	  SELECT              
      com.CommunicationUId AS CommunicationID,
	  SUM(    
		CASE      
		WHEN plm.EstimateNoOfEmployees = '[1-10]' THEN (CAST(1 AS FLOAT) + 10) / 2     
		WHEN plm.EstimateNoOfEmployees = '[11-50]' THEN (CAST(11 AS FLOAT) + 50) / 2     
		WHEN plm.EstimateNoOfEmployees = '[51-100]' THEN (CAST(51 AS FLOAT) + 100) / 2      
		WHEN plm.EstimateNoOfEmployees = '[101-500]' THEN (CAST(101 AS FLOAT) + 500) / 2      
		WHEN plm.EstimateNoOfEmployees = '[501-2000]' THEN (CAST(501 AS FLOAT) + 2000) / 2     
		WHEN plm.EstimateNoOfEmployees = '[2001-5000]' THEN (CAST(2001 AS FLOAT) + 5000) / 2      
		WHEN plm.EstimateNoOfEmployees = '5001+' THEN 5001  END     
		)     
	AS empSum  
    FROM Communication AS com    
	INNER JOIN Project AS prj ON prj.ProjectUId = com.ProjectUId AND prj.RowStatusUId = @RowStatusUId               
    INNER JOIN CommLevel04Map AS comShg ON comShg.CommunicationUId = com.CommunicationUId AND comShg.RowStatusUId = @RowStatusUId              
	INNER JOIN ProjectLevel04Map plm  ON plm.Level04UId = comShg.Level04UId AND com.ProjectUId = plm.ProjectUId AND plm.RowStatusUId = @RowStatusUId    
	WHERE 
	com.Status = 'Completed'
	AND
	(
	@Period = 'Previous month'
	AND (
        -- First Criteria: End Date <= Completed Date and End Date is in the previous month
        (	(com.EndDate IS NOT NULL 
			AND
            com.EndDate <= com.ModifiedOn 
            AND 
			datediff(month, com.EndDate, getdate()) = 1)
			OR
			(com.EndDate IS NULL 
			AND
            com.StartDate <= com.ModifiedOn 
            AND 
			datediff(month, com.StartDate, getdate()) = 1)
        )
        OR
        -- Second Criteria: Completed Date < End Date and Completed Date is in the previous month
        (
            (com.EndDate IS NOT NULL 
			AND 
			com.ModifiedOn < com.EndDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 1)
			OR
			(com.EndDate IS NULL 
			AND 
			com.ModifiedOn < com.StartDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 1)
        ))
	OR
	(
	@Period = 'This month' 
	AND (
        -- First Criteria: End Date <= Completed Date and End Date is in the previous month
        (	(com.EndDate IS NOT NULL 
			AND
            com.EndDate <= com.ModifiedOn 
            AND 
			datediff(month, com.EndDate, getdate()) = 0)
			OR
			(com.EndDate IS NULL 
			AND
            com.StartDate <= com.ModifiedOn 
            AND 
			datediff(month, com.StartDate, getdate()) = 0)
        )
        OR
        -- Second Criteria: Completed Date < End Date and Completed Date is in the previous month
        (
            (com.EndDate IS NOT NULL 
			AND 
			com.ModifiedOn < com.EndDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 0)
			OR
			(com.EndDate IS NULL 
			AND 
			com.ModifiedOn < com.StartDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 0)
        )
    )  )
	OR(
	@Period = 'Overall' 
	AND (
			(
			com.StartDate IS NOT NULL   
			AND com.EndDate IS NULL 
			)
			OR
			(com.EndDate IS NOT NULL)
        )
         
	)
	
	) 

	AND com.RowStatusUId = @RowStatusUId
	AND (              
    (@Level = 'PROJECT'              
    AND prj.ProjectUId = @ID)              
    OR (@Level = 'PROGRAM'              
     AND prj.ProgramUId = @ID)              
    )      
	AND          
        (          
        @restrictedUserUid IS NULL OR          
        (@restrictedUserUid IS NOT NULL AND prj.ProjectUId IN (select id from @ProjectsWithAccess))          
        ) 

	group by com.CommunicationUId
	order by com.CommunicationUId ;


	------------------------cicount----------------------

   CREATE TABLE #CITable (CommunicationUId NVARCHAR(MAX), ciCount int )  
  
   INSERT INTO #CITable(CommunicationUId, ciCount)  
   select 
   com.CommunicationUId, 
   Count(distinct ci.ChangeImpactUId) as ciCount  
   from Communication com
   INNER JOIN Project AS prj ON prj.ProjectUId = com.ProjectUId AND prj.RowStatusUId = @RowStatusUId  
   LEFT OUTER JOIN CommCIMap ccm ON ccm.CommunicationUId = com.CommunicationUId AND ccm.RowStatusUId = @RowStatusUId         
   LEFT OUTER JOIN ChangeImpact ci on ci.ChangeImpactUId = ccm.ChangeImpactUId  
                   and ci.RowStatusUId = @RowStatusUId  
                   and ci.ChangeImpactStatus <> 'Descoped' 		
	 WHERE 
	com.Status = 'Completed'
	AND
	(
	@Period = 'Previous month'
	AND (
        -- First Criteria: End Date <= Completed Date and End Date is in the previous month
        (	(com.EndDate IS NOT NULL 
			AND
            com.EndDate <= com.ModifiedOn 
            AND 
			datediff(month, com.EndDate, getdate()) = 1)
			OR
			(com.EndDate IS NULL 
			AND
            com.StartDate <= com.ModifiedOn 
            AND 
			datediff(month, com.StartDate, getdate()) = 1)
        )
        OR
        -- Second Criteria: Completed Date < End Date and Completed Date is in the previous month
        (
            (com.EndDate IS NOT NULL 
			AND 
			com.ModifiedOn < com.EndDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 1)
			OR
			(com.EndDate IS NULL 
			AND 
			com.ModifiedOn < com.StartDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 1)
        ))
	OR
	(
	@Period = 'This month' 
	AND (
        -- First Criteria: End Date <= Completed Date and End Date is in the previous month
        (	(com.EndDate IS NOT NULL 
			AND
            com.EndDate <= com.ModifiedOn 
            AND 
			datediff(month, com.EndDate, getdate()) = 0)
			OR
			(com.EndDate IS NULL 
			AND
            com.StartDate <= com.ModifiedOn 
            AND 
			datediff(month, com.StartDate, getdate()) = 0)
        )
        OR
        -- Second Criteria: Completed Date < End Date and Completed Date is in the previous month
        (
            (com.EndDate IS NOT NULL 
			AND 
			com.ModifiedOn < com.EndDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 0)
			OR
			(com.EndDate IS NULL 
			AND 
			com.ModifiedOn < com.StartDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 0)
        )
    )  )
	OR(
	@Period = 'Overall' 
	AND (
			(
			com.StartDate IS NOT NULL   
			AND com.EndDate IS NULL 
			)
			OR
			(com.EndDate IS NOT NULL)
        )
         
	)
	
	) 

	AND com.RowStatusUId = @RowStatusUId
	AND (              
    (@Level = 'PROJECT'              
    AND prj.ProjectUId = @ID)              
    OR (@Level = 'PROGRAM'              
     AND prj.ProgramUId = @ID)              
    )      
	AND          
        (          
        @restrictedUserUid IS NULL OR          
        (@restrictedUserUid IS NOT NULL AND prj.ProjectUId IN (select id from @ProjectsWithAccess))          
        ) 

  GROUP BY  
  com.CommunicationUId  

	  ------------------------end-------------

	  --------------------main query------------------

      SELECT              
      com.CommunicationUId AS communicationId,              
      com.Title as title,
	  com.StartDate as startDate,
	  com.EndDate as endDate,
	  com.projectUId AS projectId,      
	  prj.Name as projectName,
	  com.Status as status,
	  com.ModifiedOn as modifiedOn,
       CASE  
			WHEN @Period = 'Previous month' AND com.EndDate IS NOT NULL AND com.EndDate <= com.ModifiedOn AND datediff(month, com.EndDate, getdate()) = 1 THEN DATEDIFF(DAY, com.EndDate, GETDATE())
			WHEN @Period = 'Previous month' AND com.EndDate IS NOT NULL AND com.ModifiedOn <com.EndDate AND datediff(month, com.ModifiedOn, getdate()) = 1 THEN DATEDIFF(DAY, com.ModifiedOn, GETDATE())
		 	WHEN @Period = 'Previous month' AND com.EndDate IS NULL AND com.StartDate <= com.ModifiedOn AND datediff(month, com.StartDate, getdate()) = 1 THEN DATEDIFF(DAY, com.StartDate, GETDATE())
			WHEN @Period = 'Previous month' AND com.EndDate IS NULL AND com.ModifiedOn <com.StartDate AND datediff(month, com.ModifiedOn, getdate()) = 1 THEN DATEDIFF(DAY, com.ModifiedOn, GETDATE())
			WHEN @Period = 'This month' AND com.EndDate IS NOT NULL AND com.EndDate <= com.ModifiedOn AND datediff(month, com.EndDate, getdate()) = 0 THEN DATEDIFF(DAY, com.EndDate, GETDATE())
			WHEN @Period = 'This month' AND com.EndDate IS NOT NULL AND com.ModifiedOn < com.EndDate AND datediff(month, com.ModifiedOn, getdate()) = 0 THEN DATEDIFF(DAY, com.ModifiedOn, GETDATE())
		 	WHEN @Period = 'This month' AND com.EndDate IS NULL AND com.StartDate <= com.ModifiedOn AND datediff(month, com.StartDate, getdate()) = 0 THEN DATEDIFF(DAY, com.StartDate, GETDATE())
			WHEN @Period = 'This month' AND com.EndDate IS NULL AND com.ModifiedOn < com.StartDate AND datediff(month, com.ModifiedOn, getdate()) = 0 THEN DATEDIFF(DAY, com.ModifiedOn, GETDATE())
			WHEN @Period = 'Overall' AND com.EndDate IS NOT NULL AND com.EndDate <= com.ModifiedOn THEN DATEDIFF(DAY, com.EndDate, GETDATE())
			WHEN @Period = 'Overall' AND com.EndDate IS NOT NULL AND com.ModifiedOn <= com.EndDate THEN DATEDIFF(DAY, com.ModifiedOn, GETDATE())
		 	WHEN @Period = 'Overall' AND com.EndDate IS NULL AND com.StartDate <= com.ModifiedOn THEN DATEDIFF(DAY, com.StartDate, GETDATE())
			WHEN @Period = 'Overall' AND com.EndDate IS NULL AND com.ModifiedOn <= com.StartDate THEN DATEDIFF(DAY, com.ModifiedOn, GETDATE())
		END as days,
      STRING_AGG(CAST(comShg.Level04UId AS nvarchar(max)), ',') AS StakeholderID,	  
	  ci.ciCount as ciCount, 
	  ctt.ContentType as contentType,
	  emp.empSum as empRange,
    'CO-'+CAST(com.CommunicationId AS nvarchar(max) ) AS commsId
    FROM Communication AS com  
	INNER JOIN Project AS prj ON prj.ProjectUId = com.ProjectUId AND prj.RowStatusUId = @RowStatusUId           
    INNER JOIN CommLevel04Map AS comShg ON comShg.CommunicationUId = com.CommunicationUId AND comShg.RowStatusUId = @RowStatusUId   
	LEFT OUTER JOIN #ContentTypeTable ctt on ctt.CommunicationUId = com.CommunicationUId
	LEFT OUTER JOIN #CITable ci on ci.CommunicationUId = com.CommunicationUId       
    LEFT OUTER JOIN  #EmpTable emp ON emp.CommunicationUId = com.CommunicationUId 
    WHERE 
	com.Status = 'Completed'
	AND
	(
	@Period = 'Previous month'
	AND (
        -- First Criteria: End Date <= Completed Date and End Date is in the previous month
        (	(com.EndDate IS NOT NULL 
			AND
            com.EndDate <= com.ModifiedOn 
            AND 
			datediff(month, com.EndDate, getdate()) = 1)
			OR
			(com.EndDate IS NULL 
			AND
            com.StartDate <= com.ModifiedOn 
            AND 
			datediff(month, com.StartDate, getdate()) = 1)
        )
        OR
        -- Second Criteria: Completed Date < End Date and Completed Date is in the previous month
        (
            (com.EndDate IS NOT NULL 
			AND 
			com.ModifiedOn < com.EndDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 1)
			OR
			(com.EndDate IS NULL 
			AND 
			com.ModifiedOn < com.StartDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 1)
        ))
	OR
	(
	@Period = 'This month' 
	AND (
        -- First Criteria: End Date <= Completed Date and End Date is in the previous month
        (	(com.EndDate IS NOT NULL 
			AND
            com.EndDate <= com.ModifiedOn 
            AND 
			datediff(month, com.EndDate, getdate()) = 0)
			OR
			(com.EndDate IS NULL 
			AND
            com.StartDate <= com.ModifiedOn 
            AND 
			datediff(month, com.StartDate, getdate()) = 0)
        )
        OR
        -- Second Criteria: Completed Date < End Date and Completed Date is in the previous month
        (
            (com.EndDate IS NOT NULL 
			AND 
			com.ModifiedOn < com.EndDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 0)
			OR
			(com.EndDate IS NULL 
			AND 
			com.ModifiedOn < com.StartDate
            AND 
			datediff(month, com.ModifiedOn, getdate()) = 0)
        )
    )  )
	OR(
	@Period = 'Overall' 
	AND (
			(
			com.StartDate IS NOT NULL   
			AND com.EndDate IS NULL 
			)
			OR
			(com.EndDate IS NOT NULL)
        )
         
	)
	
	) 

	AND com.RowStatusUId = @RowStatusUId
	AND (              
    (@Level = 'PROJECT'              
    AND prj.ProjectUId = @ID)              
    OR (@Level = 'PROGRAM'              
     AND prj.ProgramUId = @ID)              
    )      
	AND          
        (          
        @restrictedUserUid IS NULL OR          
        (@restrictedUserUid IS NOT NULL AND prj.ProjectUId IN (select id from @ProjectsWithAccess))          
        ) 
    

	GROUP BY com.CommunicationUId,              
             com.Title,              
             com.StartDate,   
			 com.EndDate,
			 com.ProjectUId,
			 prj.Name,
			 com.ModifiedOn,
			 ctt.ContentType,
			 emp.empSum,
			 com.Status,
			 com.ModifiedOn,
			 com.CommunicationId,
			 ci.ciCount
	order by days
		

	DROP TABLE #ContentTypeTable
	DROP TABLE #EmpTable
  END TRY              
  BEGIN CATCH              
    SELECT              
      ERROR_MESSAGE() AS Error              
  END CATCH              
              
END
GO

