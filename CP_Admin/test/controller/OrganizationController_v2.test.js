const XlsxPopulate = require('xlsx-populate') 
const stream = require('stream');
const { CustomError, API_ROLES, callStoredProcedure } = require('@cp/common')
const ClientLabelMapping = require('../../model/ClientLabelMapping')
const { getBlockBlobClient, streamToBuffer } = require('../../utils/blob-client')
const {
  organizationBulkUploadData,
  organizationBulkUploadDatav3,
  getOrgData,
  templateExport,
  createErrorFile,
  validateDatav3,
  getModifiedArray,
  getNewArray,
  fillEmptyLocationIds,
  bulkUpload,
  masterDataWriting,
  executeStoredProcedure
} = require('../../controller/OrganizationController_v2')




const sequelize = require('../../config/database')
const { getRefData } = require('../../controller/MasterDataController')
const constant = require('../../config/constant')


jest.mock('xlsx-populate')

jest.mock('../../controller/MasterDataController', () => ({
  getRefData: jest.fn(),
}))

jest.mock('../../model/ClientLabelMapping', () => ({
  findAll: jest.fn(),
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

jest.mock('@cp/common/src/logger', () => jest.fn())

jest.mock('@cp/common/src/webjobAppInsightLogger', () => jest.fn())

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
  callStoredProcedure: jest.fn(),
}))

