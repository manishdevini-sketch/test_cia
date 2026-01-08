CREATE FUNCTION dbo.fn_GetCICountByLevelIdInsight
(
    @id uniqueidentifier,
    @level NVARCHAR(20),
    @shgId uniqueidentifier,
    @shgLevel INT,
    @period NVARCHAR(20)
)
RETURNS INT
AS
BEGIN
    DECLARE @ciCount INT;
    -- Handling Level 4
    IF (@shgLevel = 4)
    BEGIN
        SELECT @ciCount = COUNT(DISTINCT cl.changeimpactuid)
        FROM cilevel04map cl
            INNER JOIN changeimpact ci
                ON ci.changeimpactuid = cl.changeimpactuid
                   AND ci.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND ci.ChangeImpactStatus != 'Descoped'
            INNER JOIN projectlevel04map pmp
                ON pmp.level04uid = cl.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN project p
                ON p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHERE cl.level04uid = @shgId
              AND cl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND CASE
                      WHEN @level = 'PROJECT' THEN p.ProjectUId
                      ELSE p.ProgramUId
                  END = @id
              AND (
                  (@period = 'This month' AND (
                      (MONTH(ci.StartDate) = MONTH(GETDATE()) AND YEAR(ci.StartDate) = YEAR(GETDATE()) AND ci.EndDate IS NULL)
                      OR (MONTH(ci.EndDate) = MONTH(GETDATE()) AND YEAR(ci.EndDate) = YEAR(GETDATE()))
                      OR (ci.StartDate <= GETDATE() AND ci.EndDate >= GETDATE())
                  ))
                  OR (@period = 'Next month' AND (
                      (MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, 1, GETDATE())) AND ci.EndDate IS NULL)
                      OR (MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, 1, GETDATE())))
                      OR (ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 1, 0) AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 2, 0))
                  ))
                  OR (@period = 'Previous month' AND (
                      (MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE())) )
                      OR (MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE())))
                      OR (ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) - 1, 0) AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0))
                  ))
                  OR (@period = 'Overall')
              )
    END
    -- Handling Level 3
    ELSE IF (@shgLevel = 3)
    BEGIN
        SELECT @ciCount = COUNT(DISTINCT cl.changeimpactuid)
        FROM cilevel04map cl
            INNER JOIN changeimpact ci
                ON ci.changeimpactuid = cl.changeimpactuid
                   AND ci.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND ci.ChangeImpactStatus != 'Descoped'
            INNER JOIN projectlevel04map pmp
                ON pmp.level04uid = cl.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN project p
                ON p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN level04level03map ll3
                ON ll3.Level04UId = cl.Level04UId
                   AND ll3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHERE ll3.level03uid = @shgId
              AND cl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND CASE
                      WHEN @level = 'PROJECT' THEN p.ProjectUId
                      ELSE p.ProgramUId
                  END = @id
              AND (
                  (@period = 'This month' AND (
                      (MONTH(ci.StartDate) = MONTH(GETDATE()) AND YEAR(ci.StartDate) = YEAR(GETDATE()) AND ci.EndDate IS NULL)
                      OR (MONTH(ci.EndDate) = MONTH(GETDATE()) AND YEAR(ci.EndDate) = YEAR(GETDATE()))
                      OR (ci.StartDate <= GETDATE() AND ci.EndDate >= GETDATE())
                  ))
                  OR (@period = 'Next month' AND (
                      (MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, 1, GETDATE())) AND ci.EndDate IS NULL)
                      OR (MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, 1, GETDATE())))
                      OR (ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 1, 0) AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 2, 0))
                  ))
                  OR (@period = 'Previous month' AND (
                      (MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE())) )
                      OR (MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE())))
                      OR (ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) - 1, 0) AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0))
                  ))
                  OR (@period = 'Overall')
              )
    END
    -- Handling Level 2
    ELSE IF (@shgLevel = 2)
    BEGIN
        SELECT @ciCount = COUNT(DISTINCT cl.changeimpactuid)
        FROM cilevel04map cl
            INNER JOIN changeimpact ci
                ON ci.changeimpactuid = cl.changeimpactuid
                   AND ci.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND ci.ChangeImpactStatus != 'Descoped'
            INNER JOIN projectlevel04map pmp
                ON pmp.level04uid = cl.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN project p
                ON p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN level04level03map ll3
                ON ll3.Level04UId = cl.Level04UId
                   AND ll3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN LevelHierarchy l3
                ON l3.leveluid = ll3.Level03UId
                   AND l3.level = 3
                   AND l3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN LevelHierarchy l2
                ON l2.leveluid = l3.ParentId
                   AND l2.level = 2
                   AND l2.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHERE l2.LevelUId = @shgId
              AND cl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND CASE
                      WHEN @level = 'PROJECT' THEN p.ProjectUId
                      ELSE p.ProgramUId
                  END = @id
              AND (
                  (@period = 'This month' AND (
                      (MONTH(ci.StartDate) = MONTH(GETDATE()) AND YEAR(ci.StartDate) = YEAR(GETDATE()) AND ci.EndDate IS NULL)
                      OR (MONTH(ci.EndDate) = MONTH(GETDATE()) AND YEAR(ci.EndDate) = YEAR(GETDATE()))
                      OR (ci.StartDate <= GETDATE() AND ci.EndDate >= GETDATE())
                  ))
                  OR (@period = 'Next month' AND (
                      (MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, 1, GETDATE())) AND ci.EndDate IS NULL)
                      OR (MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, 1, GETDATE())))
                      OR (ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 1, 0) AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 2, 0))
                  ))
                  OR (@period = 'Previous month' AND (
                      (MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE())) )
                      OR (MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE())))
                      OR (ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) - 1, 0) AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0))
                  ))
                  OR (@period = 'Overall')
              )
    END
    -- Handling Level 1
    ELSE IF (@shgLevel = 1)
    BEGIN
        SELECT @ciCount = COUNT(DISTINCT cl.changeimpactuid)
        FROM cilevel04map cl
            INNER JOIN changeimpact ci
                ON ci.changeimpactuid = cl.changeimpactuid
                   AND ci.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                   AND ci.ChangeImpactStatus != 'Descoped'
            INNER JOIN projectlevel04map pmp
                ON pmp.level04uid = cl.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN project p
                ON p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN level04level03map ll3
                ON ll3.Level04UId = cl.Level04UId
                   AND ll3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN LevelHierarchy l3
                ON l3.leveluid = ll3.Level03UId
                   AND l3.level = 3
                   AND l3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN LevelHierarchy l2
                ON l2.leveluid = l3.ParentId
                   AND l2.level = 2
                   AND l2.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN LevelHierarchy l1
                ON l1.leveluid = l2.ParentId
                   AND l1.level = 1
                   AND l1.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHERE l1.LevelUId = @shgId
              AND cl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND CASE
                      WHEN @level = 'PROJECT' THEN p.ProjectUId
                      ELSE p.ProgramUId
                  END = @id
              AND (
                  (@period = 'This month' AND (
                      (MONTH(ci.StartDate) = MONTH(GETDATE()) AND YEAR(ci.StartDate) = YEAR(GETDATE()) AND ci.EndDate IS NULL)
                      OR (MONTH(ci.EndDate) = MONTH(GETDATE()) AND YEAR(ci.EndDate) = YEAR(GETDATE()))
                      OR (ci.StartDate <= GETDATE() AND ci.EndDate >= GETDATE())
                  ))
                  OR (@period = 'Next month' AND (
                      (MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, 1, GETDATE())) AND ci.EndDate IS NULL)
                      OR (MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, 1, GETDATE())))
                      OR (ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 1, 0) AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 2, 0))
                  ))
                  OR (@period = 'Previous month' AND (
                      (MONTH(ci.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(ci.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE())) )
                      OR (MONTH(ci.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(ci.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE())))
                      OR (ci.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) - 1, 0) AND ci.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0))
                  ))
                  OR (@period = 'Overall')
              )
    END
    RETURN @ciCount;
END;
