/****** Object:  StoredProcedure [dbo].[usp_getplannedcommunicationsGraph]    Script Date: 2-4-25 19:00:40 ******/

/* Procedure:       [usp_getplannedcommunicationsGraph]    
Create Date:        2025-03-28     
Author:             NEERAJ KUMAR     
Description:        This SP will give planned communication details     
Call by:            Repo - [CP_Communication]   
Affected table(s):      
Used By:            Actual and planned communication graph     
Usage:                
DECLARE @Json NVARCHAR(MAX) = 
'{
    "month": { 
        "01": {"startDate": "2024-12-31T16:00:00.000Z","endDate": "2025-01-30T16:00:00.000Z"}, 
        "02": {"startDate": "2025-01-31T16:00:00.000Z","endDate": "2025-02-28T16:00:00.000Z"},
		"03": {"startDate": "2025-02-29T16:00:00.000Z","endDate": "2025-03-30T16:00:00.000Z"},
		"04": {"startDate": "2025-03-31T16:00:00.000Z","endDate": "2025-04-29T16:00:00.000Z"},
		"05": {"startDate": "2025-04-30T16:00:00.000Z","endDate": "2025-05-30T16:00:00.000Z"}
    }
}';
--select * from Project where name like '%1000 comms%'

EXEC usp_getplannedcommunicationsGraph
@id = 'CDFA35FF-C564-4864-8444-6575E8748160',                                    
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
@level3 =N'F9CAA0F0-25E0-4AFD-B580-7652EC4A75C0',
@restrictedUserUid = NULL  
  
   
*/  
  
