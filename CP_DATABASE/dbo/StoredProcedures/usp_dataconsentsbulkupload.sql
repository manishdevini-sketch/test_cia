

/**  
-- =============================================  
Procedure:          [usp_dataconsentsbulkupload]  
Create Date:        2024-05-07  
Author:             Vijayvardhan Reddy
Affected Table :    DataConsents
Description:        This SP will bulk INSERT/UPDATE DataConsents
-- =============================================  
  
Usage :
EXEC [dbo].[usp_dataconsentsbulkupload]
@JsonCsvData=N'[{
    "ClientId": null,
    "ClientName": "ISStestClient",
    "Industry": "Industry1",
    "DataConsent": "Y",
    "Dateconsentgiven": "5/07/2024",
    "Timeconsentgiven": "8:30:00 AM",
    "Dateconsentvaliduntil": "5/20/2024",
    "Timeconsentvaliduntil": "8:30:00 AM",
    "Nameofindividualprovidingconsent": "Person 1",
    "Datasource": "TGPS",
    "Inputmadeby": "People 1",
    "Comments": "testing"
},{
    "ClientId": "0259691A-E2D1-452C-AEC4-30E01400FE7A",
    "ClientName": "RN",
    "Industry": "Industry2",
    "DataConsent": "Y",
    "Dateconsentgiven": "5/07/2024",
    "Timeconsentgiven": "8:30:00 AM",
    "Dateconsentvaliduntil": "5/20/2024",
    "Timeconsentvaliduntil": "8:30:00 AM",
    "Nameofindividualprovidingconsent": "Person 1",
    "Datasource": "Data from power BI",
    "Inputmadeby": "People 1",
    "Comments": "testing"
},
{
    "ClientId": "0259691A-E2D1-452C-AEC4-30E01400FE7A",
    "ClientName": "RN",
    "Industry": "Industry2",
    "DataConsent": "Y",
    "Dateconsentgiven": "5/07/2024",
    "Timeconsentgiven": "8:30:00 AM",
    "Dateconsentvaliduntil": "5/20/2024",
    "Timeconsentvaliduntil": "8:30:00 AM",
    "Nameofindividualprovidingconsent": "Person 1",
    "Datasource": "TGPS",
    "Inputmadeby": "People 1",
    "Comments": "testing"
}]',
@userInfoId='DFA4E006-56DC-43FE-8757-023C3D291735'   
*/

CREATE PROCEDURE [dbo].[usp_dataconsentsbulkupload]              
@JsonCsvData NVARCHAR(MAX),
@userInfoId UNIQUEIDENTIFIER 

