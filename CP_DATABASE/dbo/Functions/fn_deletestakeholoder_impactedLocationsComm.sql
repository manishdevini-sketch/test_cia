CREATE FUNCTION dbo.fn_deletestakeholoder_impactedLocationsComm      
(      
    @stakehoderId UNIQUEIDENTIFIER,      
    @projectId UNIQUEIDENTIFIER,      
 @activeRowStatusUId UNIQUEIDENTIFIER,
 @communicationUIds VARCHAR(MAX)
)      
RETURNS TABLE      
AS      
RETURN      
(      
    SELECT     
		DISTINCT
        C.CommunicationUId,       
        commmaplc.Level04UId,       
        commmaplc.Location1UId,       
        commmaplc.Location2UId,       
        commmaplc.Location3UId      
    FROM Communication  C inner join commlocationmap commmaplc    
 on c.CommunicationUId = commmaplc.CommunicationUId and    
 c.ProjectUId =@projectId and c.RowStatusUId =@activeRowStatusUId    
 and commmaplc.RowStatusUId =@activeRowStatusUId    
 and commmaplc.Level04UId =@stakehoderId    
 WHERE c.CommunicationUId IN (SELECT TRIM(value) AS Value
    FROM STRING_SPLIT(@communicationUIds, ',')
    WHERE TRIM(value) <> '')
)