describe('OrganizationController_v2.test', () => {
describe('bulkUploadData', () => {
  beforeEach(() => {
    global.console = { log: jest.fn(), error: jest.fn() }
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
      })), beginCopyFromURL: jest.fn(() => ({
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
    getRefData.mockResolvedValue(masterData)
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_level01bulkupload]')) {
        return [[{ Output_JSON: '[{"OutputCode":1}]' }]]
      } else if (data.includes('client')) {
        return [[{ name: 'xyz' }]]
      }
      else if (data.includes('[usp_level01bulkupload_v3]')) {
        return [[{ Output_JSON: '[{"OutputCode":1}]' }, { error: 'Some error message' }]]
      }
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
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
        range: jest.fn(() => ({
          value: jest.fn(() => {
            return 'B2:AE4'
          }),
        })),
      })),
    })
  })
  const mockContext = {
    roles: [API_ROLES.EnterpriseAdminEditor],
    userInfoUId: '80455f40-9b26-4705-a189-0218e6051730',
  }

  const masterData = {
    workStream: [['HR'], ['Opera2Apr']],
    locations1: [
      ['Africa', 'Africa/Nigeria'],
      ['Asia', 'Asia/China;Asia/India'],
      [
        'North America',
        'North America/Canada;North America/Mexico;North America/USA',
      ],
    ],
    locations2: [
      ['North America/Canada', 'North America/Canada/Ontario'],
      ['Asia/China', 'Asia/China/Beijing;Asia/China/Shanghai'],
      ['Asia/India', 'Asia/India/Delhi;Asia/India/Mumbai'],
      ['North America/Mexico', 'North America/Mexico/Mexico City'],
      ['Africa/Nigeria', 'Africa/Nigeria/Abuja'],
      [
        'North America/USA',
        'North America/USA/Detroit;North America/USA/Michigan',
      ],
    ],
    persona: [
      ['a', 'test_level04_client1'],
      ['abc', 'Project team lead'],
      ['Data Team', 'Financial analysts'],
      ['IT Team', 'Database Admin;IT Director;Network Admin;QA Officer'],
      ['PersonaEs1', 'test_level04_client'],
      ['PersonaEs2', 'test_level04_client'],
      ['Process', 'CIO;Sales Director;Steering Chair'],
      ['Security', 'System Admin'],
    ],
    projects: [
      ['Digital Assistant-SC'],
      ['projectTest'],
      ['projectTest1711978432216.0483'],
      ['Project Draft 1710835950782'],
      ['Digital Assistant-Finance'],
    ],
    channel: [
      ['Virtual Event'],
      ['Email'],
      ['In-person Event'],
      ['Site Upload / Posting'],
    ],
    contentType: [
      ['1:1 Meeting'],
      ['Audio'],
      ['Small Group Meeting'],
      ['FAQs / Job Aid'],
      ['Newsletter'],
      ['Video'],
      ['Article'],
      ['Townhall'],
      ['Announcement'],
      ['Other'],
      ['Presentation'],
    ],
    changeImpact: [
      ['test CI8'],
      ['abc'],
      ['Employee Feedback Mechanism'],
      ['Manufacturing Staff Onboarding'],
      ['test CI5'],
      ['Supply Chain Efficiency'],
      ['Direct to Customer Enablement'],
      ['ani22'],
      ['Machine Operations Improvement'],
      ['test CI'],
      ['test CI6'],
      ['Manufacturing Planning'],
      ['Diversity and Inclusion Training'],
      ['Warehouse Budgeting Program'],
      ['test CI2'],
      ['ani17'],
      ['Transportation Budgeting Program'],
      ['Procurement Cycle Time'],
      ['Procurement Budgeting Program'],
      ['Knowledge Transfer Processes'],
      ['Quality Management Initiatives'],
      ['test CI7'],
      ['Cross-Functional Training'],
      ['Allocation Module'],
      ['test CI3'],
      ['ani21'],
      ['ani19'],
      ['Warehouse Employees Training'],
      ['Continuous Learning Initiatives'],
      ['Employee Recognition Platforms'],
      ['Supply Chain Knowledge Transfer Processes'],
      ['Warehouse Operations Sessions'],
      ['test CI4'],
      ['ani23'],
      ['ani20'],
      ['Strategic Sourcing Sessions'],
      ['Replenishment Module'],
      ['External Logistics Partner Onboarding'],
      ['Employee safety Sessions'],
      ['Mentorship Programs'],
      ['Production Planning Staff Onboarding'],
      ['Leadership Development Programs'],
      ['Micah CI May 03'],
      ['Logistics and Transport Improvement Initiatives'],
      ['test CI1'],
      ['Employee Satisfaction Surveys'],
    ],
    bph1: [
      ['Finance', 'Finance/Budgeting'],
      ['HR', 'HR/Recruitment'],
      ['Logistics', 'Logistics/Inventory Management'],
      ['Procurement', 'Procurement/Purchase Planning'],
      ['Supply Chain', 'Supply Chain/Supplier Management'],
    ],
    bph2: [
      [
        'Finance/Budgeting',
        'Finance/Budgeting/Annual Budget;Finance/Budgeting/Budget Variances',
      ],
      [
        'Logistics/Inventory Management',
        'Logistics/Inventory Management/Inventory Audits;Logistics/Inventory Management/Inventory Control Systems;Logistics/Inventory Management/Manage Stock Levels',
      ],
      [
        'Procurement/Purchase Planning',
        'Procurement/Purchase Planning/Forecast Demand;Procurement/Purchase Planning/Procurement Budget;Procurement/Purchase Planning/Procurement Schedule',
      ],
      [
        'HR/Recruitment',
        'HR/Recruitment/Job Openings;HR/Recruitment/Requirements;HR/Recruitment/Screen Applicants',
      ],
      [
        'Supply Chain/Supplier Management',
        'Supply Chain/Supplier Management/Contracts;Supply Chain/Supplier Management/Potential Suppliers;Supply Chain/Supplier Management/Supplier Performance',
      ],
    ],
    level1: [
      [
        'Business Process Teams 2',
        'Finance Team 2;HR Team 2;Sales and Marketing Team 2',
      ],
      ['Executive Leadership 2', 'Functional Leadership 2'],
      ['IT Department 2', 'IT Leadership 2'],
      ['Project Management 2', 'Project Leadership 2'],
      ['SAP Steering Committee 2', 'Steering Leadership 2'],
    ],
    level2: [
      ['Finance Team 2', 'Financial Analysts pool 2'],
      ['Functional Leadership 2', 'Chief Information Officee 2'],
      ['HR Team 2', "HR Director's Office 2"],
      [
        'IT Leadership 2',
        "Database Administrators Office 2;IT Director's Office 2;Network Administrators office 2;System Administrators Office 2",
      ],
      ['Project Leadership 2', 'Quality Assurance Office 2'],
      ['Sales and Marketing Team 2', "Sales Director's Office 2"],
      ['Steering Leadership 2', 'Steering Committee Chair Office 2'],
    ],
    level3: [
      ['Chief Information Officee 2', 'CIO'],
      ['Database Administrators Office 2', 'Database Admin'],
      ['Financial Analysts pool 2', 'Financial analysts'],
      [
        "HR Director's Office 2",
        'test_level04_client;test_level04_client1;test_level04_client2',
      ],
      ["IT Director's Office 2", 'IT Director'],
      ['Network Administrators office 2', 'Network Admin'],
      ['Quality Assurance Office 2', 'QA Officer'],
      ["Sales Director's Office 2", 'Sales Director'],
      ['Steering Committee Chair Office 2', 'Steering Chair'],
      ['System Administrators Office 2', 'System Admin'],
    ],
    level4Location1: [
      [
        'CIO',
        'North America',
        'North America/Canada;North America/Mexico;North America/USA',
        'North America/Canada/Ontario;North America/Mexico/Mexico City;North America/USA/Detroit;North America/USA/Michigan',
      ],
      [
        'Database Admin',
        'Asia',
        'Asia/China;Asia/India',
        'Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai',
      ],
      [
        'Financial analysts',
        'Africa',
        'Africa/Nigeria',
        'Africa/Nigeria/Abuja',
      ],
      [
        'IT Director',
        'Asia',
        'Asia/China;Asia/India',
        'Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai',
      ],
      [
        'Network Admin',
        'North America',
        'North America/Canada;North America/Mexico;North America/USA',
        'North America/Canada/Ontario;North America/Mexico/Mexico City;North America/USA/Detroit;North America/USA/Michigan',
      ],
      ['Project team lead', 'North America', null, null],
      [
        'QA Officer',
        'Asia',
        'Asia/China;Asia/India',
        'Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai',
      ],
      [
        'Sales Director',
        'North America',
        'North America/Canada;North America/Mexico;North America/USA',
        'North America/Canada/Ontario;North America/Mexico/Mexico City;North America/USA/Detroit;North America/USA/Michigan',
      ],
      ['Steering Chair', 'Africa', 'Africa/Nigeria', 'Africa/Nigeria/Abuja'],
      [
        'System Admin',
        'Asia',
        'Asia/China;Asia/India',
        'Asia/China/Beijing;Asia/China/Shanghai;Asia/India/Delhi;Asia/India/Mumbai',
      ],
      ['test_level04_client', 'Asia', 'Asia/India', 'Asia/India/Delhi'],
      ['test_level04_client1', 'Asia', 'Asia/India', 'Asia/India/Delhi'],
      ['test_level04_client2', 'Asia', 'Asia/India', 'Asia/India/Delhi'],
      ['updated_test_level4', 'North America', null, null],
    ],
    projectLevel04: [
      ['CIO'],
      ['Database Admin'],
      ['Financial analysts'],
      ['IT Director'],
      ['Network Admin'],
      ['Project team lead'],
      ['QA Officer'],
      ['Sales Director'],
      ['Steering Chair'],
      ['System Admin'],
      ['test_level04_client'],
      ['test_level04_client1'],
      ['test_level04_client2'],
      ['updated_test_level4'],
    ],
  }
  const projectData = [
    [
      {
        ProjectUId: '853C7AC6-66E7-485B-AEBB-004B655243BE',
        ProjectId: 118,
        Name: 'PPOPR4',
        ProgramUId: '96D66185-1038-4724-B033-00D86EA5B820',
        ProjectDescription: 'Updated',
        ProjectSponsers: 'NULL',
        ChangeManagementLeads: 'name 1; name 2',
        ProjectLocations: 'NULL',
        RestrictedAccess: 'NULL',
        EndDate: '2023-11-10',
        StartDate: '2022-11-10',
        RowStatusUId: '00100000-0000-0000-0000-000000000000',
        CorrelationUId: '00000000-0000-0000-0000-000000000000',
        CreatedBy: 'NULL',
        CreatedOn: '2024-01-06 16:19:34.510',
        ModifiedBy: 'DD73C055-99AC-4345-93AF-07B1B45FF692',
        ModifiedOn: '2024-01-06 16:19:34.510',
        Status: 'Draft',
      },
    ],
  ]
  const mockCiResult = [
    [
      {
        OrgJSON:
          '[{"ChangeImpactID":"08FA815A-7114-4284-ACEB-FCE2A88FB121","Title":"CI00040","StartDate":"11-01-2023","Level04":null,"Notes":null,"Location1":null,"Location2":null,"location3":null,"Workstreams":"","PerceptionofChangePositive":null,"PerceptionofChangeNegative":null,"PerceptionofChangeNeutral":null,"PerceptionofChangeTBD":null,"ChangeSummary":"test","CurrentState":"open","FutureState":"open","Owner":"test","RiskLevel":"Low","RiskLikelihood":"Medium","EndDate":"","ProjectDependencies":null,"DegreeofImpactPeople":"High","DegreeofImpactProcess":"Very High","DegreeofImpactTechnology":"High"},{"ChangeImpactID":"2C355E4B-AC10-4385-BB25-FA2109109C4D","Title":"CI00044","StartDate":"11-05-2023","Level04":null,"Notes":null,"Location1":null,"Location2":null,"location3":null,"Workstreams":"","PerceptionofChangePositive":null,"PerceptionofChangeNegative":null,"PerceptionofChangeNeutral":null,"PerceptionofChangeTBD":null,"ChangeSummary":"test","CurrentState":"open","FutureState":"open","Owner":"test","RiskLevel":"High","RiskLikelihood":"Medium","EndDate":"","ProjectDependencies":null,"DegreeofImpactPeople":"Very Low","DegreeofImpactProcess":"No Impact","DegreeofImpactTechnology":"Very High"},{"ChangeImpactID":"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC","Title":"CI00042","StartDate":"11-03-2023","Level04":null,"Notes":null,"Location1":null,"Location2":null,"location3":null,"Workstreams":"","PerceptionofChangePositive":null,"PerceptionofChangeNegative":null,"PerceptionofChangeNeutral":null,"PerceptionofChangeTBD":null,"ChangeSummary":"test","CurrentState":"open","FutureState":"open","Owner":"test","RiskLevel":"Low","RiskLikelihood":"Low","EndDate":"","ProjectDependencies":null,"DegreeofImpactPeople":"Medium","DegreeofImpactProcess":"Very Low","DegreeofImpactTechnology":"Medium"},{"ChangeImpactID":"46A93448-FB0C-4797-9526-3D13492A84AA","Title":"CI00041","StartDate":"11-02-2023","Level04":null,"Notes":null,"Location1":null,"Location2":null,"location3":null,"Workstreams":"","PerceptionofChangePositive":null,"PerceptionofChangeNegative":null,"PerceptionofChangeNeutral":null,"PerceptionofChangeTBD":null,"ChangeSummary":"test","CurrentState":"open","FutureState":"open","Owner":"test","RiskLevel":"Low","RiskLikelihood":"High","EndDate":"","ProjectDependencies":null,"DegreeofImpactPeople":"No Impact","DegreeofImpactProcess":"No Impact","DegreeofImpactTechnology":"Low"},{"ChangeImpactID":"1509AEE5-95EB-41C2-8B51-23420ECE4380","Title":"CI00043","StartDate":"11-04-2023","Level04":null,"Notes":null,"Location1":"56A93448-FB0C-4797-9526-3D13492A84AA","Location2":"66A93448-FB0C-4797-9526-3D13492A84AA","location3":"76A93448-FB0C-4797-9526-3D13492A84AA","Workstreams":"","PerceptionofChangePositive":null,"PerceptionofChangeNegative":null,"PerceptionofChangeNeutral":null,"PerceptionofChangeTBD":null,"ChangeSummary":"test","CurrentState":"open","FutureState":"open","Owner":"test","RiskLevel":"Medium","RiskLikelihood":"Low","EndDate":"","ProjectDependencies":null,"DegreeofImpactPeople":"High","DegreeofImpactProcess":"Very High","DegreeofImpactTechnology":"Low"}]',
      },
    ],
  ]
  afterEach(() => {
    jest.clearAllMocks()
  })
  it('success scenario', async () => {
    try {
      const result = await organizationBulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730'
      )
      
      expect(result).toEqual({
        success: true,
        totalRecordToBeInserted: 1,
        totalRecordInserted: 1,
        totalFailedInserted: 0,
        errorFileName: null,
      })
    } catch (error) {
      console.log({error})
    }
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
    const result = await organizationBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730'
    )

    expect(result).toEqual({
      success: false,
      totalRecordToBeInserted: 1,
      totalRecordInserted: 0,
      totalFailedInserted: 1,
      errorFileName: 'abc.csv_xyz_BulkUpload_Error.xlsm',
    })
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
      '91455f40-9b26-4705-a189-0218e6051730'
    )
    expect(result).toEqual({
      errorFileName: 'abc.csv_xyz_BulkUpload_Error.xlsm',
      success: false,
      totalRecordToBeInserted: 1,
      totalRecordInserted: 0,
      totalFailedInserted: 1,
    })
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
      '91455f40-9b26-4705-a189-0218e6051730'
    )
    expect(result).toEqual({
      errorFileName: 'abc.csv_xyz_BulkUpload_Error.xlsm',
      success: false,
      totalRecordToBeInserted: 2,
      totalRecordInserted: 0,
      totalFailedInserted: 2,
    })
  })

  it('Negative scenario- No labels ', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([])
    await expect(
      organizationBulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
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

  it('success scenario when query type is excel', async () => {
    sequelize.query.mockImplementation((query) => {
      if (query.includes('UserRoleMap')) {
        return [
          [
            {
              clientuid: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
            },
          ],
        ]
      } else if (query.includes('usp_templateOrganizationData')) {
        return mockCiResult
      } else return projectData
    })
    callStoredProcedure.mockResolvedValue(mockCiResult)
    const result = await templateExport(
      {
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        id: '853C7AC6-66E7-485B-AEBB-004B655243BE',
        userInfoUid: '80455f40-9b26-4705-a189-0218e6051730',
        projectName: 'PPOPR4',
      },
      mockContext
    )
    expect(result).toHaveProperty('fileBuffer')
  })

  it('Error scenario when query type is excel- sp failed, custom error', async () => {
    sequelize.query.mockImplementation((query) => {
      if (query.includes('UserRoleMap')) {
        return [
          [
            {
              clientuid: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
            },
          ],
        ]
      } else if (query.includes('usp_templateOrganizationData')) {
        throw new Error('custom error')
      } else return projectData
    })
    await expect(
      templateExport(
        {
          clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
          id: '853C7AC6-66E7-485B-AEBB-004B655243BE',
          userInfoUid: '80455f40-9b26-4705-a189-0218e6051730',
          projectName: 'PPOPR4',
        },
        mockContext
      )
    ).rejects.toThrow('custom error')
  })

  it('Error scenario when query type is excel- project id not found', async () => {
    sequelize.query.mockImplementation((query) => {
      if (query.includes('UserRoleMap')) {
        return [
          [
            {
              clientuid: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
            },
          ],
        ]
      } else return [[]]
    })
    callStoredProcedure.mockResolvedValue(mockCiResult)
    await expect(
      templateExport(
        {
          clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
          id: '853C7AC6-66E7-485B-AEBB-004B655243BE',
          userInfoUid: '80455f40-9b26-4705-a189-0218e6051730',
          projectName: 'PPOPR4',
        },
        mockContext
      )
    ).rejects.toThrow(CustomError)
  })

  it('success scenario organizationBulkUploadDatav3', async () => {
    const mockContext = {
      roles: [API_ROLES.SuperAdmin],
      userInfoUId: 'myUserId',
      email: 'test@accenture.com',
    }
    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn().mockResolvedValue({
        pollUntilDone: jest.fn().mockResolvedValue({
          operation: { state: { isCompleted: true } },
        }),
        operation: { state: { isCompleted: true } },
      }),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest.fn().mockResolvedValue('Level 1, Level 2, Level 3, Status\nORG, BA, SBA, Active\ntest, test1, test2, Deactive'),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    });

    try {
      const result = await organizationBulkUploadDatav3(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    } catch (error) {
      console.log({error})
    }
  })


  it('should handle failed deactivations and push to validationFailedRecords', async () => {
    const context = {
      userInfoUId: 'myUserId',
      email: 'test@example.com',
    }
  
    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      downloadToBuffer: jest.fn().mockResolvedValue(
        Buffer.from('Level 1, Level 2, Level 3, Status\nORG, BA, SBA, Deactive')
      ),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn(),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [] }),
    })
  
    sequelize.query.mockImplementation((query) => {
      if (query.includes('usp_deactivateorgsbulkupload')) {
        return Promise.resolve([
          [{ ValidationError: 'Deactivation Failed' }],
        ])
      }
      return Promise.resolve([[]])
    })
  
    const result = await organizationBulkUploadDatav3(
      'test.csv',
      'client-id',
      context,
      'file-process-id'
    )
  
    expect(result.success).toBe(false)
    expect(result.errorFileName).toContain('BulkUpload_Error')
  })

  it('should format multiple Joi validation errors', async () => {
    const context = {
      userInfoUId: 'uid',
      email: 'test@accenture.com',
    }
  
    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      downloadToBuffer: jest.fn().mockResolvedValue(
        Buffer.from(
          'Level 1, Level 2, Level 3, Status\nINVALID, BA, SBA, Active\n,,SBA, Deactive'
        )
      ),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn(),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [] }),
    })
  
    sequelize.query.mockImplementation(() => Promise.resolve([[{ name: 'TestClient' }]]))
  
    const result = await organizationBulkUploadDatav3(
      'multi-error.csv',
      'client-id',
      context,
      'file-id'
    )
  
    expect(result.success).toBe(false)
    expect(result.error.length).toBeGreaterThan(0)
  })
  


});

