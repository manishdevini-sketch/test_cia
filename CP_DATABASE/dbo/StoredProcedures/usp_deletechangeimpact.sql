 
/* 
Procedure:          [usp_deletechangeimpact] 
Create Date:        2023-10-31 
Author:             Nidhi Jawa 
Description:        This SP will do the soft delete for given CI Ids. 
Call by:            Repo - [CP_ChangeImpact] 
Affected table(s):  
Used By:            Change Impact Page 
Usage:              EXEC dbo.[usp_deletechangeimpact] 
                        @QueryType = 'SELECT' OR 'DELETE', 
                        @ids = 981C9EB7-47A9-4432-8F34-7285500D45B0, C1EA9922-27A6-404F-ADC0-9A0F73213215, ..... 
								Comma separated ChangeImpactIds 
                        @userinfouid='94a0f054-06ce-45e6-8634-621c24883b52'
                         
                       
             . 
**************************************************************************************************** 
SUMMARY OF CHANGES 
Date(yyyy-mm-dd)    Author              Comments 
------------------- ------------------- ------------------------------------------------------------ 
2023-10-31          Nidhi Jawa     Added to new table design 
2024-02-27			Anshul Gupta	Removed unused mapping tables and added new mapping tables 
2024-07-03			Anshul Gupta	enable CommCIMap mapping for softdelete  
2024-07-19          Micah Aves     Bug 21163 - Add userinfouid to update modifiedby
  
************************************************************************************************** 
*/ 
CREATE PROCEDURE [dbo].[usp_deletechangeimpact] 
(    @QueryType NVARCHAR(MAX), 
     @ids NVARCHAR(MAX), 
     @userinfoUid UNIQUEIDENTIFIER
) 
AS 
BEGIN 
  DECLARE @SqlQuery NVARCHAR(MAX); 
 
  IF @QueryType = 'SELECT' 
	   BEGIN 
 
			SELECT STUFF( 
				(SELECT ', ' + CAST(ChangeImpactUId AS NVARCHAR(MAX)) 
				 FROM ChangeImpact 
				 WHERE ChangeImpactUId IN (SELECT value FROM STRING_SPLIT(@ids, ',')) AND RowStatusUId = '00100000-0000-0000-0000-000000000000' 
				 FOR XML PATH('')), 1, 2, '')AS id  
	   END 
   ELSE 
    BEGIN TRY 
 
        -- Start the transaction 
        BEGIN TRANSACTION; 

		 -- Soft Delete records from CILevel04Map 
         UPDATE ChangeImpactSubCategoriesScores  
		 SET RowStatusUId = '00300000-0000-0000-0000-000000000000' ,  
             ModifiedBy = @userinfoUid, 
		     ModifiedOn = CURRENT_TIMESTAMP  
		 WHERE ChangeImpactUId IN (SELECT value FROM STRING_SPLIT(@ids, ',')); 

		 
        -- Soft Delete records from CommCIMap 
         UPDATE CommCIMap  
		 SET RowStatusUId = '00300000-0000-0000-0000-000000000000' , 
             ModifiedBy = @userinfoUid, 
		     ModifiedOn = CURRENT_TIMESTAMP  
		 WHERE ChangeImpactUId IN (SELECT value FROM STRING_SPLIT(@ids, ',')); 
 
        -- Soft Delete records from CIWorkstreamMap 
         UPDATE CIWorkstreamMap  
		 SET RowStatusUId = '00300000-0000-0000-0000-000000000000' ,  
              ModifiedBy = @userinfoUid,
		     ModifiedOn = CURRENT_TIMESTAMP  
		 WHERE ChangeImpactUId IN (SELECT value FROM STRING_SPLIT(@ids, ',')); 
 
		 -- Soft Delete records from CILevel04Map 
         UPDATE CILevel04Map  
		 SET RowStatusUId = '00300000-0000-0000-0000-000000000000' ,  
             ModifiedBy = @userinfoUid, 
		     ModifiedOn = CURRENT_TIMESTAMP  
		 WHERE ChangeImpactUId IN (SELECT value FROM STRING_SPLIT(@ids, ',')); 
 
		 -- Soft Delete records from CINotesMap 
         UPDATE CINotesMap  
		 SET RowStatusUId = '00300000-0000-0000-0000-000000000000' ,  
             ModifiedBy = @userinfoUid, 
		     ModifiedOn = CURRENT_TIMESTAMP  
		 WHERE ChangeImpactUId IN (SELECT value FROM STRING_SPLIT(@ids, ',')); 
 
		  -- Soft Delete records from CIModificationMap 
         UPDATE CIModificationMap  
		 SET RowStatusUId = '00300000-0000-0000-0000-000000000000' ,  
             ModifiedBy = @userinfoUid, 
		     ModifiedOn = CURRENT_TIMESTAMP  
		 WHERE ChangeImpactUId IN (SELECT value FROM STRING_SPLIT(@ids, ',')); 
 
		 -- Soft Delete records from CIBPHMap 
         UPDATE CIBPHMap  
		 SET RowStatusUId = '00300000-0000-0000-0000-000000000000' ,  
             ModifiedBy = @userinfoUid, 
		     ModifiedOn = CURRENT_TIMESTAMP  
		 WHERE ChangeImpactUId IN (SELECT value FROM STRING_SPLIT(@ids, ',')); 
 
		 -- Soft Delete records from CILocationMap 
         UPDATE CILocationMap  
		 SET RowStatusUId = '00300000-0000-0000-0000-000000000000' ,  
             ModifiedBy = @userinfoUid, 
		     ModifiedOn = CURRENT_TIMESTAMP  
		 WHERE ChangeImpactUId IN (SELECT value FROM STRING_SPLIT(@ids, ',')); 
 
		  -- Soft Delete records from ChangeImpact 
         UPDATE ChangeImpact  
		 SET RowStatusUId = '00300000-0000-0000-0000-000000000000' ,  
             ModifiedBy = @userinfoUid, 
		     ModifiedOn = CURRENT_TIMESTAMP  
		 WHERE ChangeImpactUId IN (SELECT value FROM STRING_SPLIT(@ids, ',')); 
 
        -- If all DELETE statements were successful, commit the transaction 
        COMMIT; 
    END TRY 
    BEGIN CATCH 
	   IF @@TRANCOUNT > 0 
        -- If an error occurs, roll back the transaction and raise an error message 
        ROLLBACK; 
		THROW ; 
    END CATCH; 
END;
GO