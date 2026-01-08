CREATE PROCEDURE usp_LevelHierarchyMigration  
    @UserInfoUId uniqueidentifier  
AS              
BEGIN    
IF ( EXISTS(SELECT Top 1 LevelUId FROM LevelHierarchy))  
PRINT 'LevelHierarchy Table has data. Migration cannot be done'  
ELSE  
IF (NOT EXISTS(SELECT Top 1 LevelUId FROM LevelHierarchy))  
BEGIN   
 PRINT 'LevelHierarchy Migration Started'  
   DECLARE @MyCursor CURSOR , @secondcursor CURSOR,@thirdcursor CURSOR;  
  
   select distinct(lvl.ClientUId) as Level_ClientUId, count(lvl.ClientUId) as Level_records , IDENTITY(INT,1,1) AS row_id into #level01clients from level01 lvl where lvl.ClientUId in (select (ClientUId) from client) group by (lvl.ClientUId) 
   having count(lvl.ClientUId) >=1 ;  
  
  
   DECLARE @level01UId uniqueidentifier,@level02UId uniqueidentifier,@level03UId uniqueidentifier,     
   @Level1Name nvarchar(4000),@Level2Name nvarchar(4000),@Level3Name nvarchar(4000),  
   @ClientUId uniqueidentifier,  
   @RowStatusUId uniqueidentifier,@RowStatusUId2 uniqueidentifier,@RowStatusUId3 uniqueidentifier,  
   @CorrelationUId uniqueidentifier,@CorrelationUId2 uniqueidentifier,@CorrelationUId3 uniqueidentifier,  
   @CreatedBy uniqueidentifier,@CreatedBy2 uniqueidentifier,@CreatedBy3 uniqueidentifier,  
   @CreatedOn datetime,@CreatedOn2 datetime,@CreatedOn3 datetime,  
   @ModifiedBy uniqueidentifier,@ModifiedBy2 uniqueidentifier,@ModifiedBy3 uniqueidentifier,  
   @ModifiedOn datetime,@ModifiedOn2 datetime,@ModifiedOn3 datetime, @ParentId  UNIQUEIDENTIFIER = '00000000-0000-0000-0000-000000000000',  
   @ParentId2  UNIQUEIDENTIFIER = '00000000-0000-0000-0000-000000000000',  
   @ParentId3  UNIQUEIDENTIFIER = '00000000-0000-0000-0000-000000000000',  
   @constLevel1 int = 1,@constLevel2 int =2,@constLevel3 int =3 , @clientrow int=1,@numberofClients int,  
   @LoadClientData UNIQUEIDENTIFIER ;  
  
   DECLARE @uniL1string nvarchar(4000),@uniL2string nvarchar(4000),@uniL3string nvarchar(4000) ;  
     
  
    set @numberofClients = (select count(Level_ClientUId)   from #level01clients);  
    PRINT 'LevelHierarchy Migration : Number of clients : '  + CAST(@numberofClients AS VARCHAR) ;  
  
    while @clientrow <=@numberofClients  
    Begin  
   
      Declare @Start1 int=1, @End1 int=1,  
      @Start2 int =1, @End2 int=1, @Start3 int =1, @End3 int =1;  
  
      -----------------Temp  tables to load Level 1 and Level 2 GUIDS----------------------------------  
     CREATE TABLE #MyL1List (level01UId uniqueidentifier,Name nvarchar(4000));  
     CREATE TABLE #MyL2List (level02UId uniqueidentifier,Name nvarchar(4000),ParentIdCheck  UNIQUEIDENTIFIER);  
     CREATE TABLE #MyL3List (level03UId uniqueidentifier,Name nvarchar(4000),ParentIdCheck2  UNIQUEIDENTIFIER);  
  
     set @LoadClientData= (SELECT Level_ClientUId  FROM #level01clients where row_id =@clientrow);  
       
      -----------------LevelHierarchy Level 1 Migration----------------------------------  
  
      BEGIN  
  
      set @End1 = (SELECT Level_records  FROM #level01clients where row_id =@clientrow);  
  
       SET @MyCursor = CURSOR FOR   
        select level01UId,Name,ClientUId,RowStatusUId,CorrelationUId,CreatedBy,CreatedOn,ModifiedBy,ModifiedOn from level01 where clientuid in ( @LoadClientData )  
  
       OPEN @MyCursor   
       FETCH NEXT FROM @MyCursor   
       INTO @level01UId,@Level1Name,@ClientUId,@RowStatusUId,@CorrelationUId,@CreatedBy,@CreatedOn,  
       @ModifiedBy,@ModifiedOn;  
   
       WHILE @Start1 <= @End1  
       BEGIN  
  
        SET @uniL1string = CAST(@Level1Name as nvarchar(4000));  
          
                insert into LevelHierarchy(  
               LevelUId,ClientUId,  
               Level,ParentId,Name,RowStatusUId,CorrelationUId,  
               CreatedBy,CreatedOn,ModifiedBy,ModifiedOn)  
          VALUES  
             (@level01UId,@ClientUId,  
             @constLevel1,@ParentId,@uniL1string,@RowStatusUId,  
             @CorrelationUId,@CreatedBy,@CreatedOn,  
             @ModifiedBy, @ModifiedOn);  
      
         INSERT INTO #MyL1List VALUES ( @level01UId,@Level1Name );  
           
         PRINT 'LevelHierarchy Migration : Client ' +   CAST(@LoadClientData AS char(40)) + ' Added : ' + CAST(@Start1 AS VARCHAR) + ' Level1 Record  : ' +   CAST(@level01UId AS char(40)) ;  
          
          set @Start1= @Start1+1;  
                      
           FETCH NEXT FROM @MyCursor   
            INTO @level01UId,@Level1Name,@ClientUId,@RowStatusUId,  
            @CorrelationUId,@CreatedBy,@CreatedOn,  
          @ModifiedBy,@ModifiedOn;   
        END;   
  
       PRINT 'LevelHierarchy Level01 Migration Complete For Client : '  +  CAST(@LoadClientData AS char(40)) + ' Number of Level1 Records added in Level table :'  + CAST(@End1 AS VARCHAR)  ;  
  
       CLOSE @MyCursor ;  
       DEALLOCATE @MyCursor;  
      END;  
  
      -----------------LevelHierarchy Level 2 Migration----------------------------------  
  
      Begin  
  
      SET @End2 = (SELECT count(l2.level02UId)  
        FROM    level02 l2 join #MyL1List mL1 on mL1.level01UId = l2.level01UId);  
      if(  @End2 != 0)   
      Begin  
        set @secondcursor = CURSOR FOR   
        SELECT  l2.level02UId,l2.level01UId,l2.Name,l2.RowStatusUId,l2.CorrelationUId,  
              l2.CreatedBy,l2.CreatedOn,l2.ModifiedBy,l2.ModifiedOn  
        FROM    level02 l2 join #MyL1List mL1 on mL1.level01UId = l2.level01UId  
  
        Open @secondcursor;  
         FETCH NEXT FROM @secondcursor   
         INTO @level02UId,@ParentId2,@Level2Name,@RowStatusUId2,@CorrelationUId2,  
         @CreatedBy2,@CreatedOn2,@ModifiedBy2,@ModifiedOn2;  
    
        WHILE @Start2 <= @End2  
  
        Begin  
        SET @uniL2string = CAST(@Level2Name as nvarchar(4000));  
  
             INSERT INTO #MyL2List VALUES ( @level02UId,@Level2Name,@ParentId2 );  
  
          insert into LevelHierarchy(  
              LevelUId,ClientUId,  
              Level,ParentId,Name,RowStatusUId,CorrelationUId,  
              CreatedBy,CreatedOn,ModifiedBy,ModifiedOn)  
          VALUES(@level02UId,@ClientUId,     
          @constLevel2,@ParentId2,@uniL2string  
          ,@RowStatusUId2,@CorrelationUId2,  
          @CreatedBy2,@CreatedOn2,@ModifiedBy2,@ModifiedOn2 );  
            
          PRINT 'LevelHierarchy Migration : Client ' +   CAST(@LoadClientData AS char(40)) + ' Added : ' + CAST(@Start2 AS VARCHAR) + ' Level2 Record  : ' +   CAST(@level02UId AS char(40)) ;  
  
          SET @Start2 = @Start2 + 1;   
    
          FETCH NEXT FROM @secondcursor   
             INTO @level02UId,@ParentId2,@Level2Name,@RowStatusUId2,@CorrelationUId2,  
               @CreatedBy2,@CreatedOn2,@ModifiedBy2,@ModifiedOn2;  
            
          end;  
          PRINT 'LevelHierarchy Level 2 Migration Complete For Client : '  +  CAST(@LoadClientData AS char(40)) + ' Number of Level2 Records added in Level table :'  + CAST(@End2 AS VARCHAR)  ;  
  
        close @secondcursor;       
        deallocate @secondcursor;  
  
  
      end;  
      ELSE  
       BEGIN  
            PRINT 'LevelHierarchy Level 2 Migration For Client : '  +  CAST(@ClientUId AS char(40))  + ' is empty.'  
       END;  
  
        
      END;  
  
      -------------------LevelHierarchy Level 3 Migration----------------------------------  
      Begin  
      SET @End3 = (SELECT count(l3.level03UId)  
        FROM    level03 l3 join #MyL2List mL2 on mL2.level02UId = l3.level02UId);  
      if(  @End3 != 0)    
       Begin  
        set @thirdcursor = CURSOR FOR   
        SELECT  l3.level03UId,l3.level02UId,l3.Name,l3.RowStatusUId,l3.CorrelationUId,  
              l3.CreatedBy,l3.CreatedOn,l3.ModifiedBy,l3.ModifiedOn  
        FROM    level03 l3 join #MyL2List mL2 on mL2.level02UId = l3.level02UId  
  
        Open @thirdcursor;  
         FETCH NEXT FROM @thirdcursor   
         INTO @level03UId,@ParentId3,@Level3Name,@RowStatusUId3,@CorrelationUId3,  
         @CreatedBy3,@CreatedOn3,@ModifiedBy3,@ModifiedOn3;  
    
        WHILE @Start3 <= @End3  
  
        Begin  
  
          SET @uniL3string = CAST(@Level3Name as nvarchar(4000));  
             INSERT INTO #MyL3List VALUES ( @level03UId,@Level3Name,@ParentId3 );  
  
          insert into LevelHierarchy(  
              LevelUId,ClientUId,             
              Level,ParentId,Name,RowStatusUId,CorrelationUId,  
              CreatedBy,CreatedOn,ModifiedBy,ModifiedOn)  
          VALUES(@level03UId,@ClientUId,     
          @constLevel3,@ParentId3,@uniL3string,  
          @RowStatusUId3,@CorrelationUId3,  
          @CreatedBy3,@CreatedOn3,@ModifiedBy3,@ModifiedOn3 );  
            
          PRINT 'LevelHierarchy Migration : Client ' +   CAST(@LoadClientData AS char(40)) + ' Added : ' + CAST(@Start3 AS VARCHAR) + ' Level3 Record  : ' +   CAST(@level03UId AS char(40)) ;  
  
          SET @Start3 = @Start3 + 1;   
    
          FETCH NEXT FROM @thirdcursor   
             INTO @level03UId,@ParentId3,@Level3Name,@RowStatusUId3,@CorrelationUId3,  
             @CreatedBy3,@CreatedOn3,@ModifiedBy3,@ModifiedOn3;  
      
          end;  
            PRINT 'LevelHierarchy Level 3 Migration Complete For Client : '  +  CAST(@LoadClientData AS char(40)) + ' Number of Level3 Records added in LevelHierarchy table :'  + CAST(@End3 AS VARCHAR)  ;  
        close @thirdcursor;       
        deallocate @thirdcursor;  
      end;    
      ELSE  
       BEGIN  
            PRINT 'LevelHierarchy Level 3 Migration For Client : '  +  CAST(@LoadClientData AS char(40))  + ' is empty.'  
       END;  
      End;  
  
    DROP TABLE #MyL1List,#MyL2List,#MyL3List;  
    set @clientrow= @clientrow+1;  
   END;  
  
   Drop table #level01clients;  
   PRINT 'LevelHierarchy Migration Ended';  
  END;  
END;