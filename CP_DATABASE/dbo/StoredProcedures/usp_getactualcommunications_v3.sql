/* Procedure:       [usp_getactualcommunications_v3]    
Create Date:        2024-10-25   
Author:             Anshul Gupta   
Description:        This SP will give actual communication details     
Call by:            Repo - [CP_Communication]   
Affected table(s):      
Used By:            Actual and planned communication graph     
Usage:              
DECLARE @Json NVARCHAR(MAX) = 
'{
    "month": { 
        "01": {
            "startDate": "2023-12-31T16:00:00.000Z",
            "endDate": "2024-01-30T16:00:00.000Z"
        }, 
        "02": {
            "startDate": "2024-01-31T16:00:00.000Z", 
            "endDate": "2024-02-28T16:00:00.000Z" 
        },
		"03": {
			"startDate": "2024-02-29T16:00:00.000Z", 
            "endDate": "2024-03-30T16:00:00.000Z" 
		},
		"04": {
			"startDate": "2024-03-31T16:00:00.000Z", 
            "endDate": "2024-04-29T16:00:00.000Z" 
		},
		"05": {
			"startDate": "2024-04-30T16:00:00.000Z", 
            "endDate": "2024-05-30T16:00:00.000Z" 
		},
		"06": {
			"startDate": "2024-05-31T16:00:00.000Z", 
            "endDate": "2024-06-29T16:00:00.000Z" 
		},
		"07": {
			"startDate": "2024-06-30T16:00:00.000Z", 
            "endDate": "2024-07-30T16:00:00.000Z" 
		}
    }
}';


EXEC usp_getactualcommunications_v3 
@id = '5EE07F9F-EDB2-4F0D-8603-035250871AAD',                                    
@level = 'PROJECT',  
@JsonData=@Json, 
@contenttype=N'',  
@channel=N'Email',  
@workstreams =N'',  
@stakeholders  =N'' ,                        
@location1=N'',  
@location2=N'',  
@location3 =N'' ,  
@bph1 =N'',  
@bph2 =N'',  
@bph3 =N'',  
@level1 =N'',
@level2 =N'',
@level3 =N'',
@restrictedUserUid = NULL  

                             
                                     .     
****************************************************************************************************     
SUMMARY OF CHANGES Date(yyyy-mm-dd)    Author              Comments    
------------------- ------------------- ------------------------------------------------------------     
2023-12-04          Esakiya Palani     Added to new stored procedure         
2024-06-10          Roopa Nagappa     US 17808: revert RBAC   
2024-10-18           NIDHI JAWA        US26506 : fixed location filter    
2024-10-25   Anshul Gupta  US26873 : added level1,level2,level3 in filter  
2024-11-04			Micah Aves			US26636: Change implementation to monthly date range filter      
**************************************************************************************************      
*/  
  
CREATE PROCEDURE [dbo].[usp_getactualcommunications_v3]  
    @id uniqueidentifier,  
    @level nvarchar(max),  
    @channel nvarchar(max),  
    @contenttype nvarchar(max),  
    @JsonData nvarchar(max),  
    @workstreams NVARCHAR(MAX),  
    @stakeholders NVARCHAR(MAX),  
    @location1 NVARCHAR(MAX),  
    @location2 NVARCHAR(MAX),  
    @location3 NVARCHAR(MAX) ,  
    @bph1 NVARCHAR(MAX),  
    @bph2 NVARCHAR(MAX),  
    @bph3 NVARCHAR(MAX),  
    @level1 NVARCHAR(MAX),    
    @level2 NVARCHAR(MAX),    
    @level3 NVARCHAR(MAX),   
    @restrictedUserUid UNIQUEIDENTIFIER = NULL  
  
AS  
  