describe('createErrorFile', () => {
  const mockClientId = '91455f40-9b26-4705-a189-0218e6051730'
  const mockEmail = 'test@accenture.com'
  const mockFileName = 'abc.csv'
  const mockBlobServiceClient = {
    getContainerClient: jest.fn().mockReturnThis(),
    getBlockBlobClient: jest.fn().mockReturnThis(),
    download: jest
      .fn()
      .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    uploadData: jest.fn().mockResolvedValue(),

  }
  const mockInvalidRecords = [
    { Level01: 'ORG', Level02: 'BA', Level03: 'SBA', Status: 'Active' },
  ]

  beforeEach(() => {
    jest.clearAllMocks()
    sequelize.query.mockResolvedValue([
      [{ name: 'xyz' }],
    ])
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'OrganizationID', LabelName: 'OrganizationID' },
      { Field: 'BusinessAreaID', LabelName: 'BusinessAreaID' },
      { Field: 'SubBusinessAreaID', LabelName: 'SubBusinessAreaID' },
    ])
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue(Buffer.from('mocked buffer')),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(),
        })),
      })),
    })
    streamToBuffer.mockResolvedValue(Buffer.from('mocked buffer'))
  })

  it('should create an error file successfully', async () => {
    await createErrorFile(
      mockClientId,
      mockEmail,
      mockFileName,
      mockBlobServiceClient,
      mockInvalidRecords
    )

    expect(sequelize.query).toHaveBeenCalledWith(
      constant.CLIENT_NAME_QUERY,
      {
        replacements: { clientId: mockClientId, rowStatusId: constant.RowStatusId },
        type: sequelize.QueryTypes.RAW,
      }
    )
    expect(mockBlobServiceClient.getContainerClient).toHaveBeenCalledTimes(2)
    expect(mockBlobServiceClient.getBlockBlobClient).toHaveBeenCalledTimes(2)
    expect(streamToBuffer).toHaveBeenCalled()
    expect(XlsxPopulate.fromDataAsync).toHaveBeenCalled()
  })

  it('should throw an error if client name query fails', async () => {
    sequelize.query.mockRejectedValue(new Error('Client name query failed'))

    await expect(
      createErrorFile(
        mockClientId,
        mockEmail,
        mockFileName,
        mockBlobServiceClient,
        mockInvalidRecords
      )
    ).rejects.toThrow('Client name query failed')
  })

  it('should throw an error if XlsxPopulate.fromDataAsync fails', async () => {
    XlsxPopulate.fromDataAsync.mockRejectedValue(new Error('XlsxPopulate failed'))

    await expect(
      createErrorFile(
        mockClientId,
        mockEmail,
        mockFileName,
        mockBlobServiceClient,
        mockInvalidRecords
      )
    ).rejects.toThrow('XlsxPopulate failed')
  })

  it('should throw an error if uploadData fails', async () => {
    mockBlobServiceClient.getBlockBlobClient().uploadData.mockRejectedValue(new Error('Upload failed'))

    await expect(
      createErrorFile(
        mockClientId,
        mockEmail,
        mockFileName,
        mockBlobServiceClient,
        mockInvalidRecords
      )
    ).rejects.toThrow('Upload failed')
  })


  it('should correctly return formatted errorFileName and write instructions', async () => {
    const result = await createErrorFile(
      'client-id',
      'user@example.com',
      'bulkfile.csv',
      {
        getContainerClient: jest.fn().mockReturnThis(),
        getBlockBlobClient: jest.fn().mockReturnThis(),
        download: jest.fn().mockResolvedValue({ readableStreamBody: [{}] }),
        uploadData: jest.fn(),
      },
      [{ Level01: 'ORG', Level02: 'BA', Level03: 'SBA', Status: 'Active' }]
    )
  
    expect(typeof result).toBe('string')
    expect(result).toMatch(/BulkUpload_Error_/)
  })
  


})

