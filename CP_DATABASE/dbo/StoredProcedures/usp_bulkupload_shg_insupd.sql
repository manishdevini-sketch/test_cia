/**                            
-- =============================================                            
Procedure:          [usp_bulkupload_shg_insupd]                            
Create Date:        2025-04-01                            
Author:             Sasikala Rudra                          
Affected Table :    Level04,Level04PersonaMap,Level04LocationMap,Level04Level03Map,ProjectLevel04Map                          
Description:        This SP will bulk INSERT/update Level04 data                           
Call by:            Repo - [CP_Stakeholder]                            
-- =============================================                            
                            
Usage :                          
EXEC usp_bulkupload_shg_insupd  
 @JsonCsvData='[{"Level04UId":null,"Name":"Newsuccess12221","Level03":"Change Management Office" ,"Personas":"","GroupDesc":"tetetdvev","MotivationsDesc":"Motivations or Value Drivers","ConcernsDesc":"s", "EstimateNoOfEmployees":"[2001-5000]", "InfluenceL
evel":"Medium","Involvement":"High", "ShgLoc":["A94F999C-6982-423F-86FE-00004DE8CD44", "B24F999C-6982-423F-86FE-00004DE8CD44", "C34F999C-6982-423F-86FE-00004DE8CD44"]} ]',  @projectUId='3415BB37-867A-4E7B-9C48-8C5A06C70768',  @UserInfoUId='C1EC855E-1DEB-4
C1D-8BF8-E9911A2C6CB6',  @FileName='Communications_Balanced Bite_06-Jan-2025_22-41-48.csv',  @FileProcessingDetailId='69268846-10D7-4A2F-B5BF-003115852512'                     
*/                          
                          
CREATE PROCEDURE usp_bulkupload_shg_insupd                                  
(                                    
    @JsonCsvData NVARCHAR(MAX),                                    
    @UserInfoUId uniqueidentifier,                                    
    @ProjectUId uniqueidentifier,                                    
    @FileName NVARCHAR(256),                                    
    @FileProcessingDetailId uniqueidentifier                            
)                                    
AS                                    
BEGIN                                    
    BEGIN TRY                         
              DECLARE @Active VARCHAR(36) = '00100000-0000-0000-0000-000000000000'                      
              DECLARE @InActive VARCHAR(36) = '00200000-0000-0000-0000-000000000000'                      
                                                                     
        BEGIN TRANSACTION;                                    
        BEGIN                                    
                        
            DECLARE @error VARCHAR(MAX)                                    
            declare @clientid uniqueidentifier                         
   Declare @delimiter nvarchar(1)='|';                        
            set @clientid =                                    
            (                                    
                select clientUID                                    
from Program P                                    
                    inner join Project PR                                    
                        on P.ProgramUId = PR.ProgramUId                                    
                           and PR.ProjectUID = @ProjectUId                                    
         and PR.Rowstatusuid = @Active                                    
 WHERE P.Rowstatusuid = @Active                                    
            )                                    
                                                             
            DECLARE @SHG [dbo].[Level04Temp]                       
             INSERT into @SHG                                    
            SELECT j.Level04UId,                             
                   j.Name,                                    
                   j.EstimateNoOfEmployees,                                    
                   j.InfluenceLevel,                                    
          j.Involvement,                                    
                   j.GroupDesc,          
                   j.MotivationsDesc,                                    
                   j.ConcernsDesc,        
                   j.Location1 as Location1 ,              
                   CASE WHEN j.Location2 is null or j.Location2 = '' THEN null                                          
                   ELSE j.Location2 END AS Location2,            
                   CASE WHEN j.Location3 is null or j.Location3 = '' THEN null                                          
                   ELSE j.Location3 END AS Location3,                
                   j.ShgLoc,                  
                   j.Level03,                                    
                   j.Personas,                                    
                   null as ProjectLevel04MapUId,                                    
                   @ProjectUId                                    
            FROM                                    
                OPENJSON(@JsonCsvData)                                    
                WITH                                    
                (                                    
                    Level04UId UNIQUEIDENTIFIER '$.Level04UId',                                    
                    Name NVARCHAR(MAX) '$.Name',                                    
                    EstimateNoOfEmployees NVARCHAR(50) '$.EstimateNoOfEmployees',                                    
                    InfluenceLevel NVARCHAR(50) '$.InfluenceLevel',                                    
                    Involvement NVARCHAR(50) '$.Involvement',                                    
                    GroupDesc NVARCHAR(MAX) '$.GroupDesc',                                    
                    MotivationsDesc NVARCHAR(MAX) '$.MotivationsDesc',                                    
                    ConcernsDesc NVARCHAR(MAX) '$.ConcernsDesc',                                    
                    Location1 NVARCHAR(MAX) '$.Location1',         
                    Location2 NVARCHAR(MAX) '$.Location2',                
                    Location3 NVARCHAR(MAX) '$.Location3',                        
                    ShgLoc NVARCHAR(MAX) '$.ShgLoc',                  
                    Level03 NVARCHAR(MAX) '$.Level03',                     
                    Personas NVARCHAR(MAX) '$.Personas'                                    
                ) As j                                
                                    
                                    
            select *                                    
            into #CreateOrUpdate                                    
            from @SHG                                 
      
   -----------------------SHG 1 colu                      
      
      DECLARE @ShgLocJSON TABLE (                  
    Level04UId UNIQUEIDENTIFIER,                  
    Name NVARCHAR(MAX),                  
    ShgLocJson NVARCHAR(MAX)                  
);       
INSERT INTO @ShgLocJSON (Level04UId, Name, ShgLocJson)                  
SELECT Level04UId, Name, ShgLoc                  
FROM @SHG;                  
                  
