CREATE PROCEDURE usp_Level04LocationHierarchyMapMigration
    @UserInfoUId uniqueidentifier
AS            
BEGIN  
IF ( EXISTS(SELECT Top 1 Level04LocationMapUId FROM Level04LocationHierarchyMap))
PRINT 'Level04LocationHierarchyMap Table has data. Migration cannot be done'
ELSE
IF (NOT EXISTS(SELECT Top 1 Level04LocationMapUId FROM Level04LocationHierarchyMap))
BEGIN 
	PRINT 'Level04LocationHierarchyMap Migration Started'
	DECLARE @MyCursor CURSOR,@RowContStatusUId uniqueidentifier='00100000-0000-0000-0000-000000000000',@Level04LocationMapUId	uniqueidentifier,@LocationUId	uniqueidentifier,@ProjectLevel04MapUId uniqueidentifier,@RowStatusUId	uniqueidentifier,
	@CorrelationUId	uniqueidentifier,@CreatedBy	uniqueidentifier,@CreatedOn	datetime,@ModifiedBy	uniqueidentifier,@ModifiedOn	datetime,@record int =1;
 

		BEGIN

			 SET @MyCursor = CURSOR FOR 
			   select	l4m.Level04LocationMapUId,
				case           
			when l4m.Location3UId is not null then l4m.Location3UId 
			when l4m.Location2UId is not null then l4m.Location2UId 
			when l4m.Location1UId is not null then l4m.Location1UId end as LocationUID , 
			l4m.ProjectLevel04MapUId,l4m.RowStatusUId, l4m.CorrelationUId,
			l4m.CreatedBy,l4m.CreatedOn,l4m.ModifiedBy,l4m.ModifiedOn
			from program pro
			join project prj on prj.programuid=pro.programuid and  
			prj.RowStatusUId=@RowContStatusUId
			join projectlevel04map prl on prl.ProjectUId=prj.ProjectUId and 
			prl.RowStatusUId=@RowContStatusUId
			join Level04LocationMap l4m on l4m.ProjectLevel04MapUId=prl.ProjectLevel04MapUId and 
			l4m.RowStatusUId=@RowContStatusUId
			where pro.ClientUId in (select distinct (clientuid) from program where RowStatusUId=@RowContStatusUId)  and pro.RowStatusUId=@RowContStatusUId;

				OPEN @MyCursor 
				FETCH NEXT FROM @MyCursor 
				INTO @Level04LocationMapUId,@LocationUId,@ProjectLevel04MapUId,@RowStatusUId,@CorrelationUId,@CreatedBy,@CreatedOn,	@ModifiedBy,@ModifiedOn;
	
				WHILE @@FETCH_STATUS = 0
				BEGIN
	
				insert into Level04LocationHierarchyMap(Level04LocationMapUId,LocationUId,					ProjectLevel04MapUId,RowStatusUId,CorrelationUId,CreatedBy,CreatedOn,
							  ModifiedBy,ModifiedOn)
							  VALUES
								(@Level04LocationMapUId,@LocationUId,
								@ProjectLevel04MapUId,@RowStatusUId,@CorrelationUId,@CreatedBy,@CreatedOn,
								@ModifiedBy,@ModifiedOn)
 
			 
 
				PRINT 'Level04LocationHierarchyMap Migration : Level04LocationMapUId ' +   CAST(@Level04LocationMapUId AS char(40)) + ' Added : ' + CAST(@record AS VARCHAR) + '  Record  for Lowermost LocationUID: ' +   CAST(@LocationUId AS char(40)) ;

				SET @record = @record + 1;
			  FETCH NEXT FROM @MyCursor 
				  INTO @Level04LocationMapUId,@LocationUId,@ProjectLevel04MapUId,@RowStatusUId,@CorrelationUId,@CreatedBy,@CreatedOn,	@ModifiedBy,@ModifiedOn;
				END; 

				CLOSE @MyCursor ;
				DEALLOCATE @MyCursor;
			END;
		PRINT 'Level04LocationHierarchyMap Migration Ended';
	END;
	
END;