/****************************************************************************************************
SUMMARY OF CHANGES
Date(yyyy-mm-dd)    Author              Comments
------------------- ------------------- ------------------------------------------------------------
2023-10-31         Sherley            Combined usp_getprojectdetails and usp_getprojectdetailsforprogram 
***************************************************************************************************/

CREATE PROCEDURE [dbo].[usp_getprojectdetailsprogram]
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;
		DECLARE @activerow NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000';
        WITH MaxModifiedOn AS (
            SELECT 
                ci.ProjectUId, 
                MAX(ci.ModifiedOn) AS ci_modified
            FROM 
                ChangeImpact ci
            WHERE 
                ci.RowStatusUId = @activerow
                AND ci.ChangeImpactStatus != 'Descoped'
            GROUP BY 
                ci.ProjectUId
    ), 
    MaxLevel04Modified AS (
        SELECT 
            pl4m.ProjectUId, 
            MAX(l.ModifiedOn) AS shg_modified
        FROM 
            Level04 l
        JOIN 
            ProjectLevel04Map pl4m ON l.Level04UId = pl4m.Level04UId
        WHERE 
            l.RowStatusUId = @activerow AND pl4m.RowStatusUId = @activerow
        GROUP BY 
            pl4m.ProjectUId
    ), 
    MaxCommunicationModified AS (
        SELECT 
            c.ProjectUId, 
            MAX(c.ModifiedOn) AS comm_modified
        FROM 
            Communication c
        WHERE 
            c.RowStatusUId = @activerow
        GROUP BY 
            c.ProjectUId
    )
    SELECT 
        p.ProjectUId,
        p.ProgramUId,
        p.Name,
        mci.ci_modified,
        ml4m.shg_modified,
        mcm.comm_modified
    FROM 
        [Project] p
    INNER JOIN Program pp on pp.programuid = p.programuid and pp.RowStatusUId = @activerow
    LEFT JOIN 
        MaxModifiedOn mci ON p.ProjectUId = mci.ProjectUId
    LEFT JOIN 
        MaxLevel04Modified ml4m ON p.ProjectUId = ml4m.ProjectUId
    LEFT JOIN 
        MaxCommunicationModified mcm ON p.ProjectUId = mcm.ProjectUId
    WHERE 
        (p.Status IS NULL OR p.Status != 'Draft')
        AND p.RowStatusUId = @activerow;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT ERROR_MESSAGE() AS ErrorMessage;
    END CATCH;
END;
GO


