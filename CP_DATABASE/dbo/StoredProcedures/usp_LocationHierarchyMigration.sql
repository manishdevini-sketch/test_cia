CREATE PROCEDURE usp_LocationHierarchyMigration
    @UserInfoUId uniqueidentifier
AS            
BEGIN  
IF ( EXISTS(SELECT Top 1 LocationUId FROM LocationHierarchy))
PRINT 'LocationHierarchy Table has data. Migration cannot be done'
ELSE
IF (NOT EXISTS(SELECT Top 1 LocationUId FROM LocationHierarchy))
BEGIN
PRINT 'LocationHierarchy Migration Started'
			DECLARE @MyCursor CURSOR , @secondcursor CURSOR, @thirdcursor CURSOR;

			select distinct(loc1.ClientUId) as Loc_ClientUId, count(loc1.ClientUId) as Level_records , IDENTITY(INT,1,1) AS row_id into #location1clients from Location1 loc1 where loc1.ClientUId in (select (ClientUId) from client) group by (loc1.ClientUId) having count(loc1.ClientUId) >=1 ;

			DECLARE @Location1UId uniqueidentifier,@Location2UId uniqueidentifier,@Location3UId	uniqueidentifier,
			@templevel01UId uniqueidentifier,@templevel01Name varchar(max),
			@LocationLevel1 varchar(max),@LocationLevel2 varchar(max),@LocationLevel3	varchar(max),
			@ClientUId	uniqueidentifier,
			@RowStatusUId	uniqueidentifier,@RowStatusUId2	uniqueidentifier,@RowStatusUId3	uniqueidentifier,
			@CorrelationUId	uniqueidentifier,@CorrelationUId2	uniqueidentifier,@CorrelationUId3	uniqueidentifier,
			@CreatedBy	uniqueidentifier,@CreatedBy2	uniqueidentifier,@CreatedBy3	uniqueidentifier,
			@CreatedOn	datetime,@CreatedOn2	datetime,@CreatedOn3	datetime,
			@ModifiedBy	uniqueidentifier,@ModifiedBy2	uniqueidentifier,@ModifiedBy3	uniqueidentifier,
			@ModifiedOn	datetime,@ModifiedOn2	datetime,@ModifiedOn3	datetime, @clientrow int=1,@numberofClients int, @LoadClientData UNIQUEIDENTIFIER, @ParentId  UNIQUEIDENTIFIER = '00000000-0000-0000-0000-000000000000',
			@ParentId2  UNIQUEIDENTIFIER = '00000000-0000-0000-0000-000000000000',
			@ParentId3  UNIQUEIDENTIFIER = '00000000-0000-0000-0000-000000000000',
			@LocLevel1 int =1,@LocLevel2 int =2,@LocLevel3 int =3;

				set @numberofClients = (select count(Loc_ClientUId)   from #location1clients);
				PRINT 'LocationHierarchy Migration : Number of clients : '  + CAST(@numberofClients AS VARCHAR) ;

				while @clientrow <=@numberofClients
				Begin

						DECLARE @Start1 int=1, @End1 int=1,
						@Start2 int =1, @End2 int=1, @Start3 int =1, @End3 int =1;

						-----------------Temp  tables to load Level 1 and Level 2 GUIDS----------------------------------
						CREATE TABLE #MyL1List (Location1UId uniqueidentifier,LocationLevel1 varchar(max));
						CREATE TABLE #MyL2List (Location2UId uniqueidentifier,LocationLevel2 varchar(max),
						ParentIdCheck  UNIQUEIDENTIFIER);
						
						set @LoadClientData= (SELECT Loc_ClientUId  FROM #location1clients where row_id =@clientrow);

						-----------------LocationHierarchy Level 1 Migration----------------------------------
						
						BEGIN

						set @End1 = (SELECT Level_records  FROM #location1clients where row_id =@clientrow);

							SET @MyCursor = CURSOR FOR 
							select Location1UId,LocationLevel1,ClientUId,RowStatusUId,
							CorrelationUId,CreatedBy,CreatedOn,ModifiedBy,
							ModifiedOn from location1 where clientuid in ( @LoadClientData )

							OPEN @MyCursor 
							FETCH NEXT FROM @MyCursor 
							INTO @Location1UId,@LocationLevel1,@ClientUId,
							@RowStatusUId,@CorrelationUId,@CreatedBy,@CreatedOn,
							@ModifiedBy,@ModifiedOn;
	
							WHILE @Start1 <= @End1
							BEGIN

								
								
     
										insert into LocationHierarchy(
														LocationUId,ClientUId,
														Level,ParentId,Name,
														RowStatusUId,CorrelationUId,
														CreatedBy,CreatedOn,
														ModifiedBy,ModifiedOn)
									VALUES
									(@Location1UId,@ClientUId,@LocLevel1,@ParentId,
									@LocationLevel1,@RowStatusUId,
									@CorrelationUId,@CreatedBy,@CreatedOn,
									@ModifiedBy, @ModifiedOn);
						
									INSERT INTO #MyL1List VALUES ( @Location1UId,@LocationLevel1 );

									PRINT 'LocationHierarchy Migration : Client ' +   CAST(@LoadClientData AS char(40)) + ' Added : ' + CAST(@Start1 AS VARCHAR) + ' Level1 Record  : ' +   CAST(@Location1UId AS char(40)) ;
								
										set @Start1= @Start1+1;
										FETCH NEXT FROM @MyCursor 
											INTO @Location1UId,@LocationLevel1,@ClientUId,
											@RowStatusUId,@CorrelationUId,
											@CreatedBy,@CreatedOn,
										@ModifiedBy,@ModifiedOn; 
								END; 

						PRINT 'LocationHierarchy Level1 Migration Complete For Client : '  +  CAST(@LoadClientData AS char(40)) + ' Number of Level1 Records added in LocationHierarchy table :'  + CAST(@End1 AS VARCHAR)  ;

							CLOSE @MyCursor ;
							DEALLOCATE @MyCursor;
						END;

						-----------------LocationHierarchy Level 2 Migration----------------------------------
						
						SET @End2 = (SELECT count(l2.Location2UId)
								FROM    location2 l2 join #MyL1List mL1 on mL1.Location1UId = l2.Location1UId);
						if(  @End2 != 0) 
						Begin
								set @secondcursor = CURSOR FOR 
								SELECT  l2.Location2UId,l2.Location1UId,l2.LocationLevel2,
								l2.RowStatusUId,l2.CorrelationUId,
													l2.CreatedBy,l2.CreatedOn,
													l2.ModifiedBy,l2.ModifiedOn
								FROM    location2 l2 join #MyL1List mL1 on mL1.Location1UId = l2.Location1UId

								Open @secondcursor;
									FETCH NEXT FROM @secondcursor 
									INTO @Location2UId,@ParentId2,@LocationLevel2,
									@RowStatusUId2,@CorrelationUId2,
									@CreatedBy2,@CreatedOn2,@ModifiedBy2,@ModifiedOn2;
		
									
								WHILE @Start2 <= @End2

								Begin
  								INSERT INTO #MyL2List VALUES ( @Location2UId,@LocationLevel2,@ParentId2 );

									insert into LocationHierarchy(
													LocationUId,ClientUId,Level,ParentId,Name,
													RowStatusUId,CorrelationUId,
												CreatedBy,CreatedOn,ModifiedBy,ModifiedOn)
										VALUES(@Location2UId,@ClientUId,				
										@LocLevel2,@ParentId2,@LocationLevel2,
										@RowStatusUId2,@CorrelationUId2,
										@CreatedBy2,@CreatedOn2,@ModifiedBy2,@ModifiedOn2 );
									
									PRINT 'LocationHierarchy Migration : Client ' +   CAST(@LoadClientData AS char(40)) + ' Added : ' + CAST(@Start2 AS VARCHAR) + ' Level2 Record  : ' +   CAST(@Location2UId AS char(40)) ;
								
										
										SET @Start2 = @Start2 + 1; 
								
										FETCH NEXT FROM @secondcursor 
												INTO @Location2UId,@ParentId2,@LocationLevel2,
												@RowStatusUId2,@CorrelationUId2,
												@CreatedBy2,@CreatedOn2,
												@ModifiedBy2,@ModifiedOn2;
					
										end;
										PRINT 'LocationHierarchy Level 2 Migration Complete For Client : '  +  CAST(@LoadClientData AS char(40)) + ' Number of Level2 Records added in LocationHierarchy table :'  + CAST(@End2 AS VARCHAR)  ;
								
								close @secondcursor;					
								deallocate @secondcursor;


						end;    
						ELSE
							BEGIN
							     PRINT 'LocationHierarchy Level 2 Migration For Client : '  +  CAST(@LoadClientData AS char(40))  + ' is empty.'
							END;


							-----------------LocationHierarchy Level 3 Migration----------------------------------


						SET @End3 = (SELECT count(l3.Location3UId)
								FROM    location3 l3 join #MyL2List mL2 on mL2.Location2UId = l3.Location2UId);
		
						if(  @End3 != 0)  
							Begin
								set @thirdcursor = CURSOR FOR 
								SELECT  l3.Location3UId,l3.Location2UId,l3.LocationLevel3,
								l3.RowStatusUId,l3.CorrelationUId,l3.CreatedBy,l3.CreatedOn,l3.ModifiedBy,l3.ModifiedOn
								FROM    location3 l3 join #MyL2List mL2 on mL2.Location2UId = l3.Location2UId

								Open @thirdcursor;
									FETCH NEXT FROM @thirdcursor 
									INTO @Location3UId,@ParentId3,@LocationLevel3,
									@RowStatusUId3,@CorrelationUId3,
									@CreatedBy3,@CreatedOn3,@ModifiedBy3,@ModifiedOn3;
		
									
								WHILE @Start3 <= @End3

								Begin 		         					

										insert into LocationHierarchy(
													LocationUId,ClientUId,
												Level,ParentId,Name,
												RowStatusUId,CorrelationUId,
													CreatedBy,CreatedOn,ModifiedBy,ModifiedOn)
										VALUES(@Location3UId,@ClientUId,
										@LocLevel3,@ParentId3,@LocationLevel3,
										@RowStatusUId3,@CorrelationUId3,
										@CreatedBy3,@CreatedOn3,@ModifiedBy3,@ModifiedOn3 );
										
									PRINT 'LocationHierarchy Migration : Client ' +   CAST(@LoadClientData AS char(40)) + ' Added : ' + CAST(@Start3 AS VARCHAR) + ' Level3 Record  : ' +   CAST(@Location3UId AS char(40)) ;
								

										SET @Start3 = @Start3 + 1; 
										
										FETCH NEXT FROM @thirdcursor 
												INTO @Location3UId,@ParentId3,@LocationLevel3,
												@RowStatusUId3,@CorrelationUId3,
											@CreatedBy3,@CreatedOn3,@ModifiedBy3,@ModifiedOn3;
		
								end;

								PRINT 'LocationHierarchy Level 3 Migration Complete For Client : '  +  CAST(@LoadClientData AS char(40)) + ' Number of Level3 Records added in LocationHierarchy table :'  + CAST(@End3 AS VARCHAR)  ;
								close @thirdcursor;					
								deallocate @thirdcursor;
							end;    
							ELSE
							BEGIN
							     PRINT 'LocationHierarchy Level 3 Migration For Client : '  +  CAST(@LoadClientData AS char(40))  + ' is empty.'
							END;
						
						DROP TABLE #MyL1List,#MyL2List;
						set @clientrow= @clientrow+1;
					end;    
			Drop table #location1clients;
		PRINT 'LocationHierarchy Migration Ended'
	END;
END;