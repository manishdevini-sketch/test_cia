/*
Procedure:          [usp_getprojectprogramclientid]
Author:             Gaurav Bansal
Description:        This SP will return ClientUId, ProgramUId from program table and ProjectUId from project table
Call by:            Repo - [CP_Admin]
Affected table(s): 
Used By:            ProgramProjectOverviewScheduler
Usage:              EXEC dbo.[usp_getprojectprogramclientid]                       
*/


CREATE PROCEDURE [dbo].[usp_getprojectprogramclientid]  
AS  
BEGIN  
    SET NOCOUNT ON;  
  
    BEGIN TRY  
        BEGIN TRANSACTION;  
  
  SELECT prog.ClientUId, prog.ProgramUId ,proj.ProjectUId,count(ci.ChangeImpactUId) as ciCount
  FROM Program prog        
  LEFT JOIN Project proj on proj.ProgramUId = prog.ProgramUId AND proj.Status!='Draft'   AND proj.RowStatusUId = '00100000-0000-0000-0000-000000000000'        
  LEFT JOIN ChangeImpact ci on ci.ProjectUId=proj.ProjectUId AND ci.RowStatusUId = '00100000-0000-0000-0000-000000000000' AND ci.ChangeImpactStatus != 'Descoped' 
  WHERE prog.RowStatusUId = '00100000-0000-0000-0000-000000000000' AND prog.Status!='Draft'
  GROUP BY prog.ClientUId, prog.ProgramUId ,proj.ProjectUId
  
        COMMIT TRANSACTION;  
    END TRY  
    BEGIN CATCH  
        ROLLBACK TRANSACTION;  
        SELECT ERROR_MESSAGE() AS ErrorMessage;  
    END CATCH;  
END;
GO

