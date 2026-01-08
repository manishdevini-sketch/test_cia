const { callStoredProcedure, callStoredProcedureMsSQL, CustomError, API_ROLES, InternalError } = require("@cp/common");
const { templateExport, applyColorToSpecificFields, applyColorToAllFields } = require("../../controller/ChangeImpactDownloadController");
const sequelize = require("../../config/database");
const mssqlDB = require("../../config/mssqldatabase");

const { getReferenceData } = require('../../controller/MasterDataController');

const { getClientLabels } = require('../../utils/utlis')
const { getBlockBlobClient } = require("../../utils/blob-client");
const XlsxPopulate = require("xlsx-populate");
const { before } = require("lodash");
const redis = require('../../redis'); // Import redis

jest.mock("../../controller/MasterDataController", () => ({
  getReferenceData: jest.fn(),
}));
jest.mock('../../utils/utlis', () => ({
  getClientLabels: jest.fn(),
}));

jest.mock("../../config/mssqldatabase", () => require("../../config/mockMSSQL"));

jest.mock("../../config/mssqldatabase", () => ({
  executeQuery: jest.fn(),
  getRequest: jest.fn().mockReturnValue({
    input: jest.fn(),
    execute: jest.fn()
  })
}));

jest.mock('@cp/common', () => {
  const originalModule = jest.requireActual("@cp/common");
  return {
    ...originalModule,
    callStoredProcedure: jest.fn(),
    callStoredProcedureMsSQL: jest.fn()
  };
})

jest.mock('../../config/constant', () => ({
  ...jest.requireActual('../../config/constant'),
  Delimiter: '|',
}));

jest.mock("../../config/database", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
    },
    define: jest.fn(),
  };
});

jest.mock("xlsx-populate")
jest.mock("../../utils/blob-client", () => ({
  getBlockBlobClient: jest.fn(),
  streamToBuffer: jest
    .fn()
    .mockResolvedValue(
      "<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>"
    ),
}));

const keyName = {
  people: 'People',
  process: 'Process',
  technology: 'Technology'
};


