/****************************************************************************************************                          
SUMMARY OF CHANGES                          
Date(yyyy-mm-dd)    Author              Comments                          
------------------- ------------------- ------------------------------------------------------------                          
2024-10-09          Aravind               Fetch programs details based on the user access.                           
         
***************************************************************************************************/

CREATE FUNCTION [dbo].[fn_programStatistics]
(
    @restrictedUserUid UNIQUEIDENTIFIER = null,
    @clientUid UNIQUEIDENTIFIER
)
RETURNS TABLE
AS
RETURN
(
    SELECT p.ProgramUId,
           p.name,
           p.status,
           p.createdon,
           p.modifiedon,
           p.description,
           ISNULL(ciCount.count, 0) AS ciCount,
           ISNULL(commsCount.count, 0) AS commsCount,
           ISNULL(sgCount.count, 0) AS sgCount,
           COUNT(proj.projectuid) AS totalProject
    FROM program p
        LEFT JOIN project proj
            ON p.programuid = proj.ProgramUId
               AND proj.RowStatusUId = N'00100000-0000-0000-0000-000000000000'
               AND proj.Status != 'Draft'
        LEFT JOIN
        (
            SELECT prog.ProgramUId,
                   COUNT(changeimpactuid) AS count
            FROM changeimpact ci
                INNER JOIN Project proj
                    on proj.ProjectUId = ci.ProjectUId
                       and proj.RowStatusUId = '00100000-0000-0000-0000-000000000000'
                INNER JOIN Program prog
                    on prog.ProgramUId = proj.ProgramUId
                       and prog.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            WHERE ci.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            GROUP BY prog.ProgramUId
        ) AS ciCount
            ON ciCount.ProgramUId = p.ProgramUId
        LEFT JOIN
        (
            SELECT prog.ProgramUId,
                   COUNT(communicationuid) AS count
            FROM communication com
                INNER JOIN Project proj
                    on proj.ProjectUId = com.ProjectUId
                       and proj.RowStatusUId = '00100000-0000-0000-0000-000000000000'
                INNER JOIN Program prog
                    on prog.ProgramUId = proj.ProgramUId
                       and prog.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            WHERE com.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            GROUP BY prog.ProgramUId
        ) AS commsCount
            ON commsCount.ProgramUId = p.ProgramUId
        LEFT JOIN
        (
            SELECT prog.ProgramUId,
                   COUNT(l4.Level04UId) AS count
            FROM projectlevel04map pl4
                JOIN level04 l4
                    ON pl4.level04uid = l4.level04uid
                INNER JOIN Project proj
                    on proj.ProjectUId = pl4.ProjectUId
                       and proj.RowStatusUId = '00100000-0000-0000-0000-000000000000'
                INNER JOIN Program prog
                    on prog.ProgramUId = proj.ProgramUId
                       and prog.RowStatusUId = '00100000-0000-0000-0000-000000000000'
            WHERE pl4.RowStatusUId = '00100000-0000-0000-0000-000000000000'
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
          AND p.RowStatusUId = N'00100000-0000-0000-0000-000000000000'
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
             p.description
);