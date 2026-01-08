/**  
-- =============================================  
Procedure:          [usp_bulkUploadLocationHierarchy]  
Create Date:        2025-04-06
Author:             Venkatesh
Affected Table :    LocationHierarchy
Description:        This SP is version will bulk INSERT LocationHierarchy data 
Call by:            Repo - [CP_Admin]  
-- =============================================    
Usage :
EXEC [usp_bulkUploadLocationHierarchy] 
 @JsonCsvData='[{           
		"Location1Id" :  "00000000-0000-0000-0000-000000000000",
        "Location(level 1)" : "India",
        "Location2Id" :  "00000000-0000-0000-0000-000000000000",
        "Location(level 2)" : "ow12",
        "Location3Id" :  "00000000-0000-0000-0000-000000000000",
        "Location(level 3)" : "ow13"
	}]',    
@UserInfoUId='409B3C2B-1C7B-4A74-9154-1FD464059432',
@clientUID='11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',
@FileName='a.csv', 
@ValidRecords=1
*/

CREATE PROCEDURE [dbo].[usp_bulkUploadLocationHierarchy]          
(          
    @JsonCsvData NVARCHAR(MAX),          
    @UserInfoUId uniqueidentifier,          
    @ClientUId uniqueidentifier,          
    @FileName NVARCHAR(256),          
    @ValidRecords INT          
)          
AS          
BEGIN    
    BEGIN TRANSACTION;  
    BEGIN TRY  
        DECLARE @NewRecordId UNIQUEIDENTIFIER  
  
        IF NOT EXISTS (SELECT 1 FROM Client where ClientUid = @clientUId)  
        BEGIN  
            THROW 50000, 'ClientUid does not exists.', 1;  
        END  
  
  
        SET @NewRecordId = '00000000-0000-0000-0000-000000000000'  
        create table #LocationExisting  
        (  
            level1UId UNIQUEIDENTIFIER,  
            level1Id int,  
            level1 NVARCHAR(MAX),  
            level2UId UNIQUEIDENTIFIER,  
            level2Id int,  
            level2 NVARCHAR(MAX),  
            level3UId UNIQUEIDENTIFIER,  
            level3Id int,  
            level3 NVARCHAR(MAX)  
        )  
        create table #LocationNew  
        (  
           level1UId UNIQUEIDENTIFIER,  
            level1Id int,  
            level1 NVARCHAR(MAX),  
            level2UId UNIQUEIDENTIFIER,  
            level2Id int,  
            level2 NVARCHAR(MAX),  
            level3UId UNIQUEIDENTIFIER,  
            level3Id int,  
            level3 NVARCHAR(MAX)  
        )  
  
        SELECT Location1Id as level1uid,  
               null AS level1id,  
               [Location(level 1)] AS level1,  
               Location2Id as level2uid,  
               null as level2id,  
               [Location(level 2)] AS level2,  
               Location3Id as level3uid,  
               null as level3id,  
               [Location(level 3)] AS level3
        INTO #JsonData  
        FROM  
            OPENJSON(@JsonCsvData)  
            WITH  
            (  
               "Location1Id" uniqueidentifier,
               "Location(level 1)" NVARCHAR(256),
               "Location2Id" uniqueidentifier,  
               "Location(level 2)" NVARCHAR(256),  
               "Location3Id" uniqueidentifier,  
               "Location(level 3)" NVARCHAR(256)  
            )  
  
      --  Select * from #JsonData;  
  
  
---- inserting the json data into temp table to get respective ids for level1 if present  
  
        INSERT INTO #LocationExisting  
        (  
            level1UId,  
            level1Id,  
            level1,  
            level2UId,  
            level2,  
            level3UId,  
            level3  
        )  
        SELECT CASE  
                   WHEN loc1.LocationUId IS NULL THEN  
                       @NewRecordId  
                   ELSE  
                       loc1.LocationUId  
               END AS level1UId,  
               CASE  
                   WHEN loc1.LocationId IS NULL THEN  
                       null  
                   ELSE  
                       loc1.LocationId  
               END AS level1Id,  
               jsonData.level1,  
               jsonData.level2uid,  
               jsonData.level2,  
               jsonData.level3uid,  
               jsonData.level3  
        FROM #JsonData jsonData  
            LEFT JOIN  LocationHierarchy loc1      --  BusinessProcessHierarchy bph1  
                on (  
                       loc1.LocationUId = jsonData.level1uid  
                       or (  
                              jsonData.level1 = loc1.name  
                              and loc1.level = 1  
                          )  
                   )  
                   and loc1.ClientUId = @clientUId 
                   and loc1.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
  
  --select * from #LocationExisting
  
       
