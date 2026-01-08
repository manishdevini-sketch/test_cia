
  
-- =============================================  
/*  
Procedure:          [usp_updatestakeholdertable]  
Create Date:        2023-11-9  
Author:             Gaurav Bansal  
Description:        This SP will update Stakeholder Object based on Level04UId  
Call by:            Repo - [CP_StakeHolder]  
*/  
   
-- =============================================  
 CREATE PROCEDURE [dbo].[usp_updatestakeholdertable]  
    @ProjectUId uniqueidentifier,
    @StakeholderGroupName NVARCHAR(MAX),  
    @GroupDesc NVARCHAR(MAX),  
    @MotivationsDesc NVARCHAR(MAX),  
    @ConcernsDesc NVARCHAR(MAX),  
    @TGPSLink NVARCHAR(MAX),  
    @TGPSMapZone NVARCHAR(MAX),  
    @EstimateNumberOfEmployees NVARCHAR(250),   
    @InfluenceLevel NVARCHAR(MAX),  
    @Involvement NVARCHAR(MAX),    
    @stakeholderId uniqueidentifier,  
	@ModifiedBy uniqueidentifier  
AS  
BEGIN
	
	SET NOCOUNT ON      
	BEGIN TRY    
		BEGIN TRANSACTION;      
			BEGIN   
					IF  NOT Exists (Select 1 from Level04 where  [Level04UId] = @stakeholderId AND
					[RowStatusUId] = '00100000-0000-0000-0000-000000000000')
					Throw 50000 , 'Level04 no data exists',1
					BEGIN
						IF NOT  Exists (Select 1 from ProjectLevel04Map where  [Level04UId] = @stakeholderId AND ProjectUId = @ProjectUId AND
						[RowStatusUId] = '00100000-0000-0000-0000-000000000000')
						Throw 50000 , 'ProjectLevel04 Map no data exists',1
						ELSE
						  BEGIN
								UPDATE [Level04]  
								SET  
									[Name] = @StakeholderGroupName,  
									[ModifiedBy] = @ModifiedBy,  
									[ModifiedOn] = GETDATE()  
								From Level04
								WHERE  
									[Level04UId] = @stakeholderId AND [RowStatusUId] = '00100000-0000-0000-0000-000000000000';  
	   
								UPDATE [ProjectLevel04Map]  
								SET    
									-- [ProjectUId] = @ProjectUId,
									[GroupDescription] = @GroupDesc,  
									[MotivationsDesc] = @MotivationsDesc,  
									[ConcernsDesc] = @ConcernsDesc,  
									[TGPSLink] = @TGPSLink,  
									[TGPSMapZone] = @TGPSMapZone,  
									[EstimateNoOfEmployees] = @EstimateNumberOfEmployees,  
									[InfluenceLevel] = @InfluenceLevel,  
									[Involvement] = @Involvement,  
									[ModifiedBy] = @ModifiedBy,  
									[ModifiedOn] = GETDATE()  
								From ProjectLevel04Map
								WHERE  
									[Level04UId] = @stakeholderId AND [ProjectUId] = @ProjectUId AND [RowStatusUId] = '00100000-0000-0000-0000-000000000000';
								
								SELECT TRY_CAST(
					(
                       SELECT 'StakeholderGroup Updated Successfully!' AS OutputMessage,
                              1 AS OutputCode
                       FOR JSON PATH
                   ) AS VARCHAR(MAX)) AS Output_JSON
								commit TRANSACTION
							END
					END
			END          
	END TRY          
	BEGIN CATCH                
		-- Handle any errors that occur during the execution.          
        -- Roll back the transaction and return an error message.          
		PRINT 'ROLLBACK'          
        ROLLBACK TRANSACTION       
			
			SELECT TRY_CAST(
               (
                   SELECT 'Error occurred while performing update !   ' + ERROR_MESSAGE() AS OutputMessage,
                          500 AS OutputCode
                   FOR JSON PATH
               ) AS VARCHAR(MAX)) AS Output_JSON
               
                   --SELECT 'Error occurred while performing update !  ' + ERROR_MESSAGE() AS OutputMessage,
                     --     500 AS OutputCode
                     
	End CATCH       
END
GO