AS
BEGIN
	BEGIN TRY
		BEGIN TRANSACTION;
		DECLARE @Active NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'; 
		DECLARE @InActive NVARCHAR(MAX) ='00200000-0000-0000-0000-000000000000';
			CREATE TABLE #inputdata (clientId UNIQUEIDENTIFIER,
									 clientName NVARCHAR(256),
									 industry NVARCHAR(256),
									 consent NVARCHAR(1),
									 consentGivenDate DATE,
									 consentGivenTime TIME,
									 consentValidDate DATE,
									 consentValidTime TIME,
									 consentProvider NVARCHAR(255),
									 dataSource NVARCHAR(50),
									 inputBy NVARCHAR(255),
									 comments NVARCHAR(2000))
			INSERT INTO #inputdata
			SELECT  JSON_VALUE(value,'$.ClientId'),
					JSON_VALUE(value,'$.ClientName'),
					JSON_VALUE(value,'$.Industry'),
					JSON_VALUE(value,'$.DataConsent'),
					JSON_VALUE(value,'$.Dateconsentgiven'),
					JSON_VALUE(value,'$.Timeconsentgiven'),					
					JSON_VALUE(value,'$.Dateconsentvaliduntil'),
					JSON_VALUE(value,'$.Timeconsentvaliduntil'),
					JSON_VALUE(value,'$.Nameofindividualprovidingconsent'),
					JSON_VALUE(value,'$.Datasource'),
					JSON_VALUE(value,'$.Inputmadeby'),
					JSON_VALUE(value,'$.Comments')
			FROM OPENJSON(@JsonCsvData)
			
			DECLARE @error VARCHAR(MAX)

			-----------------------------------------------------------------------------
			------------------------------Validations------------------------------------
			-----------------------------------------------------------------------------
			CREATE TABLE #noId (clientName NVARCHAR(256),industry NVARCHAR(256))
			CREATE TABLE #yesId (clientId UNIQUEIDENTIFIER,clientName NVARCHAR(256),industry NVARCHAR(256))
			
			INSERT INTO #noId(clientName,industry)
			SELECT DISTINCT clientName,industry
			FROM #inputdata WHERE clientId IS NULL

			INSERT INTO #yesId(clientId,clientName,industry)
			SELECT DISTINCT clientId,clientName,industry
			FROM #inputdata WHERE clientId IS NOT NULL

			
			

			SET @error = dbo.fn_convert_error('422', 'Invalid ClientId or ClientName or Industry')
			IF(((SELECT COUNT(*) FROM #noId) != (SELECT COUNT(c.ClientUId) FROM Client c 
							JOIN #noId n on c.Name = n.clientName
							and c.Industry = n.industry 
							and c.RowStatusUId = @Active)) OR 
			   ((SELECT COUNT(*) FROM #yesId) != (SELECT COUNT(c.ClientUId) FROM Client c 
							JOIN #yesId y on c.ClientUId = y.clientId
							and c.Name = y.clientName
							and c.Industry = y.industry 
							and c.RowStatusUId = @Active)))
			BEGIN
				THROW 50000, @error, 1;
			END
			----------------------------------------------------------------------------------------------
			-------------------------------------BEGIN TRANSACTION----------------------------------------
			UPDATE #inputdata
			SET clientId = c.ClientUId
			FROM #inputdata i 
			JOIN Client c on c.Name = i.clientName 
			and c.Industry = i.industry
			and c.RowStatusUId = @Active			

			UPDATE DataConsent 
			SET RowStatusUId=@InActive,
				ModifiedOn = GETDATE(),
				ModifiedBy = @userInfoId
			FROM #inputdata i 
			JOIN DataConsent dc on dc.ClientUId = i.clientId
			and dc.DataSource = i.dataSource			
			and dc.RowStatusUId = @Active

			INSERT INTO DataConsent(ClientUId,
									Consent,
									ConsentGivenDate,
									ConsentGivenTime,
									ConsentValidDate,
									ConsentValidTime,
									ConsentProvider,
									DataSource,
									InputBy,
									Comments,
									CreatedBy,
									ModifiedBy)
			SELECT  clientId,
					consent,
					consentGivenDate,
					consentGivenTime,	
					consentValidDate, 	
					consentValidTime, 	
					consentProvider, 	
					dataSource, 		
					inputBy, 			
					comments,
					@userInfoId,
					@userInfoId
			FROM #inputdata

-------------------------------------BEGIN INSERTION FOR BULKHISTORY----------------------------------------
INSERT INTO BulkHistory
        (Type,TransactionType,RecordsCount,Status,CreatedBy)
    VALUES
        (	'ClientConsent',
            'Upload',
            (select count(*) FROM #inputdata),
            'SUCCESS',
            @userInfoId
        )
		
-------------------------------------BEGIN INSERTION END----------------------------------------
			
			SELECT TRY_CAST(              
                   (              
                       SELECT 'Success!' AS OutputMessage, 1 AS OutputCode FOR JSON PATH              
                   ) AS VARCHAR(MAX)) AS Output_JSON 
			
		COMMIT TRANSACTION;
	END TRY
	BEGIN CATCH              
        -- Handle any errors that occur during the execution.                              
        -- Roll back the transaction and return an error message.                              
        PRINT 'ROLLBACK'              
        ROLLBACK TRANSACTION              
        SELECT (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE())) AS error   
    END CATCH     
END

