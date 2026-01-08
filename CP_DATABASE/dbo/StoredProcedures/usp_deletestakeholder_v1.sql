/*            
Procedure:          [usp_deletestakeholder]            
Create Date:        2024-06-21           
Author:             Micah Aves           
Description:        This SP will delete a stakeholder and ci and comms which is connected to the given stakeholder           
Call by:            Repo - [CP_Stakeholder]            
Affected table(s):             
Usages:             EXEC dbo.[usp_deletestakeholder]            
                        @stakeholderId = '8089b9fc-7328-412c-9bbe-ede3596d0f81',            
                        @projectId = 'bc7a0ddf-effb-4eb7-b324-cd5464d59a10',            
                        @userinfoUid='18a84ea7-5f89-443e-a90b-8d4cb5cd4c29'                                
             .            
****************************************************************************************************            
SUMMARY OF CHANGES            
Date(yyyy-mm-dd)    Author              Comments            
------------------- ------------------- ------------------------------------------------------------            
2024-06-21          Micah Aves          Create usp_deletestakeholder           
2024-11-27          Micah Aves          27603 Modification for deleting/inserting ci and comms location            
**************************************************************************************************            
*/            
CREATE PROCEDURE [dbo].[usp_deletestakeholder_v1]            
(           
     @stakeholderId uniqueidentifier,            
     @projectId uniqueidentifier,           
     @userinfoUid uniqueidentifier        
)           
AS            
BEGIN         
BEGIN TRY         
        DECLARE @RowStatusUId uniqueidentifier;           
        DECLARE @RowStatusUIdDeactivate uniqueidentifier;        
        DECLARE @impactedChangeImpacts NVARCHAR(MAX);           
        DECLARE @impactedCommunications NVARCHAR(MAX);         
        DECLARE @error VARCHAR(MAX);          
        SET @RowStatusUId = '00100000-0000-0000-0000-000000000000'           
        SET @RowStatusUIdDeactivate = '00300000-0000-0000-0000-000000000000'           
         
        BEGIN TRANSACTION;          
           
           
        SET @error = dbo.fn_convert_error('422', 'Project and Stakeholder does not exists.');            
        IF NOT EXISTS(Select * from ProjectLevel04Map where ProjectUId = @projectId and Level04UId = @stakeholderId and RowStatusUId = @RowStatusUId)           
        THROW 50000,            
                @error,            
                1;        
        SET @impactedChangeImpacts = dbo.fn_deletestakeholder_impactedCIorComms(@stakeholderId, @projectId, 'change impact')            
        SET @impactedCommunications = dbo.fn_deletestakeholder_impactedCIorComms(@stakeholderId, @projectId, 'communication')            
           
        --SELECT value as ChangeImpactUId            
        --INTO #changeImpactIds           
        --FROM STRING_SPLIT(@impactedChangeImpacts, ',')            
           
        --SELECT value as CommunicationUId           
        --INTO #communicationIds           
        --FROM STRING_SPLIT(@impactedCommunications, ',')           
                   
        -- Delete Impacted Change Impacts           
        IF (Select @impactedChangeImpacts) IS NOT NULL        
        BEGIN           
        -- Select * from #changeImpactIds           
        EXEC usp_deletechangeimpact @QueryType='DELETE', @ids=@impactedChangeImpacts, @userinfoUid = @UserInfoUId           
        END           
        -- Check association of changeimpact then soft delete mappings        
             
          MERGE CILocationMap targetTable           
                USING (Select ChangeImpactUId,       
    Level04Uid,       
    Location1UId,      
    Location2Uid,       
    Location3UId       
    from dbo.fn_deletestakeholoder_impactedLocationsCI(@stakeholderId, @projectId, @RowStatusUId, @impactedChangeImpacts)      
    ) sourceTable           
                ON targetTable.ChangeImpactUID = sourceTable.ChangeImpactUId           and targetTable.Location1UId = sourceTable.Location1UId      
    and targetTable.Location2UId = sourceTable.Location2UId      
    and targetTable.Location3UId = sourceTable.Location3UId      
    and targetTable.RowStatusUId = @RowStatusUId           
            WHEN MATCHED THEN           
             UPDATE           
             SET           
                RowStatusUId = @RowStatusUIdDeactivate,           
                ModifiedOn = CURRENT_TIMESTAMP,           
                ModifiedBy = @UserInfoUId;        
         
   UPDATE CILevel04Map       
             SET           
                RowStatusUId = @RowStatusUIdDeactivate,           
                ModifiedOn = CURRENT_TIMESTAMP,      
     ModifiedBy = @UserInfoUId      
   WHERE Level04UId = @stakeholderId      
        
           
        -- Delete Impacted Communications           
        IF (@impactedCommunications) IS NOT NULL      
        BEGIN           
            -- Select * from #communicationIds           
            EXEC usp_deletecommunication @QueryType='DELETE', @ids=@impactedCommunications, @UserInfoUId=@userinfoUid           
        END           
        -- Check  association of communication  then soft delete mappings        
          MERGE CommLocationMap targetTable           
             USING (Select CommunicationUId,       
    Level04Uid,       
    Location1UId,      
    Location2Uid,       
    Location3UId        
    from dbo.fn_deletestakeholoder_impactedLocationsComm(@stakeholderId, @projectId, @RowStatusUId, @impactedCommunications)) sourceTable           
                ON targetTable.CommunicationUId = sourceTable.CommunicationUId       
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
      
    UPDATE CommLevel04Map       
             SET           
                RowStatusUId = @RowStatusUIdDeactivate,           
                ModifiedOn = CURRENT_TIMESTAMP,      
    ModifiedBy = @UserInfoUId      
   WHERE Level04UId = @stakeholderId      
               
    -- Delete Stakeholder           
           
      --Soft delete  level04level03Map           
      UPDATE Level04Level03Map           
      SET            
        RowStatusUId = @RowStatusUIdDeactivate,           
        ModifiedOn = CURRENT_TIMESTAMP,           
        ModifiedBy = @UserInfoUId            
      WHERE Level04UId = @stakeholderId           
           
      --Get ProjectLevel04MapUId for Level04           
      Select prjlevel04.ProjectLevel04MapUId           
      INTO #projectlevel04Ids           
      from ProjectLevel04Map prjlevel04           
      where level04UId = @stakeholderId           
      and ProjectUId = @projectId           
           
      --Soft delete Level04LocationHierarchyMap           
      UPDATE Level04LocationHierarchyMap           
      SET RowStatusUId = @RowStatusUIdDeactivate           
      where ProjectLevel04MapUId IN (Select ProjectLevel04MapUId from #projectlevel04Ids)           
           
      --Soft delete Level04PersonaMap           
      UPDATE Level04PersonaMap           
      SET           
        RowStatusUId = @RowStatusUIdDeactivate,           
        ModifiedOn = CURRENT_TIMESTAMP,           
        ModifiedBy = @UserInfoUId            
      where ProjectLevel04MapUId IN (Select ProjectLevel04MapUId from #projectlevel04Ids)           
           
      --Soft delete ProjectLevel04Map           
      UPDATE ProjectLevel04Map           
      SET           
        RowStatusUId = @RowStatusUIdDeactivate,           
        ModifiedOn = CURRENT_TIMESTAMP,           
        ModifiedBy = @UserInfoUId            
      where level04UId = @stakeholderId           
      and ProjectUId = @projectId           
           
      --Soft delete Level04           
      UPDATE Level04           
      SET           
        RowStatusUId = @RowStatusUIdDeactivate,           
        ModifiedOn = CURRENT_TIMESTAMP,           
        ModifiedBy = @UserInfoUId            
      where level04UId = @stakeholderId           
         
     -- SELECT TRY_CAST((            
            SELECT           
                Level04UId as  id,           
                Name as name           
            FROM Level04            
            where Level04UId = @stakeholderId            
           -- FOR JSON PATH            
        --) AS VARCHAR(MAX)) AS Output_JSON            
               
COMMIT TRANSACTION;           
           
END TRY           
BEGIN CATCH           
    -- Handle any errors that occur during the execution.                    
    -- Roll back the transaction and return an error message.                 
           
    ROLLBACK TRANSACTION;           
    SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error           
END CATCH           
END