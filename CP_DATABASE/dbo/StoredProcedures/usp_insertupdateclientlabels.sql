
-- =============================================
/*
Procedure:          [usp_insertupdateclientlabels]
Create Date:        2023-01-16
Author:             Gaurav Bansal
Description:        This SP will insert/update the labels as per the clientuid
Call by:            Repo - [CP_Admin]
*/

-- =============================================
/*
exec usp_insertupdateclientlabels @InputJson = '[
  {"field": "ProcessLevel1","labelName": "Process L1"},
  {"field": "ProcessLevel2","labelName": "Process L2"},
  {"field": "ProcessLevel3","labelName": "Process L3"}
]', @createdModifiedBy = '737D3B3A-164D-4A79-BC6D-8B947781C0E2', @clientUId= '70247FCD-7ABC-41E2-8C33-81A8158BD714'
*/

CREATE PROCEDURE [dbo].[usp_insertupdateclientlabels]  
(     
   @InputJson nvarchar(max), @createdModifiedBy uniqueidentifier, @clientUId uniqueidentifier  
)  
AS  
BEGIN  
 BEGIN TRY  
        BEGIN TRANSACTION;  
DECLARE @TempLabelTable table  
        (  
            Field varchar(256) NULL,  
            LabelName varchar(256) NULL  
        );  
    insert into @TempLabelTable(Field,LabelName)       
    SELECT field,labelName  
    FROM OPENJSON(@InputJson)   
    WITH ( Field varchar(256) '$.field', LabelName varchar(256) '$.labelName');  
  
  IF EXISTS  
                (  
                    select ClientUId  
                    from ClientLabelMap  
                    where ClientUId = @clientUId and RowStatusUId= '00100000-0000-0000-0000-000000000000'  
                )  
  BEGIN  
   UPDATE ClientLabelMap set RowStatusUId = '00200000-0000-0000-0000-000000000000',
   ModifiedOn=Getdate(),
   ModifiedBy = @createdModifiedBy where ClientUId = @clientUId and RowStatusUId= '00100000-0000-0000-0000-000000000000';  
   MERGE ClientLabelMap AS target  
                USING  
                (  
                    select Field,  
                        LabelName  
                    from @TempLabelTable  
                ) J  
                ON 1=2  
                WHEN NOT MATCHED THEN  
    INSERT (ClientUId, Field, LabelName, CreatedBy, ModifiedBy) values (@clientUId, J.Field, LTRIM(RTRIM(J.LabelName)), @createdModifiedBy,@createdModifiedBy);  
  END  
 ELSE  
  BEGIN  
   MERGE ClientLabelMap AS target  
                USING  
                (  
                    select Field,  
                        LabelName  
                    from @TempLabelTable  
                ) J  
                ON 1=2  
                WHEN NOT MATCHED THEN  
    INSERT (ClientUId, Field, LabelName, CreatedBy,ModifiedBy) values (@clientUId, J.Field, LTRIM(RTRIM(J.LabelName)), @createdModifiedBy,@createdModifiedBy);  
  END  
  SELECT Field, LabelName from ClientLabelMap where ClientUId = @clientUId AND RowStatusUId = '00100000-0000-0000-0000-000000000000';  
  COMMIT;  
  END TRY  
  BEGIN CATCH  
        ROLLBACK;  
        SELECT TRY_CAST(  
               (  
                   SELECT 'Error occurred !  ' + ERROR_MESSAGE() AS OutputMessage,  
                          500 AS OutputCode  
                   FOR JSON PATH  
               ) AS VARCHAR(MAX)) AS Output_JSON  
    END CATCH  
END
GO