describe("getChangeImpactsData", () => {
  beforeEach(()=>{
    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: false } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
            "ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change Positive,Perception of Change Negative,Perception of Change Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes,AIGeneratedfield\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,11/01/2023,11/01/2023,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes"
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    });
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return "Mocked Cell Value";
          }),
          style: jest.fn().mockReturnThis()
          
        })),
        range:jest.fn(()=>({
          value:jest.fn(()=>{
            return 'B2:AE4'
          }),
        }))
      })),
    });
    getReferenceData.mockResolvedValue(masterData);
    getClientLabels.mockResolvedValue(labels)
  })
 const mockContext = {
    roles: [API_ROLES.EnterpriseAdminEditor],
    userInfoUId: '80455f40-9b26-4705-a189-0218e6051730'
  };

  const masterData={
    "workStream": [
      [
        "HR"
      ],
      [
        "Opera2Apr"
      ]
    ],
    "locations1": [
      [
        "Africa",
        "Africa/Nigeria"
      ],
      [
        "Asia",
        "Asia/China;Asia/India"
      ],
      [
        "North America",
        "North America/Canada;North America/Mexico;North America/USA"
      ]
    ],
    "locations2": [
      [
        "North America/Canada",
        "North America/Canada/Ontario"
      ],
      [
        "Asia/China",
        "Asia/China/Beijing;Asia/China/Shanghai"
      ],
      [
        "Asia/India",
        "Asia/India/Delhi;Asia/India/Mumbai"
      ],
      [
        "North America/Mexico",
        "North America/Mexico/Mexico City"
      ],
      [
        "Africa/Nigeria",
        "Africa/Nigeria/Abuja"
      ],
      [
        "North America/USA",
        "North America/USA/Detroit;North America/USA/Michigan"
      ]
    ],
    "persona": [
      [
        "a",
        "test_level04_client1"
      ],
      [
        "abc",
        "Project team lead"
      ],
      [
        "Data Team",
        "Financial analysts"
      ],
      [
        "IT Team",
        "Database Admin;IT Director;Network Admin;QA Officer"
      ],
      [
        "PersonaEs1",
        "test_level04_client"
      ],
      [
        "PersonaEs2",
        "test_level04_client"
      ],
      [
        "Process",
        "CIO;Sales Director;Steering Chair"
      ],
      [
        "Security",
        "System Admin"
      ]
    ],
    "projects": [
      [
        "Digital Assistant-SC"
      ],
      [
        "projectTest"
      ],
      [
        "projectTest1711978432216.0483"
      ],
      [
        "Project Draft 1710835950782"
      ],
      [
        "Digital Assistant-Finance"
      ]
    ],
    "channel": [
      [
        "Virtual Event"
      ],
      [
        "Email"
      ],
      [
        "In-person Event"
      ],
      [
        "Site Upload / Posting"
      ]
    ],
    "contentType": [
      [
        "1:1 Meeting"
      ],
      [
        "Audio"
      ],
      [
        "Small Group Meeting"
      ],
      [
        "FAQs / Job Aid"
      ],
      [
        "Newsletter"
      ],
      [
        "Video"
      ],
      [
        "Article"
      ],
      [
        "Townhall"
      ],
      [
        "Announcement"
      ],
      [
        "Other"
      ],
      [
        "Presentation"
      ]
    ],
    "changeImpact": [
      [
        "test CI8"
      ],
      [
        "abc"
      ],
      [
        "Employee Feedback Mechanism"
      ],
      [
        "Manufacturing Staff Onboarding"
      ],
      [
        "test CI5"
      ],
      [
        "Supply Chain Efficiency"
      ],
      [
        "Direct to Customer Enablement"
      ],
      [
        "ani22"
      ],
      [
        "Machine Operations Improvement"
      ],
      [
        "test CI"
      ],
      [
        "test CI6"
      ],
      [
        "Manufacturing Planning"
      ],
      [
        "Diversity and Inclusion Training"
      ],
      [
        "Warehouse Budgeting Program"
      ],
      [
        "test CI2"
      ],
      [
        "ani17"
      ],
      [
        "Transportation Budgeting Program"
      ],
      [
        "Procurement Cycle Time"
      ],
      [
        "Procurement Budgeting Program"
      ],
      [
        "Knowledge Transfer Processes"
      ],
      [
        "Quality Management Initiatives"
      ],
      [
        "test CI7"
      ],
      [
        "Cross-Functional Training"
      ],
      [
        "Allocation Module"
      ],
      [
        "test CI3"
      ],
      [
        "ani21"
      ],
      [
        "ani19"
      ],
      [
        "Warehouse Employees Training"
      ],
      [
        "Continuous Learning Initiatives"
      ],
      [
        "Employee Recognition Platforms"
      ],
      [
        "Supply Chain Knowledge Transfer Processes"
      ],
      [
        "Warehouse Operations Sessions"
      ],
      [
        "test CI4"
      ],
      [
        "ani23"
      ],
      [
        "ani20"
      ],
      [
        "Strategic Sourcing Sessions"
      ],
      [
        "Replenishment Module"
      ],
      [
        "External Logistics Partner Onboarding"
      ],
      [
        "Employee safety Sessions"
      ],
      [
        "Mentorship Programs"
      ],
      [
        "Production Planning Staff Onboarding"
      ],
      [
        "Leadership Development Programs"
      ],
      [
        "Micah CI May 03"
      ],
      [
        "Logistics and Transport Improvement Initiatives"
      ],
      [
        "test CI1"
      ],
      [
        "Employee Satisfaction Surveys"
      ]
    ],
    "bph1": [
      [
        "Finance",
        "Finance/Budgeting"
      ],
      [
        "HR",
        "HR/Recruitment"
      ],
      [
        "Logistics",
        "Logistics/Inventory Management"
      ],
      [
        "Procurement",
        "Procurement/Purchase Planning"
      ],
      [
        "Supply Chain",
        "Supply Chain/Supplier Management"
      ]
    ],
    "bph2": [
      [
        "Finance/Budgeting",
        "Finance/Budgeting/Annual Budget;Finance/Budgeting/Budget Variances"
      ],
      [
        "Logistics/Inventory Management",
        "Logistics/Inventory Management/Inventory Audits;Logistics/Inventory Management/Inventory Control Systems;Logistics/Inventory Management/Manage Stock Levels"
      ],
      [
        "Procurement/Purchase Planning",
        "Procurement/Purchase Planning/Forecast Demand;Procurement/Purchase Planning/Procurement Budget;Procurement/Purchase Planning/Procurement Schedule"
      ],
      [
        "HR/Recruitment",
        "HR/Recruitment/Job Openings;HR/Recruitment/Requirements;HR/Recruitment/Screen Applicants"
      ],
      [
        "Supply Chain/Supplier Management",
        "Supply Chain/Supplier Management/Contracts;Supply Chain/Supplier Management/Potential Suppliers;Supply Chain/Supplier Management/Supplier Performance"
      ]
    ],
    "level1": [
      [
        "Business Process Teams 2",
        "Finance Team 2;HR Team 2;Sales and Marketing Team 2"
      ],
      [
        "Executive Leadership 2",
        "Functional Leadership 2"
      ],
      [
        "IT Department 2",
        "IT Leadership 2"
      ],
      [
        "Project Management 2",
        "Project Leadership 2"
      ],
      [
        "SAP Steering Committee 2",
        "Steering Leadership 2"
      ]
    ],
    "level2": [
      [
        "Finance Team 2",
        "Financial Analysts pool 2"
      ],
      [
        "Functional Leadership 2",
        "Chief Information Officee 2"
      ],
      [
        "HR Team 2",
        "HR Director's Office 2"
      ],
      [
        "IT Leadership 2",
        "Database Administrators Office 2;IT Director's Office 2;Network Administrators office 2;System Administrators Office 2"
      ],
      [
        "Project Leadership 2",
        "Quality Assurance Office 2"
      ],
      [
        "Sales and Marketing Team 2",
        "Sales Director's Office 2"
      ],
      [
        "Steering Leadership 2",
        "Steering Committee Chair Office 2"
      ]
    ],
    "level3": [
      [
        "Chief Information Officee 2",
        "CIO"
      ],
      [
        "Database Administrators Office 2",
        "Database Admin"
      ],
      [
        "Financial Analysts pool 2",
        "Financial analysts"
      ],
      [
        "HR Director's Office 2",
        "test_level04_client;test_level04_client1;test_level04_client2"
      ],
      [
        "IT Director's Office 2",
        "IT Director"
      ],
      [
        "Network Administrators office 2",
        "Network Admin"
      ],
      [
        "Quality Assurance Office 2",
        "QA Officer"
      ],
      [
        "Sales Director's Office 2",
        "Sales Director"
      ],
      [
        "Steering Committee Chair Office 2",
        "Steering Chair"
      ],
      [
        "System Administrators Office 2",
        "System Admin"
      ]
    ],
    "level4Location1": [
      [
        "CIO",
        "North America",
        "North America/Canada;North America/Mexico;North America/USA",
        "North America/Canada/Ontario;North America/Mexico/Mexico City;North America/USA/Detroit;North America/USA/Michigan"
      ],
      [
        "Database Admin",
        "Asia",
        "Asia/China;Asia/India",
        "Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai"
      ],
      [
        "Financial analysts",
        "Africa",
        "Africa/Nigeria",
        "Africa/Nigeria/Abuja"
      ],
      [
        "IT Director",
        "Asia",
        "Asia/China;Asia/India",
        "Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai"
      ],
      [
        "Network Admin",
        "North America",
        "North America/Canada;North America/Mexico;North America/USA",
        "North America/Canada/Ontario;North America/Mexico/Mexico City;North America/USA/Detroit;North America/USA/Michigan"
      ],
      [
        "Project team lead",
        "North America",
        null,
        null
      ],
      [
        "QA Officer",
        "Asia",
        "Asia/China;Asia/India",
        "Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai"
      ],
      [
        "Sales Director",
        "North America",
        "North America/Canada;North America/Mexico;North America/USA",
        "North America/Canada/Ontario;North America/Mexico/Mexico City;North America/USA/Detroit;North America/USA/Michigan"
      ],
      [
        "Steering Chair",
        "Africa",
        "Africa/Nigeria",
        "Africa/Nigeria/Abuja"
      ],
      [
        "System Admin",
        "Asia",
        "Asia/China;Asia/India",
        "Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai"
      ],
      [
        "test_level04_client",
        "Asia",
        "Asia/India",
        "Asia/India/Delhi"
      ],
      [
        "test_level04_client1",
        "Asia",
        "Asia/India",
        "Asia/India/Delhi"
      ],
      [
        "test_level04_client2",
        "Asia",
        "Asia/India",
        "Asia/India/Delhi"
      ],
      [
        "updated_test_level4",
        "North America",
        null,
        null
      ]
    ],
    "projectLevel04": [
      [
        "CIO"
      ],
      [
        "Database Admin"
      ],
      [
        "Financial analysts"
      ],
      [
        "IT Director"
      ],
      [
        "Network Admin"
      ],
      [
        "Project team lead"
      ],
      [
        "QA Officer"
      ],
      [
        "Sales Director"
      ],
      [
        "Steering Chair"
      ],
      [
        "System Admin"
      ],
      [
        "test_level04_client"
      ],
      [
        "test_level04_client1"
      ],
      [
        "test_level04_client2"
      ],
      [
        "updated_test_level4"
      ]
    ]
  }

  const labels={
    Level01: 'Level 1',
    Level03: 'Level 3',
    Location2: 'Locations Level 2',
    ProcessLevel3: 'Process Order3',
    Location1: 'Locations Level 1',
    Level02: 'Level 2',
    Location3: 'Locations Level 3',
    Level04: 'Level 4',
    ProcessLevel2: 'Process Order2',
    ProcessLevel1: 'Process Order1'
  }
  const projectData=[[
    {
      "ProjectUId": "853C7AC6-66E7-485B-AEBB-004B655243BE",
      "ProjectId": 118,
      "Name": "PPOPR4",
      "ProgramUId": "96D66185-1038-4724-B033-00D86EA5B820",
      "ProjectDescription": "Updated",
      "ProjectSponsers": "NULL",
      "ChangeManagementLeads": "name 1; name 2",
      "ProjectLocations": "NULL",
      "RestrictedAccess": "NULL",
      "EndDate": "2023-11-10",
      "StartDate": "2022-11-10",
      "RowStatusUId": "00100000-0000-0000-0000-000000000000",
      "CorrelationUId": "00000000-0000-0000-0000-000000000000",
      "CreatedBy": "NULL",
      "CreatedOn": "2024-01-06 16:19:34.510",
      "ModifiedBy": "DD73C055-99AC-4345-93AF-07B1B45FF692",
      "ModifiedOn": "2024-01-06 16:19:34.510",
      "Status": "Draft"
    }
  ]]
  const mockCiResult = [
    [
      {
        "changeImpactTableJSON": "[{\"ChangeImpactID\":\"08FA815A-7114-4284-ACEB-FCE2A88FB121\",\"Title\":\"CI00040\",\"StartDate\":\"2024-09-20T03:00:00\",\"Level04\":null,\"Notes\":null,\"Location1\":null,\"Location2\":null,\"location3\":null,\"Workstreams\":\"\",\"PerceptionofChangePositive\":null,\"PerceptionofChangeNegative\":null,\"PerceptionofChangeNeutral\":null,\"PerceptionofChangeTBD\":null,\"ChangeSummary\":\"test\",\"CurrentState\":\"open\",\"FutureState\":\"open\",\"Owner\":\"test\",\"RiskLevel\":\"Low\",\"RiskLikelihood\":\"Medium\",\"EndDate\":\"\",\"ProjectDependencies\":null,\"DegreeofImpactPeople\":\"High\",\"DegreeofImpactProcess\":\"Very High\",\"DegreeofImpactTechnology\":\"High\"},{\"ChangeImpactID\":\"2C355E4B-AC10-4385-BB25-FA2109109C4D\",\"Title\":\"CI00044\",\"StartDate\":\"2024-09-20T03:00:00\",\"Level04\":null,\"Notes\":null,\"Location1\":null,\"Location2\":null,\"location3\":null,\"Workstreams\":\"\",\"PerceptionofChangePositive\":null,\"PerceptionofChangeNegative\":null,\"PerceptionofChangeNeutral\":null,\"PerceptionofChangeTBD\":null,\"ChangeSummary\":\"test\",\"CurrentState\":\"open\",\"FutureState\":\"open\",\"Owner\":\"test\",\"RiskLevel\":\"High\",\"RiskLikelihood\":\"Medium\",\"EndDate\":\"\",\"ProjectDependencies\":null,\"DegreeofImpactPeople\":\"Very Low\",\"DegreeofImpactProcess\":\"No Impact\",\"DegreeofImpactTechnology\":\"Very High\"},{\"ChangeImpactID\":\"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC\",\"Title\":\"CI00042\",\"StartDate\":\"2024-09-20T03:00:00\",\"Level04\":null,\"Notes\":null,\"Location1\":null,\"Location2\":null,\"location3\":null,\"Workstreams\":\"\",\"PerceptionofChangePositive\":null,\"PerceptionofChangeNegative\":null,\"PerceptionofChangeNeutral\":null,\"PerceptionofChangeTBD\":null,\"ChangeSummary\":\"test\",\"CurrentState\":\"open\",\"FutureState\":\"open\",\"Owner\":\"test\",\"RiskLevel\":\"Low\",\"RiskLikelihood\":\"Low\",\"EndDate\":\"\",\"ProjectDependencies\":null,\"DegreeofImpactPeople\":\"Medium\",\"DegreeofImpactProcess\":\"Very Low\",\"DegreeofImpactTechnology\":\"Medium\"},{\"ChangeImpactID\":\"46A93448-FB0C-4797-9526-3D13492A84AA\",\"Title\":\"CI00041\",\"StartDate\":\"2024-09-20T03:00:00\",\"Level04\":null,\"Notes\":null,\"Location1\":null,\"Location2\":null,\"location3\":null,\"Workstreams\":\"\",\"PerceptionofChangePositive\":null,\"PerceptionofChangeNegative\":null,\"PerceptionofChangeNeutral\":null,\"PerceptionofChangeTBD\":null,\"ChangeSummary\":\"test\",\"CurrentState\":\"open\",\"FutureState\":\"open\",\"Owner\":\"test\",\"RiskLevel\":\"Low\",\"RiskLikelihood\":\"High\",\"EndDate\":\"\",\"ProjectDependencies\":null,\"DegreeofImpactPeople\":\"No Impact\",\"DegreeofImpactProcess\":\"No Impact\",\"DegreeofImpactTechnology\":\"Low\"},{\"ChangeImpactID\":\"1509AEE5-95EB-41C2-8B51-23420ECE4380\",\"Title\":\"CI00043\",\"StartDate\":\"2024-09-20T03:00:00\",\"Level04\":null,\"Notes\":null,\"Location1\":\"56A93448-FB0C-4797-9526-3D13492A84AA\",\"Location2\":\"66A93448-FB0C-4797-9526-3D13492A84AA\",\"location3\":\"76A93448-FB0C-4797-9526-3D13492A84AA\",\"Workstreams\":\"\",\"PerceptionofChangePositive\":null,\"PerceptionofChangeNegative\":null,\"PerceptionofChangeNeutral\":null,\"PerceptionofChangeTBD\":null,\"ChangeSummary\":\"test\",\"CurrentState\":\"open\",\"FutureState\":\"open\",\"Owner\":\"test\",\"RiskLevel\":\"Medium\",\"RiskLikelihood\":\"Low\",\"EndDate\":\"\",\"ProjectDependencies\":null,\"DegreeofImpactPeople\":\"High\",\"DegreeofImpactProcess\":\"Very High\",\"DegreeofImpactTechnology\":\"Low\"}]"
      }
    ]
  ]

  afterEach(() => {
    jest.clearAllMocks();
  });


  it("success scenario when query type is excel", async () => {
    mssqlDB.executeQuery.mockImplementation((query) => {
      if (query.includes("UserRoleMap")) {
        return [
          {
            clientuid: "70247FCD-7ABC-41E2-8C33-81A8158BD714"
          }
        ];
      } else if (query.includes("Project")) {
        return [
          {
            ProjectUId: "853C7AC6-66E7-485B-AEBB-004B655243BE"
          }
        ];
      } else {
        return [];
      }
    });
    callStoredProcedureMsSQL.mockResolvedValue({
      recordset: [
        {
          changeImpactTableJSON: JSON.stringify(mockCiResult)
        }
      ]
    });
    const result =  await templateExport({clientId:"70247FCD-7ABC-41E2-8C33-81A8158BD714", id:"853C7AC6-66E7-485B-AEBB-004B655243BE", userInfoUid:"80455f40-9b26-4705-a189-0218e6051730", projectName:"PPOPR4"},mockContext);
     expect(result).toHaveProperty('fileBuffer');
  });

  it("Error scenario when query type is excel- sp failed, custom error", async () => {
    mssqlDB.executeQuery.mockImplementation((query) => {
      if (query.includes("UserRoleMap")) {
        return [
          {
            "clientuid": "70247FCD-7ABC-41E2-8C33-81A8158BD714"
          }
        ]
      } else return projectData;
    });
    callStoredProcedureMsSQL.mockResolvedValue({
      recordset: [
        { "error": "[{\"status\":400, \"message\":\"custom error\"}]" }
      ]
    });
     await expect (templateExport({clientId:"70247FCD-7ABC-41E2-8C33-81A8158BD714", id:"853C7AC6-66E7-485B-AEBB-004B655243BE", userInfoUid:"80455f40-9b26-4705-a189-0218e6051730", projectName:"PPOPR4"},mockContext)).rejects.toThrow(CustomError);
     
  });

  it("Error scenario when query type is excel- sp failed, internal error", async () => {
    
    mssqlDB.executeQuery.mockImplementation((query) => {
      if (query.includes("UserRoleMap")) {
        return [
          {
            "clientuid": "70247FCD-7ABC-41E2-8C33-81A8158BD714"
          }
        ]
      } else return projectData;
    });
    callStoredProcedureMsSQL.mockResolvedValue({
      recordset: [
        { "error": "[{\"status\":500, \"message\":\"internal error\"}]" }
      ]
    });
     await expect (templateExport({clientId:"70247FCD-7ABC-41E2-8C33-81A8158BD714", id:"853C7AC6-66E7-485B-AEBB-004B655243BE", userInfoUid:"80455f40-9b26-4705-a189-0218e6051730", projectName:"PPOPR4"},mockContext))
     .rejects.toThrow(InternalError);
     
  });

});

