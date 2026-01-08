          
/*          
Procedure:          [usp_getprojectprogramclientid_for_prog_risk]          
Author:             Maruthi Raman          
Description:        This SP will return ClientUId, ProgramUId from program table and           
     ProjectUId from project table based on thier accessibility          
Call by:            Repo - [CP_Admin]           
Used By:            programs get API in Admin repo.          
Usage:              EXEC dbo.[usp_getprojectprogramclientid_for_prog_risk] @ClientUId=N'11ECAE4D-FDD3-46C9-8A2E-73671E100CFE', @restrictedUserUid=N'F4506992-07AD-4C9B-97A2-C2C3F73768F5'                                 
Usage2:             EXEC usp_getprojectprogramclientid_for_prog_risk_v2_redesigned@ClientUId=N'11ECAE4D-FDD3-46C9-8A2E-73671E100CFE', @restrictedUserUid=N'F4506992-07AD-4C9B-97A2-C2C3F73768F5'  
*/          
          
          
CREATE PROCEDURE [dbo].[usp_getprojectprogramclientid_for_prog_risk]            
 @ClientUId uniqueidentifier,              
    @restrictedUserUid UNIQUEIDENTIFIER = NULL              
AS            
BEGIN       
DECLARE @Active NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'          
    SET NOCOUNT ON;            
            
    BEGIN TRY            
  DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);                    
  IF @restrictedUserUid IS NOT NULL                    
  BEGIN                    
   INSERT INTO @ProjectsWithAccess                    
   SELECT a.id                    
   FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a                    
  END               
              
  DECLARE @ProgramsWithAccess TABLE (id UNIQUEIDENTIFIER);                    
  IF @restrictedUserUid IS NOT NULL                    
  BEGIN                    
   INSERT INTO @ProgramsWithAccess                    
   SELECT a.id                    
   FROM [dbo].[fn_programAccessWithRead](@restrictedUserUid) AS a                    
  END             
            
  DECLARE @role NVARCHAR(MAX)            
  IF (@restrictedUserUid IS NOT NULL)            
   SET @role = (select name from MasterListItem mli             
   INNER JOIN UserRoleMap urm on urm.RoleUId=mli.MasterListItemUId            
   WHERE urm.UserInfoUId=@restrictedUserUid             
   AND urm.RowStatusUId = @Active            
   AND mli.RowStatusUId = @Active)              
            
              
  SELECT prog.ClientUId, prog.ProgramUId , proj.ProjectUId,prog.Name,prog.Description ,prog.ModifiedOn, prog.CreatedOn,            
  CASE               
    WHEN progOD.completionpercentage IS NULL and prog.Status='Completed'               
    THEN 100              
    WHEN progOD.completionpercentage IS NULL or prog.Status='Draft'               
    THEN 0              
    ELSE progOD.CompletionPercentage              
  END  AS percentCompleted,            
  ISNULL(progOD.CompletionStatus,prog.Status) AS programStatus,            
  proj.Status as projectStatus,          
  count(ci.ChangeImpactUId) as ciCount,        
  COALESCE(commsCount.count, 0) AS commsCount,          
  COALESCE(sgCount.count, 0) AS sgCount          
  FROM Program prog            
  LEFT JOIN ProgramOverviewDetails progOD on progOD.ProgramUId = prog.ProgramUId AND progOD.RowStatusUId = @Active            
  LEFT JOIN Project proj on proj.ProgramUId = prog.ProgramUId AND proj.RowStatusUId = @Active          
  LEFT JOIN ChangeImpact ci on ci.ProjectUId=proj.ProjectUId AND ci.RowStatusUId = @Active          
  LEFT JOIN (          
                SELECT           
                    prog.ProgramUId,           
                    COUNT(communicationuid) AS count           
                FROM           
                    communication com          
     INNER JOIN Project proj on proj.ProjectUId = com.ProjectUId and proj.RowStatusUId =  @Active          
     INNER JOIN Program prog on prog.ProgramUId = proj.ProgramUId and prog.RowStatusUId = @Active          
     WHERE com.RowStatusUId = @Active          
     GROUP BY prog.ProgramUId          
            ) AS commsCount ON commsCount.ProgramUId = prog.ProgramUId -- Adjusted to directly use ProgramUId          
            LEFT JOIN (          
                SELECT           
                    prog.ProgramUId,           
                    COUNT(l4.Level04UId) AS count           
                FROM           
                    projectlevel04map pl4              
                    JOIN level04 l4 ON pl4.level04uid = l4.level04uid              
     INNER JOIN Project proj on proj.ProjectUId = pl4.ProjectUId and proj.RowStatusUId =  @Active          
     INNER JOIN Program prog on prog.ProgramUId = proj.ProgramUId and prog.RowStatusUId = @Active          
     WHERE pl4.RowStatusUId = @Active          
                GROUP BY prog.ProgramUId          
            ) AS sgCount ON sgCount.ProgramUId = prog.ProgramUId -- Adjusted to directly use ProgramUId          
  WHERE prog.RowStatusUId = @Active            
  AND (            
   @restrictedUserUid IS NULL            
   OR (            
    @restrictedUserUid IS NOT NULL            
    AND (            
     @role LIKE '%project%' AND proj.ProjectUId IN (SELECT id FROM @ProjectsWithAccess)            
     OR @role LIKE '%program%' AND prog.ProgramUId IN (SELECT id FROM @ProgramsWithAccess)            
    )            
   )            
  )            
  AND prog.ClientUId= @ClientUId           
  GROUP BY           
  prog.ClientUId,           
  prog.ProgramUId ,           
  proj.ProjectUId,          
  prog.Name,          
  prog.Description ,          
  prog.ModifiedOn,           
  prog.CreatedOn,          
  progOD.completionpercentage,          
  progOD.CompletionStatus,          
  prog.Status,          
  proj.Status,        
  commsCount.count,        
  sgCount.count        
               
    END TRY            
    BEGIN CATCH            
        ROLLBACK TRANSACTION;            
        SELECT ERROR_MESSAGE() AS ErrorMessage;            
    END CATCH;            
END;