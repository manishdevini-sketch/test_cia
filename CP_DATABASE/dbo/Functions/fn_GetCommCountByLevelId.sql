CREATE FUNCTION dbo.fn_GetCommCountByLevelId
(
    @id uniqueidentifier,
    @level NVARCHAR(20),
    @shgId uniqueidentifier,
    @shgLevel INT
)
RETURNS INT
AS
BEGIN
    DECLARE @commCount INT;
    IF (@shgLevel = 4)
    BEGIN
        SELECT @commCount = COUNT(DISTINCT comm.communicationuid)
        FROM commlevel04map comm
            inner join communication c
                on c.communicationuid = comm.communicationuid
                   AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join projectlevel04map pmp
                on pmp.level04uid = comm.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join project p
                on p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHERE comm.level04uid = @shgId
              AND comm.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND c.status != 'Descoped'
              AND CASE
                      WHEN @level = 'PROJECT' THEN
                          p.ProjectUId
                      ELSE
                          p.ProgramUId
                  END = @id;
    END
    ELSE IF (@shgLevel = 3)
    BEGIN
        SELECT @commCount = COUNT(DISTINCT comm.communicationuid)
        FROM commlevel04map comm
            inner join communication c
                on c.communicationuid = comm.communicationuid
                   AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join projectlevel04map pmp
                on pmp.level04uid = comm.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join project p
                on p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join level04level03map ll3
                on ll3.Level04UId = comm.Level04UId
                   AND ll3.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHERE ll3.level03uid = @shgId
              AND comm.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND c.status != 'Descoped'
              AND CASE
                      WHEN @level = 'PROJECT' THEN
                          p.ProjectUId
                      ELSE
                          p.ProgramUId
                  END = @id;
    END
    ELSE IF (@shgLevel = 2)
    BEGIN
        SELECT @commCount = COUNT(DISTINCT comm.communicationuid)
        FROM commlevel04map comm
            inner join communication c
                on c.communicationuid = comm.communicationuid
                   AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join projectlevel04map pmp
                on pmp.level04uid = comm.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join project p
                on p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join level04level03map ll3
                on ll3.Level04UId = comm.Level04UId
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
              AND comm.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND c.status != 'Descoped'
              AND CASE
                      WHEN @level = 'PROJECT' THEN
                          p.ProjectUId
                      ELSE
                          p.ProgramUId
                  END = @id;
    END
    ELSE IF (@shgLevel = 1)
    BEGIN
        SELECT @commCount = COUNT(DISTINCT comm.communicationuid)
        FROM commlevel04map comm
            inner join communication c
                on c.communicationuid = comm.communicationuid
                   AND c.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join projectlevel04map pmp
                on pmp.level04uid = comm.level04uid
                   AND pmp.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join project p
                on p.projectuid = pmp.projectuid
                   AND p.rowstatusuid = '00100000-0000-0000-0000-000000000000'
            inner join level04level03map ll3
                on ll3.Level04UId = comm.Level04UId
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
              AND comm.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              AND c.status != 'Descoped'
              AND CASE
                      WHEN @level = 'PROJECT' THEN
                          p.ProjectUId
                      ELSE
                          p.ProgramUId
                  END = @id;
    END
    RETURN @commCount;
END;