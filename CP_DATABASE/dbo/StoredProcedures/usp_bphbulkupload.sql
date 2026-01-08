/****** Object:  StoredProcedure [dbo].[usp_bphbulkupload]    Script Date: 10/18/2024 6:16:30 PM ******/

/*           
Procedure:          [usp_bphbulkupload]           
Create Date:        2023-1-11           
Author:             Aravind           
Description:        This SP will insert bph template data           
Call by:            Repo - [CP_Admin]           
EXEC:     EXEC usp_bphbulkupload              
         @JsonCsvData='[{           
 "level1id": "00000000-0000-0000-0000-000000000000",         
    "level1":"ABC1",         
 "level2id": "00000000-0000-0000-0000-000000000000",         
    "level2":"",           
 "level3id": "00000000-0000-0000-0000-000000000000",         
    "level3":"" }           
 ]',                 
 @clientUID='11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',                 
    @UserInfoUId='94A0F054-06CE-45E6-8634-621C24883B52',                 
    @FileName='BusinessProcessHierarchy-CSV-Exported-File__09-Jan-2024_12-48-50.csv',                 
    @ValidRecords=1                
*/  
  
CREATE PROCEDURE [dbo].[usp_bphbulkupload]  
(  
    @JsonCsvData NVARCHAR(MAX),  
    @clientUID uniqueidentifier,  
    @UserInfoUId uniqueidentifier,  
    @FileName NVARCHAR(256),  
    @ValidRecords INT  
)  
AS  
BEGIN  
  
    BEGIN TRANSACTION;  
    BEGIN TRY  
        DECLARE @NewRecordId UNIQUEIDENTIFIER  
  
        IF NOT EXISTS (SELECT 1 FROM Client where ClientUid = @clientUID)  
        BEGIN  
            THROW 50000, 'ClientUid does not exists.', 1;  
        END  
  
  
        SET @NewRecordId = '00000000-0000-0000-0000-000000000000'  
        create table #Level1Existing  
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
        create table #Level1New  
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
  
        SELECT level1id as level1uid,  
               null AS level1id,  
               level1,  
               level2id as level2uid,  
               null as level2id,  
               level2,  
               level3id as level3uid,  
               null as level3id,  
               level3  
        INTO #JsonData  
        FROM  
            OPENJSON(@JsonCsvData)  
            WITH  
            (  
                level1id UNIQUEIDENTIFIER,  
                level1 VARCHAR(255),  
                level2id UNIQUEIDENTIFIER,  
                level2 VARCHAR(255),  
                level3id UNIQUEIDENTIFIER,  
                level3 VARCHAR(255)  
            )  
  
        --Select *  
        --from #JsonData;  
  
  
---- inserting the json data into temp table to get respective ids for level1 if present  
  
        INSERT INTO #Level1Existing  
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
                   WHEN bph1.BusinessProcessHierarchyUId IS NULL THEN  
                       @NewRecordId  
                   ELSE  
                       bph1.BusinessProcessHierarchyUId  
               END AS level1UId,  
               CASE  
                   WHEN bph1.BusinessProcessHierarchyId IS NULL THEN  
                       null  
                   ELSE  
                       bph1.BusinessProcessHierarchyId  
               END AS level1Id,  
               jsonData.level1,  
               jsonData.level2uid,  
               jsonData.level2,  
               jsonData.level3uid,  
               jsonData.level3  
        FROM #JsonData jsonData  
            LEFT JOIN BusinessProcessHierarchy bph1  
                on (  
                       bph1.BusinessProcessHierarchyUId = jsonData.level1uid  
                       or (  
                              jsonData.level1 = bph1.name  
                              and bph1.level = 1  
                          )  
                   )  
                   and bph1.ClientUId = @clientUID  
                   and bph1.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
  
--- updating temp table to get level2 ids if present  
  
        UPDATE l1e  
        SET l1e.level2UId = CASE  
                                WHEN bph2.BusinessProcessHierarchyUId IS NULL THEN  
                                    @NewRecordId  
                                ELSE  
                                    bph2.BusinessProcessHierarchyUId  
                            END,  
            l1e.level2Id = CASE  
                               WHEN bph2.BusinessProcessHierarchyId IS NULL THEN  
                                   NULL  
                               ELSE  
                                   bph2.BusinessProcessHierarchyId  
                           END  
        from #Level1Existing l1e  
            LEFT JOIN BusinessProcessHierarchy bph2  
                on (  
                       (bph2.BusinessProcessHierarchyUId = l1e.level2uid)  
                       or (  
                              l1e.level2 = bph2.name  
                              and bph2.parentid = l1e.level1id  
                              and bph2.level = 2  
                          )  
                   )  
                   and bph2.ClientUId = @clientUID  
                   and bph2.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
        where bph2.name = l1e.level2  
  