DECLARE @StakeholderLocations TABLE (  
    ProjectLevel04MapUId UNIQUEIDENTIFIER NULL,  
    LocationId UNIQUEIDENTIFIER,                      
    Level04UId UNIQUEIDENTIFIER,                                
    Name NVARCHAR(MAX)                                
);                                    
         
INSERT INTO @StakeholderLocations (ProjectLevel04MapUId,Level04UId, Name, LocationId)            
SELECT   
    null,  
    s.Level04UId,            
    s.Name,  
 lh.LocationUId 
FROM @ShgLocJSON s            
CROSS APPLY OPENJSON(s.ShgLocJson, '$.SHGLocjson') AS loc join LocationHierarchy lh on loc.value = lh.LocationId            
                 
            --------------------------------------------------------------------------------------------------------                                                                          
            --INSERT / update Name in Level04 Table                                                                       
            --------------------------------------------------------------------------------------------------------                                                              
            MERGE Level04 AS target                                    
            USING                                    
            (SELECT Level04UId, Name FROM @SHG) t                      
            ON target.Level04UId = t.Level04UId                                    
         WHEN MATCHED and target.RowStatusUId = @Active THEN                                    
                UPDATE SET target.Name = t.Name,                                    
                           target.ModifiedOn = CURRENT_TIMESTAMP,                                    
                           target.ModifiedBy = @UserInfoUId                                    
            WHEN NOT MATCHED THEN                                    
                INSERT                                    
                ( Name,                                    
                CreatedBy,                                    
                ModifiedBy                                    
                )                                    
                VALUES                                    
                (t.Name, @UserInfoUId, @UserInfoUId) ;                                    
                                    
                                    
            --------------------------------------------------------------------------------------------------------                                                                          
            --UPDATING Level04UId in @SHG  (Temp Table)                                                                         
            --------------------------------------------------------------------------------------------------------                                
   UPDATE t                                    
            SET t.Level04UId =                                    
                (                                    
                    SELECT TOP 1                                    
                        c.Level04UId                                    
                    FROM Level04 c                                    
                    WHERE c.Name = t.Name                                    
                          and c.RowStatusUId = @Active                                    
                          -- the sg has no projects                                    
                          AND (                                    
                              (                                    
                                  select count(*)                                    
                                  from ProjectLevel04Map                                    
                                  where ProjectLevel04Map.Level04UId = c.Level04UId                           
                              )   = 0                                    
                              OR                                    
                                  -- the sg is only linked to my project                                    
                                  (                                    
                                  (                                    
                                      select count(*)                     
                                      from ProjectLevel04Map                                    
                                      where ProjectLevel04Map.Level04UId = c.Level04UId                                    
                                            AND ProjectLevel04Map.ProjectUId = @ProjectUId                          
                                  )   > 0                            
                                  AND                          
             (                                    
                                      select count(*)                                    
                                      from ProjectLevel04Map                                    
                                      where ProjectLevel04Map.Level04UId = c.Level04UId                
                   AND ProjectLevel04Map.ProjectUId != @ProjectUId                         
                            )   = 0                                    
                                  )                                    
                              )                                    
                    ORDER BY c.Level04Id DESC                                    
                )                                    
            FROM @SHG t                                    
            WHERE t.Level04UId is null                 
                                    
                                    
            --------------------------------------------------------------------------------------------------------                                                                          
            --INSERT / update Level04 data in ProjectLevel04Map Table                                                                       
            --------------------------------------------------------------------------------------------------------                                                              
            MERGE ProjectLevel04Map AS target                                    
         USING                 
            (                                    
                SELECT ProjectUId,                                    
                       Level04UId,                                    
                       EstimateNoOfEmployees,                                    
                       InfluenceLevel,                                    
                       Involvement,                                    
                       GroupDesc,                                    
                       MotivationsDesc,                                    
        ConcernsDesc                            
                FROM @SHG                                    
            ) t                                    
            ON target.Level04UId = t.Level04UId                                    
               and target.ProjectUId = t.ProjectUId                                    
            WHEN MATCHED and target.RowStatusUId = @Active THEN                                    
                UPDATE SET target.EstimateNoOfEmployees = t.EstimateNoOfEmployees,                                    
                           target.InfluenceLevel = CASE t.InfluenceLevel                                    
                                                       WHEN 'Low' THEN                                    
                                                           1                                    
                                                       WHEN 'Medium' THEN                                    
                                                           2                                    
                                                       WHEN 'High' THEN                                    
                                                           3                                    
           END,                                    
                           target.Involvement = CASE t.Involvement                                    
                                                    WHEN 'TBD' THEN                                    
                                                        0                                    
                                                    WHEN 'Low' THEN                                    
                     1   
                                                    WHEN 'Medium' THEN                                    
                                                        2                                    
                                                    WHEN 'High' THEN                                    
                                                        3                                    
                                                END,                                    
  target.GroupDescription = t.GroupDesc,                                    
                           target.MotivationsDesc = t.MotivationsDesc,                                    
                           target.ConcernsDesc = t.ConcernsDesc,                                    
                           target.ModifiedOn = CURRENT_TIMESTAMP,                                    
                           target.ModifiedBy = @UserInfoUId                                    
            WHEN NOT MATCHED THEN                                    
                INSERT                                    
 (                                    
                    ProjectUId,                                    
                    Level04UId,                             
                    GroupDescription,                                    
                    MotivationsDesc,                                 
                    ConcernsDesc,                                    
                    EstimateNoOfEmployees,                                    
                    InfluenceLevel,                                    
                    Involvement,                                    
                    CreatedBy,                                    
                    ModifiedBy                                    
                )                                    
                VALUES                                    
                (   t.ProjectUId,                                    
                    t.Level04UId,                                    
           t.GroupDesc,                                    
                    t.MotivationsDesc,                                    
                    t.ConcernsDesc,                                    
                    t.EstimateNoOfEmployees,                                
                    CASE                                    
                        WHEN t.InfluenceLevel = 'Low' THEN                                    
            1                                    
                        WHEN t.InfluenceLevel = 'Medium' THEN                                    
                            2                                    
                        WHEN t.InfluenceLevel = 'High' THEN                                    
                            3                                    
             END,                                    
                    CASE                                    
                      WHEN t.Involvement = 'TBD' THEN                                    
                            0                                    
                        WHEN t.Involvement = 'Low' THEN                                    
                            1                                    
                        WHEN t.Involvement = 'Medium' THEN                                    
                            2                                    
                        WHEN t.Involvement = 'High' THEN                                    
                            3                                    
                    END,                                    
                    @UserInfoUId,                                    
                    @UserInfoUId                                    
                );                                   
                                  
                                    
            --------------------------------------------------------------------------------------------------------                                                                          
            --UPDATING ProjectLevel04UId in @SHG  (Temp Table)                                                                         
            --------------------------------------------------------------------------------------------------------                                                              
            UPDATE @SHG                                    
            SET t.ProjectLevel04MapUId = c.ProjectLevel04MapUId                                    
        FROM @SHG t                                    
                JOIN ProjectLevel04Map c                                    
                    ON c.ProjectUId = t.ProjectUId                                    
                       AND c.Level04UId = t.Level04UId;  
  
   UPDATE @StakeholderLocations                                    
            SET t.ProjectLevel04MapUId = c.ProjectLevel04MapUId                                    
        FROM @StakeholderLocations t join level04 l4 on l4.name=t.name and l4.RowStatusUId=@Active                                   
                JOIN ProjectLevel04Map c                                    
                    ON c.ProjectUId = @ProjectUId                            
                       AND c.Level04UId = l4.Level04UId and c.RowStatusUId=@Active  
            -----------------------------------------                                                              
            --Level04LocationMap Soft Delete                                      
            -----------------------------------------                                                              
            UPDATE Level04LocationHierarchyMap                                    
            SET RowStatusUId = @InActive,                                    
                ModifiedOn = GETDATE(),                                    
   ModifiedBy = @UserInfoUId                                    
            FROM Level04LocationHierarchyMap l4lm                                    
                INNER JOIN @SHG t1                                    
                    ON l4lm.ProjectLevel04MapUId = t1.ProjectLevel04MapUId                                    
            where l4lm.RowStatusUid = @Active; 
            --------------------------------------------------------                                                              
            --MAPPING Level04LocationMap TABLE INSERT BEGIN                                                                          
            --------------------------------------------------------                                                              
                  
          INSERT INTO Level04LocationHierarchyMap                                  
            (                  
                ProjectLevel04MapUId,                         
                LocationUId,                
                CreatedBy,                                    
                ModifiedBy                                    
            )                          
                                    
  SELECT ProjectLevel04MapUId, 
         LocationID,                  
         @UserInfoUId,                                    
         @UserInfoUId                                    
         FROM  @StakeholderLocations SHL   
        --------------------------------------------------------------------------------------------------------                                                                          
            --Level04Level03Map TABLE Soft Delete & INSERT BEGIN                                                                    
            ----------------------------------------------------------------------------------------------------------                                                            
            SELECT Level04UId,                                    
                   value                                    
            into #subBusinessAreas                                    
            FROM @SHG                                    
                CROSS APPLY STRING_SPLIT(Level03, @delimiter);  
            -----------------------------------------                                                              
            --Level04Level03Map Soft Delete                                                              
            -----------------------------------------                                                              
                                                       
             UPDATE  Level04Level03Map                               
            SET RowStatusUId = @InActive,                                    
                ModifiedOn = GETDATE(),                                    
       ModifiedBy = @UserInfoUId                                    
            FROM Level04Level03Map l4l3m                               
                INNER JOIN @SHG t1                                    
                    ON l4l3m.Level04UId = t1.Level04UId                                    
            where l4l3m.RowStatusUid = @Active;                                                       
            --------------------------------------------------------                                                
            --MAPPING Level04Level03Map TABLE INSERT BEGIN                                                                          
            --------------------------------------------------------                       
                                                             
            INSERT INTO   Level04Level03Map                                    
            (                                    
                Level04UId,                                    
               Level03UId,     
                CreatedBy,                                    
                ModifiedBy                                    
    )               
   SELECT sba.Level04UId,   
                   CASE WHEN LLH3.Level=3 then LLH3.LevelUId end as Level03UId,                      
                   @UserInfoUId,                                    
                   @UserInfoUId                                    
            FROM #subBusinessAreas sba                    
   INNER JOIN LevelHierarchy LLH3 ON sba.value = LLH3.Name     AND (LLH3.LEVEL=3) AND LLH3.RowStatusUId = @Active                 
   INNER JOIN LevelHierarchy LLH2 ON LLH2.LevelUId  = LLH3.ParentID   AND (LLH2.LEVEL=2) AND LLH2.RowStatusUId = @Active 
   and LLH2.ClientUId = @clientid                  
   INNER JOIN LevelHierarchy LLH1 ON LLH1.LevelUId  = LLH2.ParentID AND LLH3.RowStatusUId = @Active 
   and LLH1.ClientUId = @clientid                 
   AND LLH3.ClientUId = @clientid                   
                  
                         
                          
            --------------------------------------------------------------------------------------------------------                                                                      
            --Level04PersonaMap TABLE Soft Delete & INSERT BEGIN                                                                             
 --------------------------------------------------------------------------------------------------------                                          
            SELECT ProjectLevel04MapUId,                                    
                   value                                    
            into #persona                                    