describe("applyColorToSpecificFields", () => {
  let templateSheetMock;
  let headersMock;
  let rowMock;
  let rowIndexMock;

  beforeEach(() => {
    templateSheetMock = {
      cell: jest.fn().mockReturnThis(),
      style: jest.fn().mockReturnThis(),
    };

    headersMock = [
      "header1",
      "header2",
      "header3",
      "people",
      "process",
      "technology",
    ];

    rowMock = {
      AIGeneratedFields: "process|people|technology",
    };

    rowIndexMock = 1;
  });

  it("should apply the correct color to specific fields", () => {
    applyColorToSpecificFields(templateSheetMock, headersMock, rowMock, rowIndexMock);

    expect(templateSheetMock.style).toHaveBeenCalledWith("fill", "D999FE");
    expect(templateSheetMock.style).toHaveBeenCalledWith("fill", "D999FE");
    expect(templateSheetMock.style).toHaveBeenCalledWith("fill", "D999FE");
  });

  it("should not apply color if header is not found", () => {
    rowMock.AIGeneratedFields = "nonexistent";

    applyColorToSpecificFields(templateSheetMock, headersMock, rowMock, rowIndexMock);

    expect(templateSheetMock.cell).not.toHaveBeenCalled();
    expect(templateSheetMock.style).not.toHaveBeenCalled();
  });

  it("should handle empty AIGeneratedFields", () => {
    rowMock.AIGeneratedFields = "";

    applyColorToSpecificFields(templateSheetMock, headersMock, rowMock, rowIndexMock);

    expect(templateSheetMock.cell).not.toHaveBeenCalled();
    expect(templateSheetMock.style).not.toHaveBeenCalled();
  });
});