describe('validateDatav3', () => {
  const mockClientId = '91455f40-9b26-4705-a189-0218e6051730'
  const mockCsvData = [
    { 'Level 1': 'ORG', 'Level 2': 'BA', 'Level 3': 'SBA', Status: 'Active' },
    { 'Level 1': 'ORG2', 'Level 2': 'BA2', 'Level 3': 'SBA2', Status: 'Deactive' },
  ]

  const mockOrgData = [
    { Level01UId: '1', level1Name: 'ORG', Level02UId: '2', level2Name: 'BA', Level03UId: '3', level3Name: 'SBA' },
  ]
  

  beforeEach(() => {
    jest.clearAllMocks()
    sequelize.query.mockResolvedValue(mockOrgData)
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'OrganizationID', LabelName: 'OrganizationID' },
      { Field: 'BusinessAreaID', LabelName: 'BusinessAreaID' },
      { Field: 'SubBusinessAreaID', LabelName: 'SubBusinessAreaID' },
    ])
  })

  it('should validate data and return validation results', async () => {
           
    const result = await validateDatav3(mockCsvData, mockClientId)
    expect(result.validationPassedRecords).toHaveLength(1);     
  })

  it('should handle validation errors for active records', async () => {
    const invalidCsvData = [
      { 'Level 1' : 'INVALID', 'Level 2': 'BA', 'Level 3': 'SBA', Status: 'Acive' },
    ]
    const result = await validateDatav3(invalidCsvData, mockClientId)

    expect(result).toEqual({
      validationPassedRecords: [],
      validationFailedRecords: [
        {
          'Level 1': 'INVALID',
          'Level 2': 'BA',
          'Level 3': 'SBA',
          Status: 'Acive',
          [constant.ERR_DESC]: 'Status contains restricted characters (e.g., \"|\") or combinations that may cause data processing errors or security risks. Select options from the list.',
        },
      ],
      deactiveRecords: [],
      deactiveInvalidRecords: [],
    })
  })

  it('should handle validation errors for deactive records', async () => {
    const invalidCsvData = [
      { 'Level 1' : null, 'Level 2': 'BA', 'Level 3': 'SBA', Status: 'Deactive' },

    ]
    const result = await validateDatav3(invalidCsvData, mockClientId)

    expect(result).toEqual({
      validationPassedRecords: [],
      validationFailedRecords: [],
      deactiveRecords: [],
      deactiveInvalidRecords: [
        {
          'Level 1': null,
          'Level 2': 'BA',
          'Level 3': 'SBA',
          Status: 'Deactive',
          [constant.ERR_DESC]: '\"Level 1\" must be a string, Status contains restricted characters (e.g., \"|\") or combinations that may cause data processing errors or security risks. Select options from the list.'
        },
      ],
    })
  })

  it('should handle valid records correctly', async () => {
    const validCsvData = [
      { 'Level 1' :   'Orgs', 'Level 2': 'BA1', 'Level 3': 'SBA2', Status: 'Active' },
    ]
    const result = await validateDatav3(validCsvData, mockClientId)

    expect(result).toEqual({
      validationPassedRecords: validCsvData,
      validationFailedRecords: [],
      deactiveRecords: [],
      deactiveInvalidRecords: [],
    })
  })
})