FROM @SHG                                    
                CROSS APPLY STRING_SPLIT(Personas, @delimiter);                                    
                                    
            -----------------------------------------                                                              
            --Level04PersonaMap Soft Delete                                                              
            -----------------------------------------                                                              
            UPDATE Level04PersonaMap                                    
            SET RowStatusUId = @InActive,                                    
                ModifiedOn = GETDATE(),                                    
                ModifiedBy = @UserInfoUId                                    
            FROM Level04PersonaMap l4persona                                    
                INNER JOIN @SHG t1                                    
                    ON l4persona.ProjectLevel04MapUId = t1.ProjectLevel04MapUId                                    
            where l4persona.RowStatusUid = @Active;                                    
                                    
            --------------------------------------------------------                                                              
            --MAPPING Level04Level03Map TABLE INSERT BEGIN                                                                          
            --------------------------------------------------------                                                                              
            INSERT INTO Level04PersonaMap                                    
            (                                    
                PersonaName,                     
                ProjectLevel04MapUId,                                    
                CreatedBy,                                    
                ModifiedBy                                  )                                    
            SELECT value,                                    
                   ProjectLevel04MapUId,                                    
                   @UserInfoUId,                                                   
                   @UserInfoUId                                    
            FROM #persona                                    
            WHERE value <> '';                                    
                                    
                     
            INSERT INTO BulkHistory                        
            (                                    
                ClientUId,                                    
                ProgramUId,                                    
                ProjectUId,                                    
                FileName,                                    
                Type,                                    
                TransactionType,                                    
                RecordsCount,                                    
                Status,                                    
                CreatedBy                                    
            )                                    
            SELECT pr.ClientUId,                                    
                   Pr.ProgramUId,                                    
                   projectUId = @ProjectUId,                                    
                   FileName = @FileName,                                    
                   Type = 'Stakeholder',                                    
                   TransactionType = 'Upload',                                    
                   RecordsCount = (select count(*) from @SHG),                                    
            Status = 'SUCCESS',                                    
                   CreatedBy = @UserInfoUId                                    
               From Project P                                    
                LEFT JOIN Program Pr                                    
                    on Pr.ProgramUId = P.ProgramUId                                    
                       and Pr.RowStatusUId = @Active                                    
            WHERE P.ProjectUId = @ProjectUId                                    
                  and P.RowStatusUId = @Active                                    
            ----End inserting the data in history table------                               
                               
   update FileProcessingDetail                 
   SET SuccessRecordsCount =(select count(*) from @SHG),                            
   ModifiedOn = Getdate()                            
   where FileProcessingDetailUId = @FileProcessingDetailId  
                                    
            DECLARE @DuplicatedNames NVARCHAR(MAX)                                    
                =   (                                    
                        SELECT STRING_AGG(duplicates.Name, '| ')                                    
                        FROM                                    
                        (                                    
                            SELECT Level04.Name                                    
                            FROM @SHG uploadData                                    
                                INNER JOIN Level04                                    
                                    ON Level04.Name = uploadData.Name                                    
                                       AND Level04.RowStatusUId = @Active                                    
                                INNER JOIN ProjectLevel04Map                                    
                                    ON ProjectLevel04Map.Level04UId = Level04.Level04UId                                    
                      AND ProjectLevel04Map.RowStatusUId = @Active                                    
                          WHERE ProjectLevel04Map.ProjectUId = @ProjectUId                                    
                            GROUP BY Level04.Name                                    
                            HAVING COUNT(*) > 1                                    
                ) duplicates                                    
                    );                                    
       DECLARE @DuplicateErrorMessage NVARCHAR(MAX)                                    
                = 'Duplicated records detected for the following stakeholder groups: ' + @DuplicatedNames;                                    
            SET @error = dbo.fn_convert_error('422', @DuplicateErrorMessage)                                    
          IF EXISTS                                    
            (                                    
                SELECT 1                                    
                FROM @SHG uploadData                                    
                    INNER JOIN Level04                                    
                        ON Level04.Name = uploadData.Name                                    
                           AND Level04.RowStatusUId = @Active                                    
                    INNER JOIN ProjectLevel04Map                                    
                        ON ProjectLevel04Map.Level04UId = Level04.Level04UId                                    
                           AND ProjectLevel04Map.RowStatusUId = @Active                                    
                WHERE ProjectLevel04Map.ProjectUId = @ProjectUId                                    
                GROUP BY Level04.Name                                    
                HAVING COUNT(*) > 1                                    
            )                                    
                THROW 50000, @error, 1                        
            --------------------------------------------------------                                                              
            --IF Level04UId is NULL for new records first output will come                                                                           
            --------------------------------------------------------                     
                                  
                       SELECT 'Success!' AS OutputMessage, 1 AS OutputCode                      
                                  
                       select Name as stakeholderGroupName,                                    
                              Level04UId as stakeholderUuid,      
         'True' as IsCreate      
                       from Level04                                    
                       where NAME in (                                    
                                         select distinct Name from #CreateOrUpdate where Level04UId is NULL                                    
                )                                    
            --------------------------------------------------------                                                              
            --IF Level04UId is Present for existing records below output will come                                                                           
            --------------------------------------------------------          
                       select Name as stakeholderGroupName,                                    
                              Level04UId as stakeholderUuid,      
         'False' as IsCreate      
                       from Level04                                    
                       where Level04UId in (                                    
                                               select distinct                                    
                                                   Level04UId                                    
                                               from #CreateOrUpdate                                    
where Level04UId is NOT NULL                                    
                                           )                          
                                  
                                    
                                                                      
            commit TRANSACTION                                    
        END                                    
                                    
    END TRY                                    
    BEGIN CATCH                                    
                                                 
        PRINT 'ROLLBACK'                                    
        ROLLBACK TRANSACTION                                    
        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error                                    
    END CATCH                                    
END
