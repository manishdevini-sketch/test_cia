/*  
Procedure:          [usp_deleteprogramproject]  
Create Date:        2024-06-21
Author:             Nidhi Jawa  
Description:        This SP will do the soft delete for given program or project Id.  
Call by:            Repo - [CP_Admin]  
Affected table(s):   
Used By:            Program-Project Page  
Usage:              EXEC dbo.[usp_deleteprogramproject]  
						@id = '82853E89-B4B5-4AC7-9518-969B7E465190',
						@level ='PROJECT' ,
						@userInfoUid = '8BF207C5-3C33-419E-9BBE-05E738AF3C3F'
                          
Impacted Tables:
Program			        Project			        ChangeImpact		Communication		Level04
ProgramPhaseMap			ProjectPhaseMap		    CILevel04Map		Commcimap			ProjectLevel04Map
ProgramPhaseMilestone	ProjectPhaseMilestone   CILocationMap		Commlevel04map		Level04Level03Map
UserProgramMap			UserProjectMap			CIWorkstreamMap		Commworkstreammap	Level04PersonaMap
			            ProjectWorkStreamMap	CIBPHMap			Commcontenttypemap	Level04LocationHierarchyMap
												CINotesMap			Commlanguagemap			
												CIModificationMap   CommLocationMap			

				        
ProgramActualTimestampKPIS				ProjectActualTimestampKPIS
programplannedvsactual				    projectplannedvsactual
ProgramStakeholderGroupPerception		ProjectStakeholderGroupPerception
ProgramCIInsights				        ProjectCIInsights
ProgramStakeholderInsights				ProjectStakeholderInsights
ProgramCommunicationInsights			ProjectCommunicationInsights
ProgramInsights				            ProgramInsightsLevelProject
ProjectInsightsLevelProgram				ProjectInsights
ProgramOverviewDetails				    ProjectOverviewDetails
ProgramPersonaInfluence				    ProjectPersonaInfluence
ProgramOverallCiScore					HighestRiskLevel04
CIRiskProfileDetailsProgramLevel		ProjectInfluenceInvolvement				
ProgramPrioritizationByLevel04			ProjectOverallCiScore
ProgramPrioritizationByPersona			recommendedCommunications				
ProgramUpcomingEvents					CIRiskProfileDetailsProjectLevel
ProgramPlannedTimestampKPIS				ProgramOverAllCISummary				    
										ProjectPrioritizationByPersona
										ProjectPrioritizationByLevel04
										ProjectUpcomingEvents
										ProjectPlannedTimestampKPIS
										ProjectOverAllCISummary


****************************************************************************************************  
SUMMARY OF CHANGES  
Date(yyyy-mm-dd)    Author              Comments  
------------------- ------------------- ------------------------------------------------------------  
2024-06-21          Nidhi Jawa     Added sp to delete program or project 
2025-04-08     Madikonda Ajay Kumar  US_35927: Added new design table changes and removed json response
   
**************************************************************************************************  
*/
CREATE PROCEDURE [dbo].[usp_deleteprogramproject]
    @id uniqueidentifier,
    @level NVARCHAR(MAX),
    @userInfoUId uniqueidentifier 
