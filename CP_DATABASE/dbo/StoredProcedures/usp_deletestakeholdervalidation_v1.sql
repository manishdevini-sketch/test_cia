/*      
Procedure:          [usp_deletestakeholdervalidation]      
Create Date:        2024-06-21     
Author:             Micah Aves     
Description:        This SP will do validation before deleting a stakeholder     
Call by:            Repo - [CP_Stakeholder]      
Affected table(s):       
Usages:              EXEC dbo.[usp_deletestakeholdervalidation]      
                        @stakeholderId = '15cc4524-c08e-44a9-94cf-997accf2a9bc',      
                        @projectId = 'fd4a2f5f-c81b-4ed4-aa4b-7d9a9dcf8a43'     
                         
     
                    EXEC dbo.[usp_deletestakeholdervalidation]      
                        @stakeholderId = '6ce4e1ab-9d23-4849-ac16-569e6a6cefc4',      
                        @projectId = 'fd4a2f5f-c81b-4ed4-aa4b-7d9a9dcf8a43'                          
             .      
****************************************************************************************************      
SUMMARY OF CHANGES      
Date(yyyy-mm-dd)    Author              Comments      
------------------- ------------------- ------------------------------------------------------------      
2024-06-21          Micah Aves          Create usp_deletestakeholdervalidation     
       
**************************************************************************************************      
*/      
CREATE PROCEDURE [dbo].[usp_deletestakeholdervalidation_v1]      
(     
     @stakeholderId uniqueidentifier,      
    @projectId uniqueidentifier      
)      
AS      
BEGIN      
  BEGIN TRY     
  DECLARE @RowStatusUId uniqueidentifier;     
  DECLARE @error VARCHAR(MAX)     
  SET @RowStatusUId = '00100000-0000-0000-0000-000000000000'     
       
  SET @error = dbo.fn_convert_error('422', 'Project and Stakeholder does not exists.');      
  IF NOT EXISTS(Select * from ProjectLevel04Map where ProjectUId = @projectId and Level04UId = @stakeholderId and RowStatusUId = @RowStatusUId)     
    THROW 50000,      
            @error,      
            1;      
  ----------------------------------Checker for Change Impacts-----------------------------------------------     
  Select cilevel04.ChangeImpactUId as id    
  INTO #changeimpactIds     
  from ProjectLevel04Map prjlevel04     
  INNER JOIN Level04 level04 ON level04.Level04UId = prjlevel04.Level04UId and level04.RowStatusUId = @RowStatusUId     
  INNER JOIN CILevel04Map cilevel04 ON cilevel04.Level04UId = level04.Level04UId and cilevel04.RowStatusUId = @RowStatusUId     
  INNER JOIN ChangeImpact ci ON ci.ChangeImpactUId = cilevel04.ChangeImpactUId and ci.RowStatusUId = @RowStatusUId     
  WHERE prjlevel04.Level04UId = @stakeholderId     
  and prjlevel04.ProjectUId = @projectId     
  and prjlevel04.RowStatusUId = @RowStatusUId     
     
  Select      
  COUNT(*) as CILevel04Count,    
  cilevel04.ChangeImpactUId,    
  ci.Title    
  INTO #ciLevel04Count     
  from CILevel04Map cilevel04     
  INNER JOIN ChangeImpact ci on ci.ChangeImpactUId = cilevel04.ChangeImpactUId and ci.RowStatusUId = @RowStatusUId    
  where cilevel04.ChangeImpactUId IN (Select id from #changeimpactIds)    
  and cilevel04.RowStatusUId = @RowStatusUId     
  GROUP BY  cilevel04.ChangeImpactUId, ci.Title    
    
  SELECT    
  ChangeImpactUId as id,    
  Title as name    
  INTO #uniqueChangeImpactIds    
  From #ciLevel04Count    
  where CILevel04Count = 1    
    
  ------------------------------------------------------------------------------------------------------------     
     
  ----------------------------------Checker for Communication-----------------------------------------------     
  Select commlevel04.CommunicationUId as id    
  INTO #communicationIds     
  from ProjectLevel04Map prjlevel04     
  INNER JOIN Level04 level04 ON level04.Level04UId = prjlevel04.Level04UId and level04.RowStatusUId = @RowStatusUId     
  INNER JOIN CommLevel04Map commlevel04 ON commlevel04.Level04UId = level04.Level04UId and commlevel04.RowStatusUId = @RowStatusUId     
  INNER JOIN Communication comm ON comm.CommunicationUId = commlevel04.CommunicationUId and comm.RowStatusUId = @RowStatusUId     
  WHERE prjlevel04.Level04UId = @stakeholderId     
  and prjlevel04.ProjectUId = @projectId     
  and prjlevel04.RowStatusUId = @RowStatusUId     
     
  Select      
  COUNT(*) as CommLevel04Count,    
  commlevel04.CommunicationUId,    
  comm.Title    
  INTO #commLevel04Count     
  from CommLevel04Map commlevel04    
  INNER JOIN Communication comm ON comm.CommunicationUId = commlevel04.CommunicationUId and comm.RowStatusUId = @RowStatusUId    
  where commlevel04.CommunicationUId IN (Select id from #communicationIds)    
  and commlevel04.RowStatusUId = @RowStatusUId     
  GROUP BY commlevel04.CommunicationUId, comm.Title     
    
  SELECT    
  CommunicationUId as id,    
  Title as name    
  INTO #uniqueCommunicationIds    
  From #commLevel04Count    
  where CommLevel04Count = 1    
    
  ------------------------------------------------------------------------------------------------------------     
  Select CASE WHEN (    
    ((Select Count(id) from #uniqueCommunicationIds) = 0 AND (select Count(id) from #uniqueChangeImpactIds) = 0)) THEN     
      'false'     
  ELSE 'true'     
  END as hasUniqueAssociation     
  INTO #uniqueAssocation     
     
  SELECT hasUniqueAssociation from #uniqueAssocation     
     
  IF ((SELECT hasUniqueAssociation from #uniqueAssocation) = 'true')      
    BEGIN     
      --SELECT TRY_CAST((SELECT id, name FROM #uniqueChangeImpactIds FOR JSON PATH) AS VARCHAR(MAX)) AS impactedChangeImpacts;  
   SELECT id, name FROM #uniqueChangeImpactIds  AS impactedChangeImpacts;  
      --SELECT TRY_CAST((SELECT id, name FROM #uniqueCommunicationIds FOR JSON PATH) AS VARCHAR(MAX)) AS impactedCommunications;  
   SELECT id, name FROM #uniqueCommunicationIds AS impactedCommunications;  
     -- SELECT TRY_CAST((     
      Select level04.Level04UId as id, level04.Name as name     
      from ProjectLevel04Map prjlevel04     
      INNER JOIN Level04 level04 ON level04.Level04UId = prjlevel04.Level04UId and level04.RowStatusUId = @RowStatusUId     
      WHERE prjlevel04.Level04UId <> @stakeholderId     
      and prjlevel04.ProjectUId = @projectId AND prjlevel04.RowStatusUId = @RowStatusUId   
   --FOR JSON PATH) AS VARCHAR(MAX))   
   --AS stakeholders;        
    END     
     
END TRY             
 BEGIN CATCH     
   SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error      
    END CATCH       
END