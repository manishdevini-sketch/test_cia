    
/*                            
Procedure:          [usp_getuserinfotemplatemasterdata]                         
Create Date:        2024-08-20                           
Author:             Aastha Raj                            
Description:        This SP will return Master data of program and project for User Info template                        
Call by:            Repo - [Admin]                            
Affected/ Used table(s): Program    
       Project    
       Client        
             
    
                        
Used By:            Master data of User Info template                         
Usage 1:            EXEC dbo.[usp_getuserinfotemplatemasterdata]                           
   @clientUId = 'C1167835-FC4B-4ACA-9D1E-ADC43870D5FC'
                                   
****************************************************************************************************                            
SUMMARY OF CHANGES                            
Date(yyyy-mm-dd)    Author              Comments                            
------------------- ------------------- ------------------------------------------------------------                            
2024-08-20          Aastha Raj          Created Stored procedure for getting the project and program for Master data of User Info template 
**************************************************************************************************                            
*/ 

CREATE PROCEDURE [dbo].[usp_getuserinfotemplatemasterdata] (@clientUId uniqueidentifier)
AS
BEGIN  

BEGIN TRY       
BEGIN TRANSACTION  

DECLARE @RowStatusId as nvarchar(max)    
    
SET @RowStatusId = '00100000-0000-0000-0000-000000000000' 

 DECLARE @error nvarchar(max)   
   Set @error = dbo.fn_convert_error('422','ClientId does not exist')  

IF not exists (select 1 from Client where clientUId = @clientUId     
   and RowStatusUId=@RowStatusId  )        
     THROW 50000, @error, 1;   

	 DECLARE @clientname nvarchar(max)  
	 DECLARE @clientid nvarchar(max) 

   
select
prm.Name as Program,
string_Agg(prj.Name,'|') as Project
into #userinfotemp
from program prm left join project prj on prj.programuid=prm.programuid 
join client c on c.clientuid=prm.clientuid and
prm.RowStatusUId=@RowStatusId and     
prj.RowStatusUId=@RowStatusId and 
c.RowStatusUId=@RowStatusId 
where prm.ClientUId= @clientUId      
group by prm.programuid,prm.Name


select @clientname=name from Client where clientUId = @clientUId     
   and RowStatusUId=@RowStatusId

   SELECT(
  (  select * from #userinfotemp 
   FOR JSON PATH,INCLUDE_NULL_VALUES                      
 ) ) AS Output_JSON ,@clientUId AS clientId ,@clientname  AS clientName

COMMIT TRANSACTION;      
      
    END TRY        
    BEGIN CATCH        
        ROLLBACK TRANSACTION;        
        SELECT error = (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE()))    
    END CATCH;        
END
GO

