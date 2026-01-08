/****************************************************************************************************                          
SUMMARY OF CHANGES                          
Date(yyyy-mm-dd)    Author              Comments                          
------------------- ------------------- ------------------------------------------------------------                          
2024-10-09          Aravind               Fetch projects details based on the user access.                           
                      
***************************************************************************************************/

CREATE FUNCTION [dbo].[fn_projectStatistics] (@restrictedUserUid UNIQUEIDENTIFIER = null)
RETURNS TABLE
AS
RETURN
(
    SELECT proj.projectuid,
           proj.NAME,
           proj.status AS status,
           proj.createdon AS createdOn,
           proj.modifiedon AS modifiedOn,
           proj.projectdescription,
           proj.programuid,
           ISNULL(ciCount.count, 0) AS ciCount,
           ISNULL(commsCount.count, 0) AS commsCount,
           ISNULL(sgCount.count, 0) AS sgCount
    FROM Project proj
        LEFT JOIN
        (
            SELECT COUNT(changeimpactuid) as count,
                   changeImpact.ProjectUId
            FROM changeimpact
            WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
            GROUP BY changeImpact.ProjectUId
        ) AS ciCount
            ON ciCount.ProjectUId = proj.ProjectUId
        LEFT JOIN
        (
            SELECT COUNT(CommunicationUId) as count,
                   Communication.ProjectUId
            FROM Communication
            WHERE RowStatusUId = '00100000-0000-0000-0000-000000000000'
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
                       and l4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            WHERE pl4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            GROUP BY pl4.ProjectUId
        ) AS sgCount
            ON sgCount.ProjectUId = proj.ProjectUId
    WHERE proj.RowStatusUId = N'00100000-0000-0000-0000-000000000000'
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
             sgCount.count
);