/******                   

 EXEC [usp_getprogramsprojectsdetails]                 
 @restrictedUserUid='680216A4-68CC-4E22-8DF1-97B4C15C8270',                 
 @clientuid='11ECAE4D-FDD3-46C9-8A2E-73671E100CFE'                
          
  EXEC [usp_getprogramsprojectsdetails]                 
 @restrictedUserUid=null,                 
 @clientuid='221461E7-4DC6-4E8A-B21E-BD91C8532A77'      
   
    EXEC [usp_getprogramsprojectsdetails]                 
 @restrictedUserUid=null,                 
 @clientuid='11ECAE4D-FDD3-46C9-8A2E-73671E100CFE'

 select *  FROM dbo.fn_programStatistics(null, '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE') 
****************************************************************************************************                                
SUMMARY OF CHANGES                                
Date(yyyy-mm-dd)    Author              Comments                                
------------------- ------------------- ------------------------------------------------------------                                
2024-10-10          Aravind             fetch programs and projects details based on the user access.                                 
                            
***************************************************************************************************/
CREATE PROCEDURE [dbo].[usp_getprogramsprojectsdetails]
(
    @restrictedUserUid UNIQUEIDENTIFIER = null,
    @ClientUId uniqueidentifier
)
AS
BEGIN
    BEGIN try
        DECLARE @ActiveRowStatusId nvarchar(max);
        SET @ActiveRowStatusId = N'00100000-0000-0000-0000-000000000000';

         SELECT p.ProgramUId,  
           p.name,  
           p.status,  
           p.createdon,  
           p.modifiedon,  
           p.description,  
           ISNULL(ciCount.count, 0) AS ciCount,  
           ISNULL(commsCount.count, 0) AS commsCount,  
           ISNULL(sgCount.count, 0) AS sgCount,  
           COUNT(proj.projectuid) AS totalProject  into #programstatistics
    FROM program p  
        LEFT JOIN project proj  
            ON p.programuid = proj.ProgramUId  
               AND proj.RowStatusUId = @ActiveRowStatusId  
               AND proj.Status != 'Draft'  
        LEFT JOIN  
        (  
            SELECT prog.ProgramUId,  
                   COUNT(changeimpactuid) AS count  
            FROM Program prog 
                INNER JOIN Project proj  
                    ON proj.ProgramUId = prog.ProgramUId  
                       AND proj.RowStatusUId = @ActiveRowStatusId  
                INNER JOIN changeimpact ci  
                    ON ci.ProjectUId = proj.ProjectUId  
                       AND ci.RowStatusUId = @ActiveRowStatusId  
            WHERE prog.RowStatusUId = @ActiveRowStatusId  
            GROUP BY prog.ProgramUId  
        ) AS ciCount  
            ON ciCount.ProgramUId = p.ProgramUId  
        LEFT JOIN  
        (  
            SELECT prog.ProgramUId,  
                   COUNT(communicationuid) AS count  
            FROM Program prog 
                INNER JOIN Project proj  
                    ON proj.ProgramUId = prog.ProgramUId  
                       AND proj.RowStatusUId = @ActiveRowStatusId  
                INNER JOIN Communication com  
                    ON com.ProjectUId = proj.ProjectUId  
                       AND com.RowStatusUId = @ActiveRowStatusId  
            WHERE prog.RowStatusUId = @ActiveRowStatusId  
            GROUP BY prog.ProgramUId  
        ) AS commsCount  
            ON commsCount.ProgramUId = p.ProgramUId  
        LEFT JOIN  
        (  
            SELECT prog.ProgramUId,  
                   COUNT(l4.Level04UId) AS count  
            FROM Program prog 
                INNER JOIN Project proj  
                    ON proj.ProgramUId = prog.ProgramUId  
                       AND proj.RowStatusUId = @ActiveRowStatusId  
                INNER JOIN projectlevel04map pl4  
                    ON pl4.ProjectUId = proj.ProjectUId  
                       AND pl4.RowStatusUId = @ActiveRowStatusId  
                JOIN level04 l4  
                    ON pl4.level04uid = l4.level04uid  
                       AND l4.RowStatusUId = @ActiveRowStatusId  
            WHERE prog.RowStatusUId = @ActiveRowStatusId  
            GROUP BY prog.ProgramUId 
        ) AS sgCount  
            ON sgCount.ProgramUId = p.ProgramUId  
    WHERE (  
              @restrictedUserUid IS NULL  
              OR p.ProgramUId IN (  
                                     select id from [dbo].[fn_programAccessWithRead](@restrictedUserUid)  
                                 )  
          )  
          AND (  
                  @restrictedUserUid IS NULL  
                  OR proj.projectuid IN (  
                                            select id from [dbo].[fn_projectAccessWithRead](@restrictedUserUid)  
                                        )  
              )  
          AND p.RowStatusUId = @ActiveRowStatusId  
          AND p.Status != 'Draft'  
          AND p.ClientUId = @clientUid  
    GROUP BY p.ProgramUId,  
             ciCount.count,  
             commsCount.count,  
             sgCount.count,  
             p.name,  
             p.status,  
             p.createdon,  
             p.modifiedon,  
             p.description ; 
	     SELECT proj.projectuid,  
           proj.NAME,  
           proj.status AS status,  
           proj.createdon AS createdOn,  
           proj.modifiedon AS modifiedOn,  
           proj.projectdescription,  
           proj.programuid,  
           ISNULL(ciCount.count, 0) AS ciCount,  
           ISNULL(commsCount.count, 0) AS commsCount,  
           ISNULL(sgCount.count, 0) AS sgCount  into #projecttatistics
    FROM Project proj  
        LEFT JOIN  
        (  
            SELECT COUNT(changeimpactuid) as count,  
                   changeImpact.ProjectUId  
            FROM changeimpact  
            WHERE RowStatusUId = @ActiveRowStatusId 
            GROUP BY changeImpact.ProjectUId  
        ) AS ciCount  
            ON ciCount.ProjectUId = proj.ProjectUId  
        LEFT JOIN  
        (  
            SELECT COUNT(CommunicationUId) as count,  
                   Communication.ProjectUId  
            FROM Communication  
            WHERE RowStatusUId = @ActiveRowStatusId  
            GROUP BY Communication.ProjectUId  
        ) AS commsCount  
            ON commsCount.ProjectUId = proj.ProjectUId  
        LEFT JOIN  
        (  
            SELECT COUNT(l4.Level04UId) as count,  
                   pl4.ProjectUId  
            FROM projectlevel04map pl4  
                join level04 l4  
                    on pl4.level04uid = l4.level04uid  
                       and l4.RowStatusUId = @ActiveRowStatusId  
            WHERE pl4.RowStatusUId = @ActiveRowStatusId  
            GROUP BY pl4.ProjectUId  
        ) AS sgCount  
            ON sgCount.ProjectUId = proj.ProjectUId  
    WHERE proj.RowStatusUId = @ActiveRowStatusId  
          and proj.Status != 'Draft'  
          AND (  
                  @restrictedUserUid IS NULL  
                  OR proj.ProjectUId IN (  
                                            select id from [dbo].[fn_projectAccessWithRead](@restrictedUserUid)  
                                        )  
              )  
    GROUP BY proj.projectuid,  
             proj.programuid,  
             proj.NAME,  
             proj.status,  
             proj.createdon,  
             proj.modifiedon,  
             proj.projectdescription,  
             ciCount.count,  
             commsCount.count,  
             sgCount.count ;
        WITH ProgramDetails
        AS (SELECT vw.ProgramUId AS id,
                   vw.name as title,
                   vw.description AS description,
                   vw.modifiedon as modifiedOn,
                   vw.createdon as createdOn,
                   vw.status AS status,
                   ISNULL(pgmov.riskprofilecategory, 'Low') AS riskLevel,
                   ISNULL(pgmov.completionpercentage, 0) AS percentCompleted,
                   vw.ciCount,
                   vw.commsCount,
                   vw.sgCount,
                   vw.totalProject
            FROM #programstatistics vw
                LEFT JOIN programoverviewdetails pgmov
                    ON vw.programuid = pgmov.programuid
                       AND pgmov.rowstatusuid = @ActiveRowStatusId
           ),
              ProjectDetails
        AS (SELECT vw.projectuid AS id,
                   vw.NAME AS title,
                   vw.status AS status,
                   vw.createdon AS createdOn,
                   vw.modifiedon AS modifiedOn,
                   vw.projectdescription AS description,
                   CASE 
				   WHEN prjov.riskprofilecategory is null or RiskProfileCategory='null'  or RiskProfileCategory='NULL'
				   Then 'Low'
				   ELSE
				   prjov.riskprofilecategory
                   END AS riskLevel,
                   ISNULL(prjov.completionpercentage, 0) AS percentCompleted,
                   vw.ciCount,
                   vw.commsCount,
                   vw.sgCount,
                   vw.programuid
            FROM #projecttatistics vw
                LEFT JOIN projectoverviewdetails prjov
                    ON prjov.projectuid = vw.projectuid
                       AND prjov.rowstatusuid = @ActiveRowStatusId
           )
                   SELECT pd.id,
                          pd.title,
                          pd.description,
                          pd.modifiedOn,
                          pd.createdOn,
                          pd.status,
                          pd.riskLevel,
                          pd.percentCompleted,
                          pd.ciCount,
                          pd.commsCount,
                          pd.sgCount,
                          pd.totalProject,
                          ISNULL(
                          (
                              SELECT proj.id,
                                     proj.title,
                                     proj.status,
                                     proj.createdOn,
                                     proj.modifiedOn,
                                     proj.description,
                                     proj.riskLevel,
                                     proj.percentCompleted,
                                     proj.ciCount,
                                     proj.commsCount,
                                     proj.sgCount
                              FROM ProjectDetails proj
                              WHERE proj.programuid = pd.id
                              FOR JSON PATH
                          ),
                          'null'
                                ) AS projects
                   FROM ProgramDetails pd
                   order by pd.title
    END try
    BEGIN catch
        SELECT Error_message() AS ERROR
    END catch
END