
/****** Object:  StoredProcedure [dbo].[usp_shg_recommendations_Score]    Script Date: 4-4-25 13:05:32 ******/

/**      
 Procedure:		[dbo].[usp_shg_recommendations_Score]                    
 Created Date:	03/04/2025            
 Author:	    Neeraj Kumar          
 Description:   This SP calculates stakeholder recommendations based on the average CI score for each SH
                at both the program and project level.          
 Call By:       Repo - [CP_Communication]                      
 Execution:   	EXEC [dbo].[usp_shg_recommendations_Score] 
                    @id='2422F3C2-F042-4D4B-8627-600A77FC8C5A', 
                    @level='PROJECT',
                    @restrictedUserUId=NULL
    
 **/
CREATE PROCEDURE [dbo].[usp_shg_recommendations_Score] 
    @id UNIQUEIDENTIFIER,
    @level NVARCHAR(MAX),
    @restrictedUserUId UNIQUEIDENTIFIER = NULL
AS    
BEGIN

    BEGIN TRY    
        DECLARE @ActiveRowUId UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000';
        DECLARE @ProjectsWithAccess TABLE (id UNIQUEIDENTIFIER);

       -- Validation check for @level
        IF NOT (@level = 'PROJECT' OR @level = 'PROGRAM')
        BEGIN
            RAISERROR('Invalid level. Only PROJECT and PROGRAM are accepted.', 16, 1);
            RETURN;
        END

        IF @restrictedUserUId IS NOT NULL
        BEGIN
            INSERT INTO @ProjectsWithAccess
            SELECT a.id FROM [dbo].[fn_projectAccessWithRead](@restrictedUserUId) AS a;
        END

		  Declare @LowestLocation int;
                              Declare @clientid int;
                              
                              if @level ='PROJECT'
                              Begin
                                 Select @LowestLocation =max(level) from LocationHierarchy H inner join Program PR on PR.ClientUId =H.ClientUId
                                 inner join Project P on P.ProjectUId = @id
                              End
                              else
                              Begin
                                 Select @LowestLocation =max(level) from LocationHierarchy H inner join Program PR on PR.ClientUId =H.ClientUId
                                    where PR.ProgramUId= @id
                              --  inner join Project P on P.ProjectUId = @id
                              End

							CREATE TABLE #Locations (                      
								  Level04UId UNIQUEIDENTIFIER,                      
								  LocationUId UNIQUEIDENTIFIER
						      )
							   if @LowestLocation =1 
									Begin
									insert into #Locations(Level04UId,LocationUId)
									Select L4.Level04UId ,l4lm.LocationUId from Level04  L4 
									INNER JOIN ProjectLevel04Map AS pl4m   
									ON pl4m.Level04UId = L4.Level04UId      
								   INNER JOIN Level04LocationHierarchyMap l4lm   
									ON l4lm.ProjectLevel04MapUId = pl4m.ProjectLevel04MapUId
									 WHERE (      
												(@level = 'PROJECT' AND pl4m.ProjectUId = @id)   
												OR   
												(@level = 'PROGRAM' AND pl4m.ProjectUId IN (SELECT ProjectUId FROM Project WHERE ProgramUId = @id AND RowStatusUId = @ActiveRowUId))  
										)              
									End
                                             
                                if @LowestLocation =2   
								Begin
                                insert into #Locations(Level04UId,LocationUId)
                                  Select L4.Level04UId ,Loc1.LocationUId  from Level04  L4 
                                             INNER JOIN ProjectLevel04Map AS pl4m   
									ON pl4m.Level04UId = L4.Level04UId      
								INNER JOIN Level04LocationHierarchyMap l4lm   
									ON l4lm.ProjectLevel04MapUId = pl4m.ProjectLevel04MapUId
																				inner Join LocationHierarchy Loc2 on Loc2.LocationUId =l4lm.LocationUId
																				inner Join LocationHierarchy Loc1 on Loc2.ParentId =Loc1.LocationUId
																 WHERE (      
									(@level = 'PROJECT' AND pl4m.ProjectUId = @id)   
									OR   
									(@level = 'PROGRAM' AND pl4m.ProjectUId IN (SELECT ProjectUId FROM Project WHERE ProgramUId = @id AND RowStatusUId = @ActiveRowUId))  
								) 
								END       

                              else
                              if @LowestLocation =3
                              Begin
							   insert into #Locations(Level04UId,LocationUId)
                                Select L4.Level04UId ,Loc1.LocationUId  from Level04  L4 
                                INNER JOIN ProjectLevel04Map AS pl4m   
								ON pl4m.Level04UId = L4.Level04UId      
								INNER JOIN Level04LocationHierarchyMap l4lm   
								ON l4lm.ProjectLevel04MapUId = pl4m.ProjectLevel04MapUId
								inner Join LocationHierarchy Loc3 on Loc3.LocationUId =l4lm.LocationUId
								inner Join LocationHierarchy Loc2 on Loc3.ParentId =Loc2.LocationUId
								inner Join LocationHierarchy Loc1 on Loc2.ParentId =Loc1.LocationUId
                               WHERE (      
								(@level = 'PROJECT' AND pl4m.ProjectUId = @id)   
								OR   
								(@level = 'PROGRAM' AND pl4m.ProjectUId IN (SELECT ProjectUId FROM Project WHERE ProgramUId = @id AND RowStatusUId = @ActiveRowUId))  
							)        
                               End

					-- select * from #Locations


        -- Calculate the average CI score
        ;WITH ChangeIntensity AS (
            SELECT 
                cl4m.Level04UId,    
                l4.Name,     
                CAST((ci.People + ci.Process + ci.Technology) / 3.0 AS DECIMAL(10, 2)) AS AverageCIScore,    
                ci.ProjectUId, 
                dbo.fn_uniquewords(STRING_AGG(CAST(L1.LocationUId AS NVARCHAR(MAX)), '|'), '|') AS Location,
                ci.ChangeImpactUId, 
				ci.StartDate,
                ci.EndDate           
            FROM CILevel04Map AS cl4m    
            INNER JOIN ChangeImpact AS ci 
                ON ci.ChangeImpactUId = cl4m.ChangeImpactUId 
                AND (    
                    DATEDIFF(MONTH, ci.StartDate, GETDATE()) = -1 
                    OR ci.StartDate <= GETDATE() 
                    OR (DATEDIFF(MONTH, ci.StartDate, GETDATE()) = 0 
                        AND DATEDIFF(DAY, ci.StartDate, GETDATE()) < 1)    
                )  
                AND ci.ChangeImpactStatus not in ('Descoped')  
                AND ci.ChangeImpactUId NOT IN (    
                    SELECT 
                        ChangeImpactUId    
                    FROM ChangeImpact    
                    WHERE (
                        (EndDate IS NOT NULL AND DATEDIFF(MONTH, GETDATE(), EndDate) <= 0) 
                        OR (EndDate IS NULL AND DATEDIFF(MONTH, GETDATE(), StartDate) <= 0)
                    ) 
                    AND RowStatusUId = @ActiveRowUId
                )    
            INNER JOIN Level04 AS l4 ON l4.Level04UId = cl4m.Level04UId    
            INNER JOIN ProjectLevel04Map AS pl4m ON pl4m.Level04UId = cl4m.Level04UId    
            inner join #Locations L1 on L1.Level04UId =L4.Level04UID  
			 WHERE (      
                (@level = 'PROJECT' AND pl4m.ProjectUId = @id)   
                OR   
                (@level = 'PROGRAM' AND pl4m.ProjectUId IN (SELECT ProjectUId FROM Project WHERE ProgramUId = @id AND RowStatusUId = @ActiveRowUId))  
            )              
            AND cl4m.ChangeImpactUId IN (    
                    SELECT DISTINCT    
                        ccim.ChangeImpactUId    
                    FROM Communication AS comm    
                    INNER JOIN CommCIMap AS ccim 
                        ON ccim.CommunicationUId = comm.CommunicationUId    
                    WHERE (
                        (comm.ProjectUId = @id AND @level = 'PROJECT' )
                        OR
                        (comm.ProjectUId in (SELECT ProjectUId from Project where ProgramUId = @id 
                            And RowStatusUId=@ActiveRowUId) AND @level = 'PROGRAM' )
                        )    
                        AND comm.Status NOT IN ('Descoped')    
                        AND DATEDIFF(MONTH, comm.StartDate, GETDATE()) = 0    
                        AND comm.RowStatusUId = @ActiveRowUId    
                        AND ccim.RowStatusUId = @ActiveRowUId    
                )    
                AND l4.RowStatusUId = @ActiveRowUId    
                AND cl4m.RowStatusUId = @ActiveRowUId    
                AND pl4m.RowStatusUId = @ActiveRowUId                   
                AND ci.RowStatusUId = @ActiveRowUId 
                AND (
                    @restrictedUserUId IS NULL 
                    OR 
                    (
                        @restrictedUserUId IS NOT NULL AND pl4m.ProjectUId IN (SELECT id FROM @ProjectsWithAccess)
                    )
                )    
            GROUP BY
                cl4m.Level04UId,    
                l4.Name,    
				ci.ChangeImpactUId,  
                ci.People,    
                ci.Process,    
                ci.Technology,    
                ci.ProjectUId,    
                ci.StartDate,    
                ci.EndDate    
        ),
        -- Sum the average CI score for each SH
        Recommendations AS (
            SELECT 
                ProjectUId AS projectId, 
                Level04UId AS level04Id, 
                Name AS level04Groups, 
                SUM(AverageCIScore) AS averageCIScore, 
                Location AS locationIds
            FROM ChangeIntensity
            GROUP BY ProjectUId, Level04UId, Name, Location
        )

        SELECT * 
        FROM Recommendations
        ORDER BY averageCIScore DESC;

    END TRY
    BEGIN CATCH     
        SELECT 
            ERROR_LINE() AS ErrorLine,
            ERROR_MESSAGE() AS ErrorMessage;    
    END CATCH
END
GO


