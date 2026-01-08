
/*
Procedure:          [usp_getproject]
Author:             Khushbu Jain
Description:        This SP will return single project detail
Call by:            Repo - [CP_Admin]
Affected table(s): 
Used By:            API to read single project
Usage:              EXEC dbo.[usp_getproject]                       
*/
--exec [dbo].[usp_getproject] @id ='52D9E389-4502-4B6D-B194-C2232BB799ED'
-- select * from Program where programuid='A36CE81D-2906-4D91-B068-32C6C114DC64'
-- select * from Project where programuid='A36CE81D-2906-4D91-B068-32C6C114DC64'
--update project 
--set RowStatusUId = '00200000-0000-0000-0000-000000000000'
--where ProjectId='29'

/****************************************************************************************************
SUMMARY OF CHANGES
Date(yyyy-mm-dd)    Author              Comments
------------------- ------------------- ------------------------------------------------------------
                    Khushbu Jain		Created SP 
2024-02-26          Roopa Nagappa   Property name changes for US 11400 - sprint 17
2024-07-03          Ramesh          Added check P.RowStatusUId = '00100000-0000-0000-0000-000000000000' for US 18151 - sprint 17
2024-10-01			Manoj Kharade		US24591 implementation for UTC date format
***************************************************************************************************/

CREATE PROCEDURE [dbo].[usp_getproject] @id uniqueidentifier  
AS  
BEGIN  
    SET NOCOUNT ON;  
  
    BEGIN TRY  
  
        if exists (Select projectUID from Project where ProjectUId = @ID)  
            SELECT TRY_CAST(  
                   (  
                       Select Name as title,  
                              programUId as programId,  
                              projectUId as projectId,  
							  P.Status as status,
                              ProjectDescription as description,  
                              ChangeManagementLeads as leads,  
                              workstreams =  
                              (  
                                  Select PM.ProjectWorkStreamMapUId as id,  
                                         PM.WorkStreamName as name,  
                                          ISNULL(PM.IdentityLead, '') as identityLead 
                                  from ProjectWorkStreamMap PM  
                                  where PM.ProjectUId = @Id  
                                        and PM.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
                                  for JSON PATH  
                              ),  
                              phases =  
                              (  
                                  Select PPM.ProjectPhaseUId as id,  
                                         PPM.PhaseDescription as name,  
                                         FORMAT(PPM.StartDate,'yyyy-MM-ddTHH:mm:ss.fffZ') as startDate,  
                                         FORMAT(PPM.EndDate,'yyyy-MM-ddTHH:mm:ss.fffZ') as endDate,  
                                         milestones =  
                                         (  
                                             Select PMI.ProjectPhaseMilestoneUId as id,  
                                                    PMI.MilestoneTitle as name,  
                                                    FORMAT(PMI.Milestonedate,'yyyy-MM-ddTHH:mm:ss.fffZ') as eventDate  
                                             from ProjectPhaseMilestone PMI  
                                             where PMI.ProjectPhaseUId = PPM.ProjectPhaseUId  
                                                   and PMI.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
                                             ORDER BY eventDate ASC  
                                             for JSON PATH  
                                         )  
                                  from ProjectPhaseMap PPM  
                                  where PPM.ProjectUId = @Id  
                                        and PPM.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
                                  ORDER BY PPM.StartDate ASC  
                               for JSON PATH, INCLUDE_NULL_VALUES  
                              )  
                       from Project P  
                       where P.ProjectUId = @id and P.RowStatusUId = '00100000-0000-0000-0000-000000000000'  
                       FOR JSON PATH, INCLUDE_NULL_VALUES  
                   ) AS NVARCHAR(MAX)) AS data  
        else  
            SELECT TRY_CAST(  
                   (  
                       SELECT 'Provided invalid GUID' AS OutputMessage,  
                              404 AS OutputCode  
                       FOR JSON PATH  
                   ) AS VARCHAR(MAX)) AS Output_JSON  
  
    END TRY  
    BEGIN CATCH  
        SELECT ERROR_MESSAGE() AS ErrorMessage;  
    END CATCH;  
END;
GO