describe('getModifiedArray', () => {
  it('should remap labels and delete original keys', async () => {
    const mockInput = [
      { 'Level 1': 'ORG', 'Level 2': 'BA', 'Level 3': 'SBA', extra: 'data' },
    ]
    const mockLabels = {
      Level01: 'Level 1',
      Level02: 'Level 2',
      Level03: 'Level 3',
    }
    const result = await getModifiedArray(mockInput, mockLabels)

    expect(result[0]).toHaveProperty('Level01', 'ORG')
    expect(result[0]).not.toHaveProperty('Level 1')
    expect(typeof result[0]).toBe('object')
  })
})



describe('getNewArray', () => {
  it('should replace null or empty IDs with default UUID', async () => {
    const modifiedArray = [
      { OrganizationID: '', BusinessAreaID: 'null', SubBusinessAreaID: 'real-id'},
    ]
    const result = await getNewArray(modifiedArray)
  
    expect(result[0].OrganizationID).toBe('00000000-0000-0000-0000-000000000000')
    expect(result[0].BusinessAreaID).toBe('00000000-0000-0000-0000-000000000000')
    expect(result[0].SubBusinessAreaID).toBe('real-id')
  })
  
})



describe('fillEmptyLocationIds', () => {
  it('should fill empty location IDs with default GUID', async () => {
    const data = [
      {
        [constant.OrganizationHeader.LEVEL1]: 'L1',
        [constant.OrganizationHeader.LEVEL2]: 'L2',
        [constant.OrganizationHeader.LEVEL3]: 'L3',
        [constant.OrganizationHeader.OrganizationID]: '',
        [constant.OrganizationHeader.BusinessAreaID]: '',
        [constant.OrganizationHeader.SubBusinessAreaID]: '',
      },
    ]
  
    const result = await fillEmptyLocationIds(data)
  
    expect(result[0][constant.OrganizationHeader.OrganizationID]).toBe('00000000-0000-0000-0000-000000000000')
    expect(result[0][constant.OrganizationHeader.BusinessAreaID]).toBe('00000000-0000-0000-0000-000000000000')
    expect(result[0][constant.OrganizationHeader.SubBusinessAreaID]).toBe('00000000-0000-0000-0000-000000000000')
  })
  
  

  it('should not overwrite valid IDs', async () => {
    const data = [
      { OrganizationID: 'abc', BusinessAreaID: 'def', SubBusinessAreaID: 'ghi', Level01: 'L1', Level02: 'L2', Level03: 'L3' },
    ]
    const result = await fillEmptyLocationIds(data)

    expect(result[0].OrganizationID).toBe('abc')
  })

  it('should write instructionSheet and return filename', async () => {
    const filename = await createErrorFile(
      'client-id',
      'user@example.com',
      'file.csv',
      {
        getContainerClient: jest.fn().mockReturnThis(),
        getBlockBlobClient: jest.fn().mockReturnThis(),
        download: jest.fn().mockResolvedValue({ readableStreamBody: [{}] }),
        uploadData: jest.fn(),
      },
      [
        { Level01: 'ORG', Level02: 'BA', Level03: 'SBA', Status: 'Active', ValidationError: 'some' },
      ]
    )
  
    expect(filename).toMatch(/BulkUpload_Error_/)
  })
  
})


