CREATE TYPE GETCITABLE_CHANGEIMPACTTABLE AS TABLE (
    ChangeImpactUId     UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId,
    ChangeImpactId      INT,
    title               NVARCHAR(256),
    StartDate           DATETIME,
    riskScore           NVARCHAR(50),
    ChangeSummary       NVARCHAR(MAX),
    Creator             NVARCHAR(MAX),
    CurrentState        NVARCHAR(MAX),
    FutureState         NVARCHAR(MAX),
    owner               NVARCHAR(256),
    RiskLevel           NVARCHAR(50),
    RiskLikelihood      NVARCHAR(50),
    EndDate             DATETIME,
    ProjectDependencies NVARCHAR(MAX),
    ProjectUId          UNIQUEIDENTIFIER,
    degreeImpactPeople  NVARCHAR(50),
    degreeImpactProcess NVARCHAR(50),
    degreeImpactTech    NVARCHAR(50)
    )  
GO

CREATE TYPE GETCITABLE_PROJECTDEPENDENCYTABLE AS TABLE (
    ChangeImpactUId UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId,
    dependency      NVARCHAR(MAX)
)  
        GO

CREATE TYPE GETCITABLE_PROJECTDEPENDENCIESTABLE AS  TABLE (
    ChangeImpactUId     UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId,
    projectDependencies NVARCHAR(MAX)
)   
    GO
CREATE TYPE GETCITABLE_WORKSTREAMTABLE AS TABLE (
    change_impact_id UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId,
    workstream_name  NVARCHAR(MAX)
)
    GO

CREATE TYPE GETCITABLE_STAKEHOLDEROUTLOOKTABLE AS TABLE (
    change_impact_id UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId,
    Name             NVARCHAR(MAX)
)  
    GO

CREATE TYPE GETCITABLE_STAKEHOLDERTABLE AS TABLE(
    Name            NVARCHAR(MAX),
    ChangeImpactUId UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId,
    Level04UId      UNIQUEIDENTIFIER
)  
GO
CREATE TYPE GETCITABLE_BPHTABLE AS TABLE (
    Name            NVARCHAR(MAX),
    ChangeImpactUId UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId
)  
    GO
CREATE TYPE GETCITABLE_LOCATION1TTABLE AS TABLE (
    LocationLevel1  NVARCHAR(MAX),
    ChangeImpactUId UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId
)  
    GO

CREATE TYPE GETCITABLE_LOCATION2TABLE AS  TABLE (
    LocationLevel2  NVARCHAR(MAX),
    ChangeImpactUId UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId
)  
    GO
CREATE TYPE GETCITABLE_location3Table AS TABLE (
    LocationLevel3  NVARCHAR(MAX),
    ChangeImpactUId UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId
)  
    GO

CREATE TYPE GETCITABLE_SUBBUSINESSAREATABLE AS TABLE (
    ChangeImpactUId  UNIQUEIDENTIFIER INDEX IX_ChangeImpactUId,
    l4s              NVARCHAR(MAX),
    organizations    NVARCHAR(MAX),
    businessAreas    NVARCHAR(MAX),
    subBusinessAreas NVARCHAR(MAX)
)
    GO