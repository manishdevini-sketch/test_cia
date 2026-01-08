CREATE TABLE [dbo].[BusinessProcessHierarchy] (
    [BusinessProcessHierarchyUId] UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [BusinessProcessHierarchyId]  INT              IDENTITY (1, 1) NOT NULL,
    [Name]                        NVARCHAR (256)   NOT NULL,
    [Level]                       INT              NOT NULL,
    [ParentId]                    INT              NOT NULL,
    [RowStatusUId]                UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]              UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]                   UNIQUEIDENTIFIER NOT NULL,
    [CreatedOn]                   DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]                  UNIQUEIDENTIFIER NOT NULL,
    [ModifiedOn]                  DATETIME         DEFAULT (getdate()) NOT NULL,
    [ClientUId]                   UNIQUEIDENTIFIER NULL,
    PRIMARY KEY CLUSTERED ([BusinessProcessHierarchyUId] ASC),
    CHECK ([Level]=(3) OR [Level]=(2) OR [Level]=(1)),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
     FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);
GO

CREATE NONCLUSTERED INDEX [BusinessProcessHierarchy_FK_FILTERED]
    ON [dbo].[BusinessProcessHierarchy]([BusinessProcessHierarchyId] ASC)
    INCLUDE([Name], [Level]);
GO


CREATE NONCLUSTERED INDEX [BusinessProcessHierarchy_FK_FILTERED2]
    ON [dbo].[BusinessProcessHierarchy]([ClientUId] ASC)
    INCLUDE([Name], [Level], [ParentId]);
GO

CREATE NONCLUSTERED INDEX IX_BusinessProcessHierarchy_NLRC ON BusinessProcessHierarchy (name,Level,RowStatusUId,ClientUId)
Go

CREATE NONCLUSTERED INDEX IX_BusinessProcessHierarchy_NRL ON BusinessProcessHierarchy (Name,RowStatusUId,Level);
Go

CREATE NONCLUSTERED INDEX IX_BusinessProcessHierarchy_PR ON BusinessProcessHierarchy (ParentId,rowstatusuid);
GO

CREATE NONCLUSTERED INDEX IX_BusinessProcessHierarchy_NCR ON BusinessProcessHierarchy (name,ClientUId,rowstatusuid);
GO

CREATE NONCLUSTERED INDEX idx_level_clientuid_bph 
ON BusinessProcessHierarchy(level,clientuid) include(businessprocesshierarchyid,name,parentid)

GO

