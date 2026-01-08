/*
*/
CREATE PROCEDURE usp_CILocationMapMigration
AS              
BEGIN    


    IF EXISTS (SELECT 1 FROM CILocationMap_unique)
    BEGIN
        PRINT 'CILocationMap Table has data. Migration cannot be done';
        RETURN;
    END

    PRINT 'CILocationMap Migration Started';

    DECLARE @RowContStatusUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';

    CREATE TABLE #MyCIList (
        CILocationMapUId UNIQUEIDENTIFIER,
        ChangeImpactUId UNIQUEIDENTIFIER,
        Location1UId UNIQUEIDENTIFIER, 
        Location2UId UNIQUEIDENTIFIER,
        Location3UId UNIQUEIDENTIFIER,
        Level04UId UNIQUEIDENTIFIER,
        CILevel04MapUId UNIQUEIDENTIFIER,
        RowStatusUId UNIQUEIDENTIFIER,
        CorrelationUId UNIQUEIDENTIFIER,
        CreatedBy UNIQUEIDENTIFIER,
        CreatedOn DATETIME,
        ModifiedBy UNIQUEIDENTIFIER,
        ModifiedOn DATETIME
    );

    ;WITH BaseQuery AS (
        SELECT DISTINCT 
            cmap.Level04UID,
            cmap.CILevel04MapUId,
            cmap.ChangeImpactUId
        FROM Changeimpact CI
        INNER JOIN CILevel04Map CMAP ON CMAP.ChangeImpactUId = CI.ChangeImpactUId AND CMAP.RowStatusUId = @RowContStatusUId
        INNER JOIN Project Pro ON Pro.ProjectUID = CI.ProjectUID AND Pro.RowStatusUId = @RowContStatusUId
        INNER JOIN Program Pr ON Pr.ProgramUId = Pro.ProgramUId AND Pr.RowStatusUId = @RowContStatusUId
        WHERE Pr.ClientUId IN (
            SELECT DISTINCT ClientUId FROM Program WHERE RowStatusUId = @RowContStatusUId
        )
        AND CI.RowStatusUId = @RowContStatusUId
    )
    INSERT INTO #MyCIList
    SELECT DISTINCT
        CLM.CILocationMapUId,
        bq.ChangeImpactUId,   
        CLM.Location1UId, 
        CLM.Location2UId, 
        CLM.Location3UId,
        bq.Level04UID,
        bq.CILevel04MapUId,
        CLM.RowStatusUId,
        CLM.CorrelationUId,
        CLM.CreatedBy,
        CLM.CreatedOn,
        CLM.ModifiedBy,
        CLM.ModifiedOn
    FROM BaseQuery bq
    INNER JOIN ProjectLevel04Map PAM ON PAM.Level04UId = bq.Level04UID AND PAM.RowStatusUId = @RowContStatusUId
    INNER JOIN Level04LocationMap LMAP ON LMAP.ProjectLevel04MapUId = PAM.ProjectLevel04MapUId AND LMAP.RowStatusUId = @RowContStatusUId
    INNER JOIN Level04 L4 ON L4.Level04UID = bq.Level04UID AND L4.RowStatusUId = @RowContStatusUId
    INNER JOIN CILocationMap CLM ON CLM.ChangeImpactUId = bq.ChangeImpactUId AND CLM.RowStatusUId = @RowContStatusUId;

    SELECT DISTINCT 
        ChangeImpactUId,
        Location1UId,
        Location2UId,
        Location3UId,
        Level04UId,
        CILevel04MapUId,
        RowStatusUId,
        CorrelationUId,
        CreatedBy,
        CreatedOn,
        ModifiedBy,
        ModifiedOn
    INTO #MyCIUniqueList 
    FROM #MyCIList;

    DECLARE @endrecords INT;
    SET @endrecords = (SELECT COUNT(*) FROM #MyCIUniqueList);

    PRINT 'CILocationMap Migration : Number of Records : ' + CAST(@endrecords AS VARCHAR);


    INSERT INTO CILocationMap_unique(
        CILocationMapUId,
        ChangeImpactUId,
        Location1UId,
        Location2UId,
        Location3UId,
        Level04UID,
        CILevel04MapUId,
        RowStatusUId,
        CorrelationUId,
        CreatedBy,
        CreatedOn,
        ModifiedBy,
        ModifiedOn
    )
    SELECT
        NEWID(),
        ChangeImpactUId,
        Location1UId,
        Location2UId,
        Location3UId,
        Level04UID,
        CILevel04MapUId,
        RowStatusUId,
        CorrelationUId,
        CreatedBy,
        CreatedOn,
        ModifiedBy,
        ModifiedOn
    FROM #MyCIUniqueList;

    DROP TABLE #MyCIList, #MyCIUniqueList;

    PRINT 'CILocationMap Migration Ended';
END;

