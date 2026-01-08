

/*
-- =================================================================================================================
created on    Author                 description
25/04/2024    Esakiya Palani         Sucessful excecution of will return all the clients for the specific User along with data consent details
-- =================================================================================================================


exec usp_getclientsbyuserid '737D3B3A-164D-4A79-BC6D-8B947781C0E2' 
*/
CREATE PROCEDURE [dbo].[usp_getclientsbyuserid_v1] (@UserInfoUId uniqueidentifier)
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION;
        IF exists (select 1 from UserRoleMap where UserInfoUId = @UserInfoUId)
        BEGIN
            select c.clientUId,c.name,c.logo,c.industry,ds.consent,ds.consentGivenDate,LTRIM(RTRIM(CAST(ds.consentGivenTime as CHAR))) consentGivenTime,ds.consentValidDate,LTRIM(RTRIM(CAST(ds.consentValidTime as CHAR))) consentValidTime,
				   ds.consentProvider,ds.dataSource,ds.inputBy,ds.comments
            from Client c left join DataConsent ds on ds.clientUId=c.clientUId and ds.RowStatusUId='00100000-0000-0000-0000-000000000000'
            where c.ClientUId in (
                                   select ClientUId from UserRoleMap where UserInfoUId = @UserInfoUId
								   and RowStatusUId='00100000-0000-0000-0000-000000000000'
                               )
			and c.RowStatusUId='00100000-0000-0000-0000-000000000000'
        END
        ELSE
            Throw 50000, 'User doesnot exist', 1
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        SELECT ERROR_MESSAGE() AS ErrorMessage;
    END CATCH;
END
GO