AS
BEGIN
    BEGIN TRY

        DECLARE @tempProject TABLE (ProjectUId uniqueidentifier);  
		DECLARE @active UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000'; 
		DECLARE @inactive UNIQUEIDENTIFIER = '00200000-0000-0000-0000-000000000000';
		Declare @errorDetails Varchar(100) = 'Error in deleting,  ';
		DECLARE @Programuidnotexist VARCHAR(100) = 'Program doesnot exist on given id';
		DECLARE @Projectuidnotexist VARCHAR(100) = 'Project doesnot exist on given id';
		DECLARE @userdoesnotexist  VARCHAR(100) = 'User doesnot exist on given userinfoUId';
		DECLARE @errorMessage VARCHAR(255); 
		DECLARE @errorCode INT;      
		SET @errorCode = 50000; 

        INSERT INTO @tempProject
        SELECT ProjectUId
        from Project
        WHERE (
                  (
                      @Level = 'PROJECT'
                      AND Project.ProjectUId = @id
                  )
                  OR (
                         @Level = 'PROGRAM'
                         AND Project.ProgramUId = @id
                     )
              )


        -- Start the transaction  
        BEGIN TRANSACTION;


       IF (@level = 'PROGRAM')  
        BEGIN  
            -----------Program ,ProgramPhaseMap, ProgramPhaseMilestone ,UserProgramMap,PROGRAM LEVEL KPI TABLES-----------------------  

			IF exists ( select 1            
        from Program            
        where ProgramUId = @id and RowStatusUId = @active) 

		BEGIN

            UPDATE Program
            SET RowStatusUId = @inactive,
                ModifiedBy = @userInfoUId,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id;

            UPDATE UserProgramMap
            SET RowStatusUId = @inactive,
                ModifiedBy = @userInfoUId,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id;

            UPDATE ProgramPhaseMap
            SET RowStatusUId = @inactive,
                ModifiedBy = @userInfoUId,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id;

            UPDATE ProgramPhaseMilestone
            SET RowStatusUId = @inactive,
                ModifiedBy = @userInfoUId,
                ModifiedOn = CURRENT_TIMESTAMP
            FROM ProgramPhaseMilestone ppm
                JOIN ProgramPhaseMap ppmap
                    ON ppm.ProgramPhaseUId = ppmap.ProgramPhaseUId
            WHERE ppmap.ProgramUId = @id;

            UPDATE ProgramActualTimestampKPIS
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE programplannedvsactual
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramStakeholderGroupPerception
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramCIInsights
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramStakeholderInsights
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramCommunicationInsights
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramInsights
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProjectInsightsLevelProgram
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramOverviewDetails
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramPersonaInfluence
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramOverallCiScore
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE CIRiskProfileDetailsProgramLevel
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramPrioritizationByLevel04
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramPrioritizationByPersona
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

            UPDATE ProgramUpcomingEvents
            SET RowStatusUId = @inactive,
                ModifiedOn = CURRENT_TIMESTAMP
            WHERE ProgramUId = @id
                  AND RowStatusUId = @active;

              UPDATE ProgramPlannedTimestampKPIS  
            SET RowStatusUId = @inactive,  
                ModifiedOn = CURRENT_TIMESTAMP  
            WHERE ProgramUId = @id  
                  AND RowStatusUId = @active; 

				  SELECT @level + ' deleted successfully !' AS OutputMessage,  
                          1 AS OutputCode  
		END
		ELSE
    BEGIN
	SET @errorCode = @errorCode;    
   SET @errorMessage = @errorDetails + @Programuidnotexist;    
            Throw @errorCode,  @errorMessage, 1;
    END
  
        END  


        -----------Project ,UserProjectMap, ProjectWorkStreamMap, ProjectPhaseMap, ProjectPhaseMilestone, PROJECT LEVEL KPI TABLES-----------------------
       IF (@level = 'PROJECT')  
        BEGIN  

		IF exists ( select 1            
        from Project            
        where ProjectUId = @id and RowStatusUId = @active)

		BEGIN

        UPDATE Project
        SET RowStatusUId = @inactive,
            ModifiedBy = @userInfoUId,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM Project
            INNER JOIN @tempProject tp
                ON Project.ProjectUId = tp.ProjectUId;

        UPDATE UserProjectMap
        SET RowStatusUId = @inactive,
            ModifiedBy = @userInfoUId,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM UserProjectMap
            INNER JOIN @tempProject tp
                ON UserProjectMap.ProjectUId = tp.ProjectUId;

        UPDATE ProjectWorkStreamMap
        SET RowStatusUId = @inactive,
            ModifiedBy = @userInfoUId,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectWorkStreamMap
            INNER JOIN @tempProject tp
                ON ProjectWorkStreamMap.ProjectUId = tp.ProjectUId;

        UPDATE ProjectPhaseMap
        SET RowStatusUId = @inactive,
            ModifiedBy = @userInfoUId,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectPhaseMap
            INNER JOIN @tempProject tp
                ON ProjectPhaseMap.ProjectUId = tp.ProjectUId;



        UPDATE ProjectPhaseMilestone
        SET RowStatusUId = @inactive,
            ModifiedBy = @userInfoUId,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectPhaseMilestone ppm
            JOIN ProjectPhaseMap ppmap
                ON ppm.ProjectPhaseUId = ppmap.ProjectPhaseUId
            INNER JOIN @tempProject tp
                ON ppmap.ProjectUId = tp.ProjectUId;

        UPDATE ProjectActualTimestampKPIS
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectActualTimestampKPIS
            INNER JOIN @tempProject tp
                ON ProjectActualTimestampKPIS.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE projectplannedvsactual
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM projectplannedvsactual
            INNER JOIN @tempProject tp
                ON projectplannedvsactual.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;


        UPDATE ProjectStakeholderGroupPerception
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectStakeholderGroupPerception
            INNER JOIN @tempProject tp
                ON ProjectStakeholderGroupPerception.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectCIInsights
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectCIInsights
            INNER JOIN @tempProject tp
                ON ProjectCIInsights.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectStakeholderInsights
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectStakeholderInsights
            INNER JOIN @tempProject tp
                ON ProjectStakeholderInsights.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectCommunicationInsights
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectCommunicationInsights
            INNER JOIN @tempProject tp
                ON ProjectCommunicationInsights.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;




        UPDATE ProgramInsightsLevelProject
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProgramInsightsLevelProject
            INNER JOIN @tempProject tp
                ON ProgramInsightsLevelProject.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectInsights
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectInsights
            INNER JOIN @tempProject tp
                ON ProjectInsights.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectOverviewDetails
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectOverviewDetails
            INNER JOIN @tempProject tp
                ON ProjectOverviewDetails.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;


        UPDATE ProjectPersonaInfluence
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectPersonaInfluence
            INNER JOIN @tempProject tp
                ON ProjectPersonaInfluence.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectInfluenceInvolvement
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectInfluenceInvolvement
            INNER JOIN @tempProject tp
                ON ProjectInfluenceInvolvement.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectOverallCiScore
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectOverallCiScore
            INNER JOIN @tempProject tp
                ON ProjectOverallCiScore.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE recommendedCommunications
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM recommendedCommunications
            INNER JOIN @tempProject tp
                ON recommendedCommunications.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE CIRiskProfileDetailsProjectLevel
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM CIRiskProfileDetailsProjectLevel
            INNER JOIN @tempProject tp
                ON CIRiskProfileDetailsProjectLevel.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProgramOverAllCISummary
        SET RowStatusUId = @inactive,
            Timestamp = CURRENT_TIMESTAMP
        FROM ProgramOverAllCISummary
            INNER JOIN @tempProject tp
                ON ProgramOverAllCISummary.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectOverAllCISummary
        SET RowStatusUId = @inactive,
            Timestamp = CURRENT_TIMESTAMP
        FROM ProjectOverAllCISummary
            INNER JOIN @tempProject tp
                ON ProjectOverAllCISummary.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectPrioritizationByPersona
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectPrioritizationByPersona
            INNER JOIN @tempProject tp
                ON ProjectPrioritizationByPersona.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectPrioritizationByLevel04
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectPrioritizationByLevel04
            INNER JOIN @tempProject tp
                ON ProjectPrioritizationByLevel04.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectUpcomingEvents
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectUpcomingEvents
            INNER JOIN @tempProject tp
                ON ProjectUpcomingEvents.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;

        UPDATE ProjectPlannedTimestampKPIS
        SET RowStatusUId = @inactive,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectPlannedTimestampKPIS
            INNER JOIN @tempProject tp
                ON ProjectPlannedTimestampKPIS.ProjectUId = tp.ProjectUId
        WHERE RowStatusUId = @active;


        ----------------CI, SHG, Comms ----------------------------------------
        UPDATE ChangeImpact
        SET RowStatusUId = @inactive,
            ModifiedBy = @userInfoUId,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ChangeImpact
            INNER JOIN @tempProject tp
                ON ChangeImpact.ProjectUId = tp.ProjectUId

        UPDATE Communication
        SET RowStatusUId = @inactive,
            ModifiedBy = @userInfoUId,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM Communication
            INNER JOIN @tempProject tp
                ON Communication.ProjectUId = tp.ProjectUId

        UPDATE ProjectLevel04Map
        SET RowStatusUId = @inactive,
            ModifiedBy = @userInfoUId,
            ModifiedOn = CURRENT_TIMESTAMP
        FROM ProjectLevel04Map
            INNER JOIN @tempProject tp
                ON ProjectLevel04Map.ProjectUId = tp.ProjectUId

        ----------------CI Mapping Tables----------------------------------------
        UPDATE cimap
        SET cimap.RowStatusUId = @inactive,
            cimap.ModifiedBy = @userInfoUId,
            cimap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CILevel04Map cimap
            INNER JOIN ChangeImpact ci
                ON cimap.ChangeImpactUId = ci.ChangeImpactUId
            INNER JOIN @tempProject tp
                ON ci.ProjectUId = tp.ProjectUId;

        UPDATE cilmap
        SET cilmap.RowStatusUId = @inactive,
            cilmap.ModifiedBy = @userInfoUId,
            cilmap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CILocationMap cilmap
            INNER JOIN ChangeImpact ci
                ON cilmap.ChangeImpactUId = ci.ChangeImpactUId
            INNER JOIN @tempProject tp
                ON ci.ProjectUId = tp.ProjectUId;

        UPDATE ciwmap
        SET ciwmap.RowStatusUId = @inactive,
            ciwmap.ModifiedBy = @userInfoUId,
            ciwmap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CIWorkstreamMap ciwmap
            INNER JOIN ChangeImpact ci
                ON ciwmap.ChangeImpactUId = ci.ChangeImpactUId
            INNER JOIN @tempProject tp
                ON ci.ProjectUId = tp.ProjectUId;

        UPDATE cibmap
        SET cibmap.RowStatusUId = @inactive,
            cibmap.ModifiedBy = @userInfoUId,
            cibmap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CIBPHMap cibmap
            INNER JOIN ChangeImpact ci
                ON cibmap.ChangeImpactUId = ci.ChangeImpactUId
            INNER JOIN @tempProject tp
                ON ci.ProjectUId = tp.ProjectUId;

        UPDATE cinmap
        SET cinmap.RowStatusUId = @inactive,
            cinmap.ModifiedBy = @userInfoUId,
            cinmap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CINotesMap cinmap
            INNER JOIN ChangeImpact ci
                ON cinmap.ChangeImpactUId = ci.ChangeImpactUId
            INNER JOIN @tempProject tp
                ON ci.ProjectUId = tp.ProjectUId;

        UPDATE cimmap
        SET cimmap.RowStatusUId = @inactive,
            cimmap.ModifiedBy = @userInfoUId,
            cimmap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CIModificationMap cimmap
            INNER JOIN ChangeImpact ci
                ON cimmap.ChangeImpactUId = ci.ChangeImpactUId
            INNER JOIN @tempProject tp
                ON ci.ProjectUId = tp.ProjectUId;

        UPDATE ci
        SET ProjectDependencies = NULLIF(
        	(
        		SELECT STRING_AGG(CAST(dp.projectuid as NVARCHAR(MAX)), ';') WITHIN GROUP (ORDER BY dp.projectuid)
        		FROM (
        			SELECT DISTINCT CONVERT(NVARCHAR(MAX), TRIM(dp.value)) AS projectuid
        			FROM STRING_SPLIT(ci.ProjectDependencies, ';') AS dp
        		) AS dp
        		WHERE NOT EXISTS (
        			SELECT 1
        			FROM @tempProject tp
        			WHERE tp.projectuid = TRY_CONVERT(UNIQUEIDENTIFIER, dp.projectuid) 
        		)
        	)
        	, ''
        )
        FROM changeimpact ci
        WHERE EXISTS (
        	SELECT 1
        	FROM STRING_SPLIT(ci.ProjectDependencies, ';') AS dp
        	WHERE TRY_CONVERT(UNIQUEIDENTIFIER, TRIM(dp.value)) IN (SELECT projectuid FROM @tempProject)
        ) AND ci.RowStatusUId = @active;

        ----------------Comms Mapping Tables----------------------------------------
        UPDATE cimap
        SET cimap.RowStatusUId = @inactive,
            cimap.ModifiedBy = @userInfoUId,
            cimap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CommCIMap cimap
            INNER JOIN Communication comm
                ON cimap.CommunicationUId = comm.CommunicationUId
            INNER JOIN @tempProject tp
                ON comm.ProjectUId = tp.ProjectUId;

        UPDATE commlmap
        SET commlmap.RowStatusUId = @inactive,
            commlmap.ModifiedBy = @userInfoUId,
            commlmap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CommLevel04Map commlmap
            INNER JOIN Communication comm
                ON commlmap.CommunicationUId = comm.CommunicationUId
            INNER JOIN @tempProject tp
                ON comm.ProjectUId = tp.ProjectUId;

        UPDATE commwmap
        SET commwmap.RowStatusUId = @inactive,
            commwmap.ModifiedBy = @userInfoUId,
            commwmap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CommWorkstreamMap commwmap
            INNER JOIN Communication comm
                ON commwmap.CommunicationUId = comm.CommunicationUId
            INNER JOIN @tempProject tp
                ON comm.ProjectUId = tp.ProjectUId;

        UPDATE commctmap
        SET commctmap.RowStatusUId = @inactive,
            commctmap.ModifiedBy = @userInfoUId,
            commctmap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CommContentTypeMap commctmap
            INNER JOIN Communication comm
                ON commctmap.CommunicationUId = comm.CommunicationUId
            INNER JOIN @tempProject tp
                ON comm.ProjectUId = tp.ProjectUId;

        UPDATE commlnmap
        SET commlnmap.RowStatusUId = @inactive,
            commlnmap.ModifiedBy = @userInfoUId,
            commlnmap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CommLanguageMap commlnmap
            INNER JOIN Communication comm
                ON commlnmap.CommunicationUId = comm.CommunicationUId
            INNER JOIN @tempProject tp
                ON comm.ProjectUId = tp.ProjectUId;

        UPDATE commlocmap
        SET commlocmap.RowStatusUId = @inactive,
            commlocmap.ModifiedBy = @userInfoUId,
            commlocmap.ModifiedOn = CURRENT_TIMESTAMP
        FROM CommLocationMap commlocmap
            INNER JOIN Communication comm
                ON commlocmap.CommunicationUId = comm.CommunicationUId
            INNER JOIN @tempProject tp
                ON comm.ProjectUId = tp.ProjectUId;


        ----------------SHG Mapping Tables----------------------------------------
        UPDATE l4
        SET l4.RowStatusUId = @inactive,
            l4.ModifiedBy = @userInfoUId,
            l4.ModifiedOn = CURRENT_TIMESTAMP
        FROM Level04 l4
            INNER JOIN ProjectLevel04Map pmap
                ON pmap.Level04UId = l4.Level04UId
            INNER JOIN @tempProject tp
                ON pmap.ProjectUId = tp.ProjectUId;

        UPDATE l4l3
        SET l4l3.RowStatusUId = @inactive,
            l4l3.ModifiedBy = @userInfoUId,
            l4l3.ModifiedOn = CURRENT_TIMESTAMP
        FROM Level04Level03Map l4l3
            INNER JOIN ProjectLevel04Map pmap
                ON pmap.Level04UId = l4l3.Level04UId
            INNER JOIN @tempProject tp
                ON pmap.ProjectUId = tp.ProjectUId;

        UPDATE lpersona
        SET lpersona.RowStatusUId = @inactive,
            lpersona.ModifiedBy = @userInfoUId,
            lpersona.ModifiedOn = CURRENT_TIMESTAMP
        FROM Level04PersonaMap lpersona
            INNER JOIN ProjectLevel04Map pmap
                ON pmap.ProjectLevel04MapUId = lpersona.ProjectLevel04MapUId
            INNER JOIN @tempProject tp
                ON pmap.ProjectUId = tp.ProjectUId;

        UPDATE lloc
        SET lloc.RowStatusUId = @inactive,
            lloc.ModifiedBy = @userInfoUId,
            lloc.ModifiedOn = CURRENT_TIMESTAMP
        FROM Level04LocationHierarchyMap lloc
            INNER JOIN ProjectLevel04Map pmap
                ON pmap.ProjectLevel04MapUId = lloc.ProjectLevel04MapUId
            INNER JOIN @tempProject tp
                ON pmap.ProjectUId = tp.ProjectUId;


        UPDATE hrisk
        SET hrisk.RowStatusUId = @inactive,
            hrisk.ModifiedOn = CURRENT_TIMESTAMP
        FROM HighestRiskLevel04 hrisk
            INNER JOIN ProjectLevel04Map pmap
                ON pmap.Level04UId = hrisk.Level04UId
            INNER JOIN @tempProject tp
                ON pmap.ProjectUId = tp.ProjectUId
        WHERE hrisk.RowStatusUId = @active;

                   SELECT @level + ' deleted successfully !' AS OutputMessage,  
                          1 AS OutputCode  
        -- If all DELETE statements were successful, commit the transaction 
		END 
		ELSE
    BEGIN
	 SET @errorCode = @errorCode;    
   SET @errorMessage = @errorDetails + @Projectuidnotexist;    
            Throw @errorCode,  @errorMessage, 1;     
    END
	END

        -- If all DELETE statements were successful, commit the transaction  
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        -- Handle any errors that occur during the execution.          
        -- Roll back the transaction and return an error message.          
        PRINT 'ROLLBACK'
        ROLLBACK TRANSACTION
        SET @errorDetails = ERROR_MESSAGE();       
        SELECT @errorDetails AS ErrorMessage, 500 as ErrorCode 
    END CATCH
END;
GO

