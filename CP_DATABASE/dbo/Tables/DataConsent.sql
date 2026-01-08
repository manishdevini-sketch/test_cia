CREATE TABLE [dbo].[DataConsent] (
    [DataConsentUId]   UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    [DataConsentId]    INT              IDENTITY (1, 1) NOT NULL,
    [ClientUId]        UNIQUEIDENTIFIER NOT NULL,
    [Consent]          CHAR (1)         NOT NULL,
    [ConsentGivenDate] DATE             NOT NULL,
    [ConsentGivenTime] TIME (0)         NOT NULL,
    [ConsentValidDate] DATE             NOT NULL,
    [ConsentValidTime] TIME (0)         NOT NULL,
    [ConsentProvider]  NVARCHAR (255)   NOT NULL,
    [DataSource]       NVARCHAR (50)    NOT NULL,
    [InputBy]          NVARCHAR (255)   NOT NULL,
    [Comments]         NVARCHAR (2000)  NULL,
    [RowStatusUId]     UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    [CorrelationUId]   UNIQUEIDENTIFIER DEFAULT ('00000000-0000-0000-0000-000000000000') NOT NULL,
    [CreatedBy]        UNIQUEIDENTIFIER NULL,
    [CreatedOn]        DATETIME         DEFAULT (getdate()) NOT NULL,
    [ModifiedBy]       UNIQUEIDENTIFIER NULL,
    [ModifiedOn]       DATETIME         DEFAULT (getdate()) NOT NULL,
    PRIMARY KEY CLUSTERED ([DataConsentUId] ASC),
    CHECK ([Consent]='N' OR [Consent]='Y'),
    CHECK ([RowStatusUId]='00200000-0000-0000-0000-000000000000' OR [RowStatusUId]='00100000-0000-0000-0000-000000000000'),
    FOREIGN KEY ([ClientUId]) REFERENCES [dbo].[Client] ([ClientUId]),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId])
);
GO

