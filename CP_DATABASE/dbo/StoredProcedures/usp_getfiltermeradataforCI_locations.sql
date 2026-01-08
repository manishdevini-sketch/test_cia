/*Procedure:        dbo.[usp_getfiltermeradataforCI_locations]               
Create Date:        2025-04-07                 
Author:             Harit                
Description:                  
Call by:                             
Affected table(s):                 
        
Used By:                              
Parameter(s):       @ID - project or program uid                  
                    @Level - PROJECT or PROGRAM                  
                    @clientID - client uid                
Usage:               Exec usp_getfiltermeradataforCI_locations         
  'Program' , 'BE1DCDB2-5E0C-4B2F-9CC7-B9741E7F548F', '1B81D570-E4F0-432F-AC86-DE29CF03E36A'        
              
                                        
****************************************************************************************************                  
SUMMARY OF CHANGES                  
Date(yyyy-mm-dd)     Author              Comments                  
------------------- ------------------- ------------------------------------------------------------                  
2025-04-07           Harit             Created SP for getting filter meta data for CI all masters                   
***************************************************************************************************              
*/


CREATE procedure usp_getfiltermeradataforCI_locations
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

        ---------------------------------------------Level 04 and Location Fetching-------------------------------------------------------------------          

        SELECT DISTINCT
            L4.Level04UId as Level04uid,
            --L4.Name as Level04Name,         
            Cil04.Location1UId as Location1UId,
            --loc1.Name as LocationLevel1,                    
            Cil04.Location2UId as Location2UId,
            --CASE          
            -- WHEN loc2.LocationUID IS NOT NULL THEN          
            -- CONCAT(loc1.Name, ' -> ', loc2.Name)          
            -- ELSE          
            -- loc2.Name          
            --END AS LocationLevel2,                      
            Cil04.Location3UId as Location3UId
        --,CASE          
        --                      WHEN loc3.LocationUID IS NOT NULL THEN          
        --                      CONCAT(loc1.NAme, ' -> ', loc2.Name, ' -> ', loc3.Name)          
        --        ELSE          
        --                      loc3.Name          
        --                  END AS locationlevel3                       
        FROM #level04uid_info_ci LCI
            INNER JOIN cilocationmap Cil04
                on Cil04.changeimpactuid = LCI.changeimpactuid
                   and Cil04.rowstatusuid = @ActiveRowUId
            inner join Level04 L4
                on L4.Level04UId = Cil04.Level04UId
                   and L4.RowStatusUId = @ActiveRowUId
        --left join LocationHierarchy loc1 on           
        --loc1.LocationUId = Cil04.Location1UId and  loc1.level=1 and        
        --loc1.RowStatusUId = @ActiveRowUId        
        --left join LocationHierarchy loc2 on           
        --loc2.LocationUId = Cil04.Location2UId and loc2.parentid= loc1.LocationUId and  loc2.level=2 and        
        --loc2.RowStatusUId = @ActiveRowUId          
        --left join LocationHierarchy loc3 on           
        --loc3.LocationUId = Cil04.Location3UId and loc3.parentid= loc2.LocationUId and  loc3.level=3 and        
        --loc3.RowStatusUId = @ActiveRowUId        
        --where loc1.ClientUId=@ClientUId        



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