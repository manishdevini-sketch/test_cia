/*Procedure:          dbo.usp_getupcomingcommunication   
Create Date:        2023-03-07     
Author:             Shifan Khan    
Description:        This SP gives overall upcoming communications      
Call by:            Repo - [CP_Admin]      
Affected table(s):        
Used By:            Communication page      
Parameter(s):       @ID - project or program uid      
                    @Level - PROJECT or PROGRAM      
                    @Period - Filter for the time period (This month, Next month, Overall)
Usage:               EXEC [usp_getupcomingcommunication]      
                        @ID = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',      
                        @Level = 'PROJECT',      
                        @Period = 'Next month';      
                            

****************************************************************************************************      
SUMMARY OF CHANGES      
Date(yyyy-mm-dd)    Author              Comments      
------------------- ------------------- ------------------------------------------------------------      
2025-03-12          Shifan Khan         Added @Period parameter to filter results based on the specified time period.  
***************************************************************************************************/      
CREATE PROCEDURE [dbo].[usp_getupcomingcommunication] 
    @ID uniqueidentifier,          
    @Level nvarchar(max),
    @Period nvarchar(max) 
AS          
BEGIN          
    BEGIN TRY        
        DECLARE @Today DATE = CONVERT(DATE, GETDATE());
        DECLARE @ThisMonthStart DATE = DATEFROMPARTS(YEAR(@Today), MONTH(@Today), 1);
        DECLARE @NextMonthStart DATE = DATEADD(MONTH, 1, @ThisMonthStart);
        DECLARE @NextMonthEnd DATE = EOMONTH(@NextMonthStart);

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
    INNER JOIN Project AS prj ON prj.ProjectUId = c.ProjectUId AND prj.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
	INNER JOIN CommContentTypeMap CtMap ON c.CommunicationUId = CtMap.CommunicationUId  AND CtMap.RowStatusUId = '00100000-0000-0000-0000-000000000000'              
	INNER JOIN MasterListItem mlItem ON mlItem.MasterListItemUId = ctMap.ContentTypeUId AND mlItem.RowStatusUId = '00100000-0000-0000-0000-000000000000'              
	INNER JOIN MasterList mlist ON mlist.MasterListUId = mlItem.MasterListUId AND mlist.Name = 'ContentType' AND mlist.RowStatusUId = '00100000-0000-0000-0000-000000000000'              
 WHERE c.Status NOT IN ('Completed', 'Descoped') 
  AND (
                (@Level = 'PROJECT' AND prj.ProjectUId = @ID) OR
                (@Level = 'PROGRAM' AND prj.ProgramUId = @ID) --if level program
            )
        AND (
           (@Period = 'This month' AND c.StartDate > @Today AND c.StartDate < @NextMonthStart) OR
            (@Period = 'Next month' AND c.StartDate >= @NextMonthStart AND c.StartDate <= @NextMonthEnd) OR
            (@Period = 'Overall' AND c.StartDate >= @Today)  -- For overall, only upcoming communications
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
	INNER JOIN Project AS prj ON prj.ProjectUId = c.ProjectUId AND prj.RowStatusUId = '00100000-0000-0000-0000-000000000000'               
    INNER JOIN CommLevel04Map AS comShg ON comShg.CommunicationUId = c.CommunicationUId AND comShg.RowStatusUId = '00100000-0000-0000-0000-000000000000'              
	INNER JOIN ProjectLevel04Map plm  ON plm.Level04UId = comShg.Level04UId AND c.ProjectUId = plm.ProjectUId AND plm.RowStatusUId = '00100000-0000-0000-0000-000000000000'    
	WHERE c.Status NOT IN ('Completed', 'Descoped')     
	 AND (
                (@Level = 'PROJECT' AND prj.ProjectUId = @ID) OR
                (@Level = 'PROGRAM' AND prj.ProgramUId = @ID) --if level program
            )
        AND (
            (@Period = 'This month' AND c.StartDate > @Today AND c.StartDate < @NextMonthStart) OR
            (@Period = 'Next month' AND c.StartDate >= @NextMonthStart AND c.StartDate <= @NextMonthEnd) OR
            (@Period = 'Overall' AND c.StartDate >= @Today)  -- For overall, only upcoming communications
        )

		GROUP BY 
		c.CommunicationUId


        -- Select overall communications for the desired program or project
        SELECT 
            c.CommunicationUId AS communicationId,          
            c.Title AS title,          
            c.StartDate AS startDate,
            c.EndDate AS endDate,
            DATEDIFF(DAY, @Today, c.StartDate) AS days,
			c.Status As status,
			c.projectUId AS projectId,
            prj.Name AS projectName,
			 STRING_AGG(CAST(comShg.Level04UId AS nvarchar(max)), ',') AS StakeholderID,
	  Count(distinct CI.ChangeImpactUId) as ciCount,
	  ctt.ContentType as contentType,
	  emp.empSum as empRange,
   'CO-'+CAST(c.CommunicationId AS nvarchar(max) ) AS commsId
        FROM Communication AS c
        JOIN Project AS prj ON prj.ProjectUId = c.ProjectUId  
		 INNER JOIN CommLevel04Map AS comShg ON comShg.CommunicationUId = c.CommunicationUId AND comShg.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
		LEFT OUTER JOIN #ContentTypeTable ctt on ctt.CommunicationUId = c.CommunicationUId
	LEFT OUTER JOIN  CommCIMap ccmap ON ccmap.CommunicationUId = c.CommunicationUId AND ccmap.RowStatusUId = '00100000-0000-0000-0000-000000000000'       
    LEFT OUTER JOIN  #EmpTable emp ON emp.CommunicationUId = c.CommunicationUId 
        AND prj.RowStatusUId = '00100000-0000-0000-0000-000000000000'          
        left join ChangeImpact CI
            on CI.ChangeImpactUId = ccmap.ChangeImpactUID
                and CI.RowStatusUId = '00100000-0000-0000-0000-000000000000'
                and CI.ChangeImpactStatus <> 'Descoped' 
        WHERE c.Status NOT IN ('Completed', 'Descoped')  
		 AND (
                (@Level = 'PROJECT' AND prj.ProjectUId = @ID) OR
                (@Level = 'PROGRAM' AND prj.ProgramUId = @ID) --if level program
            )
        AND (
            (@Period = 'This month' AND c.StartDate > @Today AND c.StartDate < @NextMonthStart) OR
            (@Period = 'Next month' AND c.StartDate >= @NextMonthStart AND c.StartDate <= @NextMonthEnd) OR
            (@Period = 'Overall' AND c.StartDate >= @Today)  -- For overall, only upcoming communications
        )
		GROUP BY c.CommunicationUId,              
             c.Title,              
             c.StartDate,   
			 c.EndDate,
			 c.ProjectUId,
			 prj.Name,
			 c.ModifiedOn,
			 ctt.ContentType,
			 emp.empSum,
			 c.Status,
			 c.ModifiedOn,
              c.CommunicationId
        ORDER BY 
            c.StartDate;

    END TRY          
    BEGIN CATCH          
        SELECT ERROR_MESSAGE() AS Error          
    END CATCH          
END
GO