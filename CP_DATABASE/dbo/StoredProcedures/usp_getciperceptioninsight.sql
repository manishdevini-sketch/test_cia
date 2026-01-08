/****** Object:  StoredProcedure [dbo].[usp_getciperceptioninsight]    Script Date: 26-3-25 13:33:55 ******/  
  
    
/*Procedure:        dbo.usp_getciperceptioninsight 
Create Date:        2025-03-26     
Author:             Neeraj Kumar     
Description:        This SP gives ci perception insight details      
Call by:            Repo - [CP_ChangeImpact]      
Affected table(s):        
Used By:            Change Impact page, Program details page      
Parameter(s):       @ids - project or program id      
                    @level - PROJECT or PROGRAM      
Usage:              EXEC dbo.usp_getciperceptioninsightTable  
                        @id = 'FBA223BE-FEFD-46CD-947A-109427F73366',      
                        @level = 'PROGRAM'      
                    EXEC dbo.usp_getciperceptioninsightTable   
                        @id = '9893F746-E428-4240-A671-208DEAA210F7',      
                        @level = 'PROJECT'      
  
*/      
      
CREATE PROCEDURE [dbo].[usp_getciperceptioninsight]  
    @ID uniqueidentifier,  
    @Level nvarchar(max),  
    @restrictedUserUid UNIQUEIDENTIFIER = NULL  
AS  
BEGIN  
 DECLARE @active UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000'   
    BEGIN TRY  
        DECLARE @ProjectsWithAccess TABLE (id uniqueidentifier);  
        IF @restrictedUserUid IS NOT NULL  
        BEGIN  
            INSERT INTO @ProjectsWithAccess  
            select a.id  
            from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a  
        END  
        IF @Level = 'PROJECT'  
        Begin  
            SELECT pmap.Level04UId AS stakeholder_id,  
                   shg.Name AS stakeholder_group_name,  
                   (ci.people + ci.process + ci.technology) / 3.0 AS ciavg,  
                   -- Assuming these are numeric           
                   pmap.EstimateNoOfEmployees as estimateNoOfEmployees  
            into #ComputedCIAvg  
            FROM ChangeImpact ci  
                JOIN CILevel04Map cis  
                    ON ci.ChangeImpactUId = cis.ChangeImpactUId  
                       AND cis.RowStatusUId = @active  
                JOIN Level04 shg  
                    ON cis.Level04UId = shg.Level04UId  
                       AND shg.RowStatusUId = @active  
                JOIN projectlevel04map pmap  
                    ON pmap.Level04UId = shg.Level04UId  
                       AND pmap.projectuid = ci.projectuid  
                       AND pmap.RowStatusUId = @active  
                JOIN Project prj  
                    ON prj.ProjectUId = ci.ProjectUId  
                       AND prj.RowStatusUId = @active  
                JOIN Program prm  
                    ON prm.ProgramUId = prj.ProgramUId  
                       AND prm.RowStatusUId =@active  
            WHERE prj.ProjectUId = @ID  
                  AND ci.RowStatusUId = @active  
                  AND (  
                          @restrictedUserUid IS NULL  
                          OR EXISTS  
            (  
                SELECT 1 FROM @ProjectsWithAccess pa WHERE pa.id = prj.ProjectUId  
            )  
                      )  
            SELECT stakeholder_id AS id,  
                   stakeholder_group_name AS name,  
                   SUM(ciavg) AS totalSum,  
                   estimateNoOfEmployees,  
                   COUNT(ciavg) AS ciCount  
            FROM #ComputedCIAvg ComputedCIAvg  
            GROUP BY stakeholder_id,  
                     stakeholder_group_name,  
                     EstimateNoOfEmployees  
            ORDER BY stakeholder_id;  
        END  
        ELSE  
        BEgin  
            select C.*  
            into #ChangeImpact  
            from ChangeImpact C  
                inner join Project P  
                    on C.ProjectUID = P.ProjectUID  
            WHERE P.ProgramUId = @ID  
                  AND C.RowStatusUId = @active  
                  and P.RowStatusUId = @active  
                  AND (  
                          @restrictedUserUid IS NULL  
                          OR P.ProjectUId IN (  
                                                 SELECT id FROM @ProjectsWithAccess  
                                             )  
                      )  
  
  
            SELECT l4map.Level03UId AS l3uid,  
                   lv.Name AS l3name,  
                   cis.ChangeImpactUId AS change_impact_id,  
                   ci.People AS people,  
                   ci.Technology AS technology,  
                   ci.Process AS process,  
                   (ci.people + ci.process + ci.technology) / 3.0 AS ciavg,  
                   STRING_AGG(CAST(pmap.EstimateNoOfEmployees AS NVARCHAR(MAX)), ';') AS estimateNoOfEmployees,  
                   STRING_AGG(CAST(cis.PerceptionOfChange AS NVARCHAR(MAX)), ';') AS perception_of_change,  
                   STRING_AGG(CAST(pmap.Level04uid AS NVARCHAR(MAX)), ';') AS level04uid  
            into #ComputedCI  
            FROM #ChangeImpact AS ci  
                JOIN CILevel04Map AS cis  
                    ON ci.ChangeImpactUId = cis.ChangeImpactUId  
                       AND cis.RowStatusUId = @active  
                JOIN Level04 AS shg  
                    ON cis.Level04UId = shg.Level04UId  
                       AND shg.RowStatusUId = @active  
                JOIN projectlevel04map AS pmap  
                    ON pmap.Level04UId = shg.Level04UId  
                       AND pmap.projectuid = ci.projectuid  
                       AND pmap.RowStatusUId = @active  
                JOIN Level04Level03Map AS l4map  
                    ON pmap.Level04UId = l4map.Level04UId  
                       AND l4map.RowStatusUId = @active  
    JOIN LevelHierarchy AS lv ON lv.LevelUId=l4map.Level03UId AND lv.Level=3 AND  
                --JOIN Level03 AS l3  
                --    ON l4map.Level03UId = l3.Level03UId  
                 lv.RowStatusUId = @active            
            GROUP BY l4map.Level03UId,  
                     lv.Name,  
                     cis.ChangeImpactUId,  
                     ci.People,  
                     ci.Technology,  
                     ci.Process  
  
            SELECT l3uid AS id,  
                   l3name AS name,  
                   SUM(ciavg) AS totalSum,  
                   STRING_AGG(estimateNoOfEmployees, ';') AS estimateNoOfEmployees,  
                   COUNT(change_impact_id) AS ciCount  
            FROM #ComputedCI ComputedCI  
            GROUP BY l3uid,  
                     l3name;  
  
            drop table #ChangeImpact     
        end  
    END TRY  
    BEGIN CATCH  
        SELECT Error_Message() AS Error  
    END CATCH  
END