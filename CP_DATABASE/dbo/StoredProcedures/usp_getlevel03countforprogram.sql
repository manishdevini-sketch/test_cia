/******       
Procedure:          [dbo].[usp_getlevel03countforprogram]     
Create Date:        2024-06-05      
Author:             Vijayvardhan Reddy     
Description:        Successful execution of store procedure should return count of unique level03UId mapped to a programUId    
Call by:            CP_Admin    
Affected table(s):     
  Project    
     projectlevel04map      
     level04level03map    
      
Usage:              exec [usp_getlevel03countforprogram]       
                    @programId =  '9246924D-C648-4424-80AC-3A9122D573DF'      
           
      
****************************************************************************************************      
SUMMARY OF CHANGES      
Date(yyyy-mm-dd)  Author              Comments      
------------------- ------------------- ------------------------------------------------------------      
2024-06-05        Vijayvardhan Reddy  Created SP should return count of unique level03UId mapped to a programUId    
***************************************************************************************************/      
      
CREATE PROCEDURE [dbo].[usp_getlevel03countforprogram]      
    @programId UNIQUEIDENTIFIER  ,    
 @restrictedUserUid UNIQUEIDENTIFIER = NULL    
      
AS      
BEGIN     
    BEGIN TRY    
  DECLARE @RowStatusUId uniqueidentifier    
  SET @RowStatusUId = '00100000-0000-0000-0000-000000000000'  
  DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);            
   IF @restrictedUserUid IS NOT NULL            
   BEGIN            
    INSERT INTO @ProjectsWithAccess            
    SELECT a.id            
    FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a            
   END    
      
  select count(distinct l4l3.Level03UId) as level03Count     
  from level04level03map l4l3     
  join projectlevel04map pl4 on pl4.level04uid=l4l3.Level04UId    
  join project proj on proj.projectuid=pl4.projectuid      
  where  (            
                                @restrictedUserUid IS NULL            
                                OR (            
                                    @restrictedUserUid IS NOT NULL            
                                    AND pl4.ProjectUId IN (            
                                        SELECT id            
                                        FROM @ProjectsWithAccess            
                                        )            
                                    )            
                                )  AND proj.ProgramUId= @programId    
  and l4l3.RowStatusUId=@RowStatusUId    
  and pl4.RowStatusUId=@RowStatusUId    
  and proj.RowStatusUId=@RowStatusUId   
        
      
 END TRY            
 BEGIN CATCH            
  SELECT Error_Message() AS ERROR            
 END CATCH      
END