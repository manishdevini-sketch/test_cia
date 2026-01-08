/****** Object:  StoredProcedure [dbo].[usp_shg_recommendations_tiebreakers]    Script Date: 4-4-25 13:04:57 ******/

/**      
 Procedure:		[dbo].[usp_shg_recommendations_tiebreakers]                    
 Created Date:	03/04/2025                 
 Author:	    Neeraj Kumar         
 Description:   This SP calculates tie breaker scores for top 3 recommendations at both program + project level               
 Call By:       Repo - [CP_Communication]                      
 Execution:   	EXEC [dbo].[usp_shg_recommendations_tiebreakers] 
                    @id='2422F3C2-F042-4D4B-8627-600A77FC8C5A', 
                    @level='PROJECT',
                    @restrictedUserUId=NULL
 **/
CREATE PROCEDURE [dbo].[usp_shg_recommendations_tiebreakers] 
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

        ;WITH RiskScores AS (
            SELECT DISTINCT
                Level04.Level04UId,
                Level04.Name,
                ChangeImpact.ChangeImpactUId,
                -- The CASE statement is used to assign a multiplication factor based on the number of employees  
                CASE
                    WHEN ProjectLevel04map.EstimateNoOfEmployees LIKE '%1-10%' THEN 1
                    WHEN ProjectLevel04map.EstimateNoOfEmployees LIKE '%11-50%' THEN 2
                    WHEN ProjectLevel04map.EstimateNoOfEmployees LIKE '%51-100%' THEN 3
                    WHEN ProjectLevel04map.EstimateNoOfEmployees LIKE '%101-500%' THEN 4
                    WHEN ProjectLevel04map.EstimateNoOfEmployees IS NULL THEN 4
                    WHEN ProjectLevel04map.EstimateNoOfEmployees LIKE '%TBD%' THEN 4
                    WHEN ProjectLevel04map.EstimateNoOfEmployees LIKE '%501-2000%' THEN 5
                    WHEN ProjectLevel04map.EstimateNoOfEmployees LIKE '%2001-5000%' THEN 6
                    WHEN ProjectLevel04map.EstimateNoOfEmployees LIKE '%5001+%' THEN 7
                END AS EmployeesMultiplicationFactor,
                -- The CASE statement is used to calculate the risk score based on the risk level and risk likelihood.  
                -- Risk score is a product of risk level and risk likelihood.  
                (CASE
                    WHEN ChangeImpact.RiskLevel IN ('Medium', 'TBD') OR ChangeImpact.RiskLikelihood = 'TBD' THEN 2
                    WHEN ChangeImpact.RiskLevel = 'Low' THEN 1
                    WHEN ChangeImpact.RiskLevel = 'High' THEN 3
                END *
                CASE
                    WHEN ChangeImpact.RiskLikelihood IN ('Medium', 'TBD') OR ChangeImpact.RiskLevel = 'TBD' THEN 2
                    WHEN ChangeImpact.RiskLikelihood = 'Low' THEN 1
                    WHEN ChangeImpact.RiskLikelihood = 'High' THEN 3
                END
                ) AS RiskScore
            FROM Level04
            INNER JOIN ProjectLevel04map
                ON ProjectLevel04map.Level04UId = Level04.Level04UId
                AND ProjectLevel04map.RowStatusUId = @ActiveRowUId
                AND (
                    (@level = 'PROJECT' AND ProjectLevel04map.ProjectUId = @id)
                    OR
                    (@level = 'PROGRAM' AND ProjectLevel04map.ProjectUId IN (SELECT ProjectUId FROM Project WHERE ProgramUId = @id AND RowStatusUId = @ActiveRowUId))
                )          AND (
                    @restrictedUserUId IS NULL 
                    OR 
                    (
                        @restrictedUserUId IS NOT NULL AND ProjectLevel04map.ProjectUId IN (SELECT id FROM @ProjectsWithAccess)
                    )
                )
            LEFT JOIN CILevel04Map
                ON CILevel04Map.Level04UId = Level04.Level04UId
                AND CILevel04Map.RowStatusUId = @ActiveRowUId
            LEFT JOIN ChangeImpact
                ON ChangeImpact.ChangeImpactUId = CILevel04Map.ChangeImpactUId
                AND (
                    (@level = 'PROJECT' AND ChangeImpact.ProjectUId = @id)
                    OR
                    (@level = 'PROGRAM' AND ChangeImpact.ProjectUId IN (SELECT ProjectUId FROM Project WHERE ProgramUId = @id AND RowStatusUId = @ActiveRowUId))
                )  
                AND ChangeImpact.RowStatusUId = @ActiveRowUId
        )
        SELECT 
            Level04UId,
            -- Tie-breaker rankings are determined by calculating the average risk score for each stakeholder  
            -- and then multiplying this average by the employee multiplication factor.  
            ROUND(EmployeesMultiplicationFactor * AVG(CAST(COALESCE(RiskScore, 0) AS FLOAT)), 2) AS TieBreakerScore
        FROM RiskScores
        GROUP BY 
            Level04UId,
            EmployeesMultiplicationFactor
        ORDER BY 
            TieBreakerScore DESC;
    END TRY
    BEGIN CATCH
        SELECT 
            ERROR_LINE() AS ErrorLine,
            ERROR_MESSAGE() AS ErrorMessage;
    END CATCH;
END
GO


