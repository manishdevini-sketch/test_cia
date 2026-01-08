
/*Procedure:        dbo.[usp_getfiltermeradataforcomms_BPH]         
Create Date:        2025-04-08           
Author:             Khushbu          
Description:            
Call by:            Repo - [CP_Admin]            
Affected table(s):              
Used By:                        
Parameter(s):       @ID - project or program uid            
                    @Level - PROJECT or PROGRAM            
                    @clientID - client uid          
Usage:              EXEC [usp_getfiltermeradataforcomms_BPH]           
                    @ID = 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',            
                    @Level = 'PROJECT',    
                    @clientID = '1B81D570-E4F0-432F-AC86-DE29CF03E36A'         
                                  
****************************************************************************************************            
SUMMARY OF CHANGES            
Date(yyyy-mm-dd)     Author              Comments            
------------------- ------------------- ------------------------------------------------------------            
2025-04-08           Khushbu             Created SP for getting filter meta data for CI all masters             
***************************************************************************************************        
*/

CREATE procedure usp_getfiltermeradataforcomms_BPH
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


    SELECT c.communicationuid
    INTO #communication
    FROM project P
        INNER JOIN communication C
            ON c.projectuid = p.projectuid
               AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
    WHERE (
              (
                  @Level = 'PROJECT'
                  AND p.projectuid = @ID
              )
              OR (
                     @Level = 'PROGRAM'
                     AND p.programuid = @ID
                 )
          )
          AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'



    SELECT distinct
        l4.Level04uid as Level04uid,
        l4.Name as l04Name,
        bph.BusinessProcessHierarchyUid as bphId,
        bph.Name as bphName,
        bph.level as bphLevel,
        bph.ClientUId as clientuid
    FROM #communication C
        inner join commLevel04map CL04
            on CL04.CommunicationUId = C.CommunicationUId
               and CL04.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        inner join Level04 L4
            on L4.Level04UId = CL04.Level04UId
               and L4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        inner join commCIMap ci
            on ci.communicationuid = c.communicationuid
               and ci.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        inner JOIN cibphmap cib
            on cib.changeimpactuid = ci.changeimpactuid
               and cib.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        inner JOIN BusinessProcessHierarchy bph
            on bph.BusinessProcessHierarchyUId = cib.BusinessProcessHierarchyUId
               and bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'
               And bph.ClientUId = @clientid
end