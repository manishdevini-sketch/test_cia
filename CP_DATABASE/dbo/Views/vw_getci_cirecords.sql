CREATE VIEW [dbo].[vw_getci_cirecords]
AS
    SELECT
        ci.ChangeImpactUId,
        ci.ChangeImpactId,
        ci.ProjectUId,
        prj.ProgramUId,
        prj.Name AS projectName,
        ci.title,
        ci.StartDate AS startDate,
        ci.ChangeSummary,
        ci.Creator,
        ci.CurrentState,
        ci.FutureState,
        ci.owner,
        ci.RiskLevel,
        ci.RiskLikelihood,
        ci.EndDate AS endDate,
        ci.ProjectDependencies,
        (SELECT
            COUNT(*)
        FROM
            CommCIMap  comci
        WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
            AND ci.ChangeImpactUId=comci.ChangeImpactUId
        ) AS numCommsPlanned,
        (
                SELECT
            JSON_QUERY((
                    SELECT
                cnp.NotesDescription AS notes,
                cnp.ModifiedBy AS modifiedBy,
                ISNULL(FORMAT(cnp.ModifiedOn, 'yyyy-MM-ddTHH:mm:ss.fff'), '') AS modifiedOn
            FROM
                CINotesMap cnp
            WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
                AND cnp.ChangeImpactUId = ci.ChangeImpactUId
            FOR JSON PATH, INCLUDE_NULL_VALUES, WITHOUT_ARRAY_WRAPPER
                )) AS notesJSON
            ) AS notes,
        CASE          
                   WHEN          
                   (        
                       (ci.RiskLevel = 'Low' AND ( ci.RiskLikelihood = 'Low' OR ci.RiskLikelihood = 'Medium'))
            OR
            (ci.RiskLevel = 'Medium' AND ci.RiskLikelihood = 'Low')          
                   ) THEN          
                       'Low'          
                   WHEN          
                   (          
                       (          
                           ci.RiskLevel = 'Low'
            AND ci.RiskLikelihood = 'High'          
                       )
            OR (          
                              ci.RiskLevel = 'Medium'
            AND ci.RiskLikelihood = 'Medium'          
                          )
            OR (          
                              ci.RiskLevel = 'High'
            AND ci.RiskLikelihood = 'Low'          
                          )          
                   ) THEN          
                       'Medium'          
                   WHEN          
                   (          
                       (          
                           ci.RiskLevel = 'Medium'
            AND ci.RiskLikelihood = 'High'          
                       )
            OR (          
                              ci.RiskLevel = 'High'
            AND (          
                                      ci.RiskLikelihood = 'Medium'
            OR ci.RiskLikelihood = 'High'          
                                  )          
                          )          
                   ) THEN          
                       'High'          
                   WHEN          
                   (          
                       ci.RiskLevel = 'TBD'
            OR ci.RiskLikelihood = 'TBD'          
                   ) THEN          
                       'TBD'          
               END AS riskScore,
        CASE          
                   WHEN (ci.People = 0) THEN          
                       'No Impact'          
                   WHEN (ci.People = 1) THEN          
                       'Very Low'          
                   WHEN (ci.People = 2) THEN          
                       'Low'          
                   WHEN (ci.People = 3) THEN          
                       'Medium'          
                   WHEN (ci.People = 4) THEN          
                       'High'          
                   WHEN (ci.People = 5) THEN          
                       'Very High'          
               END AS degreeImpactPeople,
        CASE          
                   WHEN (ci.Process = 0) THEN          
                       'No Impact'          
                   WHEN (ci.Process = 1) THEN          
                       'Very Low'          
                   WHEN (ci.Process = 2) THEN          
                       'Low'          
                   WHEN (ci.Process = 3) THEN          
                       'Medium'          
                   WHEN (ci.Process = 4) THEN          
                       'High'          
				   WHEN (ci.Process = 5) THEN          
                       'Very High'          
               END AS degreeImpactProcess,
        CASE          
                   WHEN (ci.Technology = 0) THEN          
						'No Impact'          
                   WHEN (ci.Technology = 1) THEN          
                       'Very Low'          
                   WHEN (ci.Technology = 2) THEN          
                       'Low'          
                   WHEN (ci.Technology = 3) THEN          
                       'Medium'          
                   WHEN (ci.Technology = 4) THEN          
                       'High'          
                   WHEN (ci.Technology = 5) THEN          
                       'Very High'          
               END AS degreeImpactTech
    FROM
        ChangeImpact AS ci
        JOIN Project prj
        ON prj.ProjectUId = ci.ProjectUId
    WHERE
        ci.RowStatusUId = '00100000-0000-0000-0000-000000000000'
        AND prj.RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO