const {InternalError, CustomError,API_ROLES, callStoredProcedure } = require('@cp/common')
const XlsxPopulate = require('xlsx-populate')
const ClientLabelMapping = require('../../model/ClientLabelMapping')
const { getBlockBlobClient } = require('../../utils/blob-client')
const {
  organizationBulkUploadData,
  getOrgData,
  templateExport,
  templateExportv2
} = require('../../controller/OrganizationController')
const sequelize = require('../../config/database')
const { getRefData } = require('../../controller/MasterDataController');

jest.mock('xlsx-populate')

jest.mock("../../controller/MasterDataController", () => ({
  getRefData: jest.fn(),
}));
jest.mock("../../model/ClientLabelMapping", () => ({
    findAll: jest.fn()
}))

jest.mock('../../config/database', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize')
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
    },
    define: jest.fn(),
  }
})

jest.mock('../../utils/blob-client', () => ({
  getBlockBlobClient: jest.fn(),
  streamToBuffer: jest
    .fn()
    .mockResolvedValue(
      '<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>'
    ),
}))

jest.mock('../../model/ClientLabelMapping', () => ({
  findAll: jest.fn(),
}))

jest.mock('@cp/common/src/middleware/auth', () =>
  jest.fn((ctx) => {
      ctx.email = 'johndoe@cmp.com'
  })
)

jest.mock('@cp/common/src/logger', () =>
  jest.fn()
)

jest.mock('@cp/common/src/webjobAppInsightLogger', () =>
jest.fn()
)

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  __esModule: true,
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
      ctx.roles = [
          {
              UserInfoUId: 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',
              ClientUId: 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B',
          },
      ]
      ctx.userInfoUId = 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
      ctx.clientUId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
      return ctx
  }),
  logger: jest.fn(),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
  middleware: jest
      .fn()
      .mockImplementation((middlewares, handler) => async (context, req) => {
          for (const middleware of middlewares) {
              await middleware(context, req)
          }
          await handler(context, req)
      }),
  callStoredProcedure: jest.fn()
}))

