CREATE TABLE [dbo].[UserInfo] (
    [UserInfoUId]    UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [UserInfoId]     INT              IDENTITY (1, 1) NOT NULL,
    [Name]           NVARCHAR (256)   NOT NULL,
    [EmailId]        NVARCHAR (256)   NOT NULL,
    [EnterpriseId]   NVARCHAR (256)   NULL,
    [RowStatusUId]   UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId] UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]      NVARCHAR (256)   NULL,
    [CreatedOn]      DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]     NVARCHAR (256)   NULL,
    [ModifiedOn]     DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([UserInfoUId] ASC),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000')
);

GO

CREATE NONCLUSTERED INDEX [NIX_UserInfo]
ON [dbo].[UserInfo] ([EmailId],[RowStatusUId])
GO

