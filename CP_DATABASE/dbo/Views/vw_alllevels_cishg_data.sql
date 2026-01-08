CREATE VIEW [dbo].[vw_alllevels_cishg_data] AS
	SELECT
	    prm.ProgramUId,
		prj.ProjectUId,
		cilmap.ChangeImpactUId,
		cilmap.Level04UId, 
		l4.Name as level04Name,
		plm.EstimateNoOfEmployees as EstimateNoOfEmployees,
		CASE   
            WHEN plm.EstimateNoOfEmployees = '[1-10]' THEN 1  
            WHEN plm.EstimateNoOfEmployees = '[11-50]' THEN 2  
            WHEN plm.EstimateNoOfEmployees = '[51-100]' THEN 3  
            WHEN plm.EstimateNoOfEmployees = '[101-500]' THEN 4
			WHEN plm.EstimateNoOfEmployees = 'TBD' THEN 4
            WHEN plm.EstimateNoOfEmployees = '[501-2000]' THEN 5  
            WHEN plm.EstimateNoOfEmployees = '[2001-5000]' THEN 6  
            WHEN plm.EstimateNoOfEmployees = '5001+' THEN 7  
            ELSE 0   
        END AS MultiplicationFactor,
		CASE cilmap.PerceptionOfChange  
            WHEN 'Negative' THEN -1  
            WHEN 'Neutral' THEN 0  
            WHEN 'Positive' THEN 1 END as  PerceptionOfChange,
		(CASE   
        WHEN plm.EstimateNoOfEmployees = '[1-10]' THEN 1  
        WHEN plm.EstimateNoOfEmployees = '[11-50]' THEN 2  
        WHEN plm.EstimateNoOfEmployees = '[51-100]' THEN 3  
        WHEN plm.EstimateNoOfEmployees = '[101-500]' THEN 4
		WHEN plm.EstimateNoOfEmployees = 'TBD' THEN 4
        WHEN plm.EstimateNoOfEmployees = '[501-2000]' THEN 5  
        WHEN plm.EstimateNoOfEmployees = '[2001-5000]' THEN 6  
        WHEN plm.EstimateNoOfEmployees = '5001+' THEN 7  
        ELSE 0   
    END) * 
    (CASE cilmap.PerceptionOfChange  
        WHEN 'Negative' THEN -1  
        WHEN 'Neutral' THEN 0  
        WHEN 'Positive' THEN 1  
        ELSE NULL 
    END) AS WeightedScore,
		l3.LevelUId as Level03UId,  
  l3.Name as level03Name,  
  l2.LevelUId as Level02UId,  
  l2.Name as level02Name,  
  l1.LevelUId as Level01UId,  
  l1.Name as level01Name  
	FROM 
	ChangeImpact  ci
			INNER JOIN  Project  prj 
				on prj.ProjectUId = ci.ProjectUId
					AND prj.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
			INNER JOIN Program  prm 
				on prm.ProgramUId = prj.ProgramUId 
					AND prm.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
            INNER JOIN CILevel04Map  cilmap  
                on ci.ChangeImpactUId = cilmap.ChangeImpactUId
					AND cilmap.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
					AND ci.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
					AND cilmap.PerceptionOfChange != 'TBD'
            INNER JOIN ProjectLevel04Map  plm  
                on plm.Level04UId = cilmap.Level04UId  
                   and ci.ProjectUId = plm.ProjectUId 
				   AND plm.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
			INNER JOIN level04 l4
				on l4.Level04UId = plm.Level04UId
				 AND l4.RowStatusUId = '00100000-0000-0000-0000-000000000000' 
            INNER JOIN level04level03map l4l3  
                on l4l3.level04uid = plm.level04uid  
                   AND l4l3.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
            INNER JOIN LevelHierarchy l3    
                on l3.LevelUId = l4l3.level03uid AND l3.Level = 3
                   AND l3.RowStatusUId = '00100000-0000-0000-0000-000000000000'    
			INNER JOIN LevelHierarchy l2    
				on l3.ParentId = l2.leveluid AND l2.Level = 2 
				AND l2.RowStatusUId = '00100000-0000-0000-0000-000000000000'    
			INNER JOIN LevelHierarchy l1    
				on l1.LevelUId = l2.ParentId AND l1.Level = 1   
				AND l1.RowStatusUId = '00100000-0000-0000-0000-000000000000'
GO