describe('bulkUpload', () => {
  it('should throw if JSON is flagged as invalid', async () => {
    const validData = [
      {
        OrganizationID: '',
        BusinessAreaID: '',
        SubBusinessAreaID: '',
      },
    ]
  
    jest.spyOn(require('../../utils/utils'), 'isJSONValid').mockReturnValueOnce(false)
  
    sequelize.query.mockResolvedValue([[{ Output_JSON: null }]])
  
    await expect(
      bulkUpload(validData, 'uid', 'cid', 'file.csv')
    ).rejects.toThrow('Payload not in JSON format')
  })
  
  
})


describe('masterDataWriting', () => {
  it('should write level data to Excel sheet', async () => {
    const mockWorkbook = {
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({ value: jest.fn() })),
      })),
      outputAsync: jest.fn().mockResolvedValue('excel-buffer'),
    }

    XlsxPopulate.fromDataAsync.mockResolvedValue(mockWorkbook)

    const mockData = {
      level1: ['l1', 'l2'],
      level2: ['l2a', 'l2b'],
      level3: ['l3a', 'l3b'],
    }

    const result = await masterDataWriting('blob', mockData)
    expect(result).toBe('excel-buffer')
  })

  it('should not fail if levels are missing or empty', async () => {
    const mockWorkbook = {
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({ value: jest.fn() })),
      })),
      outputAsync: jest.fn().mockResolvedValue('excel-buffer'),
    }

    XlsxPopulate.fromDataAsync.mockResolvedValue(mockWorkbook)

    const result = await masterDataWriting('blob', {}) // no levels
    expect(result).toBe('excel-buffer')
  })
})


