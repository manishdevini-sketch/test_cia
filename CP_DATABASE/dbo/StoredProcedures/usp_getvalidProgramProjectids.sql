-- =============================================  
/*  
Procedure:          [usp_getvalidProgramProjectids]  
Create Date:        2023-12-5  
Author:             Esakiya Palani 
Description:        This SP will check  valid programuids/projectuids
Call by:            Repo - [CP_Communications]  
Usage:              EXEC usp_getvalidProgramProjectids @ID='08EF1BAD-7BED-4EED-B193-867E81C99E66',@Level='PROJECT'  

*/  
   
-- =============================================  
create PROCEDURE [dbo].[usp_getvalidProgramProjectids]  
(    
    @ID uniqueidentifier  , @Level nvarchar(MAX)  
)    
AS    
BEGIN  
  
SELECT STRING_AGG(CAST(ProjectUId AS NVARCHAR(MAX)), ',') AS project_id  FROM Project WITH (NOLOCK)  WHERE ((@level = 'PROGRAM' and programuid = @Id ) or  (@level = 'PROJECT' and projectuid = @Id))  
END  

