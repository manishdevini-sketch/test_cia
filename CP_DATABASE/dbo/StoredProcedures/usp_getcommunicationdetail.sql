/*        
Procedure:          [usp_getcommunicationdetail]        
Create Date:        2024-05-06        
Author:             Ramesh BG        
Description:        Created SP for getting the data for individual Communication            
Call by:            Repo - [CP_Communication]                  
Affected table(s):             
                       
Parameter(s):       @communicationId          
Usage1(Error):      EXEC [usp_getcommunicationdetail] @communicationId=null, @clientUId = null      
Usage2(Error):      EXEC [usp_getcommunicationdetail] @communicationId='1314FF79-0BFE-4E3C-908D-0072DC917BA8', @clientUId = '0259691A-E2D1-452C-AEC4-30E01400FE7A'      
Usage3(Valid):      EXEC [usp_getcommunicationdetail] @communicationId='87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0', @clientUId = 'D22C5110-198C-4B53-B700-94507DD5F401'      
Usage4(Valid):      EXEC [usp_getcommunicationdetail] @communicationId='D16453A4-1AF8-4045-89AD-0F1ED5CF0E39', @clientUId = 'C1167835-FC4B-4ACA-9D1E-ADC43870D5FC'    
        
*************************************************************************************************************        
         SUMMARY OF CHANGES        
*************************************************************************************************************        
Date(yyyy-mm-dd)  Author              Comments        
------------------- ------------------- ---------------------------------------------------------------------        
2024-05-06    Ramesh BG   US-14256 Created SP for getting the data for Communication by Id       
2024-05-13    Ramesh BG   Defect-15594 Added ProjectUId check for persona      
2024-05-24    Ramesh BG   US-16181 key consistancy     
2024-10-21    Ramesh BG   Defect-26445 made level04 query Level04PersonaMap as LEFT JOIN as persona is optional field    
2025-02-13    EKANSH J    TASK-32635 Modified Try cast to retrieve data in Tabular FORM   
2025-03-27    Sinchana MS Changed Location tables to new denormalized table
*************************************************************************************************************        
*/      
CREATE PROCEDURE [dbo].[usp_getcommunicationdetail] (      
@communicationId UNIQUEIDENTIFIER,      
@clientUId uniqueidentifier            
)      
AS      
BEGIN      
 BEGIN TRY            
  BEGIN TRANSACTION;      
      
  DECLARE @clientid UNIQUEIDENTIFIER      
  DECLARE @activeStatus VARCHAR(MAX)      
      
  SET @activeStatus = '00100000-0000-0000-0000-000000000000'      
  SET @clientid = (      
    SELECT clientUID      
    FROM Program pgm      
    INNER JOIN Project prj ON pgm.ProgramUId = prj.ProgramUId      
    INNER JOIN Communication comm ON Prj.ProjectUId = comm.ProjectUId      
    WHERE comm.CommunicationUId = @communicationId      
     AND prj.RowstatusUId = @activeStatus      
     AND pgm.RowStatusUId = @activeStatus      
     AND comm.RowStatusUId = @activeStatus      
    )          
  DECLARE @error VARCHAR(MAX)    
  SET @error = dbo.fn_convert_error('403','Forbidden')    
  IF((@clientUId <> @clientid) OR (@clientid IS NULL OR @clientUId IS NULL))    
  BEGIN         
  THROW 50000, @error, 1;    
  END ;           
  SELECT comm.CommunicationUId AS id,      
   'CO-' + CONCAT (      
    REPLICATE('0', 4 - LEN(comm.CommunicationId)),      
    comm.CommunicationId      
    ) AS communicationId,      
   comm.title,      
   comm.description,      
   comm.status,      
   comm.startDate,      
   comm.endDate,      
   comm.priority,      
   comm.frequency,      
   comm.owner,      
   comm.approver,      
   comm.sender,      
   comm.legalContact,      
   comm.internalOrExternal,      
   comm.contentSources,      
   comm.engagementLevel,      
   mli.Name AS channel,      
   '[' + STRING_AGG('"' + CONVERT(VARCHAR(MAX), mlc.Name) + '"', ',') + ']' AS content      
  FROM Communication comm                
  INNER JOIN MasterListItem mli ON mli.MasterListItemUId = comm.ChannelUId      
   AND mli.RowStatusUId = @activeStatus              
  INNER JOIN CommContentTypeMap cctm ON cctm.CommunicationUId = comm.CommunicationUId      
   AND cctm.RowStatusUId = @activeStatus      
  INNER JOIN MasterListItem mlc ON mlc.MasterListItemUId = cctm.ContentTypeUId      
   AND mlc.RowStatusUId = @activeStatus           
  WHERE comm.CommunicationUId = @communicationId      
   AND comm.RowStatusUId = @activeStatus           
  GROUP BY comm.CommunicationUId,      
   comm.CommunicationId,      
   comm.Title,      
   comm.Description,      
   comm.STATUS,      
   comm.StartDate,      
   comm.EndDate,      
   comm.Priority,      
   comm.Frequency,      
   comm.OWNER,      
   comm.Approver,      
   comm.Sender,      
   comm.LegalContact,      
   comm.InternalOrExternal,      
   comm.ContentSources,      
   comm.EngagementLevel,      
   mli.Name;         
     SELECT personas.shg AS id,      
      JSON_QUERY('[' + STRING_AGG('"' + CONVERT(NVARCHAR(MAX), id) + '"', ',') + ']') AS personaIds      
     FROM (      
      SELECT DISTINCT lpm.Level04PersonaMapUId AS id,      
       l4.Level04UId AS shg      
      FROM Communication comm      
      JOIN CommLevel04Map clm ON clm.CommunicationUId = comm.CommunicationUId      
       AND clm.RowStatusUId = @activeStatus      
      JOIN Level04 l4 ON l4.Level04UId = clm.Level04UId      
       AND l4.RowStatusUId = @activeStatus      
      JOIN ProjectLevel04Map plm ON plm.Level04UId = l4.Level04UId      
       AND plm.ProjectUId = comm.ProjectUId      
       AND plm.RowStatusUId = @activeStatus      
      LEFT JOIN Level04PersonaMap lpm ON lpm.ProjectLevel04MapUId = plm.ProjectLevel04MapUId      
       AND lpm.RowStatusUId = @activeStatus      
      WHERE comm.CommunicationUId = @communicationId      
       AND comm.RowStatusUId = @activeStatus     
      ) AS personas      
     GROUP BY personas.shg          
  SELECT '[' + STRING_AGG('"' + CONVERT(VARCHAR(MAX), cwm.WorkstreamUId) + '"', ',') + ']' AS workstreamIds      
  FROM CommWorkstreamMap cwm      
  INNER JOIN projectworkstreammap pwm ON pwm.ProjectWorkStreamMapUId = cwm.WorkstreamUId      
   AND pwm.RowStatusUId = @activeStatus      
  WHERE cwm.CommunicationUId = @communicationId      
   AND cwm.RowStatusUId = @activeStatus;                    
  SELECT '[' + STRING_AGG('"' + CONVERT(VARCHAR(MAX), commlm.ClientLanguageMapUId) + '"', ',') + ']' AS languageIds     
  FROM CommLanguageMap commlm      
  INNER JOIN clientLanguageMap clientlm ON clientlm.ClientLanguageMapUId = commlm.ClientLanguageMapUId      
   AND clientlm.RowStatusUId = @activeStatus      
  WHERE commlm.CommunicationUId = @communicationId      
   AND commlm.RowStatusUId = @activeStatus;            
  SELECT '[' + STRING_AGG('"' + CONVERT(VARCHAR(MAX), locaton1uid) + '"', ',') + ']' AS location1Ids      
  FROM (      
   SELECT DISTINCT l1.LocationUId AS locaton1uid      
   FROM CommLocationMap clm      
   INNER JOIN LocationHierarchy  l1 ON l1.LocationUId = clm.Location1UId  and l1.level=1    
    AND l1.ClientUId = @clientid      
   WHERE clm.CommunicationUId = @communicationId      
    AND l1.RowStatusUId = @activeStatus      
    AND clm.RowStatusUId = @activeStatus      
   ) AS Locations1Ids             
  SELECT '[' + STRING_AGG('"' + CONVERT(VARCHAR(MAX), locaton2uid) + '"', ',') + ']' AS location2Ids      
  FROM (      
     SELECT DISTINCT l2.LocationUId AS locaton2uid      
   FROM CommLocationMap clm      
   INNER JOIN LocationHierarchy l1  ON  l1.LocationUId = clm.Location1UId And l1.level=1   
join LocationHierarchy l2 on  l1.ClientUId=l2.ClientUId AND l1.LocationUId=l2.ParentId  and l2.level=2 
   WHERE clm.CommunicationUId = @communicationId      
    AND l2.RowStatusUId = @activeStatus    
    AND clm.RowStatusUId = @activeStatus      
   ) AS Locations2Ids             
  SELECT '[' + STRING_AGG('"' + CONVERT(VARCHAR(MAX), locaton3uid) + '"', ',') + ']' AS location3Ids      
  FROM (      
          SELECT DISTINCT l3.LocationUId AS locaton3uid        
   FROM CommLocationMap clm        
   INNER JOIN LocationHierarchy l3 ON l3.LocationUId = clm.Location3UId   and l3.level=3 
inner join LocationHierarchy l2 on  l2.LocationUId=l3.ParentId  and l2.ClientUId=l3.ClientUId  and l2.level=2   
inner join LocationHierarchy l1 on  l1.LocationUId=l2.ParentId and l1.ClientUId=l2.ClientUId and l1.level=1
    AND l1.ClientUId = @clientid        
   WHERE clm.CommunicationUId = @communicationId        
    AND l1.RowStatusUId = @activeStatus
    AND clm.RowStatusUId = @activeStatus  
   ) AS Locations3Ids            
  SELECT  '[' + STRING_AGG('"' + CONVERT(VARCHAR(MAX), ci.ChangeImpactUId) + '"', ',') + ']'  AS changeImpactIds          
  FROM ChangeImpact ci          
  INNER JOIN CommCIMap ccim ON ccim.ChangeImpactUId = ci.ChangeImpactUId          
  AND ccim.RowStatusUId = @activeStatus          
  WHERE ccim.CommunicationUId = @communicationId          
  AND ci.RowStatusUId = @activeStatus              
  COMMIT TRANSACTION;      
 END TRY           
 BEGIN CATCH      
  ROLLBACK TRANSACTION;      
  SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error      
 END CATCH;      
END;





