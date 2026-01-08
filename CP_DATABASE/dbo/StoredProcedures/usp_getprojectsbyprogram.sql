        
/******         
Procedure:          [dbo].[usp_getprojectsbyprogram]        
Create Date:        2023-11-02        
Author:             Anshul gupta        
Description:        Successful execution of store procedure should return project details for provided program ID        
Call by:            /api/admin/programs/{programUId}/{UserInfoUId}/projects        
Affected table(s):          
     Project        
     ProjectOverviewDetails        
Parameter(s):       @ProgramUId        
Usage:              exec [usp_getprojectsbyprogram_v2]        
                    @ProgramUId =  'FD645D59-67F2-4A59-9115-1362D8D28DE4'        
             
        
****************************************************************************************************        
SUMMARY OF CHANGES        
Date(yyyy-mm-dd)    Author              Comments        
------------------- ------------------- ------------------------------------------------------------        
2023-11-03          Anshul Gupta  Created SP for fetching all the projects mapped to particular program        
2023-11-17          Ramesh Ganiger      Removed EnterpriseId from input param and removed check for role        
2024-02-26          Roopa Nagappa       Property name changes for US 11400 - sprint 17        
2024-03-05          Roopa Nagappa       US 12359 Program/Project Draft status changes               
2024-05-23          Micah Aves          US 15863 Modified on / Created On UTC format          
2024-05-30          Roopa Nagappa       US 14214 RBAC implementation for Project          
2024-06-10   Roopa Nagappa  US 17808 : revert RBACT        
***************************************************************************************************/        
        
CREATE PROCEDURE [dbo].[usp_getprojectsbyprogram]        
    @ProgramUId uniqueidentifier,        
    @restrictedUserUid UNIQUEIDENTIFIER = NULL        
        
AS        
BEGIN     
DECLARE @Active NVARCHAR(MAX) = '00100000-0000-0000-0000-000000000000';     
    BEGIN TRY           
           
    DECLARE @ProjectsWithAccess TABLE (id uniqueidentifier);        
        IF @restrictedUserUid IS NOT NULL        
            BEGIN        
        INSERT INTO @ProjectsWithAccess        
        select a.id        
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a        
    END        
        
  select id, title, [description], createdOn, modifiedOn, riskLevel, percentCompleted, status        
    from (         
    SELECT        
            project.ProjectUId AS id,        
            project.Name AS title,        
            project.ProjectDescription AS description,        
            project.ModifiedOn AS modifiedOn,      
   project.CreatedOn AS createdOn,      
            ISNULL(ProjectOverviewDetails.RiskProfileCategory,null) AS riskLevel,        
   CASE       
    WHEN ProjectOverviewDetails.completionpercentage IS NULL and project.Status='Completed'       
    THEN 100      
    WHEN ProjectOverviewDetails.completionpercentage IS NULL or project.Status='Draft'       
    THEN 0      
    ELSE ProjectOverviewDetails.CompletionPercentage      
    END  AS percentCompleted,      
            ISNULL(ProjectOverviewDetails.CompletionStatus,project.Status) AS [status]        
        FROM Project project        
            left JOIN ProjectOverviewDetails AS ProjectOverviewDetails ON          
  project.ProjectUId = ProjectOverviewDetails.ProjectUId        
                and ProjectOverviewDetails.RowStatusUId = @Active        
        where project.ProgramUId = @ProgramUId        
            and project.RowStatusUId = @Active        
            AND        
            (        
        @restrictedUserUid IS NULL OR        
            (@restrictedUserUid IS NOT NULL AND project.ProjectUId IN (select id        
            from @ProjectsWithAccess))        
        )        
  ) a        
    order by a.modifiedOn desc              
 END TRY              
 BEGIN CATCH              
  SELECT Error_Message() AS ERROR              
 END CATCH        END