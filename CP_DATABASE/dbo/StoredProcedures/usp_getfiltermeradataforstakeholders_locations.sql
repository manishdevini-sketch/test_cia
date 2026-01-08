/*Procedure:        dbo.[usp_getfiltermeradataforstakeholders_locations]               
Create Date:        2025-04-08                 
Author:             Khushbu                
Description:                  
Call by:            Repo - [CP_Admin]                  
Affected table(s):                    
Used By:                              
Parameter(s):       @ID - project or program uid                  
                    @Level - PROJECT or PROGRAM                  
                    @ClientUId - client uid                
Usage:              EXEC [usp_getfiltermeradataforstakeholders_locations]                 
                    @ID = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',                  
                    @Level = 'PROJECT',          
                    @ClientUId = '1B81D570-E4F0-432F-AC86-DE29CF03E36A'               
      
              
****************************************************************************************************                  
SUMMARY OF CHANGES                  
Date(yyyy-mm-dd)     Author              Comments                  
------------------- ------------------- ------------------------------------------------------------                  
2025-04-08           Khushbu             Created SP for getting filter meta data for CI all masters                   
***************************************************************************************************              
*/      
      
CREATE procedure usp_getfiltermeradataforstakeholders_locations  
    @Level nvarchar(max),      
    @ID UNIQUEIDENTIFIER,      
    @clientID UNIQUEIDENTIFIER,      
    @restrictedUserUid UNIQUEIDENTIFIER = NULL      
as      
Begin      
    DECLARE @PROJECTSWITHACCESS TABLE (id UNIQUEIDENTIFIER);      
      
    IF @restrictedUserUid IS NOT NULL      
    BEGIN      
        INSERT INTO @ProjectsWithAccess      
        SELECT a.id      
        FROM [dbo].[Fn_projectaccesswithread](@restrictedUserUid) AS a      
    END      
    IF NOT EXISTS (SELECT 1 FROM client WHERE clientuid = @clientId)      
        THROW 50000, 'Invalid clientid provided.', 1;      
    IF EXISTS (SELECT 1 WHERE @level NOT IN ( 'PROJECT', 'PROGRAM' ))      
        THROW 50000, 'Invalid level provided.', 1;      
      
      
    Declare @LowestLocation int;      
    select @LowestLocation = max(Level)      
    from LocationHierarchy      
    where clientuid = @clientID      
      
      
    BEGIN      
        ----------------------------------collected all Stakeholders--------------------------              
      
      
        SELECT l04.level04uid AS Level04uid,      
               loc3.LocationUId as Location1UId,      
               loc2.LocationUId as Location2UId,      
               loc1.LocationUId as Location3UId      
        FROM level04 l04      
            INNER JOIN projectlevel04map plmap      
                ON plmap.level04uid = l04.level04uid      
                   AND l04.rowstatusuid = '00100000-0000-0000-0000-000000000000'      
                   AND plmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'      
            inner JOIN Level04LocationHierarchyMap locmap      
                ON locmap.projectlevel04mapuid = plmap.projectlevel04mapuid      
                   AND locmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'      
            LEFT JOIN LocationHierarchy loc1      
                ON locmap.locationuid = loc1.locationuid      
                   AND loc1.rowstatusuid = '00100000-0000-0000-0000-000000000000'      
            LEFT JOIN LocationHierarchy loc2      
                ON loc1.ParentId = loc2.locationuid      
                   AND loc2.rowstatusuid = '00100000-0000-0000-0000-000000000000'      
            LEFT JOIN LocationHierarchy loc3      
                ON loc2.ParentId = loc3.locationuid      
                   AND loc3.rowstatusuid = '00100000-0000-0000-0000-000000000000'      
            INNER JOIN project prj      
                ON prj.projectuid = plmap.projectuid      
                   AND prj.rowstatusuid = '00100000-0000-0000-0000-000000000000'      
        WHERE (      
                  (      
                      @Level = 'PROJECT'      
                      AND prj.projectuid = @ID      
                  )      
                  OR (      
                         @Level = 'PROGRAM'      
AND prj.programuid = @ID      
                     )      
              )      
              AND (      
                      @restrictedUserUid IS NULL      
                      OR (      
                             @restrictedUserUid IS NOT NULL      
                             AND prj.projectuid IN (      
                                                       SELECT id FROM @ProjectsWithAccess      
                                                   )      
                         )      
                  )      
              AND prj.rowstatusuid = '00100000-0000-0000-0000-000000000000'      
    end      
end