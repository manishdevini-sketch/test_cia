CREATE FUNCTION dbo.fn_GetCommCountByLevelIdInsight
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
    DECLARE @commCount INT;

    IF (@shgLevel = 4)
    BEGIN
        SELECT @commCount = COUNT(DISTINCT comm.communicationuid)
        FROM commlevel04map comm
            INNER JOIN communication c
                ON c.communicationuid = comm.communicationuid
                   AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN projectlevel04map pmp
                ON pmp.level04uid = comm.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN project p
                ON p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHERE comm.level04uid = @shgId
              AND comm.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND c.status != 'Descoped'
              AND CASE
                      WHEN @level = 'PROJECT' THEN p.ProjectUId
                      ELSE p.ProgramUId
                  END = @id
              AND (
                  (@period = 'This month' AND (
                      (MONTH(c.StartDate) = MONTH(GETDATE()) AND YEAR(c.StartDate) = YEAR(GETDATE()) AND c.EndDate IS NULL)
                      OR (MONTH(c.EndDate) = MONTH(GETDATE()) AND YEAR(c.EndDate) = YEAR(GETDATE()))
                      OR (c.StartDate <= GETDATE() AND c.EndDate >= GETDATE())
                  ))
                  OR (@period = 'Next month' AND (
                      (MONTH(c.StartDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(c.StartDate) = YEAR(DATEADD(MONTH, 1, GETDATE())) AND c.EndDate IS NULL)
                      OR (MONTH(c.EndDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(c.EndDate) = YEAR(DATEADD(MONTH, 1, GETDATE())))
                      OR (c.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 1, 0) AND c.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 2, 0))
                  ))
                  OR (@period = 'Previous month' AND (
                      (MONTH(c.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(c.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE())) )
                      OR (MONTH(c.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(c.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE())))
                      OR (c.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) - 1, 0) AND c.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0))
                  ))
                  OR (@period = 'Overall')
              );
    END
    ELSE IF (@shgLevel = 3)
    BEGIN
        SELECT @commCount = COUNT(DISTINCT comm.communicationuid)
        FROM commlevel04map comm
            INNER JOIN communication c
                ON c.communicationuid = comm.communicationuid
                   AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN projectlevel04map pmp
                ON pmp.level04uid = comm.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN project p
                ON p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN level04level03map ll3
                ON ll3.Level04UId = comm.Level04UId
                   AND ll3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHERE ll3.level03uid = @shgId
              AND comm.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND c.status != 'Descoped'
              AND CASE
                      WHEN @level = 'PROJECT' THEN p.ProjectUId
                      ELSE p.ProgramUId
                  END = @id
              AND (
                  (@period = 'This month' AND (
                      (MONTH(c.StartDate) = MONTH(GETDATE()) AND YEAR(c.StartDate) = YEAR(GETDATE()) AND c.EndDate IS NULL)
                      OR (MONTH(c.EndDate) = MONTH(GETDATE()) AND YEAR(c.EndDate) = YEAR(GETDATE()))
                      OR (c.StartDate <= GETDATE() AND c.EndDate >= GETDATE())
                  ))
                  OR (@period = 'Next month' AND (
                      (MONTH(c.StartDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(c.StartDate) = YEAR(DATEADD(MONTH, 1, GETDATE())) AND c.EndDate IS NULL)
                      OR (MONTH(c.EndDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(c.EndDate) = YEAR(DATEADD(MONTH, 1, GETDATE())))
                      OR (c.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 1, 0) AND c.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 2, 0))
                  ))
                  OR (@period = 'Previous month' AND (
                      (MONTH(c.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(c.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE())) )
                      OR (MONTH(c.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(c.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE())))
                      OR (c.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) - 1, 0) AND c.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0))
                  ))
                  OR (@period = 'Overall')
              );
    END
    ELSE IF (@shgLevel = 2)
    BEGIN
        SELECT @commCount = COUNT(DISTINCT comm.communicationuid)
        FROM commlevel04map comm
            INNER JOIN communication c
                ON c.communicationuid = comm.communicationuid
                   AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN projectlevel04map pmp
                ON pmp.level04uid = comm.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN project p
                ON p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN level04level03map ll3
                ON ll3.Level04UId = comm.Level04UId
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
              AND comm.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND c.status != 'Descoped'
              AND CASE
                      WHEN @level = 'PROJECT' THEN p.ProjectUId
                      ELSE p.ProgramUId
                  END = @id
              AND (
                  (@period = 'This month' AND (
                      (MONTH(c.StartDate) = MONTH(GETDATE()) AND YEAR(c.StartDate) = YEAR(GETDATE()) AND c.EndDate IS NULL)
                      OR (MONTH(c.EndDate) = MONTH(GETDATE()) AND YEAR(c.EndDate) = YEAR(GETDATE()))
                      OR (c.StartDate <= GETDATE() AND c.EndDate >= GETDATE())
                  ))
                  OR (@period = 'Next month' AND (
                      (MONTH(c.StartDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(c.StartDate) = YEAR(DATEADD(MONTH, 1, GETDATE())) AND c.EndDate IS NULL)
                      OR (MONTH(c.EndDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(c.EndDate) = YEAR(DATEADD(MONTH, 1, GETDATE())))
                      OR (c.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 1, 0) AND c.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 2, 0))
                  ))
                  OR (@period = 'Previous month' AND (
                      (MONTH(c.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(c.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE())) )
                      OR (MONTH(c.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(c.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE())))
                      OR (c.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) - 1, 0) AND c.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0))
                  ))
                  OR (@period = 'Overall')
              );
    END
    ELSE IF (@shgLevel = 1)
    BEGIN
        SELECT @commCount = COUNT(DISTINCT comm.communicationuid)
        FROM commlevel04map comm
            INNER JOIN communication c
                ON c.communicationuid = comm.communicationuid
                   AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN projectlevel04map pmp
                ON pmp.level04uid = comm.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN project p
                ON p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            INNER JOIN level04level03map ll3
                ON ll3.Level04UId = comm.Level04UId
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
              AND comm.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND c.status != 'Descoped'
              AND CASE
                      WHEN @level = 'PROJECT' THEN p.ProjectUId
                      ELSE p.ProgramUId
                  END = @id
              AND (
                  (@period = 'This month' AND (
                      (MONTH(c.StartDate) = MONTH(GETDATE()) AND YEAR(c.StartDate) = YEAR(GETDATE()) AND c.EndDate IS NULL)
                      OR (MONTH(c.EndDate) = MONTH(GETDATE()) AND YEAR(c.EndDate) = YEAR(GETDATE()))
                      OR (c.StartDate <= GETDATE() AND c.EndDate >= GETDATE())
                  ))
                  OR (@period = 'Next month' AND (
                      (MONTH(c.StartDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(c.StartDate) = YEAR(DATEADD(MONTH, 1, GETDATE())) AND c.EndDate IS NULL)
                      OR (MONTH(c.EndDate) = MONTH(DATEADD(MONTH, 1, GETDATE())) AND YEAR(c.EndDate) = YEAR(DATEADD(MONTH, 1, GETDATE())))
                      OR (c.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 1, 0) AND c.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) + 2, 0))
                  ))
                  OR (@period = 'Previous month' AND (
                      (MONTH(c.StartDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(c.StartDate) = YEAR(DATEADD(MONTH, -1, GETDATE())))
                      OR (MONTH(c.EndDate) = MONTH(DATEADD(MONTH, -1, GETDATE())) AND YEAR(c.EndDate) = YEAR(DATEADD(MONTH, -1, GETDATE())))
                      OR (c.StartDate < DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()) - 1, 0) AND c.EndDate >= DATEADD(MONTH, DATEDIFF(MONTH, 0, GETDATE()), 0))
                  ))
                  OR (@period = 'Overall')
              );
    END

    RETURN @commCount;
END;
