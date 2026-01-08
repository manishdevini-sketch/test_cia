/*        
Procedure:          [usp_deletestakeholderreassign_v1]        
Create Date:        2024-06-21       
Author:             Micah Aves       
Description:        This SP will delete a stakeholder then ci and comms will be reassign to the new given stakeholder       
Call by:            Repo - [CP_Stakeholder]        
Affected table(s):         
Usages:              EXEC dbo.[usp_deletestakeholderreassign_v1]        
                        @stakeholderId = '15cc4524-c08e-44a9-94cf-997accf2a9bc',        
                        @projectId = 'fd4a2f5f-c81b-4ed4-aa4b-7d9a9dcf8a43',       
                        @userinfoUid='18a84ea7-5f89-443e-a90b-8d4cb5cd4c29',       
                        @newStakeholderId='38431468-ff83-4525-b21f-883622c220b4'                        
             .        

             EXEC dbo.[usp_deletestakeholderreassign_v1]          
                        @stakeholderId = '4240A9B9-29D1-4213-B84B-2E5A8264C2D5',          
                        @projectId = 'CDFA35FF-C564-4864-8444-6575E8748160',         
                        @userinfoUid='47CB3309-42FF-4AD9-B445-EDB6ADF6956E',         
                        @newStakeholderId='B7F03973-9812-4FAC-A44C-1A14AEE62E2F'


****************************************************************************************************        
SUMMARY OF CHANGES        
Date(yyyy-mm-dd)    Author              Comments        
------------------- ------------------- ------------------------------------------------------------        
2024-06-21          Micah Aves          Create usp_deletestakeholderreassign       
2024-11-27          Micah Aves          27603 Modification for deleting/inserting ci and comms location    
**************************************************************************************************        
*/       
CREATE PROCEDURE [dbo].[usp_deletestakeholderreassign_v1] (       
    @stakeholderId UNIQUEIDENTIFIER       
    , @projectId UNIQUEIDENTIFIER       
    , @userinfoUid UNIQUEIDENTIFIER      
    , @newStakeholderId UNIQUEIDENTIFIER       
    )       
