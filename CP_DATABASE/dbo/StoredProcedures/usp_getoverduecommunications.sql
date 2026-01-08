/*Procedure:        usp_getoverduecommunications      
Create Date:        2023-11-06          
Author:             Nidhi        
Description:        This SP gives over due communications      
Call by:            Repo - [CP_Communication], [CP_Admin]          
Affected table(s):            
Used By:            Communication page          
Parameter(s):       @ID - project or program uid          
                    @Level - PROJECT or PROGRAM      
Usage:              EXEC [usp_getoverduecommunications]          
                        @ID = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',          
                        @Level = 'PROJECT'      
****************************************************************************************************          
SUMMARY OF CHANGES          
Date(yyyy-mm-dd)    Author              Comments          
------------------- ------------------- ------------------------------------------------------------          
2023-11-06           Nidhi             Added          
2024-06-19           Aravind           Fixed bug-18348      
2024-08-09           Mouli             Bug 22522    
2024-08-09           Romeo             Adhoc 26367   
2025-03-10           EKANSH            Descoped
***************************************************************************************************/      
CREATE PROCEDURE [dbo].[usp_getoverduecommunications] (@ID uniqueidentifier,              
@Level nvarchar(max),          
@restrictedUserUid UNIQUEIDENTIFIER = NULL          
)              
AS              
BEGIN                
  BEGIN TRY  
    DECLARE @active UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000'         
    DECLARE @ProjectsWithAccess TABLE (id uniqueidentifier);            
        IF @restrictedUserUid IS NOT NULL            
            BEGIN            
        INSERT INTO @ProjectsWithAccess            
        select a.id            
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a            
    END            
    SELECT                
      com.CommunicationUId AS CommunicationID,                
      com.Title,  
     com.projectUId AS projectId,  
      string_agg(CAST(comShg.Level04UId AS nvarchar(max)), ',') AS StakeholderID,                
      DATEDIFF(DAY, com.StartDate, GETDATE()) AS DaysOverDue                
    FROM Project AS prj                
    INNER JOIN  Communication AS com                
      ON prj.ProjectUId = com.ProjectUId                
      AND prj.RowStatusUId = @active                
    INNER JOIN CommLevel04Map AS comShg                
      ON comShg.CommunicationUId = com.CommunicationUId                
      AND comShg.RowStatusUId = @active 
	    Inner join CommCIMap as ComCI ON ComCI.CommunicationUID = comShg.CommunicationUId  AND ComCI.RowStatusUId = @active              
    Inner join ChangeImpact as CI ON CI.ChangeImpactUID = ComCI.ChangeImpactUID   
AND ComCI.RowStatusUId = @active              
    AND CI.ChangeImpactStatus not like 'Descoped'  
    AND CI.RowStatusUId = @active     
WHERE com.Status NOT IN ('Completed', 'Descoped')            
    AND com.StartDate IN (SELECT                
      MIN(communication.StartDate)                
    FROM communication            
INNER JOIN Project AS proj                
      ON proj.ProjectUId = communication.ProjectUId                
    AND proj.RowStatusUId = @active            
    WHERE communication.StartDate < GETDATE()            
AND communication.Status NOT IN ('Completed', 'Descoped') AND communication.RowStatusUId = @active  
AND (                
    (@Level = 'PROJECT'                
    AND proj.ProjectUId = @ID)                
    OR (@Level = 'PROGRAM'                
     AND proj.ProgramUId = @ID)                
    )     
)            
AND (                
    (@Level = 'PROJECT'                
    AND prj.ProjectUId = @ID)                
    OR (@Level = 'PROGRAM'                
     AND prj.ProgramUId = @ID)                
    )        
   AND            
        (            
        @restrictedUserUid IS NULL OR            
        (@restrictedUserUid IS NOT NULL AND prj.ProjectUId IN (select id            
        from @ProjectsWithAccess))            
        )           
    AND com.RowStatusUId = @active                
    GROUP BY com.CommunicationUId,                
             com.Title,                
             com.StartDate,                
             com.Status,   
          com.ProjectUId  
  END TRY                
  BEGIN CATCH                
    SELECT                
      ERROR_MESSAGE() AS Error                
  END CATCH                
END