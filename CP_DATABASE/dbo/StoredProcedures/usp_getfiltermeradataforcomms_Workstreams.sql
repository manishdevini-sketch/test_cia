
/*Procedure:        dbo.[usp_getfiltermeradataforcomms_Workstreams]             
Create Date:        2025-04-08               
Author:             Khushbu              
Description:                
Call by:            Repo - [CP_Admin]                
Affected table(s):                  
Used By:                            
Parameter(s):       @ID - project or program uid                
                    @Level - PROJECT or PROGRAM                
                    @clientID - client uid              
Usage:              EXEC [usp_getfiltermeradataforcomms_Workstreams]               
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

Create procedure [dbo].[usp_getfiltermeradataforcomms_Workstreams]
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


    SELECT c.CommunicationUId,
           p.ProjectUId
    into #comms
    FROM project P
        INNER JOIN communication C
            ON c.projectuid = p.projectuid
               AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
    WHERE (
              (p.projectuid = @ID)
              OR (p.programuid = @ID)
          )
          AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'

    SELECT distinct
        l4.Level04uid as Level04uid,
        l4.Name as l04Name,
        pwmap.projectworkstreammapuid,
        pwmap.WorkStreamName
    FROM #comms C
        inner join commLevel04map CL04
            on CL04.CommunicationUId = C.CommunicationUId
               and CL04.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        inner join Level04 L4
            on L4.Level04UId = CL04.Level04UId
               and L4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        inner join CommWorkstreamMap ciwmap
            on ciwmap.CommunicationUId = c.CommunicationUId
               and ciwmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        inner join projectworkstreammap pwmap
            on pwmap.projectworkstreammapuid = ciwmap.WorkstreamUId
               and pwmap.rowstatusuid = '00100000-0000-0000-0000-000000000000'
               and pwmap.ProjectUId = C.ProjectUId

end