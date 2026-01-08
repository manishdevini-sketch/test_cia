/**  
-- =============================================  
Procedure:          [usp_level01bulkupload_v4]  
Create Date:        2025-04-03
Author:             Anshul
Affected Table :    LevelHierarchy
Description:        This SP is version4 will bulk INSERT LevelHierarchy data 
Call by:            Repo - [CP_Admin]  
-- =============================================    
Usage :
EXEC [usp_level01bulkupload_v4] 
 @JsonCsvData='[{           
		"OrganizationID" :  "00000000-0000-0000-0000-000000000000",
        "Level01" : "ow11",
        "BusinessAreaID" :  "00000000-0000-0000-0000-000000000000",
        "Level02" : "ow12",
        "SubBusinessAreaID" :  "00000000-0000-0000-0000-000000000000",
        "Level03" : "ow13"
	}]',    
@UserInfoUId='409B3C2B-1C7B-4A74-9154-1FD464059432',
@clientUID='11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',
@FileName='a.csv', 
@ValidRecords=1
*/

CREATE PROCEDURE [dbo].[usp_level01bulkupload_v4]          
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
                level1id UNIQUEIDENTIFIER '$.OrganizationID',  
                level1 VARCHAR(255) '$.Level01',  
                level2id UNIQUEIDENTIFIER '$.BusinessAreaID',  
                level2 VARCHAR(255) '$.Level02',  
                level3id UNIQUEIDENTIFIER '$.SubBusinessAreaID',  
                level3 VARCHAR(255) '$.Level03'  
            )  
  
      --  Select * from #JsonData;  
  
  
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
                   WHEN org1.LevelUId IS NULL THEN  
                       @NewRecordId  
                   ELSE  
                       org1.LevelUId  
               END AS level1UId,  
               CASE  
                   WHEN org1.LevelId IS NULL THEN  
                       null  
                   ELSE  
                       org1.LevelId  
               END AS level1Id,  
               jsonData.level1,  
               jsonData.level2uid,  
               jsonData.level2,  
               jsonData.level3uid,  
               jsonData.level3  
        FROM #JsonData jsonData  
            LEFT JOIN  LevelHierarchy org1      --  BusinessProcessHierarchy bph1  
                on (  
                       org1.LevelUId = jsonData.level1uid  
                       or (  
                              jsonData.level1 = org1.name  
                              and org1.level = 1  
                          )  
                   )  
                   and org1.ClientUId = @clientUId 
                   and org1.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
  
  --select * from #Level1Existing
  
       
--- updating temp table to get level2 ids if present  
  
        UPDATE l1e  
        SET l1e.level2UId = CASE  
                                WHEN org2.LevelUId IS NULL THEN  
                                    @NewRecordId  
                                ELSE  
                                    org2.LevelUId  
                            END,  
            l1e.level2Id = CASE  
                               WHEN org2.LevelId IS NULL THEN  
                                   NULL  
                               ELSE  
                                   org2.LevelId  
                           END  
        from #Level1Existing l1e  
            LEFT JOIN LevelHierarchy org2 --BusinessProcessHierarchy bph2  
                on (  
                       (org2.LevelUId = l1e.level2uid)  
                       or (  
                              l1e.level2 = org2.name  
                              and org2.parentid = l1e.level1UId--l1e.level1id  
                              and org2.level = 2  
                          )  
                   )  
                   and org2.ClientUId = @clientUId  
                   and org2.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
        where org2.name = l1e.level2  
  

