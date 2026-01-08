/**  
-- =============================================  
Function:          [fn_LabelName]  
Create Date:        2024-01-04  
Author:             Nidhi Jawa
Affected Table :    Level01,Level02, Level03
Description:        This function will return the dynamic label names 
Call by:            Repo - [CP_Admin]  
-- =============================================  
  
Usage :
*/

CREATE  FUNCTION [dbo].[fn_LabelName]
(
  @Field NVARCHAR(MAX)  ,
  @ClientId uniqueidentifier
)
RETURNS NVARCHAR(MAX)
AS
BEGIN
  DECLARE @Result NVARCHAR(MAX);
  
  SELECT @Result = (SELECT LabelName 
  FROM ClientLabelMap cmap 
  INNER JOIN Client c on c.ClientUId = cmap.ClientUId and c.RowStatusUId = '00100000-0000-0000-0000-000000000000'
  WHERE c.ClientUId = @ClientId and cmap.Field = @Field and cmap.RowStatusUId =  '00100000-0000-0000-0000-000000000000')
  RETURN @Result
END
GO

