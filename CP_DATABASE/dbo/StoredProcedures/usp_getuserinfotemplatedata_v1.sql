/*                            
Procedure:          [usp_getuserinfotemplatedata]                         
Create Date:        2024-08-14                           
Author:             Aastha Raj                            
Description:        This SP will return userinfo for template data                        
Call by:            Repo - [Admin]                            
Affected/ Used table(s): UserInfo    
       UserRolemap    
       UserProgrammap    
       userprojectmap    
       program    
       project    
       Client    
       masterlistitem    
    
                        
Used By:            User Info template                         
Usage 1:            EXEC dbo.[usp_getuserinfotemplatedata]                               
     @clientUId = '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE'                                
                                         
****************************************************************************************************                            
SUMMARY OF CHANGES                            
Date(yyyy-mm-dd)    Author              Comments                            
------------------- ------------------- ------------------------------------------------------------                            
2024-08-14          Aastha Raj          Created Stored procedure       
2025-01-21          Micah Aves          Fixed bug 30797   
2025-03-31			Micah Aves			Task 37671 - User Info Template Improvements
**************************************************************************************************                            
*/     
    
    
CREATE PROCEDURE [dbo].[usp_getuserinfotemplatedata_v1]      
@clientUId uniqueidentifier ,       
@UserInfoUId UNIQUEIDENTIFIER      
AS             
BEGIN        
BEGIN TRY             
BEGIN TRANSACTION        
DECLARE @RowStatusId as nvarchar(max)          
SET @RowStatusId = '00100000-0000-0000-0000-000000000000'       
   DECLARE @error nvarchar(max)        
   Set @error = dbo.fn_convert_error('422','ClientId does not exist.')        
   IF exists (select 1 from Client where clientUId = @clientUId           
   and RowStatusUId=@RowStatusId  )              
   BEGIN        
   Set @error = dbo.fn_convert_error('403','Forbidden')        
   IF Not Exists (SELECT userInfo.userInfoUID           
        FROM UserInfo userInfo              
        INNER JOIN UserRoleMap rolemap on rolemap.UserInfoUId = userInfo.UserInfoUId and rolemap.RowStatusUId = @RowStatusId             
        WHERE userInfo.userInfoUId = @UserInfoUId             
  AND rolemap.clientuid = @clientUId      
        AND userInfo.RowStatusUId = @RowStatusId        
        )                
        THROW 50000, @error, 1;              
SELECT TRY_CAST((           
  SELECT  
    CASE 
        WHEN LEN(ui.Name) - LEN(REPLACE(ui.Name, ',', '')) >= 2 THEN  
            LTRIM(RTRIM(SUBSTRING(ui.Name, CHARINDEX(',', ui.Name, CHARINDEX(',', ui.Name) + 1) + 2, LEN(ui.Name))))  -- Everything after the second comma and space
        ELSE 
            CASE 
                WHEN CHARINDEX(',', ui.Name) > 0 THEN 
                    LTRIM(RTRIM(SUBSTRING(ui.Name, CHARINDEX(',', ui.Name) + 2, LEN(ui.Name))))  -- Everything after the first comma and space
                ELSE 
                    ui.Name  -- If there is no comma, treat the entire Name as FirstName
            END
    END AS FirstName,

    -- Extract LastName: Everything before the second comma (if it exists)
    CASE 
        WHEN LEN(ui.Name) - LEN(REPLACE(ui.Name, ',', '')) >= 2 THEN  
            LTRIM(RTRIM(LEFT(ui.Name, CHARINDEX(',', ui.Name, CHARINDEX(',', ui.Name) + 1) - 1)))  -- Everything before the second comma
        ELSE 
            CASE 
                WHEN CHARINDEX(',', ui.Name) > 0 THEN 
                    LTRIM(RTRIM(LEFT(ui.Name, CHARINDEX(',', ui.Name) - 1)))  -- Everything before the first comma
                ELSE 
                    ''  -- If no comma, treat LastName as empty
            END
    END AS LastName, 
ui.EmailId as Email,          
mi.Name AS Role,            
CASE                   
WHEN prm.[Create] = 1 or uprj.[Create] = 1 THEN 'Create'          
WHEN prm.[Create] IS NULL AND uprj.[Create] IS NULL AND mi.Name LIKE '%Viewer%' THEN 'View'      
WHEN prm.[Create] IS NULL AND uprj.[Create] IS NULL THEN 'Create'          
      ELSE 'View'  end as Access,      
CASE     
WHEN mi.Name Like 'Program%' THEN    
string_Agg(p.Name,'|')    
ELSE dbo.fn_DistinctWords_pipe(string_Agg( pp.Name,'|')) END    
as Program,           
string_Agg(prj.Name,'|') as Project,         
'Active' AS Status            
from UserInfo ui inner join              
UserRoleMap ur on ui.UserInfoUId=ur.UserInfoUId           
and ur.RowStatusUId= @RowStatusId and             
ui.RowStatusUId= @RowStatusId            
Join masterlistitem mi on mi.MasterListItemUId=ur.RoleUId           
and mi.RowStatusUId= @RowStatusId             
Join Client c on c.ClientUId = ur.ClientUId           
and c.RowStatusUId= @RowStatusId            
Left Join userprogrammap prm on prm.UserRoleMapUId = ur.UserRoleMapUId           
and prm.RowStatusUId=@RowStatusId            
Left Join UserProjectMap uprj on uprj.UserRoleMapUId = ur.UserRoleMapUId          
and uprj.RowStatusUId=@RowStatusId           
Left Join program p on p.ProgramUId = prm.ProgramUId          
and prm.RowStatusUId=@RowStatusId           
Left Join project prj on  prj.ProjectUId=uprj.ProjectUId    
and prj.RowStatusUId=@RowStatusId          
     
LEFT JOIN Program pp on    
pp.ProgramUId =  prj.ProgramUId    
and pp.RowStatusUId=@RowStatusId         
where ur.ClientUId= @clientUId              
group by ui.UserInfoUId,c.Name,c.ClientUId, ui.Name,ui.EnterpriseId,ui.EmailId,mi.Name,prm.[create],uprj.[create]     
FOR JSON PATH,INCLUDE_NULL_VALUES           
) AS NVARCHAR(MAX)) AS Output_JSON      
    
     
      
END            
ELSE              
            Throw 50000,@error, 1              
COMMIT TRANSACTION;            
    END TRY              
    BEGIN CATCH              
        ROLLBACK TRANSACTION;              
        SELECT error = (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE()))          
    END CATCH;              
END
GO