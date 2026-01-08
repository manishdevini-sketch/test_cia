
/*Procedure:        dbo.[usp_getfiltermeradataforstakeholders_bph]         
Create Date:        2025-04-08           
Author:             Khushbu          
Description:            
Call by:            Repo - [CP_Admin]            
Affected table(s):              
Used By:                        
Parameter(s):       @ID - project or program uid            
                    @Level - PROJECT or PROGRAM            
                    @ClientUId - client uid          
Usage:              EXEC [usp_getfiltermeradataforstakeholders_bph]           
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

CREATE procedure usp_getfiltermeradataforstakeholders_bph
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


        SELECT c.changeimpactUID,
               prj.projectuid
        INTO #changeimpact
        FROM project Prj
            INNER JOIN ChangeImpact C
                ON c.projectuid = prj.projectuid
                   AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   and c.ChangeImpactStatus <> 'Descoped'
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
              AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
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
        --ORDER BY   modifiedon DESC ;          




        SELECT distinct
            l04.level04uid AS Level04uid,
            l04.NAME AS l04Name,
            bph.businessprocesshierarchyuid AS bphId,
            bph.Name AS bphName,
            bph.level AS bphLevel,
            bph.clientuid AS clientuid
        FROM #changeimpact c
            inner join cilevel04map cilmap
                on cilmap.ChangeImpactUId = c.ChangeImpactUId
                   and cilmap.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            INNER JOIN projectlevel04map plmap
                ON plmap.level04uid = cilmap.level04uid
                   AND plmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND c.projectuid = plmap.projectuid
            INNER JOIN level04 l04
                ON l04.level04uid = cilmap.level04uid
                   AND l04.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner JOIN cibphmap cib
                ON cib.changeimpactuid = c.changeimpactuid
                   AND cib.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner JOIN businessprocesshierarchy bph
                ON bph.businessprocesshierarchyuid = cib.businessprocesshierarchyuid
                   AND bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND bph.clientuid = @clientId
    end
end