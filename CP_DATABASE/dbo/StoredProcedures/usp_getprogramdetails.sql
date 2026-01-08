/*  
Procedure:          [dbo].[usp_getprogramdetails]  
Create Date:        2024-02-05  
Author:             Ajay Ghanshala  
Description:        Successful execution of store procedure should return program details for Particular ProgramUId.  

Affected table(s):  Program
                    ProgramPhaseMap
					ProgramPhaseMilestone

Parameter(s):       @programUId 

Usage:				exec [usp_getprogramdetails] @programUId='13B0C999-E868-4A67-9E74-BAFEADF4778D', @clientUId='70247FCD-7ABC-41E2-8C33-81A8158BD714', @userUid='7C527D1D-8152-40E6-BC21-C3BCF6E49D94'

  
*****************************************************************************************************************  
SUMMARY OF CHANGES  
Date(yyyy-mm-dd)    Author              Comments  
------------------- ------------------- -------------------------------------------------------------------------   
2024-02-05			Ajay Ghanshala		Created SP for fetching the program details for specific programUId
2023-02-28			Rohit Mankame		US11696 implementation for key changes
2024-09-27          Manoj Kharade       US24591 Standard UTC format of response for date fields
2024-03-25          Aanchal Trikha      User Story 33541: SP Optimization RN BE Changes and identify code flow removal
2025-02-28          Ajay                Task 37769: Removed the hardcoded error values and messages
*****************************************************************************************************************/

CREATE PROCEDURE [dbo].[usp_getprogramdetails]
    @programUId Uniqueidentifier,
    @clientUId Uniqueidentifier,
    @userUId Uniqueidentifier,
    @restrictedUserUid UNIQUEIDENTIFIER = NULL
AS          
BEGIN          
 SET NOCOUNT ON         
    BEGIN TRY          
              
        DECLARE @ProgramsWithAccess TABLE (id uniqueidentifier);          
        Declare @active UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000' ;         
  Declare @status Varchar = 'Draft';      
  Declare @errorDetails Varchar(100) = 'Error in fetching Program details,  ';     
  DECLARE @Phasenotexist VARCHAR(100) = 'phase doesnot exist for the Program';    
 DECLARE @Programuidnotexist VARCHAR(100) = 'ProgramUId doesnot exist';    
 DECLARE @Usernotexist VARCHAR(100) = 'User doesnot exists for given ClientUid';    
  DECLARE @errorMessage VARCHAR(255);    
        DECLARE @errorCode INT;    
  SET @errorCode = 50000;    
      
        IF @restrictedUserUid IS NOT NULL          
            BEGIN          
        INSERT INTO @ProgramsWithAccess          
        select a.id          
        from [dbo].[fn_programAccessWithRead](@restrictedUserUid) as a          
    END          
          
   IF exists(          
   select 1          
    from UserRoleMap          
    where UserInfoUId=@userUId and ClientUId=@clientUId          
        and RowStatusUId = @active          
   )          
   BEGIN          
        IF exists ( select 1          
        from Program          
        where ProgramUId = @programUId and ClientUId=@clientUId and RowStatusUId = @active)          
   BEGIN          
            IF exists          
        (          
            select 1          
            from Program p          
                inner Join ProgramPhaseMap ppm on p.ProgramUId=ppm.ProgramUId          
            where p.ProgramUId = @programUId and p.ClientUId=@clientUId          
                and p.RowStatusUId = @active          
                and ppm.RowStatusUId = @active          
                or p.Status != @status          
        )          
        BEGIN           
                       SELECT p.Name AS title,          
                        p.Description AS description,          
                        p.Sponsor AS sponsor,          
                        p.ProgramLead AS leads,          
                        p.programType,          
                        p.ClientUId as clientId,          
                        (          
                                  SELECT ppmp.ProgramPhaseUId as id,          
                            ppmp.PhaseDescription as name,          
                            FORMAT(ppmp.StartDate,'yyyy-MM-ddTHH:mm:ss.fffZ') as startDate,          
                            FORMAT(ppmp.EndDate,'yyyy-MM-ddTHH:mm:ss.fffZ') as endDate,          
                            (                  
           SELECT ppmi.ProgramPhaseMilestoneUId as id,          
           ppmi.MilestoneTitle as name,          
           FORMAT(ppmi.MilestoneDate,'yyyy-MM-ddTHH:mm:ss.fffZ') as eventDate          
           FROM ProgramPhaseMilestone ppmi          
          
           WHERE ppmi.ProgramPhaseUId=ppmp.ProgramPhaseUId          
            and ppmi.RowStatusUId = @active         
                                            ORDER BY MilestoneDate ASC          
           FOR JSON PATH, INCLUDE_NULL_VALUES                                                        
      ) AS milestones          
                                FROM ProgramPhaseMap ppmp          
          
                                WHERE ppmp.ProgramUId = p.ProgramUId          
                                    AND ppmp.RowStatusUId = @active          
                                ORDER BY ppmp.StartDate ASC          
                                FOR JSON PATH, INCLUDE_NULL_VALUES          
                        ) AS phases          
          
                    FROM Program p          
                    WHERE p.ProgramUId = @programUId and p.ClientUId=@clientUId          
                        AND p.RowStatusUId = @active          
                        AND          
                        (          
                            @restrictedUserUid IS NULL OR          
                        (@restrictedUserUid IS NOT NULL AND p.ProgramUId IN (select id          
                        from @ProgramsWithAccess))          
                        )            
            END          
        ELSE       
  BEGIN                  
   SET @errorCode = @errorCode;      
   SET @errorMessage = @errorDetails + @Phasenotexist;  
            Throw @errorCode,  @errorMessage , 1;          
        END         
  END      
      ELSE        
   BEGIN              
   SET @errorCode = @errorCode;  
   SET @errorMessage = @errorDetails + @Programuidnotexist;  
            Throw @errorCode,  @errorMessage, 1;          
  END      
    END          
   ELSE        
   BEGIN               
   SET @errorCode = @errorCode;  
    SET @errorMessage = @errorDetails + @Usernotexist;  
            Throw @errorCode, @errorMessage, 1;        
   END      
 END TRY          
    BEGIN CATCH  
  SET @errorDetails = ERROR_MESSAGE();     
   SELECT @errorDetails AS ErrorMessage, 500 as ErrorCode   
    END CATCH          
END
GO
