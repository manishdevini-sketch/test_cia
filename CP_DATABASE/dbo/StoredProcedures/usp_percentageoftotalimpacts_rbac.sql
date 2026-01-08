

-- =============================================                        
/*                        
    Procedure : [dbo].[usp_percentageoftotalimpacts_rbac]                        
    Author     : Vijayvardhan Reddy                        
    Create Date: 2024-07-23                        
    Description: This SP will calculate percentage of total changeimpacts for Program and Project                         
    Call by:            Repo -  [CP_Admin]                         
    Usage:              EXEC [dbo].[usp_percentageoftotalimpacts_rbac]                                                   
                        @projectIds = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA' (Program/Project UID)                                             
                                                
  ****************************************************************************************************  
SUMMARY OF CHANGES  
Date(yyyy-mm-dd)    Author              Comments  
------------------- ------------------- ------------------------------------------------------------  
2025-03-28          Maruthi Raman   Decalred active variable and removed hardcoded values 
*/     
  
-- ============================================= 

CREATE PROCEDURE [dbo].[usp_percentageoftotalimpacts_rbac] (@projectIds NVARCHAR(max) ,@userInfoUId UNIQUEIDENTIFIER      
)      
AS          
  BEGIN   
  DECLARE @ActiveRowStatusId nvarchar(max) = N'00100000-0000-0000-0000-000000000000';   
      BEGIN try          
  DECLARE @ProjectLevel TABLE          
  (                 
   ProjectUId NVARCHAR(max),          
   cicount FLOAT,          
   totalcicount FLOAT          
  )          
          
  DECLARE @ProgramLevel TABLE          
  (                        
    ProgramUId NVARCHAR(max),          
    cicount FLOAT,          
    totalcicount FLOAT          
   )          
        
  DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);                  
          
  INSERT INTO @ProjectsWithAccess                  
  SELECT a.id                  
  FROM [dbo].[fn_projectAccessWithRead](@userInfoUId) AS a       
        
           
  INSERT INTO @ProjectLevel (projectuid,cicount)          
  select proj.projectuid,count(ci.changeimpactuid) as cicount          
  from project proj            
  join changeimpact ci on ci.projectuid=proj.projectuid          
  where proj.rowstatusuid=@ActiveRowStatusId            
  and ci.rowstatusuid=@ActiveRowStatusId    
  AND ci.ChangeImpactStatus != 'Descoped'          
  and proj.ProjectUId in (SELECT value FROM String_split(@projectIds, ','))          
  GROUP BY proj.projectuid          
          
           
          
  INSERT INTO @ProgramLevel (programuid,cicount)          
  select proj.programuid,count(ci.changeimpactuid) as cicount          
  from project proj          
  join program prog on proj.programuid=prog.programuid          
  join changeimpact ci on ci.projectuid=proj.projectuid          
  where proj.rowstatusuid=@ActiveRowStatusId          
  and prog.rowstatusuid=@ActiveRowStatusId          
  and ci.rowstatusuid=@ActiveRowStatusId      
  AND ci.ChangeImpactStatus != 'Descoped'        
  and proj.ProjectUId in (SELECT value FROM String_split(@projectIds, ','))          
  GROUP BY prog.clientuid,proj.programuid          
          
  UPDATE @ProgramLevel          
        SET totalcicount = (select count(ci.changeimpactuid) from changeimpact ci         
       join project proj on proj.ProjectUId=ci.ProjectUId and proj.RowStatusUId=@ActiveRowStatusId      
    join program prog on prog.ProgramUId=proj.ProgramUId and prog.RowStatusUId=@ActiveRowStatusId      
       where ci.ProjectUId in (select id from @ProjectsWithAccess)         
       and proj.Status!='Draft' and prog.Status!='Draft' and ci.RowStatusUId=@ActiveRowStatusId    
       AND ci.ChangeImpactStatus != 'Descoped');          
        
  UPDATE @ProjectLevel          
        SET totalcicount = (select count(ci.changeimpactuid) from changeimpact ci         
       join project proj on proj.ProjectUId=ci.ProjectUId and proj.RowStatusUId=@ActiveRowStatusId         
       join program prog on prog.ProgramUId=proj.ProgramUId and prog.RowStatusUId=@ActiveRowStatusId      
    where ci.ProjectUId in (select id from @ProjectsWithAccess)         
       and proj.Status!='Draft' and prog.Status!='Draft' and ci.RowStatusUId=@ActiveRowStatusId    
       AND ci.ChangeImpactStatus != 'Descoped');        
        
        
            
  SELECT ProjectUId,cicount,totalcicount,          
   ROUND(CAST(cicount AS FLOAT) / NULLIF(CAST(totalcicount AS FLOAT),0), 4,1) AS PercentageOfCI           
  from @ProjectLevel          
          
  SELECT ProgramUId,cicount,totalcicount,          
   ROUND(CAST(cicount AS FLOAT) / NULLIF(CAST(totalcicount AS FLOAT),0), 4,1) AS PercentageOfCI           
  from @ProgramLevel          
            
      END try          
      BEGIN catch          
          SELECT Error_message() AS Error          
      END catch          
  END
  GO