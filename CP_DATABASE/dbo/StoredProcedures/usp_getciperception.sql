
CREATE PROCEDURE [dbo].[usp_getciperception]
      (  
    @ids NVARCHAR(MAX),  
    @level NVARCHAR(MAX),  
    @restrictedUserUid UNIQUEIDENTIFIER = NULL  
)  
AS  
BEGIN  
DECLARE @Active NVARCHAR(MAX) ='00100000-0000-0000-0000-000000000000'    

    DECLARE @ProjectsWithAccess TABLE (id uniqueidentifier);  
    IF @restrictedUserUid IS NOT NULL  
            BEGIN  
        INSERT INTO @ProjectsWithAccess  
        select a.id  
        from [dbo].[fn_projectAccessWithRead](@restrictedUserUid) as a  
    END  
  
    if @level='PROGRAM'    
BEGIN  
        SELECT ci.ChangeImpactUId as changeImpactId, cis.Level04UId as stakeholderid,  
            cis.PerceptionOfChange as PerceptionOfChange,  
            plm.EstimateNoOfEmployees as stakeholders_impacted  
        FROM CILevel04Map as cis  
           INNER JOIN projectlevel04map as plm on cis.Level04UId = plm.Level04UId and plm.RowStatusUId = @Active
		   and plm.RowStatusUId= @Active 
             INNER JOIN ChangeImpact as ci on cis.ChangeImpactUId=ci.ChangeImpactUId and plm.projectuid=ci.projectuid and ci.RowStatusUId = @Active 
        WHERE cis.RowStatusUId = @Active 
            AND plm.EstimateNoOfEmployees != ''  
            AND plm.EstimateNoOfEmployees IS NOT NULL and  
            (@level = 'PROGRAM' and ci.ProjectUId in (SELECT ProjectUId  
            from Project  
            where ProgramUId = @ids))  
            AND  
            (  
        @restrictedUserUid IS NULL OR  
            (@restrictedUserUid IS NOT NULL AND ci.ProjectUId IN (select id  
            from @ProjectsWithAccess))  
        )  
    END    
ELSE if @level='PROJECT'    
BEGIN  
        SELECT ci.ChangeImpactUId as changeImpactId, cis.Level04UId as stakeholderid,  
            cis.PerceptionOfChange as PerceptionOfChange,  
            plm.EstimateNoOfEmployees as stakeholders_impacted  
        FROM CILevel04Map as cis  
            INNER JOIN projectlevel04map as plm on cis.Level04UId = plm.Level04UId  
                and cis.RowStatusUId = @Active
				and plm.RowStatusUId= @Active 
            INNER JOIN ChangeImpact as ci on cis.ChangeImpactUId=ci.ChangeImpactUId and plm.projectuid=ci.projectuid  
        WHERE ci.RowStatusUId = @Active
		AND plm.EstimateNoOfEmployees != ''  
            AND plm.EstimateNoOfEmployees IS NOT NULL and  
            (@level = 'PROJECT' and ci.ProjectUId in (SELECT value  
            FROM STRING_SPLIT(@ids, ',')))  
            AND  
            (  
        @restrictedUserUid IS NULL OR  
            (@restrictedUserUid IS NOT NULL AND ci.ProjectUId IN (select id  
            from @ProjectsWithAccess))  
        )  
  
    END  
END