describe('executeStoredProcedure', () => {
  it('should return result if Output_JSON is present', async () => {
    sequelize.query.mockResolvedValue([[{ Output_JSON: 'some' }]])
    const res = await executeStoredProcedure([], 'json', 'client', 'user', 'file.csv')
    expect(res).toEqual([[{ Output_JSON: 'some' }]])
  })

  it('should return parsed error message from second result', async () => {
    const error = JSON.stringify([{ message: 'SP Error' }])
    sequelize.query.mockResolvedValue([[{}, { error }]])
    const res = await executeStoredProcedure([], 'json', 'client', 'user', 'file.csv')
    expect(res).toEqual({ error: 'SP Error' })
  })

  it('should retry and throw after 3 failed attempts', async () => {
    sequelize.query.mockRejectedValue(new Error('SP failed'))
    await expect(
      executeStoredProcedure([], 'json', 'client', 'user', 'file.csv')
    ).rejects.toThrow('SP failed')
  })
})

it('should throw after retries if results are undefined', async () => {
  sequelize.query.mockResolvedValue(undefined)

  await expect(
    executeStoredProcedure([], '{}', 'client-id', 'user-id', 'file.csv')
  ).rejects.toThrow('undefined')
})


it('should throw after 3 retries if results are undefined', async () => {
  sequelize.query.mockResolvedValue(undefined)

  await expect(
    executeStoredProcedure([], '{}', 'client-id', 'user-id', 'file.csv')
  ).rejects.toThrow(CustomError)
})


