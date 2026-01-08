CREATE VIEW [dbo].[vw_businessprocesshierarchy] AS
SELECT bph.BusinessProcessHierarchyUId,  
               CASE  
                   WHEN bph.Level = 3 THEN  
                       CONCAT(level1.Name, ' -> ', level2.Name, ' -> ', bph.Name)  
                   WHEN bph.Level = 2 THEN  
                       CONCAT(level12.Name, ' -> ', bph.Name)  
                   ELSE  
                       bph.Name  
               END AS UserName,  
               bph.Level,
			   bph.clientuid
        FROM BusinessProcessHierarchy bph  
            LEFT JOIN BusinessProcessHierarchy level12  
                ON bph.ParentId = level12.BusinessProcessHierarchyId  
                   AND bph.Level = 2
				   AND level12.RowStatusUId LIKE '%01%'
            LEFT JOIN BusinessProcessHierarchy level2  
                ON bph.ParentId = level2.BusinessProcessHierarchyId  
                   AND bph.Level = 3
				   AND level2.RowStatusUId LIKE '%01%'
            LEFT JOIN BusinessProcessHierarchy level1  
                ON level2.ParentId = level1.BusinessProcessHierarchyId  
                   AND bph.Level = 3
				   AND level1.RowStatusUId LIKE '%01%'
        where bph.RowStatusUId LIKE '%01%' 

GO


