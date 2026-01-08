  
  
  
/*      
Procedure:          [usp_get_project_risk_score]      
Author:             Vijayvardhan Reddy      
Description:        This SP will return ClientUId, ProgramUId from program table and       
     ProjectUId from project table based on thier accessibility      
Call by:            Repo - [CP_Admin]       
Used By:            programs get API in Admin repo.      
Usage:              EXEC dbo.[usp_get_project_risk_score] @programUId=N'895D390A-0478-4529-A997-3104AA425848', @restrictedUserUid=N'F4506992-07AD-4C9B-97A2-C2C3F73768F5'                             
*/  
  
CREATE PROCEDURE [dbo].[usp_get_project_risk_score]  
    @programUId UNIQUEIDENTIFIER,  
    @restrictedUserUid UNIQUEIDENTIFIER = NULL  
AS  
BEGIN  
    SET NOCOUNT ON;  
  
    BEGIN TRY  
 BEGIN TRANSACTION;  
  DECLARE @activeRecord NVARCHAR(MAX)='00100000-0000-0000-0000-000000000000'  
  
  DECLARE @projectsWithAccess TABLE (id UNIQUEIDENTIFIER);  
  
        IF @restrictedUserUid IS NOT NULL  
        BEGIN  
            INSERT INTO @projectsWithAccess  
            SELECT a.id  
            FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUid) AS a  
        END  
  
  CREATE TABLE #clientProgramProjectData (  
   ClientUId UNIQUEIDENTIFIER,  
   ProgramUId UNIQUEIDENTIFIER,  
   ProjectUId UNIQUEIDENTIFIER,  
   [Name] NVARCHAR(MAX),  
   ProjectDescription NVARCHAR(MAX),  
   ModifiedOn DATETIME,  
   CreatedOn DATETIME,  
   TotalCiCount INT,     
   Draft INT,  
   BusinessRiskScore FLOAT,  
   PercentageOfCi FLOAT,  
   PercentageOfUnmutigated FLOAT,  
   AveragePerceptionOfCi FLOAT,  
   RiskScore FLOAT,  
   RiskLevel NVARCHAR(255),  
   ProgramStatus NVARCHAR(255),  
   ProjectStatus NVARCHAR(255),  
   CiCount INT,  
   PercentCompleted FLOAT     
  );  
  
  CREATE NONCLUSTERED INDEX IX_clientProgramProjectData   
  ON #clientProgramProjectData (ProgramStatus, ProjectStatus, CiCount);  
    
  INSERT INTO #clientProgramProjectData   
        SELECT prog.ClientUId,  
               prog.ProgramUId,  
               proj.ProjectUId,  
               proj.[Name],  
               proj.ProjectDescription,  
               proj.ModifiedOn,  
               proj.CreatedOn,  
      TotalCiCount = NULL,  
      Draft = 0,  
      BusinessRiskScore = NULL,  
      PercentageOfCi = NULL,  
      PercentageOfUnmutigated = NULL,  
      AveragePerceptionOfCi = NULL,  
      RiskScore = 0,  
      RiskLevel = NULL,  
      programStatus = prog.[Status],  
               projectStatus = ISNULL(projOD.CompletionStatus, proj.[Status]),  
               ciCount = COUNT(ci.ChangeImpactUId),  
      percentCompleted =  
       CASE                     
        WHEN  proj.[Status] = 'Draft' THEN 0  
        ELSE  projOD.CompletionPercentage  
       END    
        FROM Program prog  
            LEFT JOIN Project proj  
                ON proj.ProgramUId = prog.ProgramUId  
                   AND proj.RowStatusUId = @activeRecord  
            LEFT JOIN ProjectOverviewDetails projOD  
                ON projOD.ProjectUId = proj.ProjectUId  
                   AND projOD.RowStatusUId = @activeRecord  
            LEFT JOIN ChangeImpact ci  
                ON ci.ProjectUId = proj.ProjectUId  
                   AND ci.RowStatusUId = @activeRecord  
        WHERE prog.RowStatusUId = @activeRecord  
              AND (  
                      @restrictedUserUid IS NULL  
                      OR (  
                             @restrictedUserUid IS NOT NULL  
                             AND proj.ProjectUId IN (  
                                                        SELECT id FROM @projectsWithAccess  
                                                    )  
                         )  
                  )  
              AND proj.ProgramUId = @programUId  
        GROUP BY prog.ClientUId,  
                 prog.ProgramUId,  
                 proj.ProjectUId,  
                 proj.[Name],  
                 proj.ProjectDescription,  
                 proj.ModifiedOn,  
                 proj.CreatedOn,  
                 projOD.completionpercentage,                   projOD.CompletionStatus,  
                 prog.[Status],  
                 proj.[Status]  
    
    
  UPDATE #clientProgramProjectData  
  SET Draft = 1  
  WHERE projectStatus != 'Draft' AND programStatus != 'Draft' AND ciCount > 0   
    
  UPDATE #clientProgramProjectData  
  SET TotalCiCount =  
   (  
    SELECT COUNT(ci.changeimpactuid)  
    FROM changeimpact ci  
     JOIN project proj  
      ON proj.ProjectUId = ci.ProjectUId  
         AND proj.RowStatusUId = @activeRecord  
     JOIN program prog  
      ON prog.ProgramUId = proj.ProgramUId  
         AND prog.RowStatusUId = @activeRecord  
    WHERE ci.ProjectUId in (  
             SELECT id FROM @projectsWithAccess  
            )  
       AND proj.[Status] != 'Draft'  
       AND prog.[Status] != 'Draft'  
       AND ci.RowStatusUId = @activeRecord  
   )  
  WHERE Draft = 1;  
  
  UPDATE #clientProgramProjectData  
  SET PercentageOfCi = ROUND(CAST(CiCount AS FLOAT) / CAST(TotalCiCount AS FLOAT) ,4,1)  
  WHERE Draft = 1;    
  
  CREATE TABLE #risktable (  
   ProgramUId UNIQUEIDENTIFIER,  
   ProjectUId UNIQUEIDENTIFIER,  
   ChangeImpactUId UNIQUEIDENTIFIER,  
   RiskLevel NVARCHAR(255),  
   RiskLevelScore INT,  
   RiskLikelihood NVARCHAR(255),  
   RiskLikelihoodScore INT,  
   RiskProduct INT,  
   BusinessRiskScore FLOAT  
  );  
  
  INSERT INTO #risktable (  
   ProgramUId ,  
   ProjectUId ,  
   ChangeImpactUId ,     
   RiskLevel ,     
   RiskLikelihood   
  )  
  SELECT p.ProgramUId,  
               ci.ProjectUId,  
               ci.ChangeImpactUId,  
      ci.RiskLevel,  
      ci.RiskLikelihood                     
        FROM ChangeImpact AS ci  
                JOIN project p  
                    ON ci.projectuid = p.ProjectUId  
                       AND p.RowStatusUId = @activeRecord  
                       AND ci.RowStatusUId = @activeRecord  
  WHERE ci.ProjectUId IN (  
            SELECT ProjectUId FROM #clientProgramProjectData  
            WHERE Draft = 1  
        )  
  
  UPDATE #risktable  
  SET RiskLevelScore = CASE                
        WHEN RiskLevel = 'Low' THEN 1                
        WHEN RiskLevel = 'Medium' THEN 2                
        WHEN RiskLevel = 'High' THEN 3                
        WHEN RiskLevel = 'TBD' THEN 4                
         END,  
   RiskLikelihoodScore = CASE                
         WHEN RiskLikelihood = 'Low' THEN 1                
         WHEN RiskLikelihood = 'Medium' THEN 2                
         WHEN RiskLikelihood = 'High' THEN 3                
         WHEN RiskLikelihood = 'TBD' THEN 4                
          END  
  
  UPDATE #risktable  
  SET RiskProduct = CASE  
        WHEN RiskLevelScore = 4 THEN  
         4  
        WHEN RiskLikelihoodScore = 4 THEN  
         4  
        ELSE  
         (RiskLevelScore) * (RiskLikelihoodScore)  
        END;    
  
  UPDATE #clientProgramProjectData  
  SET BusinessRiskScore = (  
   SELECT ROUND(AVG(CAST(RiskProduct AS FLOAT)),4,1)  
   FROM #risktable   
   WHERE #risktable.ProjectUId = #clientProgramProjectData.ProjectUId  
  )  
  WHERE ProjectUId IN (  
   SELECT DISTINCT ProjectUId  
   FROM #risktable  
  );  
  
  CREATE TABLE #unmutigatedTable  
  (         
   ProjectUId UNIQUEIDENTIFIER,  
   CiCount INT,  
   CommsNotConnectedCI INT  
  )  
  
  INSERT INTO #unmutigatedTable  
  SELECT proj.ProjectUId,  
      COUNT(DISTINCT ci.ChangeImpactUId),  
      COUNT(DISTINCT CASE  
          WHEN ccm.ChangeImpactUId IS NULL THEN  
           ci.ChangeImpactUId  
         END  
     )  
  FROM project proj  
   INNER JOIN ChangeImpact ci  
    ON ci.ProjectUId = proj.ProjectUId  
       AND ci.RowStatusUId = @activeRecord  
   LEFT JOIN CommCIMap ccm  
    ON ccm.ChangeImpactUId = ci.ChangeImpactUId  
       AND ccm.RowStatusUId = @activeRecord  
  WHERE proj.RowStatusUId = @activeRecord  
     AND proj.ProjectUId IN (  
          SELECT ProjectUId FROM #clientProgramProjectData  
          WHERE Draft = 1  
          )  
  GROUP BY proj.ProjectUId  
  
  UPDATE #clientProgramProjectData  
  SET PercentageOfUnmutigated = (  
   SELECT ROUND(CAST(CommsNotConnectedCI AS FLOAT) / CAST(CiCount AS FLOAT),4,1)  
   FROM #unmutigatedTable   
   WHERE #unmutigatedTable.ProjectUId = #clientProgramProjectData.ProjectUId  
  )  
  WHERE ProjectUId IN (  
   SELECT DISTINCT ProjectUId  
   FROM #unmutigatedTable  
  );  
  
  CREATE TABLE #perceptionTable  
  (  
     ProjectUId UNIQUEIDENTIFIER,         
     ProgramUId UNIQUEIDENTIFIER,        
     ChangeImpactUId UNIQUEIDENTIFIER,                              
     Level04UId UNIQUEIDENTIFIER,                              
     PerceptionOfChange NVARCHAR(MAX),                              
     PerceptionScore INT,  
     EstimateNoOfEmployees NVARCHAR(MAX),  
     MultiplicationFactor INT,  
     WeightedScore INT,  
     TotalMultiplicationFactor INT,  
     TotalWeightedScore INT,  
     DivisionScore FLOAT  
  )  
  
  INSERT INTO #perceptionTable  
  (  
   ProjectUId,  
   ProgramUId,  
   ChangeImpactUId,  
   Level04UId,  
   PerceptionOfChange,  
   EstimateNoOfEmployees  
  )  
  SELECT ci.projectuid,  
      p.ProgramUId,  
      clm.ChangeImpactUId,  
      clm.Level04UId,  
      clm.PerceptionOfChange,  
      plm.EstimateNoOfEmployees  
  FROM ChangeImpact AS ci  
   INNER JOIN Project AS p  
    ON ci.ProjectUId = p.ProjectUId  
     AND p.RowStatusUId = @activeRecord  
   INNER JOIN CILevel04Map AS clm  
    ON ci.ChangeImpactUId = clm.ChangeImpactUId  
     AND clm.RowStatusUId = @activeRecord  
   INNER JOIN ProjectLevel04Map AS plm  
    ON plm.ProjectUId = ci.ProjectUId  
     AND plm.RowStatusUId = @activeRecord  
        AND clm.Level04UId = plm.Level04UId  
  WHERE ci.ProjectUId IN (  
           SELECT ProjectUId FROM #clientProgramProjectData  
           WHERE Draft = 1  
          )  
     AND ci.RowStatusUId = @activeRecord      
  GROUP BY clm.ChangeImpactUId,  
     clm.Level04UId,  
     ci.ProjectUId,  
     p.ProgramUId,  
     clm.PerceptionOfChange,  
     plm.EstimateNoOfEmployees,  
     clm.PerceptionOfChange  
   
  UPDATE #perceptionTable  
  SET PerceptionScore = CASE                                
           WHEN PerceptionOfChange = 'TBD' THEN 0                                
           WHEN PerceptionOfChange = 'Negative' THEN -1                                
           WHEN PerceptionOfChange = 'Neutral' THEN 0                                
           WHEN PerceptionOfChange = 'Positive' THEN 1                                
         END,  
   MultiplicationFactor = CASE              
          WHEN PerceptionOfChange = 'TBD' THEN 0               
          ELSE              
            CASE                              
           WHEN EstimateNoOfEmployees = '[1-10]' THEN 1                              
           WHEN EstimateNoOfEmployees = '[11-50]' THEN 2                              
           WHEN EstimateNoOfEmployees = '[51-100]' THEN 3                              
           WHEN EstimateNoOfEmployees = '[101-500]' THEN 4                              
           WHEN EstimateNoOfEmployees like '%TBD%' THEN 4                              
           WHEN EstimateNoOfEmployees = '[501-2000]' THEN 5                              
           WHEN EstimateNoOfEmployees = '[2001-5000]' THEN 6                              
           WHEN EstimateNoOfEmployees like '%[5001+]%' THEN 7                
            END              
           END     
  
  UPDATE #perceptionTable  
  SET WeightedScore = (PerceptionScore * MultiplicationFactor)  
  
  UPDATE p  
  SET   
   p.TotalMultiplicationFactor = totals.TotalMultiplicationFactor,  
   p.TotalWeightedScore = totals.TotalWeightedScore  
  FROM   
   #perceptionTable p  
  INNER JOIN (  
   SELECT   
    ProjectUId,  
    ChangeImpactUId,  
    TotalMultiplicationFactor = SUM(MultiplicationFactor),  
    TotalWeightedScore = SUM(WeightedScore)  
   FROM   
    #perceptionTable  
   GROUP BY   
    ProjectUId,  
    ChangeImpactUId  
  ) AS totals  
  ON   
   p.ProjectUId = totals.ProjectUId AND  
   p.ChangeImpactUId = totals.ChangeImpactUId;   
  
  UPDATE #perceptionTable  
  SET DivisionScore = CASE             
          WHEN TotalMultiplicationFactor = 0 THEN NULL  
          ELSE  
           ROUND(CAST(ToTalWeightedScore AS FLOAT) / CAST(TotalMultiplicationFactor AS FLOAT), 4, 1)  
          END    
  
  UPDATE p  
  SET   
   p.AveragePerceptionOfCi = totals.AveragePerceptionOfCi     
  FROM   
   #clientProgramProjectData p  
  INNER JOIN (  
   SELECT   
    ProjectUId,  
    AveragePerceptionOfCi = ROUND(AVG(DivisionScore),4,1)  
   FROM   
    (  
     SELECT   
      ProjectUId,  
      ChangeImpactUId,  
      DivisionScore  
     FROM   
      #perceptionTable  
     GROUP BY   
      ProjectUId,  
      ChangeImpactUId,  
      DivisionScore  
    ) AS sub  
     GROUP BY   
      ProjectUId  
  ) AS totals  
  ON   
   p.ProjectUId = totals.ProjectUId;    
     
  UPDATE #clientProgramProjectData  
  SET RiskScore = ROUND((  
   (CASE WHEN PercentageOfCi IS NOT NULL THEN 20 * PercentageOfCi ELSE 0 END) +  
   (CASE WHEN PercentageOfUnmutigated IS NOT NULL THEN 20 * PercentageOfUnmutigated ELSE 0 END) +  
   (CASE WHEN BusinessRiskScore IS NOT NULL THEN (40 * BusinessRiskScore / 9) ELSE 0 END) +  
   (CASE WHEN AveragePerceptionOfCi IS NOT NULL THEN (20 * 0.5 * (1 - AveragePerceptionOfCi)) ELSE 0 END)),4,1)  
  WHERE Draft=1;  
  
  UPDATE #clientProgramProjectData  
  SET RiskLevel = CASE  
       WHEN RiskScore >= 0 AND RiskScore <= 33 THEN 'Low'  
       WHEN RiskScore > 33 AND RiskScore <= 66 THEN 'Medium'  
       WHEN RiskScore > 66 AND RiskScore <= 100 THEN 'High'  
      END  
  WHERE Draft=1;  
  
  UPDATE #clientProgramProjectData  
  SET PercentCompleted = 0  
  WHERE Draft=0;    
  
  SELECT  ProjectUId AS id,  
    [Name] AS title,  
    ProjectDescription AS description,  
    CreatedOn AS createdOn,  
    ModifiedOn AS modifiedOn,          
    RiskLevel AS riskLevel,  
    PercentCompleted AS percentCompleted,  
    ProjectStatus AS status  
  FROM #clientProgramProjectData   
    
  DROP TABLE #clientProgramProjectData    
  DROP TABLE #risktable  
  DROP TABLE #unmutigatedTable  
  DROP TABLE #perceptionTable  
    
 COMMIT TRANSACTION;  
    END TRY  
    BEGIN CATCH  
        ROLLBACK TRANSACTION;  
        SELECT ERROR_MESSAGE() AS ErrorMessage;  
    END CATCH;  
END;