/**                  
 Procedure:  [dbo].[usp_templateLocationHierarchy]                                
 Created Date: April 12, 2024                      
 Author:     Venkatesh Bestha                 
 Description:   This SP will fetch location template data                    
 Call By:       Repo - [CP_Admin]                                  
 Execution:    EXEC [dbo].[usp_templateLocationHierarchy]      
     @ClientUId='11ECAE4D-FDD3-46C9-8A2E-73671E10CFE',     
     @UserInfoUId='6A365284-4B76-47BF-ABF5-1707AB74AB36'  
****************************************************************************************************                    
SUMMARY OF CHANGES                    
Date(2025-03-06)    Author              Comments                    
------------------- ------------------- ------------------------------------------------------------                    
2024-04-12   Venkatesh Bestha   SP Created             
***************************************************************************************************                 
**/

/**
    Procedure:  [dbo].[usp_templateLocationHierarchy]
    Created Date: April 12, 2024
    Author:     Leela Morries
    Description:   This SP fetches location template data from LocationHierarchy table
    Execution:    EXEC [dbo].[usp_templateLocationHierarchy] @ClientUId = '...', @UserInfoUId = '...'
*/
CREATE PROCEDURE [dbo].[usp_templateLocationHierarchy]
    @ClientUId UNIQUEIDENTIFIER,
    @UserInfoUId UNIQUEIDENTIFIER
AS
BEGIN
    DECLARE @ActiveRowStatusUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';
    DECLARE @error AS NVARCHAR(MAX);

    -- Validate client and user info
    IF EXISTS (
        SELECT 1 FROM Client WHERE ClientUid = @ClientUId AND RowStatusUId = @ActiveRowStatusUId
    )
    BEGIN
        IF NOT EXISTS (
            SELECT 1 FROM UserInfo u
            INNER JOIN UserRoleMap r ON r.UserInfoUId = u.UserInfoUId AND r.RowStatusUId = @ActiveRowStatusUId
            WHERE u.UserInfoUId = @UserInfoUId
              AND u.RowStatusUId = @ActiveRowStatusUId
              AND r.ClientUId = @ClientUId
        )
        BEGIN
            SET @error = dbo.fn_convert_error('403', 'Provide a valid user info uid');
            THROW 50000, @error, 1;
        END;

        -- Main CTE to flatten location hierarchy from single table
        ;WITH LocationData AS (
            SELECT
                L1.LocationUId AS Location1Id,
                L1.Name AS LocationLevel1,
                L2.LocationUId AS Location2Id,
                L2.Name AS LocationLevel2,
                L3.LocationUId AS Location3Id,
                L3.Name AS LocationLevel3
            FROM LocationHierarchy L1
            LEFT JOIN LocationHierarchy L2 ON L2.ParentId = L1.LocationUId AND L2.Level = 2 AND L2.RowStatusUId = @ActiveRowStatusUId
            and L2.ClientUId = @ClientUId
            LEFT JOIN LocationHierarchy L3 ON L3.ParentId = L2.LocationUId AND L3.Level = 3 AND L3.RowStatusUId = @ActiveRowStatusUId
            and L3.ClientUId = @ClientUId
            WHERE 
                L1.Level = 1
                AND L1.RowStatusUId = @ActiveRowStatusUId
                AND L1.ClientUId = @ClientUId
        )

        SELECT (
            SELECT * FROM LocationData FOR JSON PATH, INCLUDE_NULL_VALUES
        ) AS LocationsJSON,
        COUNT(*) AS RecordsCount
        INTO #TempLocationsTable
        FROM LocationData;

        -- Return final JSON result
        SELECT LocationsJSON FROM #TempLocationsTable;

        -- Log into BulkHistory table
        INSERT INTO BulkHistory (
            ClientUId,
            Type,
            TransactionType,
            RecordsCount,
            Status,
            CreatedBy
        )
        VALUES (
            @ClientUId,
            'Location',
            'Download',
            (SELECT RecordsCount FROM #TempLocationsTable),
            'SUCCESS',
            @UserInfoUId
        );

        DROP TABLE #TempLocationsTable;
    END
    ELSE
    BEGIN
        SET @error = dbo.fn_convert_error('403', 'ClientId does not exist.');
        THROW 50000, @error, 0;
    END
END
GO