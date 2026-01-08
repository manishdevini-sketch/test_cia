/**  
-- =============================================  
Procedure:          [usp_templateOrganizationData_v3]  
Create Date:        2025-04-03
Author:             Anshul
Affected Table :    LevelHierarchy
Description:        This SP is version3 will fetch the data from LevelHierarchy table
Call by:            Repo - [CP_Admin]  
-- =============================================    
Usage :
EXEC [usp_templateOrganizationData_v3] @ClientUId='11ECAE4D-FDD3-46C9-8A2E-73671E100CFE', @UserInfoUId='C1EC855E-1DEB-4C1D-8BF8-E9911A2C6CB6'

*/

CREATE PROCEDURE [dbo].[usp_templateOrganizationData_v3]
    @ClientUId UNIQUEIDENTIFIER,
    @UserInfoUId UNIQUEIDENTIFIER
AS
BEGIN

    BEGIN TRY
    BEGIN TRANSACTION;

    DECLARE @RowStatusId as nvarchar(max)

    SET @RowStatusId = '00100000-0000-0000-0000-000000000000'

    IF (SELECT count(userInfo.userInfoUID) 
        FROM UserInfo userInfo    
        INNER JOIN UserRoleMap rolemap on rolemap.UserInfoUId = userInfo.UserInfoUId and rolemap.RowStatusUId = @RowStatusId    
        WHERE userInfo.userInfoUId = @UserInfoUId      
        AND userInfo.RowStatusUId = @RowStatusId     
        ) = 0      
        THROW 50000, 'Provide a valid user info uid', 1; 

    IF EXISTS (SELECT 1 FROM Client where ClientUid = @ClientUId)   
    BEGIN  

	 create table #orgtbl  
        (  
           level01UId UNIQUEIDENTIFIER,  
           level01Name NVARCHAR(MAX),  
           level02UId UNIQUEIDENTIFIER, 
           level02Name NVARCHAR(MAX),  
           level03UId UNIQUEIDENTIFIER, 
           level03Name NVARCHAR(MAX)  
        );  

	 INSERT INTO #orgtbl  
        (  
            level01UId,
            level01Name,
            level02UId,
            level02Name,  
            level03UId, 
            level03Name  
            
        )  
	SELECT
        Lv01.LevelUId as level01UId,
		Lv01.Name as level01Name,
		Lv02.LevelUId as level02UId,
        Lv02.Name as level02Name,
		Lv03.LevelUId as level03UId,
        Lv03.Name as level03Name
      FROM LevelHierarchy Lv01
      LEFT JOIN LevelHierarchy Lv02 ON Lv02.ParentId = Lv01.LevelUId 
      AND Lv02.RowStatusUId = @RowStatusId and Lv02.level = 2 and Lv02.ClientUId = @ClientUId
      LEFT JOIN LevelHierarchy Lv03 ON Lv03.ParentId = Lv02.LevelUId 
      AND Lv03.RowStatusUId = @RowStatusId and Lv03.level = 3 and Lv03.ClientUId = @ClientUId 
      WHERE Lv01.ClientUId = @ClientUId AND Lv01.ParentId = '00000000-0000-0000-0000-000000000000' AND Lv01.RowStatusUId = @RowStatusId
      ORDER BY Lv01.LevelId ASC;

	  select * from #orgtbl;

    -- insert record for bulk history download
    INSERT INTO BulkHistory
        (
        ClientUId,
        Type,
        TransactionType,
        RecordsCount,
        Status,
        CreatedBy
        )
    VALUES
        (
            @ClientUId,
            'Organization',
            'Download',
            -- count of level 3, 2, and 1 summed together
              (select count(level01UId) FROM #orgtbl),         
            'SUCCESS',
            @UserInfoUId
        )
			
	DROP TABLE #orgtbl;

    COMMIT TRANSACTION;

    END
    ELSE 
     THROW 50000, 'ClientId does not exist.', 0;

    END TRY            
    BEGIN CATCH            
        ROLLBACK TRANSACTION;            
         SELECT TRY_CAST(            
               (            
                   SELECT 'Error occured in retrieving data! ' + ERROR_MESSAGE() AS OutputMessage,            
                          0 AS OutputCode      FOR JSON PATH            
               ) AS VARCHAR(MAX)) AS Output_JSON            
    END CATCH;  

END;
GO