--- updating temp table to get level2 ids if present  
  
        UPDATE l1e  
        SET l1e.level2UId = CASE  
                                WHEN loc2.LocationUId IS NULL THEN  
                                    @NewRecordId  
                                ELSE  
                                    loc2.LocationUId  
                            END,  
            l1e.level2Id = CASE  
                               WHEN loc2.LocationId IS NULL THEN  
                                   NULL  
                               ELSE  
                                   loc2.LocationId  
                           END  
        from #LocationExisting l1e  
            LEFT JOIN LocationHierarchy loc2 --BusinessProcessHierarchy bph2  
                on (  
                       (loc2.LocationUId = l1e.level2uid)  
                       or (  
                              l1e.level2 = loc2.name  
                              and loc2.parentid = l1e.level1UId--l1e.level1id  
                              and loc2.level = 2  
                          )  
                   )  
                   and loc2.ClientUId = @clientUId  
                   and loc2.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
        where loc2.name = l1e.level2  
  

--- updating temp table to get level3 ids if present  
  
        UPDATE l1e  
        SET l1e.level3UId = CASE  
                                WHEN loc3.LocationUId IS NULL THEN  
                                    @NewRecordId  
                                ELSE  
                                    loc3.LocationUId  
                            END,  
            l1e.level3Id = CASE  
                               WHEN loc3.LocationId IS NULL THEN  
                                   NULL  
                               ELSE  
                                   loc3.LocationId  
                           END  
        from #LocationExisting l1e  
            LEFT JOIN LocationHierarchy loc3   --BusinessProcessHierarchy bph3  
                on (  
                       (loc3.LocationUId = l1e.level3uid)  
                       or (  
                              l1e.level3 = loc3.name  
                              and loc3.parentid = l1e.level2UId   --l1e.level2id  
                              and loc3.level = 3  
                          )  
                   )  
                   and loc3.ClientUId = @clientUId  
                   and loc3.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
        where loc3.name = l1e.level3  
  
 -- select * from #LocationExisting
  
        --Select * from #LocationExisting;  
  
        INSERT INTO #LocationNew  
  select * from #LocationExisting l1e where l1e.level1uid=@NewRecordId  
  


        -- Update existing Level 1         
        MERGE INTO LocationHierarchy as targetTbl  
        USING  
        (  
            Select DISTINCT  
                level1Tbl.level1UId,  
                level1Tbl.level1,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid  
            FROM #LocationExisting level1Tbl  
        ) AS sourceTbl  
        ON targetTbl.LocationUId = sourceTbl.level1Uid  
           and targetTbl.Name <> sourceTbl.level1  
           and targetTbl.clientuid = @clientUId
           and targetTbl.level=1
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHEN MATCHED THEN  
            UPDATE SET Name = sourceTbl.level1,  
                       ModifiedBy = @UserInfoUId,  
                       ModifiedOn = GETDATE();  
  
  
        -- Update existing Level 2 and new level 2         
        MERGE INTO LocationHierarchy as targetTbl  
        USING  
        (  
            Select DISTINCT  
                level2Tbl.level1Uid,  
                level2Tbl.level2UId,  
                level2Tbl.level2,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid,  
                loc.LocationUId  
            FROM #LocationExisting level2Tbl  
                INNER JOIN LocationHierarchy loc--BusinessProcessHierarchy bph  
                    on loc.LocationUId = level2Tbl.level1Uid 
                    and loc.clientuid= @clientUId
                    and loc.rowstatusuid= '00100000-0000-0000-0000-000000000000'
                    and loc.level=1 
            where level2Tbl.level2UId <> @NewRecordId  
                  and level2Tbl.level2 <> ''  
        ) AS sourceTbl  
        ON targetTbl.LocationUId = sourceTbl.level2Uid  
           and targetTbl.Name <> sourceTbl.level2 
           and  targetTbl.clientuid = @clientUId
           and targetTbl.level=2
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHEN MATCHED THEN  
            UPDATE SET Name = sourceTbl.level2,  
                       ParentId = sourceTbl.LocationUId,  --sourceTbl.LevelId,  
                       ModifiedBy = @UserInfoUId,  
                       ModifiedOn = GETDATE();  
  
        DECLARE @InsertedLevel2 TABLE  
        (  
            NewLevel2UId UNIQUEIDENTIFIER,  
            Level2Name NVARCHAR(MAX)  
        );  
  
        MERGE INTO LocationHierarchy as targetTbl  
        USING  
        (  
            Select level2Tbl.level1Uid,  
                   level2Tbl.level2UId,  
                   level2Tbl.level2,  
                   @UserInfoUId AS CreatedBy,  
                   @UserInfoUId AS ModifiedBy,  
                   @clientUId AS ClientUid,  
                   loc.LocationUId   --loc.LevelId  
            FROM #LocationExisting level2Tbl  
                INNER JOIN LocationHierarchy loc --BusinessProcessHierarchy bph  
                    on loc.LocationUId = level2Tbl.level1Uid
                    and loc.clientuid= @clientUId
                    and loc.rowstatusuid= '00100000-0000-0000-0000-000000000000'
                    and loc.level=1  
            where level2Tbl.level2UId = @NewRecordId  
                  and level2Tbl.level2 <> ''  
        ) AS sourceTbl  
        ON targetTbl.Name = sourceTbl.level2 
		and targetTbl.ParentId=sourceTbl.LocationUId
		and targetTbl.clientuid = @clientUId
        and targetTbl.level=2
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHEN NOT MATCHED THEN  
            INSERT  
            (  
                name,  
                Level,  
                ParentId,  
                CreatedBy,  
                ModifiedBy,  
                ClientUid  
            )  
            VALUES  
            (sourceTbl.level2, 2, sourceTbl.LocationUId, @UserInfoUId, @UserInfoUId, @ClientUid)  
        -- Capture the inserted UUID and name  
        OUTPUT INSERTED.LocationUId,  
               INSERTED.Name  
        INTO @InsertedLevel2  
        (  
            NewLevel2UId,  
            Level2Name  
        );  

	--	select * from @InsertedLevel2
		----done-----
  
        -- updating #LocationExisting with uuid of newly added level2  
  
        UPDATE level1  
        SET level1.level2Uid = i.NewLevel2UId  
        FROM #LocationExisting level1  
            JOIN @InsertedLevel2 i  
                ON level1.level2 = i.Level2Name  
        WHERE level1.level2Uid = @NewRecordId;  
  
        --select * from #LocationExisting  
  
        -- Update existing Level 3 and new level 3         
        MERGE INTO LocationHierarchy as targetTbl  
        USING  
        (  
            Select level3Tbl.level2Uid,  
                   level3Tbl.level3UId,  
                   level3Tbl.level3,  
                   @UserInfoUId AS CreatedBy,  
                   @UserInfoUId AS ModifiedBy,  
                   @clientUId AS ClientUid,  
                   loc.LocationUId --loc.LevelId  
            FROM #LocationExisting level3Tbl  
                INNER JOIN LocationHierarchy loc      --BusinessProcessHierarchy bph  
                    on loc.LocationUId = level3Tbl.level2Uid  
                    and loc.clientuid= @clientUId
                    and loc.rowstatusuid= '00100000-0000-0000-0000-000000000000'
                    and loc.level=2
            where level3Tbl.level3UId <> @NewRecordId  
                  and level3Tbl.level3 <> ''  
        ) AS sourceTbl  
        ON targetTbl.LocationUId = sourceTbl.level3Uid  
           and targetTbl.Name <> sourceTbl.level3  
           and targetTbl.clientuid = @clientUId
           and targetTbl.level=3
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHEN MATCHED THEN  
            UPDATE SET Name = sourceTbl.level3,  
                       ParentId = sourceTbl.LocationUId,  
                       ModifiedBy = @UserInfoUId,  
                       ModifiedOn = GETDATE();  
  
        MERGE INTO LocationHierarchy as targetTbl  
        USING  
        (  
            Select level3Tbl.level2Uid,  
                   level3Tbl.level3UId,  
                   level3Tbl.level3,  
                   @UserInfoUId AS CreatedBy,  
                   @UserInfoUId AS ModifiedBy,  
                   @clientUId AS ClientUid,  
                   loc.LocationUId  --loc.LevelId  
            FROM #LocationExisting level3Tbl  
                INNER JOIN LocationHierarchy loc  
                    on loc.LocationUId = level3Tbl.level2Uid 
                    and loc.clientuid= @clientUId
                    and loc.rowstatusuid= '00100000-0000-0000-0000-000000000000'
                    and loc.level=2
            where level3Tbl.level3UId = @NewRecordId  
                  and level3Tbl.level3 <> ''  
        ) AS sourceTbl  
        ON targetTbl.Name = sourceTbl.level3  
		and targetTbl.ParentId=sourceTbl.LocationUId
		and targetTbl.clientuid = @clientUId
        and targetTbl.level=3
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHEN NOT MATCHED THEN  
            INSERT  
            (  
                name,  
                Level,  
                ParentId,  
                CreatedBy,  
                ModifiedBy,  
                ClientUid  
            )  
            VALUES  
            (sourceTbl.level3, 3, sourceTbl.LocationUId, @UserInfoUId, @UserInfoUId, @ClientUid);  
  
  
 Select distinct  
                level1Tbl.level1,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid  
            FROM #LocationNew level1Tbl  
            where level1Tbl.level1Uid = @NewRecordId  
  
  ----done------

        -- Insert new level 1         
        MERGE INTO LocationHierarchy as targetTbl  
        USING  
        (  
            Select distinct  
                level1Tbl.level1,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid  
            FROM #LocationNew level1Tbl  
            where level1Tbl.level1Uid = @NewRecordId  
        ) AS sourceTbl  
        ON targetTbl.Name = sourceTbl.level1  
           and targetTbl.clientuid = @clientUId  
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'  
        WHEN NOT MATCHED THEN  
            INSERT  
            (  
                name,  
                Level,  
                ParentId,  
                CreatedBy,  
                ModifiedBy,  
                ClientUid  
            )  
            VALUES  
            (sourceTbl.level1, 1, '00000000-0000-0000-0000-000000000000', @UserInfoUId, @UserInfoUId, @ClientUid);  
  
        Select distinct level2Tbl.level2, @UserInfoUId AS CreatedBy,             
                      @UserInfoUId AS ModifiedBy,             
                      @clientUId AS ClientUid,         
                      loc.LocationUId         
                  FROM #LocationNew level2Tbl         
                  INNER JOIN LocationHierarchy loc on loc.Name = level2Tbl.level1
                  and loc.level=1           
                   WHERE level2Tbl.level2 <> ''  and level2Tbl.level2UId=@NewRecordId 
                   and loc.clientUId= @clientUId                        
          and loc.rowstatusuid= '00100000-0000-0000-0000-000000000000';      
  
  
        --Insert new level 2         
        MERGE INTO LocationHierarchy as targetTbl  
        USING  
        (  
            Select distinct  
                level2Tbl.level2,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid,  
                loc.LocationUId  --loc.LevelId  
            FROM #LocationNew level2Tbl  
                INNER JOIN LocationHierarchy loc--BusinessProcessHierarchy bph  
                    on loc.Name = level2Tbl.level1  
                    and loc.level = 1
            WHERE level2Tbl.level2 <> ''  
                  and level2Tbl.level2UId = @NewRecordId 
                  and loc.clientUId = @clientUId                
                  and loc.rowstatusuid = '00100000-0000-0000-0000-000000000000'  
        ) AS sourceTbl  
        ON (targetTbl.Name = sourceTbl.level2 and targetTbl.ParentId=sourceTbl.LocationUId 
        and targetTbl.level=2)  
           and targetTbl.clientuid = @clientUId  
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'  
        WHEN NOT MATCHED THEN  
            INSERT  
            (  
                name,  
                Level,  
                ParentId,  
                CreatedBy,  
                ModifiedBy,  
                ClientUid  
            )  
            VALUES  
            (sourceTbl.level2, 2, sourceTbl.LocationUId, @UserInfoUId, @UserInfoUId, @ClientUid);  

          Select distinct level3Tbl.level3, level3Tbl.level2id, @UserInfoUId AS CreatedBy,             
                     @UserInfoUId AS ModifiedBy,             
                     @clientUId AS ClientUid,         
                     loc2.LocationUId         
                 FROM #LocationNew level3Tbl    
        INNER JOIN LocationHierarchy loc1 on loc1.Name = level3Tbl.level1    
          and loc1.clientuid= @clientUId
           and loc1.rowstatusuid= '00100000-0000-0000-0000-000000000000' 
           and loc1.level=1
        INNER JOIN LocationHierarchy loc2 on loc2.Name = level3Tbl.level2 
			and loc1.LocationUId = loc2.ParentId      
			and loc2.clientuid= @clientUId 
            and loc2.level=2                 
        WHERE level3Tbl.level3 <> '' and level3Tbl.level3UId=@NewRecordId 
		and loc2.rowstatusuid= '00100000-0000-0000-0000-000000000000';       
  
  --------------------------done ---------------------------
  
        -- Insert new level 3         
        MERGE INTO LocationHierarchy as targetTbl  
        USING  
        (  
            Select distinct  
                level3Tbl.level3,  
                level3Tbl.level2Uid,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid,  
                loc2.LocationUId  --loc2.LevelId  
            FROM #LocationNew level3Tbl  
                INNER JOIN LocationHierarchy loc1 on loc1.Name = level3Tbl.level1 
                and loc1.clientuid= @clientUId
                and loc1.rowstatusuid= '00100000-0000-0000-0000-000000000000'
                and loc1.level=1 
                INNER JOIN LocationHierarchy loc2 on loc2.Name = level3Tbl.level2  
                       and loc1.LocationUId = loc2.ParentId  
                       and loc2.clientuid = @clientUId  
                       and loc2.level=2 
            WHERE level3Tbl.level3 <> ''  
                  and level3Tbl.level3UId = @NewRecordId  
                  and loc2.rowstatusuid = '00100000-0000-0000-0000-000000000000'  
        ) AS sourceTbl  
        ON (targetTbl.Name = sourceTbl.level3 and targetTbl.ParentId=sourceTbl.LocationUId and targetTbl.level=3)  
           and targetTbl.clientuid = @clientUId  
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'  
        WHEN NOT MATCHED THEN  
            INSERT  
            (  
                name,  
                Level,  
                ParentId,  
                CreatedBy,  
                ModifiedBy,  
                ClientUid  
            )  
            VALUES  
            (sourceTbl.level3, 3, sourceTbl.LocationUId, @UserInfoUId, @UserInfoUId, @ClientUid);  
  
        SELECT TRY_CAST(  
               (  
                   SELECT 'Success!' AS OutputMessage, 1 AS OutputCode FOR JSON PATH  
               ) AS VARCHAR(MAX)) AS Output_JSON  
  
  
        --Start inserting the data in history table------             
		
		     INSERT INTO BulkHistory           
		(ClientUId,FileName,Type,TransactionType,RecordsCount,Status,CreatedBy)          
		values(@clientUId,@FileName,'locanization','Upload',@ValidRecords,'SUCCESS',@UserInfoUId)      
  
        --End inserting the data in history table------             
        COMMIT  
    END TRY  
    BEGIN CATCH  
        PRINT 'ROLLBACK'  
        ROLLBACK TRANSACTION  
        SELECT TRY_CAST(  
               (  
                   SELECT 'Error occured while inserting data! ' + ERROR_MESSAGE() AS OutputMessage,  
                          0 AS OutputCode  
                   FOR JSON PATH  
               ) AS VARCHAR(MAX)) AS Output_JSON  
    End CATCH  
END
GO