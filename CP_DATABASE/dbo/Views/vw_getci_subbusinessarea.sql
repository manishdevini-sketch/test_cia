CREATE VIEW [dbo].[vw_getci_subbusinessarea]
AS
    SELECT
        ci.ChangeImpactUId,
        STRING_AGG(CONVERT(VARCHAR(MAX), cl4.Level04UId), ',') AS l4s,
        [dbo].[fn_DistinctWords_semicolon](STRING_AGG(JSON_OBJECT('id':l1.LevelUId ,'name':l1.Name),';')) AS organizations,    
        [dbo].[fn_DistinctWords_semicolon](STRING_AGG(JSON_OBJECT('id':l2.LevelUId ,'name':l2.Name),';')) AS businessAreas,    
        [dbo].[fn_DistinctWords_semicolon](STRING_AGG(JSON_OBJECT('id':l3.LevelUId ,'name':l3.Name),';')) AS subBusinessAreas
    FROM
        ChangeImpact ci
        INNER JOIN CILevel04Map cl4 ON ci.ChangeImpactUID = cl4.ChangeImpactUID
            AND cl4.Rowstatusuid = '00100000-0000-0000-0000-000000000000'
        INNER JOIN Level04Level03Map AS l4l3 ON cl4.Level04UId=l4l3.Level04UId
            AND l4l3.RowstatusUId='00100000-0000-0000-0000-000000000000'
        INNER JOIN LevelHierarchy AS l3 ON l3.LevelUId=l4l3.Level03UId AND    
            l3.RowstatusUId='00100000-0000-0000-0000-000000000000'    
        INNER JOIN LevelHierarchy AS l2 ON l3.ParentId=l2.LevelUId AND    
            l2.RowstatusUId='00100000-0000-0000-0000-000000000000'    
        INNER JOIN LevelHierarchy AS l1 ON l1.LevelUId=l2.ParentId AND    
            l1.RowstatusUId='00100000-0000-0000-0000-000000000000'    
    GROUP BY ci.changeimpactuid
GO