/*            
Procedure:          [dbo].[usp_getlevel04data_v1]            
Create Date:        2024-01-02           
Author:             Nidhi Jawa          
Description:        Created SP for getting the data for level04      
Call by:            Repo - [CP_Stakeholder]            
Affected table(s):  Level04,Level04PersonaMap,Level04LocationMap,Level04Level03Map,ProjectLevel04Map,      
      Location2, Location3, Project      
                 
Parameter(s):       @Id, @level         
Usage1:    EXEC [usp_getlevel04data] @Id='A5E560B6-6BE9-4EBD-A49F-DE611CAC9184', @Level = 'PROJECT';      
            
Usage2:    EXEC [usp_getlevel04data] @Id='FE754BE1-FF8C-4965-A5C2-AAC884208CA9', @Level = 'PROGRAM';      
      
*****************************************************************************************************************            
SUMMARY OF CHANGES            
Date(yyyy-mm-dd)    Author              Comments            
------------------- ------------------- -------------------------------------------------------------------------           
2024-01-01        Nidhi Jawa            Created SP for getting the data for level04 
2025-04-02        Sasikala              Added shglocjson    
2025-04-23        Ramesh Ganiger        Moving the query to fetch @LowestLocation after assigning the @clientId, 
                                        ensuring it is based on the correct client before retrieving the location data  
*****************************************************************************************************************/      
      
CREATE PROCEDURE [dbo].[usp_getlevel04dataLocationUID]        
    @Id UNIQUEIDENTIFIER,          
    @Level NVARCHAR(MAX),          
    @UserInfoUId UNIQUEIDENTIFIER,          
    @restrictedUserUid UNIQUEIDENTIFIER = NULL          
AS          
BEGIN          
    SET NOCOUNT ON;          
          
    BEGIN TRY                        
        BEGIN TRANSACTION;                 
        
        DECLARE @ActiveRowStatusUID UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';        
        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);          
        DECLARE @delimiter NVARCHAR(1) = '|';          
        DECLARE @clientId UNIQUEIDENTIFIER;            
        DECLARE @LowestLocation INT;      

        -- Access check for restricted user
        IF @restrictedUserUid IS NOT NULL          
        BEGIN          
            INSERT INTO @ProjectsWithAccess          
            SELECT a.id          
            FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a;          
        END           

        -- Validate User
        IF (
            (SELECT COUNT(userInfoUID)
             FROM UserInfo
             WHERE userInfoUId = @UserInfoUId
               AND RowStatusUId = @ActiveRowStatusUID) *
            (SELECT COUNT(userInfoUID)
             FROM UserRoleMap
             WHERE userInfoUId = @UserInfoUId
               AND RowStatusUId = @ActiveRowStatusUID)
           ) = 0
        BEGIN
            THROW 50000, 'Provide a valid userinfoUId', 1;
        END

        -- Assign clientId based on level
        IF @Level = 'PROJECT'
        BEGIN
            SET @clientId = (
                SELECT pr.ClientUID
                FROM Project p
                JOIN Program pr ON p.ProgramUId = pr.ProgramUId
                WHERE p.ProjectUId = @Id
            );
        END
        ELSE
        BEGIN
            SET @clientId = (
                SELECT pr.ClientUID
                FROM Program pr
                WHERE pr.ProgramUId = @Id
            );
        END

        -- Assign lowest location level
        SELECT @LowestLocation = MAX(Level)
        FROM LocationHierarchy
        WHERE ClientUID = @clientId;

        -- Main data query
        SELECT DISTINCT  
            shg.Level04UID AS level04UId,          
            LH.LocationId AS SHGLocjson        
        INTO #Level04      
        FROM Level04 AS shg          
        INNER JOIN ProjectLevel04Map shgMap
            ON shgMap.Level04UId = shg.Level04UId
            AND shgMap.RowStatusUId = @ActiveRowStatusUID        
        INNER JOIN Project prj
            ON prj.ProjectUId = shgMap.ProjectUId
            AND prj.RowStatusUId = @ActiveRowStatusUID        
        INNER JOIN Level04Level03Map sbaMap
            ON sbaMap.Level04UId = shg.Level04UId
            AND sbaMap.RowStatusUId = @ActiveRowStatusUID        
        LEFT JOIN Level04LocationHierarchyMap Level04Loc
            ON Level04Loc.ProjectLevel04MapUID = shgMap.ProjectLevel04MapUID    
        LEFT JOIN LocationHierarchy LH
            ON LH.LocationUID = Level04Loc.LocationUId  
            AND LH.RowStatusUId = @ActiveRowStatusUID   
            AND LH.ClientUId = @clientId     
            AND LH.Level = @LowestLocation  
        WHERE 
            (
                (prj.ProjectUId = @Id AND @Level = 'PROJECT')
                OR (prj.ProgramUId = @Id AND @Level = 'PROGRAM')
            )
            AND
            (
                @restrictedUserUid IS NULL 
                OR (@restrictedUserUid IS NOT NULL 
                    AND prj.ProjectUId IN (SELECT id FROM @ProjectsWithAccess))
            );

        -- Final JSON result
        SELECT TRY_CAST(
            (
                SELECT  
                    shg.level04uid AS level04UId,
                    CONCAT('{"SHGLocjson":["', STRING_AGG(CAST(shg.SHGLocjson AS NVARCHAR(MAX)), '","'), '"]}') AS SHGLocjson
                FROM #Level04 shg  
                GROUP BY shg.Level04UId
                ORDER BY shg.Level04UId DESC
                FOR JSON PATH, INCLUDE_NULL_VALUES
            ) AS NVARCHAR(MAX)
        ) AS level04TableJSON;                  

        COMMIT TRANSACTION;                        

    END TRY                        
    BEGIN CATCH                        
        ROLLBACK TRANSACTION;                        
        SELECT TRY_CAST(
            (
                SELECT 
                    'Error occurred in retrieving data! ' + ERROR_MESSAGE() AS OutputMessage,          
                    0 AS OutputCode          
                FOR JSON PATH                        
            ) AS VARCHAR(MAX)
        ) AS Output_JSON;                        
    END CATCH;          
END;
