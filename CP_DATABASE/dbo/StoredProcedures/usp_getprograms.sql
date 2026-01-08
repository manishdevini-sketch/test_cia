        
/*            
Procedure:          [dbo].[usp_getprograms]            
Create Date:        2025-04-02            
Author:             Maruthi Raman             
Description:        Successful execution of store procedure should return program details for Particular organization that passed as param.            
Call by:            /api/admin/programs            
Affected table(s):  Program            
     ProgramOverviewDetails            
Parameter(s):       @ClientUId ( which is client id as datatype UUID, for Example: Accenture ('70247FCD-7ABC-41E2-8C33-81A8158BD714'))            
Usage1:       exec [usp_getprograms]                
         @ClientUId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'               
                   
Usage2:         exec [usp_getprograms]                
                    @ClientUId = NULL        
  
                     exec [usp_getprograms]                
         @ClientUId = '1B81D570-E4F0-432F-AC86-DE29CF03E36A'       
            
                  
            
****************************************************************************************************            
SUMMARY OF CHANGES            
Date(yyyy-mm-dd)    Author              Comments            
------------------- ------------------- ------------------------------------------------------------            
2023-11-02          Anshul Gupta  Created SP for fetching all the programs mapped to particular organization            
     Nisha Makwana                 
2023-11-17   Ramesh Ganiger  Removed EnterpriseId from input param and removed check for role              
2023-02-28   Rohit Mankame  US11696 implementation for key changes            
2024-05-23  Micah Aves      US 15863 Modified on UTC format          
2024-10-01      Micah Aves  US 23948 Added counts of CI, Comms and SG    
***************************************************************************************************/            
CREATE PROCEDURE [dbo].[usp_getprograms]            
    @ClientUId uniqueidentifier,            
    @restrictedUserUid UNIQUEIDENTIFIER = NULL            
AS            
BEGIN            
    BEGIN TRY             
        DECLARE @ProgramsWithAccess TABLE (id uniqueidentifier);            
        DECLARE @ActiveRowStatusId nvarchar(max) = N'00100000-0000-0000-0000-000000000000';              
        IF @restrictedUserUid IS NOT NULL            
        BEGIN            
            INSERT INTO @ProgramsWithAccess            
            SELECT a.id            
            FROM [dbo].[fn_programAccessWithRead](@restrictedUserUid) AS a;            
        END            
        
        SELECT            
            program.ProgramUId AS id,            
            program.Name AS title,            
            program.Description AS description,            
            program.ModifiedOn AS modifiedOn,            
            program.CreatedOn AS createdOn,            
            ProgramOverviewDetails.RiskProfileCategory AS riskLevel,          
            CASE           
                WHEN ProgramOverviewDetails.completionpercentage IS NULL AND program.Status = 'Completed' THEN 100          
                WHEN ProgramOverviewDetails.completionpercentage IS NULL OR program.Status = 'Draft' THEN 0          
                ELSE ProgramOverviewDetails.CompletionPercentage          
            END AS percentCompleted,          
            ISNULL(ProgramOverviewDetails.CompletionStatus, program.Status) AS [status],        
            COALESCE(ciCount.count, 0) AS ciCount,        
            COALESCE(commsCount.count, 0) AS commsCount,        
            COALESCE(sgCount.count, 0) AS sgCount        
        FROM           
            program AS program            
            LEFT OUTER JOIN ProgramOverviewDetails AS ProgramOverviewDetails         
                ON program.ProgramUId = ProgramOverviewDetails.ProgramUId         
                AND ProgramOverviewDetails.RowStatusUId = @ActiveRowStatusId        
            LEFT JOIN (        
               SELECT         
     prog.ProgramUId,         
     COUNT(changeimpactuid) AS count         
     FROM         
     changeimpact ci        
     INNER JOIN Project proj on proj.ProjectUId = ci.ProjectUId and proj.RowStatusUId =  @ActiveRowStatusId        
     INNER JOIN Program prog on prog.ProgramUId = proj.ProgramUId and prog.RowStatusUId = @ActiveRowStatusId        
     WHERE ci.RowStatusUId = @ActiveRowStatusId        
     GROUP BY prog.ProgramUId        
            ) AS ciCount ON ciCount.ProgramUId = program.ProgramUId       
            LEFT JOIN (        
                SELECT         
                    prog.ProgramUId,         
                    COUNT(communicationuid) AS count         
                FROM         
                    communication com        
     INNER JOIN Project proj on proj.ProjectUId = com.ProjectUId and proj.RowStatusUId =  @ActiveRowStatusId        
     INNER JOIN Program prog on prog.ProgramUId = proj.ProgramUId and prog.RowStatusUId = @ActiveRowStatusId        
     WHERE com.RowStatusUId = @ActiveRowStatusId        
     GROUP BY prog.ProgramUId        
            ) AS commsCount ON commsCount.ProgramUId = program.ProgramUId        
            LEFT JOIN (        
                SELECT         
                    prog.ProgramUId,         
                    COUNT(l4.Level04UId) AS count         
                FROM         
                    projectlevel04map pl4            
                    JOIN level04 l4 ON pl4.level04uid = l4.level04uid            
     INNER JOIN Project proj on proj.ProjectUId = pl4.ProjectUId and proj.RowStatusUId =  @ActiveRowStatusId        
     INNER JOIN Program prog on prog.ProgramUId = proj.ProgramUId and prog.RowStatusUId = @ActiveRowStatusId        
     WHERE pl4.RowStatusUId = @ActiveRowStatusId        
                GROUP BY prog.ProgramUId        
            ) AS sgCount ON sgCount.ProgramUId = program.ProgramUId      
        WHERE             
            program.ClientUId = @ClientUId            
            AND program.RowStatusUId = @ActiveRowStatusId           
            AND (@restrictedUserUid IS NULL OR program.ProgramUId IN (SELECT id FROM @ProgramsWithAccess));            
    END TRY             
        
    BEGIN CATCH             
        SELECT            
            ERROR_MESSAGE() AS ERROR;             
    END CATCH            
END