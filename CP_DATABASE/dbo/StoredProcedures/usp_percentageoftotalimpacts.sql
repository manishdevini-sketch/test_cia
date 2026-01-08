                   
/*                        
    Procedure : [dbo].[usp_percentageoftotalimpacts]                        
    Author     : Vijayvardhan Reddy                        
    Create Date: 2024-08-29                        
    Description: This SP will calculate percentage of total changeimpacts for Program and Project                         
    Call by:            Repo -  CP_Admin                         
    Usage:             EXEC [dbo].[usp_percentageoftotalimpacts] @projectIds = 'C2DFB48C-4C55-4432-B781-54AF6C9310D8,CDDEDC12-2D4D-4CC7-82BD-5EDD3BDBD8EE,34C83A8C-BD3C-4B0E-BF78-AFD45B39F7A1,CF115803-F7D8-4178-A6DA-B3F535CD687C,15A26DFF-CAC8-489B-B18A-3AAEF37A9403,28CDDEAF-BF51-4B8F-A20F-73D5010210C5,EB221F01-9F0E-4708-8B81-D41AA55E0016,A911631D-C498-491F-884C-DB53A4ED5E78,7467A701-B5CC-4078-B115-E75CB7919BFD,A65DA1D3-5601-4332-947B-E82C7EA958D5,6AA115CF-EDFB-4A96-A046-E927BFE760F4,1392A380-6FEF-4AF1-A7B5-ED92503945CF,A13143C5-0971-42DD-A9D1-EE015262F3A0,C04AF467-E435-4405-B854-F88A3301D390,14A80763-8628-443D-AAE0-CB7E96EB4F28,5856942D-8A1F-4D4B-B0F9-CCE8D0A481B8,9F6409BC-543A-4E79-BAF5-7903EA268F37,46ED2543-E0DF-4380-AD8D-6B5F137D7DEB,2266B411-C794-4FD5-86BC-732F5E147745,D7257E2C-C1E8-40F6-A801-7BE98D81970A,9B4E4688-F526-48BD-AC15-7F381EE436C2,AB36EE2B-D690-4F02-932A-848BA37AD376,76B9BBDF-8B7B-4124-B981-8ACBEF311001,BD686A21-C4FD-4D6B-BA0F-8C96B44057BD,FAA8DE20-C4CC-4835-93F1-8E034622DFEF,FE3B7180-05C5-4DB0-B3BF-8F7CD11B6F37,CACC6E8B-1EC4-4253-B18D-C1F2B18861C2,ADF7E08E-4F8F-417F-9345-A619F1F5ABE6,E9E14A42-4A10-492D-9F6C-979C0B1F6669,150B5286-7D54-4476-9FF2-9FA2FA81E027,A1C4D0C8-BCE1-4D55-8192-3EA11D067506,1B319591-C4F9-4AD8-8C8E-2709604F4022,B75EECF7-1CE3-400D-AAF1-2A4D4CD161C6,DB7F66D8-DB39-43DE-BBA7-49C99119A89F,5AEA30D9-167C-4CE3-8FA7-4B560EDFF3F5,B859B520-2C3B-4444-8918-4E0674F30747,C625DFD9-566C-4973-BDF8-563D0B55CD50,4DC7F1D2-52C2-4ED4-AA96-52A645C44AEB,6A55180F-2B50-4DE8-BE91-535B28D8480F,215B00F7-B2A5-4CFF-9D0A-0238DD86AB03,5EE07F9F-EDB2-4F0D-8603-035250871AAD,E4D91984-6E08-4AB7-AA71-04DC8A6EE3A5,86E82963-C04C-4408-9E08-0CBC8911D106,C579DA46-B42C-40AE-AD14-0EFBC2F3DBB9,7830640E-4EF9-4C1F-84FF-15992F777812,29F73B4F-695E-401D-9100-1CD3CD80D030,492B02A0-E50F-4593-8BBE-2D5515989B40,599A127E-1C4E-4EC2-A499-2DC22FB0198A,C9C059C6-469C-40DD-8A38-316527A0223D,C6903B8C-71C2-4CC8-8DCC-3394067F1106,BF219957-F28B-4816-9479-34647ED1775A,D4CA6C8D-6F48-4493-8313-01B31E9A3979,0DFB5CD8-716A-47A8-83C4-A04C944CCFFD,8CDA3618-A7AA-4C41-B567-A198891A61F9,82853E89-B4B5-4AC7-9518-969B7E465190,0EAB557C-6542-4E15-8EC9-7B7BE5D43954,E7E9F325-4093-4625-A323-C8C000E52027,21AF8FE5-DCA7-42D1-AC3D-6DFA3CE47D95,E38360E9-F05E-406F-AE00-CE99B1D1D2F8,DF1DDFA0-1500-4C81-969F-8727EC393FA9,AF075AF2-F683-4B45-BABA-B84ACD729408,0A56746A-9326-4F22-859B-A61F9BD4DA85,F42E82BA-99B9-4207-80FA-0BF39F1062C9,6619363C-BF53-4CF8-BFB5-1454C113DA82,637CEC05-3DA7-4F52-ADCA-6A15C735E19C,9FA0B145-CC23-4755-B422-899F45057B98,A06010B3-958F-4689-8D76-2BA8E13C9B23,C1C6BCA0-436C-4781-B263-5EA3F7A52B53,C40F4BAD-BE15-4611-AFD4-6C8C6B952AB2,6527952A-D309-4062-97DE-77B782F598DC,B52DE47E-A4F3-41B2-8880-AFF4C33C99D7'                                       
*/
-- =============================================    
CREATE PROCEDURE [dbo].[usp_percentageoftotalimpacts] (@projectIds NVARCHAR(max)     
)      
AS      
  BEGIN      
      BEGIN try      
  DECLARE @ProjectLevel TABLE      
  (  
   ClientUId NVARCHAR(max),  
   ProjectUId NVARCHAR(max),      
   cicount FLOAT,      
   totalcicount FLOAT      
  )      
      
  DECLARE @ProgramLevel TABLE      
  (    
   ClientUId NVARCHAR(max),  
   ProgramUId NVARCHAR(max),      
   cicount FLOAT,      
   totalcicount FLOAT      
  )   
    
  DECLARE @ClientLevel TABLE      
  (    
   ClientUId NVARCHAR(max),       
   totalcicount FLOAT      
  )  
      
  INSERT INTO @ProjectLevel (ClientUId,projectuid,cicount)      
  select ct.clientuid,proj.projectuid,count(ci.changeimpactuid) as cicount      
  from project proj  
  join program prog on prog.ProgramUId=proj.ProgramUId  
  join client ct on ct.ClientUId=prog.ClientUId   
  join changeimpact ci on ci.projectuid=proj.projectuid and ci.ChangeImpactStatus != 'Descoped'      
  where proj.rowstatusuid='00100000-0000-0000-0000-000000000000'        
  and ci.rowstatusuid='00100000-0000-0000-0000-000000000000'    
  and ct.rowstatusuid='00100000-0000-0000-0000-000000000000'  
  and prog.rowstatusuid='00100000-0000-0000-0000-000000000000'  
  and proj.ProjectUId in (SELECT value FROM String_split(@projectIds, ','))      
  GROUP BY ct.clientuid,proj.projectuid         
      
  INSERT INTO @ProgramLevel (ClientUId,programuid,cicount)      
  select ct.clientuid,prog.programuid,count(ci.changeimpactuid) as cicount      
  from project proj      
  join program prog on proj.programuid=prog.programuid   
  join client ct on ct.ClientUId=prog.ClientUId   
  join changeimpact ci on ci.projectuid=proj.projectuid  and ci.ChangeImpactStatus != 'Descoped'          
  where proj.rowstatusuid='00100000-0000-0000-0000-000000000000'      
  and prog.rowstatusuid='00100000-0000-0000-0000-000000000000'      
  and ci.rowstatusuid='00100000-0000-0000-0000-000000000000'   
  and ct.rowstatusuid='00100000-0000-0000-0000-000000000000'  
  and proj.ProjectUId in (SELECT value FROM String_split(@projectIds, ','))      
  GROUP BY ct.clientuid,prog.programuid  
    
  INSERT INTO @ClientLevel(ClientUId,totalcicount)  
  select ct.clientuid,count(ci.changeimpactuid) as totalcicount      
  from project proj      
  join program prog on proj.programuid=prog.programuid   
  join client ct on ct.ClientUId=prog.ClientUId   
  join changeimpact ci on ci.projectuid=proj.projectuid  and ci.ChangeImpactStatus != 'Descoped'               
  where proj.rowstatusuid='00100000-0000-0000-0000-000000000000'      
  and prog.rowstatusuid='00100000-0000-0000-0000-000000000000'      
  and ci.rowstatusuid='00100000-0000-0000-0000-000000000000'   
  and ct.rowstatusuid='00100000-0000-0000-0000-000000000000'  
  and proj.ProjectUId in (SELECT value FROM String_split(@projectIds, ','))      
  GROUP BY ct.clientuid      
    
  UPDATE pl  
        SET totalcicount = cl.totalcicount  
        FROM @ProgramLevel pl  
        JOIN @ClientLevel cl ON pl.ClientUId = cl.ClientUId            
          
  
  UPDATE pl  
        SET totalcicount = cl.totalcicount  
        FROM @ProjectLevel pl  
        JOIN @ClientLevel cl ON pl.ClientUId = cl.ClientUId    
        
  SELECT ProjectUId,cicount,totalcicount,      
   CAST(cicount AS FLOAT) / NULLIF(CAST(totalcicount AS FLOAT), 0) AS PercentageOfCI       
  from @ProjectLevel      
      
  SELECT ProgramUId,cicount,totalcicount,      
   CAST(cicount AS FLOAT) / NULLIF(CAST(totalcicount AS FLOAT), 0) AS PercentageOfCI       
  from @ProgramLevel      
        
      END try      
      BEGIN catch      
          SELECT Error_message() AS Error      
      END catch      
  END
GO
