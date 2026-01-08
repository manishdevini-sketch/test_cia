/****** Object:  StoredProcedure [dbo].[usp_shg_recommendations_summary]    Script Date: 4-4-25 13:27:09 ******/


/**      
 Procedure:		[dbo].[usp_shg_recommendations_summary]                    
 Created Date:	03/04/2025            
 Author:	    Neeraj Kumar         
 Description:   This SP calculates stakeholder impact level and numbers of completed communications and total communications for current month
                at both the program level and project level.        
 Call By:       Repo - [CP_Communication]                      
 Execution:   	EXEC [dbo].[usp_shg_recommendations_summary] 
                    @id='2422F3C2-F042-4D4B-8627-600A77FC8C5A', 
                    @level='PROJECT',
                    @restrictedUserUId=NULL
 **/
CREATE PROCEDURE [dbo].[usp_shg_recommendations_summary] 
    @id UNIQUEIDENTIFIER,    
    @level NVARCHAR(MAX),
    @restrictedUserUId UNIQUEIDENTIFIER = NULL
AS    
BEGIN

    BEGIN TRY    
        DECLARE @ActiveRowUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';
        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);

        -- Validation check for @level
        IF NOT (@level = 'PROJECT' OR @level = 'PROGRAM')
        BEGIN
            RAISERROR('Invalid level. Only PROJECT and PROGRAM are accepted.', 16, 1);
            RETURN;
        END

        IF @restrictedUserUId IS NOT NULL
        BEGIN
            INSERT INTO @ProjectsWithAccess
            SELECT a.id FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUId) AS a;
        END

        -- Select communications for the current month and status is not 'Descoped'
        ;WITH Communications AS (
            SELECT
                comm.CommunicationUId,
                comm.Status
            FROM Communication AS comm
            WHERE (
                (comm.ProjectUId = @id AND @level = 'PROJECT' )
                OR
                (comm.ProjectUId in (SELECT ProjectUId from Project where ProgramUId = @id 
                    And RowStatusUId=@ActiveRowUId) AND @level = 'PROGRAM' )
                )
                AND comm.Status NOT IN ('Descoped')
                AND (
                    (MONTH(comm.StartDate) = MONTH(GETDATE()))
                    AND YEAR(comm.StartDate) = YEAR(GETDATE())
                )
                AND comm.RowStatusUId = @ActiveRowUId
                AND (
                    @restrictedUserUId IS NULL 
                    OR 
                    (
                        @restrictedUserUId IS NOT NULL AND comm.ProjectUId IN (SELECT id FROM @ProjectsWithAccess)
                    )
                )    
        ),
        -- Select change impacts based on the communications selected above
        ChangeImpactUIds AS (
            SELECT DISTINCT
                cci.ChangeImpactUId
            FROM CommCIMap AS cci
            WHERE cci.CommunicationUId IN (SELECT CommunicationUId FROM Communications)
                AND cci.RowStatusUId = @ActiveRowUId
        ),
        -- Calculate the average CI score for the selected change impacts
        AvgCIScore AS (
            SELECT
            SUM((ci.People + ci.Process + ci.Technology) / 3.0) / COUNT(ChangeImpactUID) AS Score
            FROM ChangeImpact AS ci
            WHERE ci.ChangeImpactUID IN (SELECT ChangeImpactUId FROM ChangeImpactUIds)
            AND ci.RowStatusUId = @ActiveRowUId
            AND (
                (@level = 'PROJECT' AND ci.ProjectUId = @id)
                OR
                (@level = 'PROGRAM' AND ci.ProjectUId IN (SELECT ProjectUId FROM Project WHERE ProgramUId = @id AND RowStatusUId = @ActiveRowUId))
            )
        ),
        -- Calculate the impact level based on the average CI score
        ImpactLevel AS (
            SELECT
                CASE
                    WHEN Score >= 0.01 AND Score <= 2 THEN 'Low'
                    WHEN Score >= 2.01 AND Score <= 3 THEN 'Medium'
                    WHEN Score >= 3.01 AND Score <= 5 THEN 'High'
                END AS Level
            FROM AvgCIScore
        ),
        -- Calculate the number of "Completed" and total communications
        CommunicationCounts AS (
            SELECT
                SUM(CASE WHEN Status = 'Completed' THEN 1 ELSE 0 END) AS CompletedCommunications,
                COUNT(CommunicationUId) AS TotalCommunications
            FROM Communications
        )

        SELECT 
            Level AS impactLevel,
            CompletedCommunications,
            TotalCommunications
        FROM ImpactLevel
        CROSS JOIN CommunicationCounts
        WHERE Level IS NOT NULL;

    END TRY
    BEGIN CATCH     
        SELECT 
            ERROR_LINE() AS ErrorLine,
            ERROR_MESSAGE() AS ErrorMessage;    
    END CATCH
END
GO