describe('bulkUploadData', () => {
  beforeEach(() => {
    global.console = { log: jest.fn(), error: jest.fn() };
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'OrganizationID', LabelName: 'OrganizationID' },
      { Field: 'BusinessAreaID', LabelName: 'BusinessAreaID' },
      { Field: 'SubBusinessAreaID', LabelName: 'SubBusinessAreaID' },
    ])
    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue('Level 1, Level 2, Level 3\nORG, BA, SBA'),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    getRefData.mockResolvedValue(masterData);
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_level01bulkupload]')) {
        return [[{ Output_JSON: '[{"OutputCode":1}]' }]]
      } else
        return [
          [
            {
              Level01: 'ORGf',
              Level02: 'BAf',
              Level03: 'SBAf',
              OrganizationID: '',
              BusinessAreaID: '',
              SubBusinessAreaID: '',
            },
          ],
        ]
    })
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
        "OrgJSON": "[{\"ChangeImpactID\":\"08FA815A-7114-4284-ACEB-FCE2A88FB121\",\"Title\":\"CI00040\",\"StartDate\":\"11-01-2023\",\"Level04\":null,\"Notes\":null,\"Location1\":null,\"Location2\":null,\"location3\":null,\"Workstreams\":\"\",\"PerceptionofChangePositive\":null,\"PerceptionofChangeNegative\":null,\"PerceptionofChangeNeutral\":null,\"PerceptionofChangeTBD\":null,\"ChangeSummary\":\"test\",\"CurrentState\":\"open\",\"FutureState\":\"open\",\"Owner\":\"test\",\"RiskLevel\":\"Low\",\"RiskLikelihood\":\"Medium\",\"EndDate\":\"\",\"ProjectDependencies\":null,\"DegreeofImpactPeople\":\"High\",\"DegreeofImpactProcess\":\"Very High\",\"DegreeofImpactTechnology\":\"High\"},{\"ChangeImpactID\":\"2C355E4B-AC10-4385-BB25-FA2109109C4D\",\"Title\":\"CI00044\",\"StartDate\":\"11-05-2023\",\"Level04\":null,\"Notes\":null,\"Location1\":null,\"Location2\":null,\"location3\":null,\"Workstreams\":\"\",\"PerceptionofChangePositive\":null,\"PerceptionofChangeNegative\":null,\"PerceptionofChangeNeutral\":null,\"PerceptionofChangeTBD\":null,\"ChangeSummary\":\"test\",\"CurrentState\":\"open\",\"FutureState\":\"open\",\"Owner\":\"test\",\"RiskLevel\":\"High\",\"RiskLikelihood\":\"Medium\",\"EndDate\":\"\",\"ProjectDependencies\":null,\"DegreeofImpactPeople\":\"Very Low\",\"DegreeofImpactProcess\":\"No Impact\",\"DegreeofImpactTechnology\":\"Very High\"},{\"ChangeImpactID\":\"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC\",\"Title\":\"CI00042\",\"StartDate\":\"11-03-2023\",\"Level04\":null,\"Notes\":null,\"Location1\":null,\"Location2\":null,\"location3\":null,\"Workstreams\":\"\",\"PerceptionofChangePositive\":null,\"PerceptionofChangeNegative\":null,\"PerceptionofChangeNeutral\":null,\"PerceptionofChangeTBD\":null,\"ChangeSummary\":\"test\",\"CurrentState\":\"open\",\"FutureState\":\"open\",\"Owner\":\"test\",\"RiskLevel\":\"Low\",\"RiskLikelihood\":\"Low\",\"EndDate\":\"\",\"ProjectDependencies\":null,\"DegreeofImpactPeople\":\"Medium\",\"DegreeofImpactProcess\":\"Very Low\",\"DegreeofImpactTechnology\":\"Medium\"},{\"ChangeImpactID\":\"46A93448-FB0C-4797-9526-3D13492A84AA\",\"Title\":\"CI00041\",\"StartDate\":\"11-02-2023\",\"Level04\":null,\"Notes\":null,\"Location1\":null,\"Location2\":null,\"location3\":null,\"Workstreams\":\"\",\"PerceptionofChangePositive\":null,\"PerceptionofChangeNegative\":null,\"PerceptionofChangeNeutral\":null,\"PerceptionofChangeTBD\":null,\"ChangeSummary\":\"test\",\"CurrentState\":\"open\",\"FutureState\":\"open\",\"Owner\":\"test\",\"RiskLevel\":\"Low\",\"RiskLikelihood\":\"High\",\"EndDate\":\"\",\"ProjectDependencies\":null,\"DegreeofImpactPeople\":\"No Impact\",\"DegreeofImpactProcess\":\"No Impact\",\"DegreeofImpactTechnology\":\"Low\"},{\"ChangeImpactID\":\"1509AEE5-95EB-41C2-8B51-23420ECE4380\",\"Title\":\"CI00043\",\"StartDate\":\"11-04-2023\",\"Level04\":null,\"Notes\":null,\"Location1\":\"56A93448-FB0C-4797-9526-3D13492A84AA\",\"Location2\":\"66A93448-FB0C-4797-9526-3D13492A84AA\",\"location3\":\"76A93448-FB0C-4797-9526-3D13492A84AA\",\"Workstreams\":\"\",\"PerceptionofChangePositive\":null,\"PerceptionofChangeNegative\":null,\"PerceptionofChangeNeutral\":null,\"PerceptionofChangeTBD\":null,\"ChangeSummary\":\"test\",\"CurrentState\":\"open\",\"FutureState\":\"open\",\"Owner\":\"test\",\"RiskLevel\":\"Medium\",\"RiskLikelihood\":\"Low\",\"EndDate\":\"\",\"ProjectDependencies\":null,\"DegreeofImpactPeople\":\"High\",\"DegreeofImpactProcess\":\"Very High\",\"DegreeofImpactTechnology\":\"Low\"}]"
      }
    ]
  ]
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario', async () => {
    const result = await organizationBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.errorFileName).toEqual(null)
    expect(result.message).toEqual('Success')
  })

  it('Negative scenario- Invalid data ', async () => {
    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'Level 1, Level 2, Level 3,OrganizationID,BusinessAreaID,SubBusinessAreaID,Notes\nORG, BA, SBA,91455f40-9b26-4705-a189-0218e60517,91455f40-9b26-4705-a189-0218e60515,91455f40-9b26-4705-a189-0218e60510,notes'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return "Mocked Cell Value";
          }),
          
        })),
        range:jest.fn(()=>({
          value:jest.fn(()=>{
            return 'B2:AE4'
          }),
        }))
      })),
    });
    const result = await organizationBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })

  it('Negative scenario- file upload failed ', async () => {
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
          'Level 1, Level 2, Level 3,OrganizationID,BusinessAreaID,SubBusinessAreaID,Notes\nORG, BA, SBA,91455f40-9b26-4705-a189-0218e60517,91455f40-9b26-4705-a189-0218e60515,91455f40-9b26-4705-a189-0218e60510,notes'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    const result = await organizationBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })

  it('Negative scenario- Not Unique title ', async () => {
    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'Level 1, Level 2, Level 5\nORG, BA,SBA\nORG, BA, SBA'
        ),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [] }),
    })
    const result = await organizationBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })

  it('Negative scenario- SP failed InternalError', async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_level01bulkupload]')) {
        return [
          [
            {
              error: JSON.stringify([{ status: 500, message: 'custom error' }])
            }  
          ]
        ]
      } else
        return [
          [
            {
              ChangeImpactUId: '0B7CD97D-D6B9-4283-B7DD-2815405706BC',
              Title: 'Work_loc122',
            },
          ],
        ]
    })
    await expect(
      organizationBulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
      )
    ).rejects.toThrow(Error)
  })

  it('Negative scenario- SP failed CustomError', async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_level01bulkupload]')) {
        return [
          [
            {
              error: JSON.stringify([{ status: 422, message: 'custom error' }])
            }  
          ]
        ]
      } else
        return [
          [
            {
              ChangeImpactUId: '0B7CD97D-D6B9-4283-B7DD-2815405706BC',
              Title: 'Work_loc122',
            },
          ],
        ]
    })

    
    await expect(
      organizationBulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
      )
    ).rejects.toThrow(Error)
  })

  it('Negative scenario- No labels ', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([])
    await expect(
      organizationBulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
      )
    ).rejects.toThrow(Error)
  })

  it('Negative scenario- Missing labels ', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
    ])
    await expect(
      organizationBulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
      )
    ).rejects.toThrow(Error)
  })

  it('getOrgData - success scenario', async () => {
    sequelize.query
      .mockImplementationOnce(() => [
        [
          {
            clientUId: '0B7CD97D-D6B9-4283-B7DD-2815405706BC',
            title: 'clientName',
          },
        ],
      ])
      .mockImplementationOnce(() => [
        [
          {
            OrgJSON: JSON.stringify({
              Level01UId: '4F15FEB5-E5AE-48F2-A710-33D321895001',
              level01Name: 'Level1',
              Level02UId: '4F15FEB5-E5AE-48F2-A710-33D321895002',
              level02Name: 'Level2',
              Level03UId: '4F15FEB5-E5AE-48F2-A710-33D321895003',
              level03Name: 'Level3',
              Level04UId: '4F15FEB5-E5AE-48F2-A710-33D321895004',
              level04Name: 'Level4',
            }),
          },
        ],
      ])
    const result = await getOrgData('0B7CD97D-D6B9-4283-B7DD-2815405706BC')
    expect(result).toHaveProperty('Level01UId')
    expect(result).toHaveProperty('Level02UId')
    expect(result).toHaveProperty('Level03UId')
    expect(result).toHaveProperty('Level04UId')
    expect(result).not.toHaveProperty('Level05UId')
  })

  it('getOrgData - clientId not found', async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_downloadlevel01data]')) {
        return [
          {
            Level01UId: '4F15FEB5-E5AE-48F2-A710-33D321895001',
            level01Name: 'Level1',
            Level02UId: '4F15FEB5-E5AE-48F2-A710-33D321895002',
            level02Name: 'Level2',
            Level03UId: '4F15FEB5-E5AE-48F2-A710-33D321895003',
            level03Name: 'Level3',
            Level04UId: '4F15FEB5-E5AE-48F2-A710-33D321895004',
            level04Name: 'Level4',
          },
        ]
      } else return [[]]
    })
    await expect(
      getOrgData('0B7CD97D-D6B9-4283-B7DD-2815405706BC')
    ).rejects.toThrow(CustomError)
  })

  it("success scenario when query type is excel", async () => {
    sequelize.query.mockImplementation((query)=>{
      if(query.includes("UserRoleMap")){
        return [[
          {
            "clientuid": "70247FCD-7ABC-41E2-8C33-81A8158BD714"
          }
        ]]
      } 
      else if (query.includes("usp_templateOrganizationData")){
        return mockCiResult
      }
      else return projectData
    })
    callStoredProcedure.mockResolvedValue(mockCiResult);
    const result =  await templateExport({clientId:"70247FCD-7ABC-41E2-8C33-81A8158BD714", id:"853C7AC6-66E7-485B-AEBB-004B655243BE", userInfoUid:"80455f40-9b26-4705-a189-0218e6051730", projectName:"PPOPR4"},mockContext);
     expect(result).toHaveProperty('fileBuffer');
  });

  it("Error scenario when query type is excel- sp failed, custom error", async () => {
    sequelize.query.mockImplementation((query)=>{
      if(query.includes("UserRoleMap")){
        return [[
          {
            "clientuid": "70247FCD-7ABC-41E2-8C33-81A8158BD714"
          }
        ]]
      } else if (query.includes("usp_templateOrganizationData")){
        throw new Error('custom error') 
      }
      else return projectData
    })
     await expect (templateExport({clientId:"70247FCD-7ABC-41E2-8C33-81A8158BD714", id:"853C7AC6-66E7-485B-AEBB-004B655243BE", userInfoUid:"80455f40-9b26-4705-a189-0218e6051730", projectName:"PPOPR4"},mockContext)).rejects.toThrow('custom error');
     
  });

  it("Error scenario when query type is excel- project id not found", async () => {
   
    sequelize.query.mockImplementation((query)=>{
      if(query.includes("UserRoleMap")){
        return [[
          {
            "clientuid": "70247FCD-7ABC-41E2-8C33-81A8158BD714"
          }
        ]]
      } 
      else return [[]]
    })
    callStoredProcedure.mockResolvedValue(mockCiResult);
     await expect (templateExport({clientId:"70247FCD-7ABC-41E2-8C33-81A8158BD714", id:"853C7AC6-66E7-485B-AEBB-004B655243BE", userInfoUid:"80455f40-9b26-4705-a189-0218e6051730", projectName:"PPOPR4"},mockContext)).rejects.toThrow(CustomError);
     
  });



  it("success scenario when query type is excel for v2", async () => {
    sequelize.query.mockImplementation((query)=>{
      if(query.includes("UserRoleMap")){
        return [[
          {
            "clientuid": "70247FCD-7ABC-41E2-8C33-81A8158BD714"
          }
        ]]
      } 
      else if (query.includes("usp_templateOrganizationData")){
        return mockCiResult
      }
      else return projectData
    })
    callStoredProcedure.mockResolvedValue(mockCiResult);
    const result =  await templateExportv2({clientId:"70247FCD-7ABC-41E2-8C33-81A8158BD714", id:"853C7AC6-66E7-485B-AEBB-004B655243BE", userInfoUid:"80455f40-9b26-4705-a189-0218e6051730", projectName:"PPOPR4"},mockContext);
     expect(result).toHaveProperty('fileBuffer');
  });

  it("Error scenario when query type is excel- sp failed, custom error for v2", async () => {
    sequelize.query.mockImplementation((query)=>{
      if(query.includes("UserRoleMap")){
        return [[
          {
            "clientuid": "70247FCD-7ABC-41E2-8C33-81A8158BD714"
          }
        ]]
      } else if (query.includes("usp_templateOrganizationData")){
        throw new Error('custom error') 
      }
      else return projectData
    })
     await expect (templateExportv2({clientId:"70247FCD-7ABC-41E2-8C33-81A8158BD714", id:"853C7AC6-66E7-485B-AEBB-004B655243BE", userInfoUid:"80455f40-9b26-4705-a189-0218e6051730", projectName:"PPOPR4"},mockContext)).rejects.toThrow('custom error');
     
  });

  it("Error scenario when query type is excel- project id not found for v2", async () => {
   
    sequelize.query.mockImplementation((query)=>{
      if(query.includes("UserRoleMap")){
        return [[
          {
            "clientuid": "70247FCD-7ABC-41E2-8C33-81A8158BD714"
          }
        ]]
      } 
      else return [[]]
    })
    callStoredProcedure.mockResolvedValue(mockCiResult);
     await expect (templateExportv2({clientId:"70247FCD-7ABC-41E2-8C33-81A8158BD714", id:"853C7AC6-66E7-485B-AEBB-004B655243BE", userInfoUid:"80455f40-9b26-4705-a189-0218e6051730", projectName:"PPOPR4"},mockContext)).rejects.toThrow(CustomError);
     
  });

})
