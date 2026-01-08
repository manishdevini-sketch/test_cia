/* 
Procedure: [usp_getClientLevels]] 
Create Date: 2024-03-05 
Author: Amiel Romeo Casabar 
Description: This SP will return Client details with levels 
Call by: Repo - [CP_Admin] 
Affected table(s): 
Usage: EXEC dbo.[usp_getClientLevels] 
****************************************************************************************************************** 
SUMMARY OF CHANGES 
Date(yyyy-mm-dd)          Author              Comments 
------------------- ------------------- -------------------------------------------------------------------------- 
2024-03-05 Amiel     Romeo Casabar       Created this stored procedure 
****************************************************************************************************************** 
*/ 

CREATE PROCEDURE [dbo].[usp_getClientLevels]  
AS

BEGIN 
BEGIN TRY

WITH ClientLabelCTE AS (  
    SELECT  
        ClientUId,  
        MAX(CASE WHEN Field = 'Level01' THEN LabelName END) AS Level01Label,  
        MAX(CASE WHEN Field = 'Level02' THEN LabelName END) AS Level02Label  
    FROM  
        ClientLabelMap  
    WHERE  
        RowStatusUId = '00100000-0000-0000-0000-000000000000'  
    GROUP BY  
        ClientUId  
)  
SELECT    
    c.ClientUId AS clientUid,    
    c.Name AS clientName,    
    cl.Level01Label AS label1Name,    
    cl.Level02Label AS label2Name,    
    lvl1.LevelUId AS level1Uid,    
    lvl1.Name AS level1Name,    
    lvl2.LevelUId AS level2Uid,    
    lvl2.Name AS level2Name    
FROM    
    [Client] c    
INNER JOIN    
    ClientLabelCTE cl ON c.ClientUId = cl.ClientUId    
INNER JOIN    
    LevelHierarchy lvl1 ON c.ClientUId = lvl1.ClientUId  
	AND lvl1.Level = 1
INNER JOIN    
    LevelHierarchy lvl2 ON lvl1.LevelUId = lvl2.ParentId
	AND lvl2.Level = 2
ORDER BY    
    c.ClientUId, lvl1.LevelUId, lvl2.LevelUId;   
 END TRY                              
  BEGIN CATCH                     
    SELECT                              
      ERROR_MESSAGE() AS ErrorMessage                              
  END CATCH  
END

