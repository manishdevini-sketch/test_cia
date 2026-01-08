/*Procedure:          dbo.usp_getdelayedcommunication   
Create Date:        2025-03-10     
Author:             Shifan Khan    
Description:        This SP returns delayed communications based on the provided criteria      
Call by:            Repo - [CP_Admin]      
Affected table(s):        
Used By:            Communication page      
Parameter(s):       @ID - project or program uid      
                    @Level - PROJECT or PROGRAM      
Usage:               EXEC [usp_getdelayedcommunication]      
                        @ID = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',      
                        @Level = 'PROJECT';    
                            

****************************************************************************************************      
SUMMARY OF CHANGES      
Date(yyyy-mm-dd)    Author              Comments      
------------------- ------------------- ------------------------------------------------------------      
  
  
***************************************************************************************************/      
CREATE PROCEDURE [dbo].[usp_getdelayedcommunication] 
    @ID uniqueidentifier,          
    @Level nvarchar(max)       
AS          
BEGIN          
    BEGIN TRY  
	    DECLARE @RowStatusUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';      
        DECLARE @Today DATE = CONVERT(DATE, GETDATE());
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
c.CommunicationUId,
STRING_AGG(CAST(mlItem.Name AS nvarchar(max)), ',') AS contentType
from communication c 
    INNER JOIN Project AS prj ON prj.ProjectUId = c.ProjectUId AND prj.RowStatusUId = @RowStatusUId
	INNER JOIN CommContentTypeMap CtMap ON c.CommunicationUId = CtMap.CommunicationUId  AND CtMap.RowStatusUId = @RowStatusUId              
	INNER JOIN MasterListItem mlItem ON mlItem.MasterListItemUId = ctMap.ContentTypeUId AND mlItem.RowStatusUId = @RowStatusUId              
	INNER JOIN MasterList mlist ON mlist.MasterListUId = mlItem.MasterListUId AND mlist.Name = 'ContentType' AND mlist.RowStatusUId = @RowStatusUId              
 WHERE c.Status NOT IN ('Completed', 'Descoped') 
 AND (
                (@Level = 'PROJECT' AND prj.ProjectUId = @ID) OR
                (@Level = 'PROGRAM' AND prj.ProgramUId = @ID) --if level program
            )
        AND (
            (c.Status = 'Not started' AND c.StartDate < @Today) OR
            (c.Status IN ('In progress', 'Under Review', 'Sent For Approval') AND (c.EndDate < @Today OR (c.EndDate IS NULL AND c.StartDate < @Today)))
        )

		GROUP BY
		c.CommunicationUId

		-------------employee----------

	   CREATE TABLE #EmpTable (CommunicationUId NVARCHAR(MAX), empSum FLOAT )

	  INSERT INTO #EmpTable(CommunicationUId,empSum)
	  SELECT              
      c.CommunicationUId AS CommunicationID,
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
    FROM Communication AS c    
	INNER JOIN Project AS prj ON prj.ProjectUId = c.ProjectUId AND prj.RowStatusUId = @RowStatusUId               
    INNER JOIN CommLevel04Map AS comShg ON comShg.CommunicationUId = c.CommunicationUId AND comShg.RowStatusUId = @RowStatusUId              
	INNER JOIN ProjectLevel04Map plm  ON plm.Level04UId = comShg.Level04UId AND c.ProjectUId = plm.ProjectUId AND plm.RowStatusUId = @RowStatusUId    
	LEFT OUTER JOIN CommCIMap cim
		on cim.CommunicationUId = c.CommunicationUId
		and c.RowStatusUId = @RowStatusUId
	 LEFT OUTER JOIN ChangeImpact ci
		on ci.ChangeImpactUId = cim.ChangeImpactUId
		and ci.RowStatusUId = @RowStatusUId
		and ci.ChangeImpactStatus <> 'Descoped'
	WHERE c.Status NOT IN ('Completed', 'Descoped') 
	AND (
                (@Level = 'PROJECT' AND prj.ProjectUId = @ID) OR
                (@Level = 'PROGRAM' AND prj.ProgramUId = @ID)
            )
        AND (
            (c.Status = 'Not started' AND c.StartDate < @Today) OR
            (c.Status IN ('In progress', 'Under Review', 'Sent For Approval') AND (c.EndDate < @Today OR (c.EndDate IS NULL AND c.StartDate < @Today)))
        ) 

		GROUP BY
		c.CommunicationUId

	 -------------cicount-----------------
	CREATE TABLE #CITable (CommunicationUId NVARCHAR(MAX), ciCount int )  
  
   INSERT INTO #CITable(CommunicationUId, ciCount)  
   select 
   c.CommunicationUId, 
   Count(distinct ci.ChangeImpactUId) as ciCount 
   from Communication c
   INNER JOIN Project AS prj ON prj.ProjectUId = c.ProjectUId AND prj.RowStatusUId = @RowStatusUId  
   LEFT OUTER JOIN CommCIMap ccm ON ccm.CommunicationUId = c.CommunicationUId AND ccm.RowStatusUId = @RowStatusUId         
   LEFT OUTER JOIN ChangeImpact ci on ci.ChangeImpactUId = ccm.ChangeImpactUId  
                   and ci.RowStatusUId = @RowStatusUId  
                   and ci.ChangeImpactStatus <> 'Descoped' 		
	WHERE c.Status NOT IN ('Completed', 'Descoped')   
	AND (  
                (@Level = 'PROJECT' AND prj.ProjectUId = @ID) OR  
                (@Level = 'PROGRAM' AND prj.ProgramUId = @ID)  
            )  
        AND (  
            (c.Status = 'Not started' AND c.StartDate < @Today) OR  
            (c.Status IN ('In progress', 'Under Review', 'Sent For Approval') AND (c.EndDate < @Today OR (c.EndDate IS NULL AND c.StartDate < @Today)))  
        )     
  GROUP BY  
  c.CommunicationUId  
 
		----------------main query-------

        SELECT 
            c.CommunicationUId AS communicationId,          
            c.Title AS title,          
            c.StartDate AS startDate,
            c.EndDate AS endDate,
            ABS(DATEDIFF(DAY, @Today, ISNULL(c.EndDate, c.StartDate))) AS days,
			c.projectUId AS projectId,
            prj.Name AS projectName,
			STRING_AGG(CAST(comShg.Level04UId AS nvarchar(max)), ',') AS StakeholderID,
			ci.ciCount as ciCount, 
			 ctt.ContentType as contentType,
            emp.empSum as empRange,
            'CO-'+CAST(c.CommunicationId AS nvarchar(max) ) AS commsId
        FROM Communication AS c
        JOIN Project AS prj ON prj.ProjectUId = c.ProjectUId  
		 INNER JOIN CommLevel04Map AS comShg ON comShg.CommunicationUId = c.CommunicationUId AND comShg.RowStatusUId = @RowStatusUId   
		 LEFT OUTER JOIN #ContentTypeTable ctt on ctt.CommunicationUId = c.CommunicationUId
	 LEFT OUTER JOIN #CITable ci on ci.CommunicationUId = c.CommunicationUId   
	LEFT OUTER JOIN  #EmpTable emp ON emp.CommunicationUId = c.CommunicationUId 
        AND prj.RowStatusUId = @RowStatusUId          
        WHERE c.Status NOT IN ('Completed', 'Descoped') 
		AND (
                (@Level = 'PROJECT' AND prj.ProjectUId = @ID) OR
                (@Level = 'PROGRAM' AND prj.ProgramUId = @ID)
            )
        AND (
            (c.Status = 'Not started' AND c.StartDate < @Today) OR
            (c.Status IN ('In progress', 'Under Review', 'Sent For Approval') AND (c.EndDate < @Today OR (c.EndDate IS NULL AND c.StartDate < @Today)))
        )
        GROUP BY 
            c.StartDate,
			c.Title,              
             c.StartDate,   
			 c.EndDate,
			 c.ProjectUId,
			 prj.Name,
			 c.ModifiedOn,
			 ctt.ContentType,
			 emp.empSum,
			 c.Status,
			 c.CommunicationUId,
             c.CommunicationId, 
			ci.ciCount

			 ORDER BY 
            days DESC;


			 DROP TABLE #ContentTypeTable
	DROP TABLE #EmpTable
 DROP TABLE #CITable

    END TRY          
    BEGIN CATCH          
        SELECT ERROR_MESSAGE() AS Error          
    END CATCH          
END
GO