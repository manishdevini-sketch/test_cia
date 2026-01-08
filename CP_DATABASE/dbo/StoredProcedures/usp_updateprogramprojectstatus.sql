
/****** 
Procedure:          [dbo].[usp_updateprogramprojectstatus]
Create Date:        2024-11-25                 
Author:             Vijayvardhan Reddy                
Description:        This is to update the status of program/project when scheduler runs
Call by:            Repo - [CP_Commonlibrary]               
Affected table(s):  Program,                 
                    Project           
                      
Parameter(s):       @JsonData,                 
                    @Level                 
                                 
Usage:    EXEC [dbo].[usp_updateprogramprojectstatus] 
			@JsonData = '[
			  { "Id": "274E7806-F800-48A2-B677-EF6A8E2DC96F", "Status": "InProgress" },
			  { "Id": "937E685D-C96B-4D24-9C9F-9DB5508CBE84", "Status": "InProgress" }
			]',@Level='PROGRAM'
************************************************************/
CREATE PROCEDURE [dbo].[usp_updateprogramprojectstatus]
(
    @JsonData NVARCHAR(MAX),
	@Level NVARCHAR(MAX)
)
AS  
BEGIN  
    SET NOCOUNT ON;  
  
    BEGIN TRY  
        BEGIN TRANSACTION;  
			DECLARE @TempProgramtStatus TABLE  (
				Id UNIQUEIDENTIFIER,
				Status NVARCHAR(MAX)
			);

			INSERT INTO @TempProgramtStatus 
			SELECT
				j.Id AS Id,
				j.Status AS Status
             FROM OPENJSON(@JsonData)
                        WITH
                        (
                            Id UNIQUEIDENTIFIER '$.Id',
                            Status NVARCHAR(MAX) '$.Status'
                        ) AS j
			

			IF(@Level = 'PROGRAM')
			BEGIN
			PRINT('Inside Program')
				UPDATE p
				SET p.Status = t.Status
				FROM Program AS p
				JOIN @TempProgramtStatus AS t ON p.ProgramUId = t.Id;
			END
			ELSE IF(@Level = 'PROJECT')
				UPDATE p
				SET p.Status = t.Status
				FROM Project AS p
				JOIN @TempProgramtStatus AS t ON p.ProjectUId = t.Id;


        COMMIT TRANSACTION;  
    END TRY  
    BEGIN CATCH  
        ROLLBACK TRANSACTION;  
        SELECT ERROR_MESSAGE() AS ErrorMessage;  
    END CATCH;  
END;
GO