--- updating temp table to get level3 ids if present  
  
        UPDATE l1e  
        SET l1e.level3UId = CASE  
                                WHEN org3.LevelUId IS NULL THEN  
                                    @NewRecordId  
                                ELSE  
                                    org3.LevelUId  
                            END,  
            l1e.level3Id = CASE  
                               WHEN org3.LevelId IS NULL THEN  
                                   NULL  
                               ELSE  
                                   org3.LevelId  
                           END  
        from #Level1Existing l1e  
            LEFT JOIN LevelHierarchy org3   --BusinessProcessHierarchy bph3  
                on (  
                       (org3.LevelUId = l1e.level3uid)  
                       or (  
                              l1e.level3 = org3.name  
                              and org3.parentid = l1e.level2UId   --l1e.level2id  
                              and org3.level = 3  
                          )  
                   )  
                   and org3.ClientUId = @clientUId  
                   and org3.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
        where org3.name = l1e.level3  
  
 -- select * from #Level1Existing
  
        --Select * from #Level1Existing;  
  
        INSERT INTO #Level1New  
  select * from #Level1Existing l1e where l1e.level1uid=@NewRecordId  
  


        -- Update existing Level 1         
        MERGE INTO LevelHierarchy as targetTbl  
        USING  
        (  
            Select DISTINCT  
                level1Tbl.level1UId,  
                level1Tbl.level1,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid  
            FROM #Level1Existing level1Tbl  
        ) AS sourceTbl  
        ON targetTbl.LevelUId = sourceTbl.level1Uid  
           and targetTbl.Name <> sourceTbl.level1  
           and targetTbl.clientuid = @clientUId
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
           and targetTbl.Level = 1
        WHEN MATCHED THEN  
            UPDATE SET Name = sourceTbl.level1,  
                       ModifiedBy = @UserInfoUId,  
                       ModifiedOn = GETDATE();  
  
  
        -- Update existing Level 2 and new level 2         
        MERGE INTO LevelHierarchy as targetTbl  
        USING  
        (  
            Select DISTINCT  
                level2Tbl.level1Uid,  
                level2Tbl.level2UId,  
                level2Tbl.level2,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid,  
                org.LevelUId  
            FROM #Level1Existing level2Tbl  
                INNER JOIN LevelHierarchy org--BusinessProcessHierarchy bph  
                    on org.LevelUId = level2Tbl.level1Uid 
                    AND org.Level = 1
                    AND org.ClientUId = @clientUId
                    AND org.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
            where level2Tbl.level2UId <> @NewRecordId  
                  and level2Tbl.level2 <> ''  
        ) AS sourceTbl  
        ON targetTbl.LevelUId = sourceTbl.level2Uid  
           and targetTbl.Name <> sourceTbl.level2 
           and targetTbl.level = 2
           and targetTbl.clientuid = @clientUId
            and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000' 
        WHEN MATCHED THEN  
            UPDATE SET Name = sourceTbl.level2,  
                       ParentId = sourceTbl.LevelUId,  --sourceTbl.LevelId,  
                       ModifiedBy = @UserInfoUId,  
                       ModifiedOn = GETDATE();  
  
        DECLARE @InsertedLevel2 TABLE  
        (  
            NewLevel2UId UNIQUEIDENTIFIER,  
            Level2Name NVARCHAR(MAX)  
        );  
  
        MERGE INTO LevelHierarchy as targetTbl  
        USING  
        (  
            Select level2Tbl.level1Uid,  
                   level2Tbl.level2UId,  
                   level2Tbl.level2,  
                   @UserInfoUId AS CreatedBy,  
                   @UserInfoUId AS ModifiedBy,  
                   @clientUId AS ClientUid,  
                   org.LevelUId   --org.LevelId  
            FROM #Level1Existing level2Tbl  
                INNER JOIN LevelHierarchy org --BusinessProcessHierarchy bph  
                    on org.LevelUId = level2Tbl.level1Uid  
                    and org.Level = 1
                    and org.ClientUId = @clientUId
                    and org.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            where level2Tbl.level2UId = @NewRecordId  
                  and level2Tbl.level2 <> ''  
        ) AS sourceTbl  
        ON targetTbl.Name = sourceTbl.level2 
		and targetTbl.ParentId=sourceTbl.LevelUId
		and targetTbl.clientuid = @clientUId
        and targetTbl.Level = 2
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
            (sourceTbl.level2, 2, sourceTbl.LevelUId, @UserInfoUId, @UserInfoUId, @ClientUid)  
        -- Capture the inserted UUID and name  
        OUTPUT INSERTED.LevelUId,  
               INSERTED.Name  
        INTO @InsertedLevel2  
        (  
            NewLevel2UId,  
            Level2Name  
        );  

	--	select * from @InsertedLevel2
		----done-----
  
        -- updating #Level1Existing with uuid of newly added level2  
  
        UPDATE level1  
        SET level1.level2Uid = i.NewLevel2UId  
        FROM #Level1Existing level1  
            JOIN @InsertedLevel2 i  
                ON level1.level2 = i.Level2Name  
        WHERE level1.level2Uid = @NewRecordId;  
  
        --select * from #Level1Existing  
  
        -- Update existing Level 3 and new level 3         
        MERGE INTO LevelHierarchy as targetTbl  
        USING  
        (  
            Select level3Tbl.level2Uid,  
                   level3Tbl.level3UId,  
                   level3Tbl.level3,  
                   @UserInfoUId AS CreatedBy,  
                   @UserInfoUId AS ModifiedBy,  
                   @clientUId AS ClientUid,  
                   org.LevelUId --org.LevelId  
            FROM #Level1Existing level3Tbl  
                INNER JOIN LevelHierarchy org      --BusinessProcessHierarchy bph  
                    on org.LevelUId = level3Tbl.level2Uid 
                    and org.Level = 2
                    and org.ClientUId = @clientUId
                    and org.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
            where level3Tbl.level3UId <> @NewRecordId  
                  and level3Tbl.level3 <> ''  
        ) AS sourceTbl  
        ON targetTbl.LevelUId = sourceTbl.level3Uid  
           and targetTbl.Name <> sourceTbl.level3  
           and targetTbl.level = 3
           and targetTbl.clientuid = @clientUId
           and targetTbl.rowstatusuid = '00100000-0000-0000-0000-000000000000'
        WHEN MATCHED THEN  
            UPDATE SET Name = sourceTbl.level3,  
                       ParentId = sourceTbl.LevelUId,  
                       ModifiedBy = @UserInfoUId,  
                       ModifiedOn = GETDATE();  
  
        MERGE INTO LevelHierarchy as targetTbl  
        USING  
        (  
            Select level3Tbl.level2Uid,  
                   level3Tbl.level3UId,  
                   level3Tbl.level3,  
                   @UserInfoUId AS CreatedBy,  
                   @UserInfoUId AS ModifiedBy,  
                   @clientUId AS ClientUid,  
                   org.LevelUId  --org.LevelId  
            FROM #Level1Existing level3Tbl  
                INNER JOIN LevelHierarchy org  
                    on org.LevelUId = level3Tbl.level2Uid 
                    and org.Level = 2
                    and org.ClientUId = @clientUId
                    and org.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
            where level3Tbl.level3UId = @NewRecordId  
                  and level3Tbl.level3 <> ''  
        ) AS sourceTbl  
        ON targetTbl.Name = sourceTbl.level3  
		and targetTbl.ParentId=sourceTbl.LevelUId
		and targetTbl.clientuid = @clientUId
        and targetTbl.Level = 3 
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
            (sourceTbl.level3, 3, sourceTbl.LevelUId, @UserInfoUId, @UserInfoUId, @ClientUid);  
  
  
 Select distinct  
                level1Tbl.level1,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid  
            FROM #Level1New level1Tbl  
            where level1Tbl.level1Uid = @NewRecordId  
  
  ----done------

        -- Insert new level 1         
        MERGE INTO LevelHierarchy as targetTbl  
        USING  
        (  
            Select distinct  
                level1Tbl.level1,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid  
            FROM #Level1New level1Tbl  
            where level1Tbl.level1Uid = @NewRecordId  
        ) AS sourceTbl  
        ON targetTbl.Name = sourceTbl.level1  
           and targetTbl.clientuid = @clientUId  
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
            (sourceTbl.level1, 1, '00000000-0000-0000-0000-000000000000', @UserInfoUId, @UserInfoUId, @ClientUid);  
  
        Select distinct level2Tbl.level2, @UserInfoUId AS CreatedBy,             
                      @UserInfoUId AS ModifiedBy,             
                      @clientUId AS ClientUid,         
                      org.LevelId         
                  FROM #Level1New level2Tbl         
                  INNER JOIN LevelHierarchy org on org.Name = level2Tbl.level1
                  and org.Level = 1
                  and org.ClientUId = @clientUId
                  and org.RowStatusUId = '00100000-0000-0000-0000-000000000000'         
                   WHERE level2Tbl.level2 <> ''  and level2Tbl.level2UId=@NewRecordId         
          and org.rowstatusuid= '00100000-0000-0000-0000-000000000000';      
  
  
        --Insert new level 2         
        MERGE INTO LevelHierarchy as targetTbl  
        USING  
        (  
            Select distinct  
                level2Tbl.level2,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid,  
                org.LevelUId  --org.LevelId  
            FROM #Level1New level2Tbl  
                INNER JOIN LevelHierarchy org--BusinessProcessHierarchy bph  
                    on org.Name = level2Tbl.level1  
                    and org.Level = 1
                    and org.ClientUId = @clientUId
                    and org.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            WHERE level2Tbl.level2 <> ''  
                  and level2Tbl.level2UId = @NewRecordId  
        ) AS sourceTbl  
        ON (targetTbl.Name = sourceTbl.level2 and targetTbl.ParentId=sourceTbl.LevelUId)  
           and targetTbl.clientuid = @clientUId  
           and targetTbl.Level = 2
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
            (sourceTbl.level2, 2, sourceTbl.LevelUId, @UserInfoUId, @UserInfoUId, @ClientUid);  

          Select distinct level3Tbl.level3, level3Tbl.level2id, @UserInfoUId AS CreatedBy,             
                     @UserInfoUId AS ModifiedBy,             
                     @clientUId AS ClientUid,         
                     org2.LevelId         
                 FROM #Level1New level3Tbl    
        INNER JOIN LevelHierarchy org1 on org1.Name = level3Tbl.level1 
        and org1.Level = 1
        and org1.ClientUId = @clientUId
        and org1.RowStatusUId = '00100000-0000-0000-0000-000000000000'   
        INNER JOIN LevelHierarchy org2 on org2.Name = level3Tbl.level2 
			and org1.LevelUId = org2.ParentId      
			and org2.clientuid= @clientUId 
            and org2.Level = 2      
        WHERE level3Tbl.level3 <> '' and level3Tbl.level3UId=@NewRecordId 
		and org2.rowstatusuid= '00100000-0000-0000-0000-000000000000';       
  
  --------------------------done ---------------------------
  
        -- Insert new level 3         
        MERGE INTO LevelHierarchy as targetTbl  
        USING  
        (  
            Select distinct  
                level3Tbl.level3,  
                level3Tbl.level2Uid,  
                @UserInfoUId AS CreatedBy,  
                @UserInfoUId AS ModifiedBy,  
                @clientUId AS ClientUid,  
                org2.LevelUId  --org2.LevelId  
            FROM #Level1New level3Tbl  
                INNER JOIN LevelHierarchy org1 on org1.Name = level3Tbl.level1 
                and org1.Level = 1
                and org1.ClientUId = @clientUId
                and org1.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
                INNER JOIN LevelHierarchy org2 on org2.Name = level3Tbl.level2  
                       and org1.LevelUId = org2.ParentId  
                       and org2.clientuid = @clientUId 
                       and org2.Level = 2 
            WHERE level3Tbl.level3 <> ''  
                  and level3Tbl.level3UId = @NewRecordId  
                  and org2.rowstatusuid = '00100000-0000-0000-0000-000000000000'  
        ) AS sourceTbl  
        ON (targetTbl.Name = sourceTbl.level3 and targetTbl.ParentId=sourceTbl.LevelUId)  
           and targetTbl.clientuid = @clientUId  
           and targetTbl.Level = 3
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
            (sourceTbl.level3, 3, sourceTbl.LevelUId, @UserInfoUId, @UserInfoUId, @ClientUid);  
  
        SELECT TRY_CAST(  
               (  
                   SELECT 'Success!' AS OutputMessage, 1 AS OutputCode FOR JSON PATH  
               ) AS VARCHAR(MAX)) AS Output_JSON  
  
  
        --Start inserting the data in history table------             
		
		     INSERT INTO BulkHistory           
		(ClientUId,FileName,Type,TransactionType,RecordsCount,Status,CreatedBy)          
		values(@clientUId,@FileName,'Organization','Upload',@ValidRecords,'SUCCESS',@UserInfoUId)      
  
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