BEGIN  
    BEGIN TRY  
   CREATE TABLE #Months (
        Month INT,
        StartDate DATETIME,
        EndDate DATETIME
    );

    INSERT INTO #Months (Month, StartDate, EndDate)
    SELECT 
        CAST(month.[key] AS INT) AS Month,
        TRY_CAST(JSON_VALUE(month.value, '$.startDate') AS DATETIME) AS StartDate,
        TRY_CAST(JSON_VALUE(month.value, '$.endDate') AS DATETIME) AS EndDate
    FROM OPENJSON(@JsonData, '$.month') AS month;
  
    CREATE TABLE #ProjectsWithAccess  
    (  
        [id] uniqueidentifier  
    );  
    IF @restrictedUserUid IS NOT NULL  
        BEGIN  
        INSERT INTO #ProjectsWithAccess  
        select a.id  
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a  
    END  
   
 DECLARE @sqlQuery as nvarchar(max)  
     
 --to add the filter conditions  
 DECLARE @condition as nvarchar(max)  
 DECLARE @locationConditions NVARCHAR(MAX) = '';  
 DECLARE @levelConditions NVARCHAR(MAX) = '';  
  
   
 SET @sqlQuery ='select coalesce(count(tb3.communicationUID),0) as actualComms ,   
 m.Month as month from  
 #Months m left join  
 (select distinct tb.CommunicationUId,tb.StartDate from   
 (select distinct comm.CommunicationUId, comm.StartDate from MasterListItem mli   
 join CommContentTypeMap cct on cct. ContentTypeUId=mli.MasterListItemUId  
 and cct.RowStatusUId=''00100000-0000-0000-0000-000000000000'' and mli.RowStatusUId=''00100000-0000-0000-0000-000000000000''  
 join Communication comm on comm.CommunicationUId=cct.CommunicationUId  
    join Project prj on prj.ProjectUId=comm.ProjectUId   
 and prj.RowStatusUId=''00100000-0000-0000-0000-000000000000''  
 where    
 (('''+@level+'''=''PROJECT'' and prj.ProjectUId='''+CAST(@id as nvarchar(max))+''') or   
 ('''+@level+'''=''PROGRAM'' and prj.ProjectUId in (SELECT ProjectUId from Project where ProgramUId = ('''+CAST(@id as nvarchar(max))+'''))))  
 and comm.status = ''Completed'' and comm.RowStatusUId=''00100000-0000-0000-0000-000000000000'' '  
  
   
 IF(LEN(@condition)>0) 
 BEGIN
 SET @sqlQuery=@sqlQuery+@condition  
 END
   
 IF(LEN(@contenttype)>0)  
  BEGIN  
        SET @sqlQuery+=' AND mli.Name in (select value from string_split('''+@contenttype+''','',''))'  
    END  
 SET @sqlQuery+=') tb join (select comm.CommunicationUId,MONTH(comm.StartDate) as Month from Communication comm join MasterListItem mli on mli.MasterListItemUId=comm.ChannelUId  
 and mli.RowStatusUId=''00100000-0000-0000-0000-000000000000''  
 join Project prj on prj.ProjectUId=comm.ProjectUId and prj.RowStatusUId=''00100000-0000-0000-0000-000000000000''  
 where (('''+@level+'''=''PROJECT'' and prj.ProjectUId='''+CAST(@id as nvarchar(max))+''') or   
 ('''+@level+'''=''PROGRAM'' and prj.ProjectUId in (SELECT ProjectUId from Project where ProgramUId = ('''+CAST(@id as nvarchar(max))+'''))))  
 and comm.status = ''Completed'' and comm.RowStatusUId=''00100000-0000-0000-0000-000000000000'''  
   
 IF(LEN(@condition)>0) 
 BEGIN
 SET @sqlQuery=@sqlQuery+@condition  
 END
  
    IF @restrictedUserUid IS NOT NULL  
        BEGIN  
        SET @sqlQuery+=' AND prj.ProjectUId IN (select id  
            from #ProjectsWithAccess) '  
    END  
   
 IF(LEN(@channel)>0)  
  BEGIN  
        SET @sqlQuery+=' AND mli.Name in (select value from string_split('''+@channel+''','',''))'  
    END  
   
 SET @sqlQuery+=')tb1  
 on tb.CommunicationUId=tb1.CommunicationUId'  
   
   ----------------------------------------------------------------------------------------------  
    IF (LEN(@stakeholders) > 0 OR LEN(@level1) > 0 OR LEN(@level2) > 0 OR LEN(@level3) > 0)   
  BEGIN  
   SET @sqlQuery +=  ' INNER JOIN CommLevel04Map cl4map on cl4map.CommunicationUId = tb1.CommunicationUId    
  and cl4map.RowStatusUId=''00100000-0000-0000-0000-000000000000''   
  '    
  END  
  
  --------------------------------------------------  
  
 IF (LEN(@stakeholders) > 0)      
    BEGIN    
        SET @levelConditions += ' and cl4map.Level04UId in (select * from STRING_SPLIT(''' + @stakeholders + ''', '','')) '    
    END           
  
 -----------------------------------------------------------------------------------------------  
 IF (LEN(@level3) > 0 OR LEN(@level2) > 0 OR LEN(@level1) > 0)      
    BEGIN    
        SET @levelConditions += '   
  INNER JOIN Level04Level03Map l4l3m on l4l3m.Level04UId = cl4map.Level04UId   
   and l4l3m.RowStatusUId=''00100000-0000-0000-0000-000000000000''     
  INNER JOIN LevelHierarchy l3 on l3.LevelUId = l4l3m.Level03UId      
   and l3.RowStatusUId=''00100000-0000-0000-0000-000000000000''    
  '      
    END    
 -----------------------------------------------------------------------------------------------  
 IF (LEN(@level2) > 0 OR LEN(@level1) > 0)      
    BEGIN    
        SET @levelConditions += '     
  INNER JOIN LevelHierarchy l2 on l2.LevelUId = l3.parentid      
   and l2.RowStatusUId=''00100000-0000-0000-0000-000000000000''     
  '      
    END    
  
 -----------------------------------------------------------------------------------------------  
 IF (LEN(@level1) > 0)      
    BEGIN    
        SET @levelConditions += '    
  INNER JOIN LevelHierarchy l1 on l1.LevelUId = l2.parentid        
   and l1.RowStatusUId=''00100000-0000-0000-0000-000000000000''       
  '      
    END    
  
 -------------org, ba and sba levecondition start----------------  
 IF ((LEN(@level1) > 0)  OR (LEN(@level2) > 0) OR (LEN(@level3) > 0))     
  SET @levelConditions += ' AND '    
    
    IF (LEN(@level1) > 0)            
    BEGIN      
        SET @levelConditions += ' l1.LevelUId in (select * from STRING_SPLIT(''' + @level1 + ''', '',''))'       
    END            
            
    IF (LEN(@level2) > 0)            
    BEGIN      
  IF (LEN(@level1) > 0)     
  SET @levelConditions += ' OR'    
 SET @levelConditions += ' l2.LevelUId in (select * from STRING_SPLIT(''' + @level2 + ''', '',''))'    
 END            
            
    IF (LEN(@level3) > 0)            
    BEGIN      
  IF ((LEN(@level1) > 0) OR (LEN(@level2) > 0))     
   SET @levelConditions += ' OR'    
    SET @levelConditions += ' l3.LevelUId in (select * from STRING_SPLIT(''' + @level3 + ''', '',''))'       
 END   
  
 SET @sqlQuery += @levelConditions  
    ------------------------org, ba and sba levecondition end-------------  
  
    IF (LEN(@workstreams) > 0)    
    BEGIN  
        SET @sqlQuery += ' INNER JOIN CommWorkstreamMap cwsm on cwsm.CommunicationUId=tb1.CommunicationUId and cwsm.RowStatusUId=''00100000-0000-0000-0000-000000000000'''  
        SET @sqlQuery += ' and cwsm.WorkstreamUId in (select * from STRING_SPLIT(''' + @workstreams    
                           + ''', '',''))'  
    END    
    
    IF (LEN(@location1) > 0 OR LEN(@location2) > 0 OR LEN(@location3) > 0)    
    BEGIN  
        SET @sqlQuery+= ' INNER JOIN CommLocationmap clmap on clmap.CommunicationUId = tb1.CommunicationUId and clmap.RowStatusUId=''00100000-0000-0000-0000-000000000000''  AND '  
    END    
    
    IF (LEN(@location1) > 0)    
    BEGIN  
        SET @locationConditions += '  clmap.Location1UId in (select * from STRING_SPLIT(''' + @location1 + ''', '',''))'  
    END    
    
    IF (LEN(@location2) > 0)    
    BEGIN  
  IF (LEN(@location1) > 0)   
     SET @locationConditions += ' OR'  
      SET @locationConditions += '  clmap.Location2UId in (select * from STRING_SPLIT(''' + @location2 + ''', '',''))'  
    END    
    
    IF (LEN(@location3) > 0)    
    BEGIN  
  IF ((LEN(@location1) > 0) OR (LEN(@location2) > 0))   
     SET @locationConditions += ' OR'  
      SET @locationConditions += '  clmap.Location3UId in (select * from STRING_SPLIT(''' + @location3 + ''', '',''))'  
    END    
  
  IF (LEN(@location1) > 0 OR LEN(@location2) > 0 OR LEN(@location3) > 0)   
     SET @sqlQuery += ' ( ' + @locationConditions + ' ) '  
  
 IF (LEN(@bph1) > 0 OR LEN(@bph2) > 0 OR LEN(@bph3) > 0)   
 BEGIN  
        SET @sqlQuery += ' INNER JOIN CommCIMap commci on commci.CommunicationUId=tb1.CommunicationUId and commci.RowStatusUId=''00100000-0000-0000-0000-000000000000'''  
        SET @sqlQuery += ' INNER JOIN CIBPHMap cibph on cibph.ChangeImpactUId=commci.ChangeImpactUId and cibph.RowStatusUId=''00100000-0000-0000-0000-000000000000'''  
  
        Declare @BHPQuery nvarchar(max)  
        IF(LEN(@bph1)>0)  
     set  @BHPQuery=@bph1  
        IF(LEN(@bph2)>0 and LEN(@bph1)=0)  
       SET  @BHPQuery=@bph2  
       ELSE IF(LEN(@BPH2)>0)  
         set  @BHPQuery=@BHPQuery+','+@bph2  
        IF(LEN(@bph3)>0 and LEN(@bph1)=0 and LEN(@bph1)=0)  
       set @BHPQuery=@bph3  
    ELSE IF(LEN(@bph3)>0)  
         set  @BHPQuery=@BHPQuery+','+@bph3  
  
        SET @sqlQuery += ' and cibph.businessprocesshierarchyuid in (select * from STRING_SPLIT(''' + @BHPQuery    
                           + ''', '',''))'  
    END  
  
 set @sqlQuery += ') tb3    
 on (tb3.StartDate BETWEEN m.StartDate
 AND m.EndDate) GROUP BY m.Month'    
  
 EXEC sp_executesql @sqlQuery  
 -- PRINT @sqlQuery;  
 DROP TABLE #ProjectsWithAccess  
    DROP table #Months  
   
 END TRY    
    BEGIN CATCH  
  --PRINT @sqlQuery;  
  --PRINT 'Error occurred: ' + ERROR_MESSAGE();  
        SELECT ERROR_MESSAGE() AS ErrorMessage;    
  END CATCH;  
END  
GO