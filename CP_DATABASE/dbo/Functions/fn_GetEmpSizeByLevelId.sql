CREATE FUNCTION dbo.fn_GetEmpSizeByLevelId
(
    @id uniqueidentifier,
    @level NVARCHAR(20),
    @shgId uniqueidentifier,
    @shgLevel INT
)
RETURNS INT
AS
BEGIN
    DECLARE @score FLOAT;

    -- Common size calculation logic for all levels      
    WITH SizeCTE
    AS (SELECT pmp.level04uid,
               pmp.projectuid,
               -- Calculate size based on EstimateNoOfEmployees      
               CASE
                   WHEN pmp.EstimateNoOfEmployees = '[1-10]' THEN
                       CAST((1 + 10) / 2 AS FLOAT)
                   WHEN pmp.EstimateNoOfEmployees = '[11-50]' THEN
                       CAST((11 + 50) / 2 AS FLOAT)
                   WHEN pmp.EstimateNoOfEmployees = '[51-100]' THEN
                       CAST((51 + 100) / 2 AS FLOAT)
                   WHEN pmp.EstimateNoOfEmployees = '[101-500]' THEN
                       CAST((101 + 500) / 2 AS FLOAT)
                   WHEN pmp.EstimateNoOfEmployees = 'TBD' THEN
                       0
                   WHEN pmp.EstimateNoOfEmployees = '[501-2000]' THEN
                       CAST((501 + 2000) / 2 AS FLOAT)
                   WHEN pmp.EstimateNoOfEmployees = '[2001-5000]' THEN
                       CAST((2001 + 5000) / 2 AS FLOAT)
                   WHEN pmp.EstimateNoOfEmployees = '5001+' THEN
                       5001
                   ELSE
                       0
               END AS size
        FROM projectlevel04map pmp
        WHERE pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
       )

    -- Use CASE logic for different shgLevel values      
    SELECT @score = CASE
                        WHEN @shgLevel = 4 THEN
        (
            SELECT SUM(s.size)
            FROM SizeCTE s
                INNER JOIN project p
                    ON p.projectuid = s.projectuid
                       AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            WHERE s.level04uid = @shgId
        )
                        WHEN @shgLevel = 3 THEN
        (
            SELECT SUM(s.size)
            FROM SizeCTE s
                INNER JOIN project p
                    ON p.projectuid = s.projectuid
                       AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                INNER JOIN level04level03map ll3
                    ON ll3.Level04UId = s.Level04UId
                       AND ll3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            WHERE ll3.level03uid = @shgId
                  AND (CASE
                           WHEN @level = 'PROJECT' THEN
                               p.ProjectUId
                           ELSE
                               p.ProgramUId
                       END
                      ) = @id
        )
                        WHEN @shgLevel = 2 THEN
        (
            SELECT SUM(s.size)
            FROM SizeCTE s
                INNER JOIN project p
                    ON p.projectuid = s.projectuid
                       AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                INNER JOIN level04level03map ll3
                    ON ll3.Level04UId = s.Level04UId
                       AND ll3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                inner join LevelHierarchy l3
                    on l3.leveluid = ll3.Level03UId
                       AND l3.level = 3
                       AND l3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                INNER JOIN LevelHierarchy l2
                    on l2.leveluid = l3.ParentId
                       AND l2.level = 2
                       AND l2.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            WHERE l2.LevelUId = @shgId
                  AND (CASE
                           WHEN @level = 'PROJECT' THEN
                               p.ProjectUId
                           ELSE
                               p.ProgramUId
                       END
                      ) = @id
        )
                        WHEN @shgLevel = 1 THEN
        (
            SELECT SUM(s.size)
            FROM SizeCTE s
                INNER JOIN project p
                    ON p.projectuid = s.projectuid
                       AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                INNER JOIN level04level03map ll3
                    ON ll3.Level04UId = s.Level04UId
                       AND ll3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                inner join LevelHierarchy l3
                    on l3.leveluid = ll3.Level03UId
                       AND l3.level = 3
                       AND l3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                INNER JOIN LevelHierarchy l2
                    on l2.leveluid = l3.ParentId
                       AND l2.level = 2
                       AND l2.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                INNER JOIN LevelHierarchy l1
                    on l1.leveluid = l2.ParentId
                       AND l1.level = 1
                       AND l1.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            WHERE l1.LevelUId = @shgId
                  AND (CASE
                           WHEN @level = 'PROJECT' THEN
                               p.ProjectUId
                           ELSE
                               p.ProgramUId
                       END
                      ) = @id
        )
                        ELSE
                            0
                    END;

    -- Return the score      
    RETURN @score;
END;