--- updating temp table to get level3 ids if present  
  
        UPDATE l1e  
        SET l1e.level3UId = CASE  
                                WHEN bph3.BusinessProcessHierarchyUId IS NULL THEN  
                                    @NewRecordId  
                                ELSE  
                                    bph3.BusinessProcessHierarchyUId  
                            END,  
            l1e.level3Id = CASE  
                               WHEN bph3.BusinessProcessHierarchyId IS NULL THEN  
                                   NULL  
                               ELSE  
                                   bph3.BusinessProcessHierarchyId  
                           END  
        from #Level1Existing l1e  
            LEFT JOIN BusinessProcessHierarchy bph3  
                on (  
                       (bph3.BusinessProcessHierarchyUId = l1e.level3uid)  
                       or (  
                              l1e.level3 = bph3.name  
                              and bph3.parentid = l1e.level2id  
                              and bph3.level = 3  
                          )  
                   )  
                   and bph3.ClientUId = @clientUID  
                   and bph3.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
        where bph3.name = l1e.level3  
  
  
        --Select *  
        --from #Level1Existing;  
  
        INSERT INTO #Level1New  
  select * from #Level1Existing l1e where l1e.level1uid=@NewRecordId  
  
        -- Update existing Level 1         
        MERGE INTO BusinessProcessHierarchy as targetTbl  
        USING  
        (  
            Select DISTINCT  
                level1Tbl.level1UId,  
                level1Tbl.level1,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUID AS ClientUid  
            FROM #Level1Existing level1Tbl  
        ) AS sourceTbl  
        ON targetTbl.BusinessProcessHierarchyUId = sourceTbl.level1Uid  
           and targetTbl.Name <> sourceTbl.level1 
           and targetTbl.clientuid = @clientUID
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
              and targetTbl.level = 1 
        WHEN MATCHED THEN  
            UPDATE SET Name = sourceTbl.level1,  
                       ModifiedBy = @UserInfoUId,  
                       ModifiedOn = GETDATE();  
  
  
        -- Update existing Level 2 and new level 2         
        MERGE INTO BusinessProcessHierarchy as targetTbl  
        USING  
        (  
            Select DISTINCT  
                level2Tbl.level1Uid,  
                level2Tbl.level2UId,  
                level2Tbl.level2,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUID AS ClientUid,  
                bph.BusinessProcessHierarchyId  
            FROM #Level1Existing level2Tbl  
                INNER JOIN BusinessProcessHierarchy bph  
                    on bph.BusinessProcessHierarchyUId = level2Tbl.level1Uid 
                    and bph.clientuid = @clientUID
                    and bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                    and bph.level = 1 
            where level2Tbl.level2UId <> @NewRecordId  
                  and level2Tbl.level2 <> ''  
        ) AS sourceTbl  
        ON targetTbl.BusinessProcessHierarchyUId = sourceTbl.level2Uid  
           and targetTbl.Name <> sourceTbl.level2 
           and targetTbl.clientuid = @clientUID
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
           and targetTbl.level = 2 
        WHEN MATCHED THEN  
            UPDATE SET Name = sourceTbl.level2,  
                       ParentId = sourceTbl.BusinessProcessHierarchyId,  
                       ModifiedBy = @UserInfoUId,  
                       ModifiedOn = GETDATE();  
  
        DECLARE @InsertedLevel2 TABLE  
        (  
            NewLevel2UId UNIQUEIDENTIFIER,  
            Level2Name NVARCHAR(MAX)  
        );  
  
        MERGE INTO BusinessProcessHierarchy as targetTbl  
        USING  
        (  
            Select level2Tbl.level1Uid,  
                   level2Tbl.level2UId,  
                   level2Tbl.level2,  
                   @UserInfoUId AS CreatedBy,  
                   @UserInfoUId AS ModifiedBy,  
                   @clientUID AS ClientUid,  
                   bph.BusinessProcessHierarchyId  
            FROM #Level1Existing level2Tbl  
                INNER JOIN BusinessProcessHierarchy bph  
                    on bph.BusinessProcessHierarchyUId = level2Tbl.level1Uid  
                    and bph.clientuid = @clientUID
                    and bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                    and bph.level = 1
            where level2Tbl.level2UId = @NewRecordId  
                  and level2Tbl.level2 <> ''  
        ) AS sourceTbl  
        ON targetTbl.Name = sourceTbl.level2 
		and targetTbl.ParentId=sourceTbl.BusinessProcessHierarchyId
        and targetTbl.level = 2
		and targetTbl.clientuid = @clientUID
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
            (sourceTbl.level2, 2, sourceTbl.BusinessProcessHierarchyId, @UserInfoUId, @UserInfoUId, @ClientUid)  
        -- Capture the inserted UUID and name  
        OUTPUT INSERTED.BusinessProcessHierarchyUId,  
               INSERTED.Name  
        INTO @InsertedLevel2  
        (  
            NewLevel2UId,  
            Level2Name  
        );  
  
        -- updating #Level1Existing with uuid of newly added level2  
  
        UPDATE level1  
        SET level1.level2Uid = i.NewLevel2UId  
        FROM #Level1Existing level1  
            JOIN @InsertedLevel2 i  
                ON level1.level2 = i.Level2Name  
        WHERE level1.level2Uid = @NewRecordId;  
  
        --select *  
        --from #Level1Existing  
  
        -- Update existing Level 3 and new level 3         
        MERGE INTO BusinessProcessHierarchy as targetTbl  
        USING  
        (  
            Select level3Tbl.level2Uid,  
                   level3Tbl.level3UId,  
                   level3Tbl.level3,  
                   @UserInfoUId AS CreatedBy,  
                   @UserInfoUId AS ModifiedBy,  
                   @clientUID AS ClientUid,  
                   bph.BusinessProcessHierarchyId  
            FROM #Level1Existing level3Tbl  
                INNER JOIN BusinessProcessHierarchy bph  
                    on bph.BusinessProcessHierarchyUId = level3Tbl.level2Uid 
                    and bph.clientuid = @clientUID
                    and bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                    and bph.level = 2 
            where level3Tbl.level3UId <> @NewRecordId  
                  and level3Tbl.level3 <> ''  
        ) AS sourceTbl  
        ON targetTbl.BusinessProcessHierarchyUId = sourceTbl.level3Uid  
           and targetTbl.Name <> sourceTbl.level3  
           and targetTbl.clientuid = @clientUID
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
           and targetTbl.level = 3  
        WHEN MATCHED THEN  
            UPDATE SET Name = sourceTbl.level3,  
                       ParentId = sourceTbl.BusinessProcessHierarchyId,  
                       ModifiedBy = @UserInfoUId,  
                       ModifiedOn = GETDATE();  
  
        MERGE INTO BusinessProcessHierarchy as targetTbl  
        USING  
        (  
            Select level3Tbl.level2Uid,  
                   level3Tbl.level3UId,  
                   level3Tbl.level3,  
                   @UserInfoUId AS CreatedBy,  
                   @UserInfoUId AS ModifiedBy,  
                   @clientUID AS ClientUid,  
                   bph.BusinessProcessHierarchyId  
            FROM #Level1Existing level3Tbl  
                INNER JOIN BusinessProcessHierarchy bph  
                    on bph.BusinessProcessHierarchyUId = level3Tbl.level2Uid 
                    and bph.clientuid = @clientUID
                    and bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                    and bph.level = 2 
            where level3Tbl.level3UId = @NewRecordId  
                  and level3Tbl.level3 <> ''  
        ) AS sourceTbl  
        ON targetTbl.Name = sourceTbl.level3  
		and targetTbl.ParentId=sourceTbl.BusinessProcessHierarchyId
		and targetTbl.clientuid = @clientUID
        and targetTbl.level = 3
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
            (sourceTbl.level3, 3, sourceTbl.BusinessProcessHierarchyId, @UserInfoUId, @UserInfoUId, @ClientUid);  
  
  
 Select distinct  
                level1Tbl.level1,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUID AS ClientUid  
            FROM #Level1New level1Tbl  
            where level1Tbl.level1Uid = @NewRecordId  
  
  
        -- Insert new level 1         
        MERGE INTO BusinessProcessHierarchy as targetTbl  
        USING  
        (  
            Select distinct  
                level1Tbl.level1,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUID AS ClientUid  
            FROM #Level1New level1Tbl  
            where level1Tbl.level1Uid = @NewRecordId  
        ) AS sourceTbl  
        ON targetTbl.Name = sourceTbl.level1  
           and targetTbl.clientuid = @clientUID  
           and targetTbl.level = 1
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
            (sourceTbl.level1, 1, 0, @UserInfoUId, @UserInfoUId, @ClientUid);  
  
        Select distinct level2Tbl.level2, @UserInfoUId AS CreatedBy,             
                      @UserInfoUId AS ModifiedBy,             
                      @clientUID AS ClientUid,         
                      bph.BusinessProcessHierarchyId         
                  FROM #Level1New level2Tbl         
                  INNER JOIN BusinessProcessHierarchy bph on bph.Name = level2Tbl.level1  
                  and bph.clientuid= @clientUID
                  and bph.rowstatusuid= '00100000-0000-0000-0000-000000000000'
                  and bph.level = 1       
                   WHERE level2Tbl.level2 <> ''  and level2Tbl.level2UId=@NewRecordId         
          and bph.rowstatusuid= '00100000-0000-0000-0000-000000000000';      
  
  
        --Insert new level 2         
        MERGE INTO BusinessProcessHierarchy as targetTbl  
        USING  
        (  
            Select distinct  
                level2Tbl.level2,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUID AS ClientUid,  
                bph.BusinessProcessHierarchyId  
            FROM #Level1New level2Tbl  
                INNER JOIN BusinessProcessHierarchy bph  
                    on bph.Name = level2Tbl.level1
                    and bph.clientuid= @clientUID
                    and bph.rowstatusuid= '00100000-0000-0000-0000-000000000000'
                    and bph.level = 1  
            WHERE level2Tbl.level2 <> ''  
                  and level2Tbl.level2UId = @NewRecordId  
                  and bph.rowstatusuid = '00100000-0000-0000-0000-000000000000'  
        ) AS sourceTbl  
        ON (targetTbl.Name = sourceTbl.level2 and targetTbl.ParentId=sourceTbl.BusinessProcessHierarchyId and targetTbl.level = 2)    
           and targetTbl.clientuid = @clientUID  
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
            (sourceTbl.level2, 2, sourceTbl.BusinessProcessHierarchyId, @UserInfoUId, @UserInfoUId, @ClientUid);  
  
          Select distinct level3Tbl.level3, level3Tbl.level2id, @UserInfoUId AS CreatedBy,             
                     @UserInfoUId AS ModifiedBy,             
                     @clientUID AS ClientUid,         
                     bph2.BusinessProcessHierarchyId         
                 FROM #Level1New level3Tbl    
        INNER JOIN BusinessProcessHierarchy bph1 on bph1.Name = level3Tbl.level1  
        and bph1.clientuid= @clientUID
        and bph1.rowstatusuid= '00100000-0000-0000-0000-000000000000'
        and bph1.level = 1  
                 INNER JOIN BusinessProcessHierarchy bph2 on bph2.Name = level3Tbl.level2  and bph1.BusinessProcessHierarchyId = bph2.ParentId 
                 and bph2.level = 2  
                   
        and bph2.clientuid= @clientUID        
                 WHERE level3Tbl.level3 <> '' and level3Tbl.level3UId=@NewRecordId         
        and bph2.rowstatusuid= '00100000-0000-0000-0000-000000000000';       
  
  
        -- Insert new level 3         
        MERGE INTO BusinessProcessHierarchy as targetTbl  
        USING  
        (  
            Select distinct  
                level3Tbl.level3,  
                level3Tbl.level2Uid,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUID AS ClientUid,  
                bph2.BusinessProcessHierarchyId  
            FROM #Level1New level3Tbl  
                INNER JOIN BusinessProcessHierarchy bph1  
                    on bph1.Name = level3Tbl.level1  
                    and bph1.clientuid= @clientUID
                    and bph1.rowstatusuid= '00100000-0000-0000-0000-000000000000'
                    and bph1.level = 1
                INNER JOIN BusinessProcessHierarchy bph2  
                    on bph2.Name = level3Tbl.level2  
                       and bph1.BusinessProcessHierarchyId = bph2.ParentId  
                       and bph2.clientuid = @clientUID  
                       and bph2.rowstatusuid = '00100000-0000-0000-0000-000000000000'
                          and bph2.level = 2
            WHERE level3Tbl.level3 <> ''  
                  and level3Tbl.level3UId = @NewRecordId  
                  and bph2.rowstatusuid = '00100000-0000-0000-0000-000000000000'  
        ) AS sourceTbl  
        ON (targetTbl.Name = sourceTbl.level3 and targetTbl.ParentId=sourceTbl.BusinessProcessHierarchyId)  
           and targetTbl.clientuid = @clientUID 
           and targetTbl.level = 3 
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
            (sourceTbl.level3, 3, sourceTbl.BusinessProcessHierarchyId, @UserInfoUId, @UserInfoUId, @ClientUid);  
  
        SELECT TRY_CAST(  
               (  
                   SELECT 'Success!' AS OutputMessage, 1 AS OutputCode FOR JSON PATH  
               ) AS VARCHAR(MAX)) AS Output_JSON  
  
  
        --Start inserting the data in history table------             
        INSERT INTO BulkHistory  
        (  
            ClientUId,  
            FileName,  
            Type,  
            TransactionType,  
            RecordsCount,  
            Status,  
            CreatedBy  
        )  
        values  
        (@clientUID, @FileName, 'BusinessProcessHierarchy', 'Upload', @ValidRecords, 'SUCCESS', @UserInfoUId)  
  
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


