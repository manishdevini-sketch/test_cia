/*          
Procedure:          [dbo].[usp_insertbulkhistorydata]         
Create Date:        2024-05-30     
Author:             Nidhi jawa   
Description:        Created SP for inserting data in bulk history    
Call by:            Repo - [CP_ChangeImpact]          
Affected table(s):  BulkHistory    

*****************************************************************************************************************          
SUMMARY OF CHANGES          
Date(yyyy-mm-dd)    Author              Comments          
------------------- ------------------- -------------------------------------------------------------------------         
2024-05-30       Nidhi Jawa          Created SP for inserting data in bulk history      
*****************************************************************************************************************/


CREATE PROCEDURE [dbo].[usp_insertbulkhistorydata]
    @Id UNIQUEIDENTIFIER,
    @Level NVARCHAR(max),
    @UserInfoUId UNIQUEIDENTIFIER,
    @type NVARCHAR(20),
    @ProjectId UNIQUEIDENTIFIER = NULL,
    @restrictedUserUid UNIQUEIDENTIFIER = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;
        DECLARE @error VARCHAR(MAX)
        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);

        IF @restrictedUserUid IS NOT NULL
        BEGIN
        INSERT INTO @ProjectsWithAccess
        SELECT a.id
        FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a
    END


        IF (@type = 'changeimpact')
        BEGIN
            
         INSERT INTO BulkHistory
        (
        ClientUId,
        ProgramUId,
        ProjectUID,
        FileName,
        Type,
        TransactionType,
        RecordsCount,
        Status,
        CreatedBy
        )
    SELECT pr.ClientUId,
        Pr.ProgramUId,
        p.projectUId,
        FileName = null,
        @type,
        TransactionType = 'Download',
        count(c.ChangeImpactUId) as RecordsCount,
        Status = 'SUCCESS',
        CreatedBy = @UserInfoUId
    From Project p
	 INNER JOIN Program Pr on Pr.ProgramUId = p.ProgramUId and Pr.RowStatusUId = '00100000-0000-0000-0000-000000000000'
	 LEFT JOIN ChangeImpact c ON p.ProjectUId = c.ProjectUId and c.RowStatusUId = '00100000-0000-0000-0000-000000000000'
    WHERE ((p.ProjectUId = @Id AND p.RowStatusUId = '00100000-0000-0000-0000-000000000000' AND @Level = 'PROJECT')
        OR (p.ProgramUId = @Id AND p.RowStatusUId = '00100000-0000-0000-0000-000000000000' AND @Level = 'PROGRAM'))
        AND (@restrictedUserUid IS NULL OR (@restrictedUserUid IS NOT NULL AND p.ProjectUId IN (select id from @ProjectsWithAccess)))
    group by pr.ClientUId, Pr.ProgramUId, p.projectUId   

    END
        ELSE IF @type = 'Stakeholder'
        BEGIN

        INSERT INTO BulkHistory
        (ClientUId,ProgramUId,ProjectUID,FileName,Type,TransactionType,RecordsCount,Status,CreatedBy)
    SELECT
        pr.ClientUId,
        Pr.ProgramUId,
        p.projectUId,
        FileName=null,
        @type,
        TransactionType='Download',
        count(c.Level04UId) as RecordsCount,
        Status='SUCCESS',
        CreatedBy=@UserInfoUId
    From Project p 
        INNER JOIN Program Pr on Pr.ProgramUId = P.ProgramUId and Pr.RowStatusUId ='00100000-0000-0000-0000-000000000000'
		 LEFT JOIN ProjectLevel04Map c ON p.ProjectUId = c.ProjectUId and c.RowStatusUId ='00100000-0000-0000-0000-000000000000' 
    WHERE ((p.ProjectUId = @Id AND p.RowStatusUId = '00100000-0000-0000-0000-000000000000' AND @Level='PROJECT' )
        OR
        (p.ProgramUId = @Id AND p.RowStatusUId = '00100000-0000-0000-0000-000000000000' AND @Level='PROGRAM' ))
        AND
        (
        @restrictedUserUid IS NULL OR
        (@restrictedUserUid IS NOT NULL AND p.ProjectUId IN (select id
        from @ProjectsWithAccess))
        )
    group by pr.ClientUId,               
 Pr.ProgramUId,               
 p.projectUId              

        
    END
        ELSE IF @type = 'Communication'
        BEGIN
                      
                
   INSERT INTO BulkHistory    
        (ClientUId,ProgramUId,ProjectUID,FileName,Type,TransactionType,RecordsCount,Status,CreatedBy)    
    SELECT    
        pr.ClientUId,    
        Pr.ProgramUId,    
        p.projectUId,    
        FileName=null,    
        @type,    
        TransactionType='Download',    
        count(c.CommunicationUId) as RecordsCount,    
        Status='SUCCESS',    
        CreatedBy=@UserInfoUId    
    From Project p
         INNER JOIN Program Pr on Pr.ProgramUId = P.ProgramUId and Pr.RowStatusUId ='00100000-0000-0000-0000-000000000000'
		  LEFT JOIN Communication c  ON p.ProjectUId = c.ProjectUId and c.RowStatusUId ='00100000-0000-0000-0000-000000000000'    
    WHERE p.ProjectUId = @ProjectId AND p.RowStatusUId = '00100000-0000-0000-0000-000000000000'    
        AND    
        (    
        @restrictedUserUid IS NULL OR    
        (@restrictedUserUid IS NOT NULL AND p.ProjectUId IN (select id    
        from @ProjectsWithAccess))    
        )    
    group by pr.ClientUId,                   
 Pr.ProgramUId,                   
 p.projectUId                  
              
    END
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT error = (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE()))
    END CATCH;
END;
GO


