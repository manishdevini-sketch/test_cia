  create table LocationHierarchy
  (
  LocationUId	UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
  ClientUId      UNIQUEIDENTIFIER NOT NULL,
  LocationId INT IDENTITY (1, 1) NOT NULL,
  Level	int NOT NULL,
  ParentId UNIQUEIDENTIFIER NOT NULL,
  Name NVARCHAR (256)   NOT NULL,
  RowStatusUId	UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
  CorrelationUId	UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
  CreatedBy      UNIQUEIDENTIFIER NULL,
  CreatedOn      DATETIME         DEFAULT (getdate()) NOT NULL,
  ModifiedBy     UNIQUEIDENTIFIER NULL,
  ModifiedOn     DATETIME         DEFAULT (getdate()) NOT NULL,
      PRIMARY KEY CLUSTERED ([LocationUId] ASC)
  ,FOREIGN KEY (CreatedBy) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
  FOREIGN KEY (ModifiedBy) REFERENCES [dbo].[UserInfo] (UserInfoUId),
  FOREIGN KEY (ClientUId) REFERENCES [dbo].[Client] ([ClientUId])
  );
  GO

CREATE NONCLUSTERED INDEX [idx_locationhierarchy_clientuid]
ON [dbo].[LocationHierarchy] ([ClientUId])
INCLUDE ([Level])

GO

CREATE NONCLUSTERED INDEX [LocationLevelParentRowStatus]
ON [dbo].[LocationHierarchy] ([Level],[ParentId],[RowStatusUId])
INCLUDE ([Name])
GO

CREATE NONCLUSTERED INDEX [LocationLevelRowStatus]
ON [dbo].[LocationHierarchy] ([Level],[RowStatusUId])
INCLUDE ([ParentId],[Name])
GO

CREATE NONCLUSTERED INDEX idx_locationhierarchy_r 
ON LocationHierarchy(rowstatusuid) INCLUDE(clientuid,name)

GO