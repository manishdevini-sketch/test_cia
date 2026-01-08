
-- =============================================                        
-- Author:      AASTHA                       
-- Create Date: 11-10-2024                        
-- Description: Stored procedure to insert data into chatconversationlog table                      
-- =============================================                        

/*                        
EXEC [usp_insertupdatechatconversationlog] @JsonArray=          
 '[{          
 "conversationSessionUId":"11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",              
    "conversationName":"name",                
   "questionUId":"11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",                
    "question":"name",                
  "rephrasedQuestion":"name",                
  "answer":"name",                
   "responseTime":1,                     
   "feedback":"name",                
    "feedbackDescription":"name",                
   "feedbackCategories":"",                
   "clientUId":"11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",                
  "queryCategory":"name",                
   "responseType":"name",
   "response": "",                
  "userId":"DB6C0953-3C75-4429-920F-E72A74ED0907",                
           
   }]'        
           
        
*/
-------------------------------------------------------------------------                     

CREATE PROCEDURE [dbo].[usp_insertupdatechatconversationlog]
  (
  @JsonArray NVARCHAR(MAX)
)
AS
BEGIN
  BEGIN TRY                                
                                                                  
        BEGIN TRANSACTION         
          
  DECLARE @ClientId uniqueidentifier =         
  (select clientId from OPENJSON(@JsonArray) WITH (clientId uniqueidentifier '$.clientUId'))      
          
  Declare @error nvarchar(max)        
  SET @error = dbo.fn_convert_error('403','Forbidden.')         
  if not EXISTS (select * from Client where clientUID = @ClientId and RowStatusUId='00100000-0000-0000-0000-000000000000')        
   throw 50000,@error,1    
        
        
                   
  -- Extract data from the JSON input.                                                          
 select
    ConversationSessionUId,
    ConversationName ,
    QuestionUId ,
    Question ,
    RephrasedQuestion ,
    Answer ,
    ResponseTime ,
    Feedback ,
    FeedbackDescription ,
    FeedbackCategories ,
    ClientUId ,
    QueryCategory ,
    ResponseType ,
    Response ,
    UserId ,
    CreatedBy,
    ModifiedBy
  INTO #MAINDATA
  FROM OPENJSON(@JsonArray) WITH (                        
   ConversationSessionUId NVARCHAR(MAX) '$.conversationSessionUId',                        
   ConversationName NVARCHAR(500) '$.conversationName',                        
   QuestionUId UniqueIdentifier '$.questionUId',                        
   Question NVARCHAR(MAX) '$.question',                        
   RephrasedQuestion NVARCHAR(MAX) '$.rephrasedQuestion',                        
   Answer NVARCHAR(MAX) '$.answer',                        
   ResponseTime NVARCHAR(MAX) '$.responseTime',                            
   Feedback NVARCHAR(1500) '$.feedback',                        
   FeedbackDescription NVARCHAR(1500) '$.feedbackDescription',                        
   FeedbackCategories NVARCHAR(100) '$.feedbackCategories',   
   ClientUId UniqueIdentifier '$.clientUId',                        
   QueryCategory NVARCHAR(100) '$.queryCategory',                        
   ResponseType NVARCHAR(100) '$.responseType',  
   Response NVARCHAR(MAX) '$.response',   
   UserId NVARCHAR(100) '$.userId',                                              
   CreatedBy NVARCHAR(100) '$.userId',                                                             
   ModifiedBy NVARCHAR(100) '$.userId'                        
                          
   )                   
    --declare @feedbackCategories nvarchar(100) = (select FeedbackCategories from OPENJSON(@JsonArray) WITH (FeedbackCategories NVARCHAR(100) '$.feedbackCategories'))            
 if exists(select FeedbackCategories
  from #MAINDATA
  where FeedbackCategories = '' or FeedbackCategories is null)            
 begin
    INSERT INTO ChatConversationLog
      (
      ConversationSessionUId,
      ConversationName ,
      QuestionUId ,
      Question ,
      RephrasedQuestion ,
      Answer ,
      ResponseTime ,
      Feedback ,
      FeedbackDescription ,
      FeedbackCategories ,
      ClientUId ,
      QueryCategory ,
      ResponseType ,
      Response ,
      UserId ,
      CreatedBy,
      ModifiedBy
      )
    select *
    from #MAINDATA
  end            
  else            
  begin

    DECLARE @QuestionUId uniqueidentifier =         
  (select questionuId
    from OPENJSON(@JsonArray) WITH (questionUId uniqueidentifier '$.questionUId'))
    SET @error = dbo.fn_convert_error('422','QuestionUId not exist')

    if not EXISTS (select *
    from ChatConversationLog
    where QuestionUId = @QuestionUId and RowStatusUId='00100000-0000-0000-0000-000000000000')      
	   throw 50000,@error,1

    -- Update the ChatConversationLog table if FeedbackCategories is not null or empty                     
    UPDATE ChatConversationLog                     
  SET                          
  FeedbackCategories = md.FeedbackCategories,                         
  ModifiedBy = md.ModifiedBy,                         
  ModifiedOn = GETDATE()            
  FROM ChatConversationLog cl
      INNER JOIN #MAINDATA md ON cl.QuestionUId = md.QuestionUId                     
   WHERE md.FeedbackCategories IS NOT NULL;


  end               
  -- Commit the transaction                     
  COMMIT TRANSACTION                    
END TRY                                
                                
    BEGIN CATCH                                
        -- Handle any errors that occur during the execution.                                                 
        -- Roll back the transaction and return an error message.                                                          
        ROLLBACK TRANSACTION                                
                                
        SELECT error = (dbo.fn_error_handler(ERROR_NUMBER(), ERROR_MESSAGE()))                                
    END CATCH
END  