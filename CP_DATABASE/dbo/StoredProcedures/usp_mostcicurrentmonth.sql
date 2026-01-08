/*    
Procedure:          sp_most_ci_current_month    
Create Date:        2023-10-31    
Author:             Ramesh BG    
Description:        This SP will givr Most CI for Current Month    
Call by:            Repo - [CP_ChangeImpact]    
Affected table(s):     
Used By:            Change Impact Overview page    
Parameter(s):       @List    
Usage:              EXEC usp_mostcicurrentmonth        
                  @ids = '025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D'   ,                                
      @level ='PROJECT' ,  
    @restrictedUserUid = '7E51E09D-46F4-4C99-8CA0-AF84741C95B2'    
             .    
****************************************************************************************************    
SUMMARY OF CHANGES    
Date(yyyy-mm-dd)    Author              Comments    
------------------- ------------------- ------------------------------------------------------------    
2023-10-31			Ramesh BG			Created Procedure        
2023-11-01			Ramesh BG			Updated to id, level parameters        
2024-05-08			Micah Aves			Handle CI dates  
2024-05-27			Rohit M				Most Impacted Category (CI) is coming incorrect in insights API - 16453 
***************************************************************************************************/
CREATE PROCEDURE [dbo].[usp_mostcicurrentmonth] @ids NVARCHAR(max)    
    , @level NVARCHAR(max)    
    , @restrictedUserUid UNIQUEIDENTIFIER = NULL    
AS      
BEGIN 
DECLARE @Active NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'    
    BEGIN TRY      
        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);      
      
        IF @restrictedUserUid IS NOT NULL      
        BEGIN      
            INSERT INTO @ProjectsWithAccess      
            SELECT a.id      
            FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a      
        END      
      
        -- SET NOCOUNT ON added to prevent extra result sets from              
        -- interfering with SELECT statements.              
        SET NOCOUNT ON;    
  
  -- Added CTE to check distinct changeimpact only  
  WITH cte as (  
  select DISTINCT ci.ChangeImpactUId  
  FROM ChangeImpact ci      
  INNER JOIN Project p      
   ON ci.ProjectUId = p.ProjectUId      
    AND p.RowStatusUId = @Active      
  INNER JOIN cilevel04map cilvl4      
   ON ci.ChangeImpactUId = cilvl4.ChangeImpactUId   
    AND cilvl4.RowStatusUId = @Active      
  INNER JOIN projectlevel04map prjlvl4      
   ON prjlvl4.Level04UId = cilvl4.Level04UId      
    AND prjlvl4.ProjectUId = ci.ProjectUId      
    AND prjlvl4.RowStatusUId = @Active      
  WHERE (      
                @level = 'PROJECT'      
                AND p.ProjectUId=@ids  
                OR (      
                    @level = 'PROGRAM'      
                     AND p.ProgramUId = @ids  
                    )      
                )   
     
            AND (      
                @restrictedUserUid IS NULL      
                OR (      
                    @restrictedUserUid IS NOT NULL      
                    AND p.ProjectUId IN (      
                        SELECT id      
                        FROM @ProjectsWithAccess      
                        )      
                    )      
                )   
            AND (      
                (      
                    (      
                        MONTH(ci.StartDate) = MONTH(GETDATE())      
                        AND YEAR(ci.StartDate) = YEAR(getDate())      
                        )      
                    AND ci.EndDate IS NULL      
                    )      
                OR (      
                    MONTH(ci.EndDate) = MONTH(GETDATE())      
                    AND YEAR(ci.EndDate) = YEAR(GETDATE())      
                    )      
                OR (      
                    ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, getDate()), 0)      
                    AND ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, getDate()) + 1, 0)      
                    )      
         )  
            AND ci.RowStatusUId = @Active)  
    
        -- Insert statements for procedure here              
        SELECT Greatest(COUNT(NULLIF(People, 0)), COUNT(NULLIF(Process, 0)), COUNT(NULLIF(Technology, 0))) AS "Count of impacts per category"      
            , CASE       
                WHEN COUNT(NULLIF(People, 0)) >= COUNT(NULLIF(Process, 0))      
                    AND COUNT(NULLIF(People, 0)) >= COUNT(NULLIF(Technology, 0))      
                    THEN CASE       
                            WHEN COUNT(NULLIF(People, 0)) = COUNT(NULLIF(Process, 0))      
                                AND COUNT(NULLIF(People, 0)) = COUNT(NULLIF(Technology, 0))      
                                THEN 'People'      
                            WHEN COUNT(NULLIF(People, 0)) = COUNT(NULLIF(Process, 0))      
                                THEN 'People'      
                            WHEN COUNT(NULLIF(People, 0)) = COUNT(NULLIF(Technology, 0))      
                                THEN 'People'      
                            ELSE 'People'      
                            END      
                WHEN COUNT(NULLIF(Process, 0)) >= COUNT(NULLIF(People, 0))      
                    AND COUNT(NULLIF(Process, 0)) >= COUNT(NULLIF(Technology, 0))      
                    THEN CASE       
                            WHEN COUNT(NULLIF(Process, 0)) = COUNT(NULLIF(People, 0))      
                                AND COUNT(NULLIF(Process, 0)) = COUNT(NULLIF(Technology, 0))      
                                THEN 'People'      
                            WHEN COUNT(NULLIF(Process, 0)) = COUNT(NULLIF(People, 0))      
                                THEN 'Process'      
                            WHEN COUNT(NULLIF(Process, 0)) = COUNT(NULLIF(Technology, 0))      
                                THEN 'Process'      
                            ELSE 'Process'      
                            END      
                WHEN COUNT(NULLIF(Technology, 0)) >= COUNT(NULLIF(People, 0))      
                    AND COUNT(NULLIF(Technology, 0)) >= COUNT(NULLIF(Process, 0))      
                    THEN CASE       
                            WHEN COUNT(NULLIF(Technology, 0)) = COUNT(NULLIF(People, 0))      
                                AND COUNT(NULLIF(Technology, 0)) = COUNT(NULLIF(Process, 0))      
                                THEN 'People'      
                            WHEN COUNT(NULLIF(Technology, 0)) = COUNT(NULLIF(People, 0))      
                                THEN 'Technology'      
                            WHEN COUNT(NULLIF(Technology, 0)) = COUNT(NULLIF(Process, 0))      
                                THEN 'Technology'      
                            ELSE 'Technology'      
                            END      
                END AS "Most Change Impact this month"      
        FROM ChangeImpact ci      
        INNER JOIN cte c on c.ChangeImpactUId = ci.ChangeImpactUId      
    END TRY      
      
    BEGIN CATCH      
        SELECT ERROR_MESSAGE() AS Error      
    END CATCH      
END