describe("applyColorToAllFields", () => {
  let templateSheetMock;
  let headersMock;
  let rowIndexMock;
  

  beforeEach(() => {
    templateSheetMock = {
      cell: jest.fn().mockReturnThis(),
      style: jest.fn().mockReturnThis(),
    };

    headersMock = [
      "header1",
      "header2",
      "header3",
      "people",
      "process",
      "technology",
    ];

    rowIndexMock = 1;
  });

  it("should apply the correct color to all fields", () => {
    applyColorToAllFields(templateSheetMock, headersMock, rowIndexMock);

    for (let col = 16; col <= 35; col++) {
      const header = headersMock[col - 1];
      const color = header && [keyName.people.toLowerCase(), keyName.process.toLowerCase(), keyName.technology.toLowerCase()].includes(header.toLowerCase()) ? 'A100FF' : 'D999FE';
      expect(templateSheetMock.cell).toHaveBeenCalledWith(rowIndexMock + 3, col);
      expect(templateSheetMock.style).toHaveBeenCalledWith("fill", color);
    }
  });


  it("should handle case when headers do not match key names", () => {
    headersMock = ["header1", "header2", "header3"];

    applyColorToAllFields(templateSheetMock, headersMock, rowIndexMock);

    for (let col = 16; col <= 35; col++) {
      expect(templateSheetMock.cell).toHaveBeenCalledWith(rowIndexMock + 3, col);
      expect(templateSheetMock.style).toHaveBeenCalledWith("fill", "D999FE");
    }
  });
});
