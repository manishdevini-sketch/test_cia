/*Procedure:        dbo.[usp_getfiltermeradataforCI_Workstreams]               
Create Date:        2025-04-07                 
Author:             Harit                
Description:                  
Call by:                             
Affected table(s):                    
Used By:                              
Parameter(s):       @ID - project or program uid                  
                    @Level - PROJECT or PROGRAM                  
                    @clientID - client uid                
Usage:                    Exec   usp_getfiltermeradataforCI_Workstreams  'Program' , 'F993EADC-654E-4066-A55F-08F1958B1FBD', '221461E7-4DC6-4E8A-B21E-BD91C8532A77'        
                                        
****************************************************************************************************                  
SUMMARY OF CHANGES                  
Date(yyyy-mm-dd)     Author              Comments                  
------------------- ------------------- ------------------------------------------------------------                  
2025-04-07           Harit             Created SP for getting filter meta data for CI workstreams  old SP usp_getmasterdata_v4_CI                
***************************************************************************************************              
*/


CREATE procedure usp_getfiltermeradataforCI_Workstreams
    @Level nvarchar(max),
    @ID UNIQUEIDENTIFIER,
    @ClientUId UNIQUEIDENTIFIER,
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
    IF NOT EXISTS (SELECT 1 FROM client WHERE clientuid = @ClientUId)
        THROW 50000, 'Invalid clientid provided.', 1;
    IF EXISTS (SELECT 1 WHERE @level NOT IN ( 'PROJECT', 'PROGRAM' ))
        THROW 50000, 'Invalid level provided.', 1;

    BEGIN TRY
        BEGIN TRANSACTION

        DECLARE @ActiveRowUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';
        DECLARE @SP_type nvarchar(30) = 'changeimpact';

        ---------------------------------------------CI, Project fetching---------------------------------------------------------------------------        

        SELECT DISTINCT
            ci.changeimpactuid,
            prj.projectuid
        into #level04uid_info_ci
        FROM Project AS prj
            INNER JOIN changeimpact ci
                ON prj.ProjectUId = ci.ProjectUId
                   AND ci.RowStatusUId = @ActiveRowUId
                   and ci.ChangeImpactStatus <> 'Descoped'
        WHERE prj.RowStatusUId = @ActiveRowUId
              and (
                      (
                          @Level = 'PROJECT'
                          AND prj.projectuid = @ID
                      )
                      OR (
                             @Level = 'PROGRAM'
                             AND prj.programuid = @ID
                         )
                  );


        ---------------------------------------------------Workstream Fetching-------------------------------------------------------------------        

        SELECT distinct
            L4.level04uid as Level04uid,
            L4.Name as l04Name,
            pwsmap.projectworkstreammapuid,
            pwsmap.WorkStreamName
        FROM #level04uid_info_ci LCI
            inner join CILevel04Map CI04
                on CI04.changeimpactuid = LCI.changeimpactuid
                   and CI04.RowStatusUId = @ActiveRowUId
            inner join Level04 L4
                on L4.Level04UId = CI04.Level04UId
                   and L4.RowStatusUId = @ActiveRowUId
            INNER JOIN ciworkstreammap ciwsmap
                on ciwsmap.changeimpactuid = LCI.changeimpactuid
                   and ciwsmap.rowstatusuid = @ActiveRowUId
            INNER JOIN ProjectWorkstreammap pwsmap
                on pwsmap.projectworkstreammapuid = ciwsmap.workstreamuid
                   and pwsmap.rowstatusuid = @ActiveRowUId
                   and pwsmap.projectuid = LCI.projectuid;

        COMMIT;
    END TRY
    BEGIN CATCH

        -- Handle any errors that occur during the execution.                                                        
        -- Roll back the transaction and return an error message.                
        -- No data found.              

        PRINT 'ROLLBACK'
        ROLLBACK TRANSACTION

        DECLARE @err_msg AS NVARCHAR(MAX);
        DECLARE @err_msg_details AS NVARCHAR(MAX);


        DECLARE @FailedID AS NVARCHAR(MAX) = @ID;
        DECLARE @FailedClientUId AS NVARCHAR(MAX) = @ClientUId;

        SET @err_msg
            = 'No Data Found. CI Get Filter Meta data Error faced for ID :' + @FailedID + 'For Level ' + @Level
              + 'For Client ' + @FailedClientUId;

        set @err_msg_details = @err_msg + CHAR(13) + CHAR(10) + ERROR_MESSAGE();

        select (dbo.fn_error_handler(ERROR_NUMBER(), @err_msg_details)) AS Error

    End CATCH

end;