CREATE TABLE CIInterventionMap
(
    ciinterventionmapUId UNIQUEIDENTIFIER DEFAULT (newid()) NOT NULL,
    ciinterventionmapId INT IDENTITY (1, 1) NOT NULL,
    changeImpactUid UNIQUEIDENTIFIER NOT NULL,
    rowStatusUid UNIQUEIDENTIFIER DEFAULT ('00100000-0000-0000-0000-000000000000') NOT NULL,
    correlationUid UNIQUEIDENTIFIER NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000',
    interventionUid UNIQUEIDENTIFIER NOT NULL,
    createdBy UNIQUEIDENTIFIER NOT NULL,
    modifiedBy UNIQUEIDENTIFIER NULL,
    createdOn DATETIME DEFAULT (getdate()) NOT NULL,
    modifiedOn DATETIME DEFAULT (getdate()) NULL,
    PRIMARY KEY (ciinterventionmapUId),

    FOREIGN KEY (changeImpactUid) REFERENCES ChangeImpact(changeImpactUid),
    FOREIGN KEY (interventionUid) REFERENCES Intervention(interventionUId),
    FOREIGN KEY ([CreatedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
    FOREIGN KEY ([ModifiedBy]) REFERENCES [dbo].[UserInfo] ([UserInfoUId]),
);
