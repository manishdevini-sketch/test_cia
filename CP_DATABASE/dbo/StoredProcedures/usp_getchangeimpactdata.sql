CREATE PROCEDURE [dbo].[usp_getchangeimpactdata]                              
    @ProjectIds NVARCHAR(MAX)                              
AS                                
BEGIN  
DECLARE @Active NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'  

    SET NOCOUNT ON;                                
                                    
    BEGIN TRY                                
        BEGIN TRANSACTION;                                
                                     
  DECLARE @ProjectProgramLevelbaseTable Table(                                 
  ProjectUId NVARCHAR(MAX),         
  ProgramUId NVARCHAR(MAX),        
  ChangeImpactUId NVARCHAR(MAX),                              
  Level04UId NVARCHAR(MAX),                              
  PerceptionOfChange NVARCHAR(MAX),                              
  perception integer,                                 
  MultiplicationFactor integer                              
  )                         
                        
                              
  INSERT INTO @ProjectProgramLevelbaseTable                              
  select ci.projectuid,p.ProgramUId,clm.ChangeImpactUId,clm.Level04UId,clm.PerceptionOfChange,                              
CAST((CASE                                
               WHEN clm.PerceptionOfChange = 'TBD' THEN 0                                
               WHEN clm.PerceptionOfChange = 'Negative' THEN -1                                
               WHEN clm.PerceptionOfChange = 'Neutral' THEN 0                                
              WHEN clm.PerceptionOfChange = 'Positive' THEN 1                                
         END) AS Decimal(10, 2)) as perception,               
 CASE              
 WHEN clm.PerceptionOfChange = 'TBD' THEN 0               
 ELSE              
   CASE                              
    WHEN plm.EstimateNoOfEmployees = '[1-10]' THEN 1                              
    WHEN plm.EstimateNoOfEmployees = '[11-50]' THEN 2                              
    WHEN plm.EstimateNoOfEmployees = '[51-100]' THEN 3                              
    WHEN plm.EstimateNoOfEmployees = '[101-500]' THEN 4                              
    WHEN plm.EstimateNoOfEmployees like '%TBD%' THEN 4                              
    WHEN plm.EstimateNoOfEmployees = '[501-2000]' THEN 5                              
    WHEN plm.EstimateNoOfEmployees = '[2001-5000]' THEN 6                              
     WHEN plm.EstimateNoOfEmployees like '%[5001+]%' THEN 7                
  END              
   END as MultiplicationFactor                              
                              
from ChangeImpact as ci   
INNER JOIN Project as p on ci.ProjectUId=p.ProjectUId  
INNER JOIN CILevel04Map as clm on ci.ChangeImpactUId=clm.ChangeImpactUId                              
INNER JOIN ProjectLevel04Map as plm on plm.ProjectUId=ci.ProjectUId and clm.Level04UId=plm.Level04UId                           
where ci.ProjectUId in (select value from STRING_SPLIT(@ProjectIds,','))   
and ci.ChangeImpactStatus != 'Descoped'        
and clm.RowStatusUId=@Active                              
and plm.RowStatusUId=@Active   
and ci.RowStatusUId=@Active   
and p.RowStatusUId=@Active   
GROUP BY clm.ChangeImpactUId,clm.Level04UId,ci.ProjectUId,p.ProgramUId,clm.PerceptionOfChange,plm.EstimateNoOfEmployees,clm.PerceptionOfChange                        
                            
--------------------project--------------------------------            
                      
select ProjectUId,(AVG(final)) as OveralPerceptionOfCI from (                        
select ProjectUId ,            
CASE             
--when ToTalWeightedScore=0 then NULL            
when MultiplicationFactor=0 then NULL           
ELSE            
ROUND(ToTalWeightedScore/MultiplicationFactor,4,1) end as final from (select ProjectUId,ChangeImpactUId,sum(ROUND(CAST(WeightedScore as FLOAT),4,1)) as ToTalWeightedScore,sum(ROUND(CAST(MultiplicationFactor as FLOAT),4,1))                                 
 
as MultiplicationFactor from (select ProjectUId,ChangeImpactUId, ROUND(CAST((perception * MultiplicationFactor) as FLOAT),4,1) as WeightedScore,MultiplicationFactor from @ProjectProgramLevelbaseTable                         
)as ln2 group by ChangeImpactUId,ProjectUId) as ln1 group by ProjectUId,ChangeImpactUId,ToTalWeightedScore,MultiplicationFactor) finalquery   
WHERE final IS NOT NULL  
group by ProjectUId                
            
--------------------program--------------------------------      
        
 select ProgramUId,(AVG(final)) as OveralPerceptionOfCI from (                        
select ProgramUId ,            
CASE             
--when ToTalWeightedScore=0 then NULL           
when MultiplicationFactor=0 then NULL            
ELSE            
ROUND(ToTalWeightedScore/MultiplicationFactor,4,1) end as final from (select ProgramUId,ChangeImpactUId,sum(ROUND(CAST(WeightedScore as FLOAT),4,1)) as ToTalWeightedScore,sum(ROUND(CAST(MultiplicationFactor as FLOAT),4,1))                     
                      
as MultiplicationFactor from (select ProgramUId,ChangeImpactUId, ROUND(CAST((perception * MultiplicationFactor) as FLOAT),4,1) as WeightedScore,MultiplicationFactor from @ProjectProgramLevelbaseTable                         
)as ln2 group by ChangeImpactUId,ProgramUId) as ln1 group by ProgramUId,ChangeImpactUId,ToTalWeightedScore,MultiplicationFactor) finalquery    
WHERE final IS NOT NULL    
group by ProgramUId                        
            
         
        
    COMMIT TRANSACTION;                                   
    END TRY                                
    BEGIN CATCH                                
        ROLLBACK TRANSACTION;                          
        SELECT ERROR_MESSAGE() AS ErrorMessage;           
    END CATCH;                                
END;