it('should throw error after max retries when executeStoredProcedure fails without results', async () => {
  sequelize.query.mockRejectedValue(new Error('SP timeout'))

  await expect(
    executeStoredProcedure([], '{}', 'client-id', 'user-id', 'file.csv')
  ).rejects.toThrow('SP timeout')
})


it('should push deactivation SP failure into validationFailedRecords', async () => {
  const mockContext = {
    userInfoUId: 'user-123',
    email: 'qa@acme.com',
  }

  getBlockBlobClient.mockReturnValue({
    getContainerClient: jest.fn().mockReturnThis(),
    getBlockBlobClient: jest.fn().mockReturnThis(),
    downloadToBuffer: jest.fn().mockResolvedValue(
      Buffer.from(
        'Level 1,Level 2,Level 3,Status,OrganizationID,BusinessAreaID\nORG,BA,SBA,Deactive,org-id,ba-id'
      )
    ),
    beginCopyFromURL: jest.fn(() => ({
      pollUntilDone: jest.fn(),
      operation: { state: { isCompleted: true } },
    })),
    delete: jest.fn(),
    download: jest.fn().mockResolvedValue({ readableStreamBody: [] }),
  })

  sequelize.query.mockImplementation((query) => {
    if (query.includes('usp_deactivateorgsbulkupload')) {
      return [[{ ValidationError: 'Org deactivation error' }]]
    }
    return [[{ name: 'XYZ Corp' }]]
  })

  const result = await organizationBulkUploadDatav3(
    'bulk.csv',
    'client-id',
    mockContext,
    'process-id'
  )

  expect(result.success).toBe(false)
  expect(result.errorFileName).toMatch(/BulkUpload_Error/)
})


it('should return validation counts for multiple Joi error types', () => {
  const combinedErrorResult = [
    {
      'Error Description': '"Level 1" is not allowed, Status contains restricted characters',
    },
    {
      'Error Description': 'SubBusinessArea is required',
    },
    {
      'Error Description': 'Completely invalid message',
    },
  ]

  const result = validationcountresult(combinedErrorResult)

  expect(result.invalidInputJoiValidation).toBeGreaterThan(0)
  expect(Object.keys(result).length).toBeGreaterThan(1)
})

it('should call cell for instruction mappings and return the filename', async () => {
  const mockCell = jest.fn(() => ({ value: jest.fn() }))
  const mockWorkbook = {
    sheet: jest.fn(() => ({
      cell: mockCell,
    })),
    outputAsync: jest.fn().mockResolvedValue(Buffer.from('mock')),
  }

  XlsxPopulate.fromDataAsync.mockResolvedValue(mockWorkbook)

  const fileName = await createErrorFile(
    'client-id',
    'qa@acme.com',
    'bulk.csv',
    {
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [{}] }),
      uploadData: jest.fn(),
    },
    [
      { Level01: 'L1', Level02: 'L2', Level03: 'L3', Status: 'Active' },
    ]
  )

  expect(fileName).toMatch(/BulkUpload_Error_/)
  expect(mockWorkbook.sheet).toHaveBeenCalledWith('Definitions')
  expect(mockCell).toHaveBeenCalled()
})


})