    
/*    
Procedure:          [dbo].[usp_getprograms]    
Create Date:        2023-11-02    
Author:             Anshul gupta    
Description:        Successful execution of store procedure should return program details for Particular organization that passed as param.    
Call by:            /api/admin/programs    
Affected table(s):  Program    
     ProgramOverviewDetails    
Parameter(s):       @ClientUId ( which is client id as datatype UUID, for Example: Accenture ('70247FCD-7ABC-41E2-8C33-81A8158BD714'))    
Usage1:       exec [usp_getprograms]        
         @ClientUId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'       
           
Usage2:         exec [usp_getprograms]        
                    @ClientUId = NULL     
    
          
    
****************************************************************************************************    
SUMMARY OF CHANGES    
Date(yyyy-mm-dd)    Author              Comments    
------------------- ------------------- ------------------------------------------------------------    
2023-11-02          Anshul Gupta  Created SP for fetching all the programs mapped to particular organization    
     Nisha Makwana         
2023-11-17   Ramesh Ganiger  Removed EnterpriseId from input param and removed check for role      
2023-02-28   Rohit Mankame  US11696 implementation for key changes    
2024-05-23  Micah Aves     US 15863 Modified on UTC format  
***************************************************************************************************/    
    
CREATE PROCEDURE [dbo].[usp_getprograms_v2]    
    @ClientUId uniqueidentifier,    
    @restrictedUserUid UNIQUEIDENTIFIER = NULL    
AS    
BEGIN    
    BEGIN TRY     
        DECLARE @ProgramsWithAccess TABLE (id uniqueidentifier);    
        IF @restrictedUserUid IS NOT NULL    
            BEGIN    
        INSERT INTO @ProgramsWithAccess    
        select a.id    
        from [dbo].[fn_programAccessWithRead](@restrictedUserUid) as a    
    END    
    
  SELECT    
        program.ProgramUId as id,    
        program.Name AS title,    
        program.Description AS description,    
        program.ModifiedOn AS modifiedOn,    
  program.CreatedOn AS createdOn,    
        ProgramOverviewDetails.RiskProfileCategory AS riskLevel,  
  CASE   
  WHEN ProgramOverviewDetails.completionpercentage IS NULL and program.Status='Completed'   
  THEN 100  
  WHEN ProgramOverviewDetails.completionpercentage IS NULL or program.Status='Draft'   
  THEN 0  
  ELSE ProgramOverviewDetails.CompletionPercentage  
  END  AS percentCompleted,  
  ISNULL(ProgramOverviewDetails.CompletionStatus,program.Status) AS [status]    
    FROM   
        program program    
        LEFT OUTER JOIN ProgramOverviewDetails AS ProgramOverviewDetails ON program.ProgramUId = ProgramOverviewDetails.ProgramUId AND ProgramOverviewDetails.RowStatusUId = '00100000-0000-0000-0000-000000000000'    
    WHERE     
  program.ClientUId = @ClientUId    
        and Program.RowStatusUId = '00100000-0000-0000-0000-000000000000'    
        AND    
        (    
        @restrictedUserUid IS NULL OR    
        (@restrictedUserUid IS NOT NULL AND program.ProgramUId IN (select id    
        from @ProgramsWithAccess))    
        )    
 END TRY     
 BEGIN CATCH     
  SELECT    
        Error_Message() AS ERROR     
 END CATCH    
END