    
/*Procedure:        dbo.[usp_getfaitguecommunications]     
Create Date:        2024-06-10       
Author:             anshul      
Description:        This SP gives faitgue communications count     
Call by:            Repo - [CP_Communication], [CP_Admin]        
Affected table(s):          
Used By:            Communication page        
Parameter(s):       @ID - project or program uid        
                    @Level - PROJECT or PROGRAM        
Usage:              EXEC [usp_getfaitguecommunications_v2]       
                        @ID = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',        
                        @Level = 'PROJECT',        
                              
****************************************************************************************************        
SUMMARY OF CHANGES        
Date(yyyy-mm-dd)     Author              Comments        
------------------- ------------------- ------------------------------------------------------------        
2024-06-10           Anshul             creating v2 for getting level03 data on program level        
2024-06-10   Esakiya    Removed the fucntion fn_FetchProjectIds for RBAC changes( [fn_projectAccessWithRead] will be used)    
26-08-2024   Anshul    At program level getting unique communication count    
    
***************************************************************************************************    
    
*/        
CREATE PROCEDURE [dbo].[usp_getfaitguecommunications]       
(      
 @ID uniqueidentifier,                  
 @Level nvarchar(max)  ,            
 @restrictedUserUid UNIQUEIDENTIFIER = NULL        
)              
AS                  
BEGIN   
DECLARE @Active NVARCHAR(MAX) = '00100000-0000-0000-0000-000000000000';   
  BEGIN TRY             
            
   DECLARE @ProjectsWithAccess TABLE       
   (      
   id uniqueidentifier      
   );              
      
   IF @restrictedUserUid IS NOT NULL              
   BEGIN              
        INSERT INTO @ProjectsWithAccess              
        select a.id from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a              
    END              
                  
 DECLARE @dateLessThan DATE;                  
 SET @dateLessThan = DATEADD(DAY, -14, GETDATE());                  
         
   -------------------------Project Level-------------------------      
      
    IF (@level='PROJECT')             
 BEGIN        
        
 SELECT        
 COUNT(c.CommunicationUId) as fatigue_count,                  
 shg.Level04UId  as id,                  
  --plm.ProjectLevel04MapUId as StakeholderID,                  
 shg.Name as name,                  
 mlItem.Name as contentTypeDesc                  
 FROM Communication AS c                  
 INNER JOIN CommContentTypeMap CtMap ON c.CommunicationUId = CtMap.CommunicationUId  AND CtMap.RowStatusUId = @Active                  
 INNER JOIN MasterListItem mlItem ON mlItem.MasterListItemUId = ctMap.ContentTypeUId AND mlItem.RowStatusUId = @Active                  
 INNER JOIN MasterList mlist ON mlist.MasterListUId = mlItem.MasterListUId AND mlist.Name = 'ContentType' AND mlist.RowStatusUId = @Active                  
 INNER JOIN CommLevel04Map AS cshg ON c.CommunicationUId = cshg.CommunicationUId  AND cshg.RowStatusUId = @Active                  
 INNER JOIN Level04 AS shg on shg.Level04UId = cshg.Level04UId AND shg.RowStatusUId = @Active                  
 INNER JOIN ProjectLevel04Map plm on plm.Level04UId = shg.Level04UId And plm.RowStatusUId = @Active                   
 And plm.ProjectUId = c.ProjectUId                  
 JOIN Project AS prj  ON prj.ProjectUId = c.ProjectUId  AND prj.RowStatusUId = @Active       
 INNER JOIN ChangeImpact ci ON ci.ProjectUId = prj.ProjectUId AND ci.RowStatusUId = @Active AND ci.ChangeImpactStatus != 'Descoped'               
    WHERE                  
 (@Level = 'PROJECT' AND prj.ProjectUId = @ID)                  
 AND (@restrictedUserUid IS NULL OR (@restrictedUserUid IS NOT NULL AND prj.ProjectUId IN (select id from @ProjectsWithAccess)))       
 AND c.RowStatusUId = @Active                  
 AND c.StartDate BETWEEN @dateLessThan AND GETDATE()                  
    GROUP BY shg.Level04UId, shg.Name, mlItem.Name                
 ORDER BY shg.Level04UId;        
    END           
           
          
      
   -------------------------End Project Level---------------------      
      
      
   -------------------------Program Level-------------------------      
   IF (@level='PROGRAM')            
 BEGIN        
      
 SELECT        
    COUNT(distinct(c.CommunicationUId)) as fatigue_count,                  
 l3.LevelUId as id,                  
 --plm.ProjectLevel04MapUId as StakeholderID,                  
 l3.Name as name,                  
 mlItem.Name as contentTypeDesc                  
 FROM Communication AS c                  
 INNER JOIN CommContentTypeMap CtMap ON c.CommunicationUId = CtMap.CommunicationUId  AND CtMap.RowStatusUId = @Active                  
 INNER JOIN MasterListItem mlItem ON mlItem.MasterListItemUId = ctMap.ContentTypeUId AND mlItem.RowStatusUId = @Active                  
 INNER JOIN MasterList mlist ON mlist.MasterListUId = mlItem.MasterListUId AND mlist.Name = 'ContentType' AND mlist.RowStatusUId = @Active                  
 INNER JOIN CommLevel04Map AS cshg ON c.CommunicationUId = cshg.CommunicationUId  AND cshg.RowStatusUId = @Active                  
 INNER JOIN Level04 AS shg on shg.Level04UId = cshg.Level04UId AND cshg.RowStatusUId = @Active                  
 INNER JOIN ProjectLevel04Map plm on plm.Level04UId = shg.Level04UId And plm.RowStatusUId = @Active           
 INNER JOIN Level04Level03Map l4l3 on l4l3.Level04UId= plm.Level04UId And l4l3.RowStatusUId = @Active       
 INNER JOIN LevelHierarchy l3 on l3.LevelUId= l4l3.Level03UId And l3.RowStatusUId = @Active     
 And level=3 and plm.ProjectUId = c.ProjectUId                  
 JOIN Project AS prj  ON prj.ProjectUId = c.ProjectUId  AND prj.RowStatusUId = @Active         
 INNER JOIN ChangeImpact ci ON ci.ProjectUId = prj.ProjectUId AND ci.RowStatusUId = @Active AND ci.ChangeImpactStatus != 'Descoped'             
    WHERE                             
 (@Level = 'PROGRAM' AND  prj.ProgramUId = @ID)                  
    AND (@restrictedUserUid IS NULL OR (@restrictedUserUid IS NOT NULL AND prj.ProjectUId IN (select id from @ProjectsWithAccess)))            
 AND c.RowStatusUId = @Active                  
 AND c.StartDate BETWEEN @dateLessThan AND GETDATE()                  
    GROUP BY l3.LevelUId, l3.Name, mlItem.Name                 
 ORDER BY l3.LevelUId;        
      
 END      
   ----------------------------End Program Level------------------      
      
      
  END TRY                  
  BEGIN CATCH                  
  SELECT Error_Message() AS Error                  
  END CATCH                  
END