AS       
BEGIN       
    BEGIN TRANSACTION       
       
    BEGIN TRY       
        DECLARE @RowStatusUId UNIQUEIDENTIFIER;       
        DECLARE @RowStatusUIdDeactivate UNIQUEIDENTIFIER;       
        DECLARE @uniqueCommunicationIds NVARCHAR(MAX);       
        DECLARE @uniqueChangeimpactIds NVARCHAR(MAX);      
        DECLARE @impactedChangeImpacts NVARCHAR(MAX);         
        DECLARE @impactedCommunications NVARCHAR(MAX);
        Declare @LowestLocation int;
        SET @LowestLocation = 3;       
        DECLARE @error VARCHAR(MAX);       
       
        SET @RowStatusUId = '00100000-0000-0000-0000-000000000000'       
        SET @RowStatusUIdDeactivate = '00300000-0000-0000-0000-000000000000'       
        SET @error = dbo.fn_convert_error('422', 'Project and Stakeholder does not exists.');       
       
        IF NOT EXISTS (       
                SELECT *       
                FROM ProjectLevel04Map       
                WHERE ProjectUId = @projectId       
                    AND Level04UId = @stakeholderId       
                    AND RowStatusUId = @RowStatusUId       
                ) THROW 50000       
            , @error       
            , 1;      
              
        SET @impactedChangeImpacts = dbo.fn_deletestakeholder_impactedCIorComms(@stakeholderId, @projectId, 'change impact')          
        SET @impactedCommunications = dbo.fn_deletestakeholder_impactedCIorComms(@stakeholderId, @projectId, 'communication')         
       Select  @LowestLocation = max(Level) from LocationHierarchy where ClientUId in (
       select clientUID from Program pr inner join Project p on pr.ProgramUId =P.ProgramUID and P.ProjectUID =@projectId  
     and P.RowStatusUID =@RowStatusUId)
               
        SELECT value AS ChangeImpactUId       
        INTO #changeImpactIds       
        FROM STRING_SPLIT(@impactedChangeImpacts, ',')       
        SELECT value AS CommunicationUId       
        INTO #communicationIds       
        FROM STRING_SPLIT(@impactedCommunications, ',')       
      
        SET @error = dbo.fn_convert_error('422', 'Stakeholder has no unique associations');       
        IF ((Select @impactedChangeImpacts) IS NULL AND (Select @impactedCommunications) IS NULL)      
        THROW 50000, @error, 1;      
      
             
        SET @error = dbo.fn_convert_error('422', 'Project and New Stakeholder does not exists.');       
        IF NOT EXISTS (       
                SELECT *       
                FROM ProjectLevel04Map       
                WHERE ProjectUId = @projectId       
                    AND Level04UId = @newStakeholderId       
                    AND RowStatusUId = @RowStatusUId       
        ) THROW 50000       
            , @error       
            , 1;      

        --------------------------Reassign Impacted Change Impacts--------------------------------------------------------       
        -- Select * from #changeImpactIds       
        --Soft delete previous stakeholder location       
             MERGE CILocationMap targetTable         
                USING (Select ChangeImpactUId,     
    Level04Uid,     
    Location1UId,    
    Location2Uid,     
    Location3UId     
    from dbo.fn_deletestakeholoder_impactedLocationsCI(@stakeholderId, @projectId, @RowStatusUId, @impactedChangeImpacts)
    ) sourceTable         
                ON targetTable.ChangeImpactUID = sourceTable.ChangeImpactUId     
    and targetTable.Location1UId = sourceTable.Location1UId    
    and targetTable.Location2UId = sourceTable.Location2UId    
    and targetTable.Location3UId = sourceTable.Location3UId    
    and targetTable.RowStatusUId = @RowStatusUId         
            WHEN MATCHED THEN         
             UPDATE         
             SET         
                RowStatusUId = @RowStatusUIdDeactivate,         
                ModifiedOn = CURRENT_TIMESTAMP,         
                ModifiedBy = @UserInfoUId; 
				
    
   --Soft delete previous stakeholder       
            UPDATE CILevel04Map      
            SET RowStatusUId = @RowStatusUIdDeactivate       
                , ModifiedOn = CURRENT_TIMESTAMP       
                , ModifiedBy = @userinfoUid      
            WHERE Level04UId = @stakeholderId       
    
        --Insert new stakeholder       
        MERGE CILevel04Map targetTable       
        USING (       
            SELECT ChangeImpactUId      
            FROM #changeImpactIds       
            ) sourceTable       
            ON targetTable.ChangeImpactUId = sourceTable.ChangeImpactUId       
                AND targetTable.Level04UId = @newStakeholderId       
        WHEN NOT MATCHED       
            THEN       
                INSERT (       
                    [ChangeImpactUId]       
                    , [Level04UId]       
                    , [PerceptionOfChange]       
                    , [CreatedBy]       
                    , [ModifiedBy]       
                    )       
                VALUES (       
                    sourceTable.ChangeImpactUId       
                    , @newStakeholderId       
                    , 'TBD'      
                    , @userinfoUid       
                    , @userinfoUid       
                    );       
 

  MERGE CILocationMap targetTable    
  USING(    
  Select changeimpactIds.ChangeimpactUID, locationsTable.CILevel04MapUId,locationsTable.Location1UId, locationsTable.Location2UId, locationsTable.Location3UId    
  FROM(SELECT ChangeImpactUId      
            FROM #changeImpactIds) changeimpactIds    
  CROSS JOIN(    
  SELECT   
  
  CIM.CILevel04MapUId,
  L1.LocationUId as Location1UId,   
  L2.LocationUId as Location2UId,   
  L3.LocationUId as Location3UId 
  FROM  Level04LocationHierarchyMap level04loc  
  INNER JOIN ProjectLevel04Map prjlevel04  
  ON prjlevel04.ProjectLevel04MapUId = level04loc.ProjectLevel04MapUId  
  AND prjlevel04.RowStatusUId = @RowStatusUid  
  left join LocationHierarchy L3 on L3.LocationUId= level04loc.LocationUID
  and L3.RowstatusUID = @RowStatusUid and L3.Level =@LowestLocation
   left join LocationHierarchy L2 on L2.LocationUId= L3.ParentId
  and L2.RowstatusUID = @RowStatusUid 

   left join LocationHierarchy L1 on L1.LocationUId= L2.ParentId
  and L1.RowstatusUID = @RowStatusUid 
  inner join CILevel04Map CIM on CIM.Level04UId =@newStakeholderId 
  and CIM.RowstatusUID = @RowStatusUid 
  where prjlevel04.Level04UId = @newStakeholderId  
  and prjlevel04.ProjectUID = @projectId  
  and level04loc.RowStatusUId = @RowStatusUid) locationsTable  
  ) sourceTable   
   ON targetTable.ChangeImpactUId = sourceTable.ChangeImpactUId       
                AND targetTable.Location1UId = sourceTable.Location1UId    
    AND targetTable.Location2UId = sourceTable.Location2UId    
    AND targetTable.Location3UId = sourceTable.Location3UId    
    AND targetTable.Level04UID = @newStakeholderId
   
   AND targetTable.RowStatusUId = @RowStatusUId    
  WHEN NOT MATCHED    
   THEN    
    INSERT (       
                    [ChangeImpactUId]    
                    ,Level04UID
                    , [Location1UId]       
                    , [Location2UId]       
     , [Location3UId] 
     ,CILevel04MapUId
                    , [CreatedBy]       
                    , [ModifiedBy]       
                    )       
                VALUES (       
                    sourceTable.ChangeImpactUId  
                    ,@newStakeholderId
                    , sourceTable.Location1UId       
                    , sourceTable.Location2UId     
     , sourceTable.Location3UId   
     ,sourceTable.CILevel04MapUId
                    , @userinfoUid       
                    , @userinfoUid       
                    );      
		     
        -- Select * from #changeImpactsWithPOC       
        ---------------------------------------------------------------------------------------------------------------       
        ----------------------- Reassign Impacted Communications--------------------------------------------------------       
        -- Select * from #communicationIds       
        --Soft delete previous stakeholder location       
              MERGE CommLocationMap targetTable         
             USING (Select CommunicationUId,     
    Level04Uid,     
    Location1UId,    
    Location2Uid,     
    Location3UId      
    from dbo.fn_deletestakeholoder_impactedLocationsComm(@stakeholderId, @projectId, @RowStatusUId, @impactedCommunications 
	)) sourceTable         
                ON targetTable.CommunicationUId = sourceTable.CommunicationUId     
    and targetTable.Location1UId = sourceTable.Location1UId    
    and targetTable.Location2UId = sourceTable.Location2UId    
    and targetTable.Location3UId = sourceTable.Location3UId    
    and targetTable.Level04UID =@stakeholderId
    and targetTable.RowStatusUId = @RowStatusUId         
            WHEN MATCHED THEN         
             UPDATE         
             SET         
                RowStatusUId = @RowStatusUIdDeactivate,         
                ModifiedOn = CURRENT_TIMESTAMP,         
                ModifiedBy = @UserInfoUId;      

   --Soft delete previous stakeholder       
            UPDATE CommLevel04Map      
            SET RowStatusUId = @RowStatusUIdDeactivate       
                , ModifiedOn = CURRENT_TIMESTAMP       
                , ModifiedBy = @userinfoUid      
            WHERE Level04UId = @stakeholderId       
                      
      
        --Insert new stakeholder       
        MERGE CommLevel04Map targetTable       
        USING (       
            SELECT CommunicationUId       
            FROM #communicationIds       
            ) sourceTable       
            ON targetTable.CommunicationUId = sourceTable.CommunicationUId       
                AND targetTable.Level04UId = @newStakeholderId       
        WHEN NOT MATCHED       
            THEN       
                INSERT (       
                    [CommunicationUId]       
                    , [Level04UId]       
                    , [CreatedBy]       
                    , [ModifiedBy]       
                    )       
                VALUES (       
                    sourceTable.CommunicationUId       
                    , @newStakeholderId       
                    , @userinfoUid       
                    , @userinfoUid       
                    );        

  MERGE CommLocationMap targetTable    
  USING(    
  Select communicationsIds.CommunicationUid,locationsTable.CommLevel04MapUId  , locationsTable.Location1UId, locationsTable.Location2UId, locationsTable.Location3UId    
  FROM(SELECT CommunicationUId       
            FROM #communicationIds) communicationsIds    
  CROSS JOIN( 
    SELECT
    CM.CommLevel04MapUId,
  L1.LocationUId as Location1UId,   
  L2.LocationUId as Location2UId,   
  L3.LocationUId as Location3UId 
  FROM  Level04LocationHierarchyMap level04loc    
  INNER JOIN ProjectLevel04Map prjlevel04    
  ON prjlevel04.ProjectLevel04MapUId = level04loc.ProjectLevel04MapUId    
  AND prjlevel04.RowStatusUId = @RowStatusUid    
   left join LocationHierarchy L3 on L3.LocationUId= level04loc.LocationUID
  and L3.RowstatusUID = @RowStatusUid and L3.Level =@LowestLocation
   left join LocationHierarchy L2 on L2.LocationUId= L3.ParentId
  and L2.RowstatusUID = @RowStatusUid 

   left join LocationHierarchy L1 on L1.LocationUId= L2.ParentId
  and L1.RowstatusUID = @RowStatusUid 
  inner Join CommLevel04Map CM on CM.Level04UID = @newStakeholderId and CM.RowStatusUId = @RowStatusUid
  where prjlevel04.Level04UId = @newStakeholderId    
  and prjlevel04.ProjectUID = @projectId    
  and level04loc.RowStatusUId = @RowStatusUid) locationsTable    
  ) sourceTable    
   ON targetTable.CommunicationUid = sourceTable.CommunicationUid       
                AND targetTable.Location1UId = sourceTable.Location1UId    
    AND targetTable.Location2UId = sourceTable.Location2UId    
    AND targetTable.Location3UId = sourceTable.Location3UId    
    AND targetTable.RowStatusUId = @RowStatusUId   
	AND targetTable.Level04UId = @newStakeholderId  
  WHEN NOT MATCHED    
   THEN    
    INSERT (       
                    [CommunicationUId],
                    Level04UID
                    , [Location1UId]       
                    , [Location2UId]       
     , [Location3UId]    
     ,CommLevel04MapUId 
                    , [CreatedBy]       
                    , [ModifiedBy]       
                    )       
                VALUES (       
                    sourceTable.CommunicationUId  
                    ,@newStakeholderId
                    , sourceTable.Location1UId       
                    , sourceTable.Location2UId     
     , sourceTable.Location3UId     
     ,sourceTable.CommLevel04MapUId
                    , @userinfoUid       
                    , @userinfoUid       
                    );      
					
        ----------------------------------------------------------------------------------------------------------------------------          
        -- Delete Stakeholder       
        --Soft delete  level04level03Map       
        UPDATE Level04Level03Map       
        SET RowStatusUId = @RowStatusUIdDeactivate       
            , ModifiedOn = CURRENT_TIMESTAMP       
            , ModifiedBy = @UserInfoUId       
        WHERE Level04UId = @stakeholderId       
       
        --Get ProjectLevel04MapUId for Level04       
        SELECT prjlevel04.ProjectLevel04MapUId       
        INTO #projectlevel04Ids       
        FROM ProjectLevel04Map prjlevel04       
        WHERE level04UId = @stakeholderId       
            AND ProjectUId = @projectId       
       
        --Soft delete Level04LocationHierarchyMap       
        UPDATE Level04LocationHierarchyMap       
        SET RowStatusUId = @RowStatusUIdDeactivate       
        WHERE ProjectLevel04MapUId IN (       
                SELECT ProjectLevel04MapUId       
                FROM #projectlevel04Ids       
            )       
       
        --Soft delete Level04PersonaMap       
        UPDATE Level04PersonaMap       
        SET RowStatusUId = @RowStatusUIdDeactivate       
            , ModifiedOn = CURRENT_TIMESTAMP       
            , ModifiedBy = @UserInfoUId       
        WHERE ProjectLevel04MapUId IN (       
                SELECT ProjectLevel04MapUId       
                FROM #projectlevel04Ids       
                )       
       
        --Soft delete ProjectLevel04Map       
        UPDATE ProjectLevel04Map       
        SET RowStatusUId = @RowStatusUIdDeactivate       
            , ModifiedOn = CURRENT_TIMESTAMP       
            , ModifiedBy = @UserInfoUId       
        WHERE level04UId = @stakeholderId       
            AND ProjectUId = @projectId       
       
        --Soft delete Level04       
        UPDATE Level04       
        SET RowStatusUId = @RowStatusUIdDeactivate       
            , ModifiedOn = CURRENT_TIMESTAMP       
            , ModifiedBy = @UserInfoUId       
        WHERE level04UId = @stakeholderId       
       
       -- SELECT TRY_CAST((       
                    SELECT Level04UId AS id       
                        , Name AS name       
                    FROM Level04       
                    WHERE Level04UId = @stakeholderId       
                   -- FOR JSON PATH       
                   -- ) AS VARCHAR(MAX)) AS Output_JSON       
       
        COMMIT TRANSACTION;       
    END TRY       
       
    BEGIN CATCH       
        -- Handle any errors that occur during the execution.                
        -- Roll back the transaction and return an error message.           
        ROLLBACK TRANSACTION;       
       
        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error       
    END CATCH       
END
GO