CREATE PROCEDURE [dbo].[usp_getplannedcommunicationsGraph]  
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
	 DECLARE @active UNIQUEIDENTIFIER = '00100000-0000-0000-0000-000000000000' 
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

    DECLARE @clientId UNIQUEIDENTIFIER =(select distinct pr.clientuid from program as pr join project p
  on p.programuid=pr.programuid where ((@level = 'PROGRAM' and pr.programuid=@id) OR 
  (@level='PROJECT' and p.projectuid=@id))
  )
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
  
    IF @restrictedUserUid IS NOT NULL  
        BEGIN  
        SET @condition+=' AND prj.ProjectUId IN (select id  
            from #ProjectsWithAccess) '  
    END  
    
 SET @sqlQuery ='select coalesce(count(tb3.CommunicationUId),0) as plannedComms ,     
 m.Month as month from    
 #Months m left join    
 (select  tb.CommunicationUId, tb.StartDate,tb.projectuid from     
 (select distinct comm.CommunicationUId, comm.StartDate,comm.projectuid  from MasterListItem mli     
 join CommContentTypeMap cct on cct. ContentTypeUId=mli.MasterListItemUId    
 and cct.RowStatusUId='''+convert(nvarchar(50), @active)+''' and mli.RowStatusUId='''+convert(nvarchar(50), @active)+'''    
 join Communication comm on comm.CommunicationUId=cct.CommunicationUId join Project prj on prj.ProjectUId=comm.ProjectUId     
 and prj.RowStatusUId='''+convert(nvarchar(50), @active)+'''    
 where      
 (('''+@level+'''=''PROJECT'' and prj.ProjectUId='''+CAST(@id as nvarchar(max))+''') or   
 ('''+@level+'''=''PROGRAM'' and prj.ProjectUId in (SELECT ProjectUId from Project where ProgramUId = ('''+CAST(@id as nvarchar(max))+'''))))    
 and comm.status != ''Descoped'' and comm.RowStatusUId='''+convert(nvarchar(50), @active)+''' '    
 
  IF(LEN(@condition)>0) 
 BEGIN
 SET @sqlQuery=@sqlQuery+@condition
 END
     
 IF(LEN(@contenttype)>0)    
  BEGIN  
        SET @sqlQuery+=' AND mli.Name in (select value from string_split('''+@contenttype+''','',''))'  
    END    
     
 SET @sqlQuery+=') tb join (select comm.CommunicationUId,MONTH(comm.StartDate) as Month from Communication comm join MasterListItem mli on mli.MasterListItemUId=comm.ChannelUId    
 and mli.RowStatusUId='''+convert(nvarchar(50), @active)+'''    
 join Project prj on prj.ProjectUId=comm.ProjectUId and prj.RowStatusUId='''+convert(nvarchar(50), @active)+'''    
 where (('''+@level+'''=''PROJECT'' and prj.ProjectUId='''+CAST(@id as nvarchar(max))+''') or   
 ('''+@level+'''=''PROGRAM'' and prj.ProjectUId in (SELECT ProjectUId from Project where ProgramUId = ('''+CAST(@id as nvarchar(max))+'''))))   
 and comm.status != ''Descoped'' and comm.RowStatusUId='''+convert(nvarchar(50), @active)+''''    
    
IF(LEN(@condition)>0) 
 BEGIN
 SET @sqlQuery=@sqlQuery+@condition
 END
     
    
 IF(LEN(@channel)>0)    
  BEGIN  
        SET @sqlQuery+=' AND mli.Name in (select value from string_split('''+@channel+''','',''))'  
    END    
    
 SET @sqlQuery+=')tb1    
 on tb.CommunicationUId=tb1.CommunicationUId  '  

   ----------------------------------------------------------------------------------------------
    IF (LEN(@stakeholders) > 0 OR LEN(@level1) > 0 OR LEN(@level2) > 0 OR LEN(@level3) > 0) 
	 BEGIN
	 	SET @sqlQuery +=  ' INNER JOIN CommLevel04Map cl4map on cl4map.CommunicationUId = tb1.CommunicationUId  
		and cl4map.RowStatusUId='''+convert(nvarchar(50), @active)+''' 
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
			and l4l3m.RowStatusUId='''+convert(nvarchar(50), @active)+'''  
		INNER JOIN LevelHierarchy AS lv ON lv.LevelUId=l4l3m.Level03UId 
		AND lv.clientuid = '''+convert(nvarchar(50), @clientId)+'''
		AND	lv.RowStatusUId='''+convert(nvarchar(50), @active)+'''  
		' 		 
	
    END  
	-----------------------------------------------------------------------------------------------
	IF (LEN(@level2) > 0 OR LEN(@level1) > 0)    
    BEGIN  
        SET @levelConditions += ' 
		INNER JOIN LevelHierarchy AS lc ON lc.LevelUId=lv.parentid AND   
		lv.clientuid = '''+convert(nvarchar(50), @clientId)+'''	AND
		lc.RowstatusUId='''+convert(nvarchar(50), @active)+'''		  	
		' 		 
    END  

	-----------------------------------------------------------------------------------------------
	IF (LEN(@level1) > 0)    
    BEGIN  
        SET @levelConditions += '  
		INNER JOIN LevelHierarchy AS ld ON ld.LevelUId=lc.parentid AND  
		lv.clientuid = '''+convert(nvarchar(50), @clientId)+'''	AND
		ld.RowStatusUId='''+convert(nvarchar(50), @active)+'''  			
		' 		 
    END  

	-------------org, ba and sba levecondition start----------------
	IF ((LEN(@level1) > 0)  OR (LEN(@level2) > 0) OR (LEN(@level3) > 0))   
  SET @levelConditions += ' AND '  
  
    IF (LEN(@level1) > 0)          
    BEGIN    
        SET @levelConditions += ' ld.LevelUId in (select * from STRING_SPLIT(''' + @level1 + ''', '',''))'     
    END          
          
    IF (LEN(@level2) > 0)          
    BEGIN    
		IF (LEN(@level1) > 0)   
		SET @levelConditions += ' OR'  
	SET @levelConditions += ' lc.LevelUId in (select * from STRING_SPLIT(''' + @level2 + ''', '',''))'  
	END          
          
    IF (LEN(@level3) > 0)          
    BEGIN    
		IF ((LEN(@level1) > 0) OR (LEN(@level2) > 0))   
			SET @levelConditions += ' OR'  
    SET @levelConditions += ' lv.LevelUId in (select * from STRING_SPLIT(''' + @level3 + ''', '',''))'     
	END 

	SET @sqlQuery += @levelConditions
    ------------------------org, ba and sba levecondition end-------------
    
    
    IF (LEN(@workstreams) > 0)    
    BEGIN  
        SET @sqlQuery += ' INNER JOIN CommWorkstreamMap cwsm on cwsm.CommunicationUId=tb1.CommunicationUId and cwsm.RowStatusUId='''+convert(nvarchar(50), @active)+''''  
        SET @sqlQuery += ' and cwsm.WorkstreamUId in (select * from STRING_SPLIT(''' + @workstreams    
                           + ''', '',''))'  
    END    
    
    IF (LEN(@location1) > 0 OR LEN(@location2) > 0 OR LEN(@location3) > 0)    
    BEGIN  
        SET @sqlQuery+= ' INNER JOIN CommLocationmap clmap on clmap.CommunicationUId = tb1.CommunicationUId and clmap.RowStatusUId='''+convert(nvarchar(50), @active)+''' AND '  
    END    
    
    IF (LEN(@location1) > 0)    
    BEGIN  
        SET @locationConditions += ' clmap.Location1UId in (select * from STRING_SPLIT(''' + @location1 + ''', '',''))'  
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
      SET @locationConditions += ' clmap.Location3UId in (select * from STRING_SPLIT(''' + @location3 + ''', '',''))'  
  END    
  
  IF (LEN(@location1) > 0 OR LEN(@location2) > 0 OR LEN(@location3) > 0) 
	 SET @sqlQuery += ' ( ' + @locationConditions + ' ) '
 
 IF (LEN(@bph1) > 0 OR LEN(@bph2) > 0 OR LEN(@bph3) > 0)   
 BEGIN  
        SET @sqlQuery += ' INNER JOIN CommCIMap commci on commci.CommunicationUId=tb1.CommunicationUId and commci.RowStatusUId='''+convert(nvarchar(50), @active)+''''  
        SET @sqlQuery += ' INNER JOIN CIBPHMap cibph on cibph.ChangeImpactUId=commci.ChangeImpactUId and cibph.RowStatusUId='''+convert(nvarchar(50), @active)+''''  
  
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
  
 set @sqlQuery += ' group by tb.CommunicationUId,tb.StartDate,tb.ProjectUId) tb3    
 on (tb3.StartDate BETWEEN m.StartDate
 AND m.EndDate) GROUP BY m.Month'    
 EXEC sp_executesql @sqlQuery 

 DROP table #Months    
 DROP TABLE #ProjectsWithAccess  
    
 END TRY      
    BEGIN CATCH    
  --PRINT @sqlQuery;    
  --PRINT 'Error occurred: ' + ERROR_MESSAGE();    
        SELECT ERROR_MESSAGE() AS ErrorMessage;      
    END CATCH;  
END
GO


