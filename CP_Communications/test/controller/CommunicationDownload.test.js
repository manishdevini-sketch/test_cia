const ClientLabelMapping = require("../../model/ClientLabelMapping");
const { redis } = require("../../redis");

jest.mock("../../model/ClientLabelMapping", () => ({
  findAll: jest.fn(),
}));

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
    },
  };
});
const { getReferenceData } = require("../../controller/MasterDataController");

const {
  CustomError,
  API_ROLES,
  callStoredProcedureMsSQL,
} = require("@cp/common");

const mockContext = {
  roles: [API_ROLES.EnterpriseAdminEditor],
  userInfoUId: "myUserId",
};
const {
  getCommunicationDownloadData,
  templateExport,
  templateExportV2,
} = require("../../controller/CommunicationDownloadController");
const { DataNotFound, InternalError } = require("@cp/common/src/errors");
const { getBlockBlobClient } = require("../../utils/blob-client");
const { getClientLabels } = require("../../utils/utlis");
jest.mock("../../utils/utlis", () => {
  const originalModule = jest.requireActual("../../utils/utlis");

  return {
    ...originalModule,
    getClientLabels: jest.fn(),
  };
});
const XlsxPopulate = require("xlsx-populate");
jest.mock("xlsx-populate");
jest.mock("../../utils/blob-client", () => ({
  getBlockBlobClient: jest.fn(),
  streamToBuffer: jest
    .fn()
    .mockResolvedValue(
      "<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>"
    ),
}));
const { getRequest, executeQuery } = require("../../config/mssqldatabase");

const {
  getCommunicationTemplateData,
} = require("../../controller/CommunicationDownloadController");
const mssqlDB = require("../../config/mssqldatabase");

jest.mock("../../config/mssqldatabase", () => ({
  executeQuery: jest.fn(),
  getRequest: jest.fn(),
}));

jest.mock("../../controller/CommunicationDownloadController", () => {
  const originalModule = jest.requireActual(
    "../../controller/CommunicationDownloadController"
  );
  return {
    ...originalModule,
    callStoredProcedureMsSQL: jest.fn(),
  };
});

jest.mock("@cp/common", () => {
  const originalModule = jest.requireActual("@cp/common");
  return {
    ...originalModule,
    callStoredProcedureMsSQL: jest.fn(),
  };
});

describe("getCommunicationDownloadData", () => {
  beforeEach(() => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: "Level01", LabelName: "Level 1" },
      { Field: "Level03", LabelName: "Level 3" },
      { Field: "Location2", LabelName: "Locations Level 2" },
      { Field: "ProcessLevel3", LabelName: "Process Order3" },
      { Field: "Location1", LabelName: "Locations Level 1" },
      { Field: "Level02", LabelName: "Level 2" },
      { Field: "Location3", LabelName: "Locations Level 3" },
      { Field: "Level04", LabelName: "Level 4" },
      { Field: "ProcessLevel2", LabelName: "Process Order2" },
      { Field: "ProcessLevel1", LabelName: "Process Order1" },
    ]);
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockCiResult = [
    [
      {
        communication:
          '[{"communicationId":"8775095C-D497-4D27-BAED-0C4A8A6BEBD3","title":"AnnouncementR23dec56d","description":"Email from CALs.","status":"Not Started","channel":"Site Upload / Posting","content":"Video","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"11/11/2024","enddate":"11/12/2024","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Team","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"},{"communicationId":"47ECCF81-E140-45D8-86C6-26682D36C0A4","title":"AnnouncementR23dec5","description":"Email from CALs goals.","status":"Not Started","channel":"Site Upload / Posting","content":"Video","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"2024-09-20T03:00:00","enddate":"2024-09-20T03:00:00","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Time Zone","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"},{"communicationId":"7442D0E0-856A-4ED7-A552-48D2FACBBAD5","title":"SprintDemo","description":"Email from CALs outlining.","status":"Not Started","channel":"Site Upload / Posting","content":"Video|Audio","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"2024-09-20T03:00:00","enddate":"2024-09-20T03:00:00","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Differences","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"}]',
      },
    ],
  ];

  it("success scenario with level PROGRAM", async () => {
    sequelize.query.mockResolvedValue(mockCiResult);
    const result = await getCommunicationDownloadData(
      "91455f40-9b26-4705-a189-0218e6051730",
      "PROGRAM",
      "myUserId",
      mockContext
    );
    expect(result).not.toHaveLength(0);
    expect(result[0]).toHaveProperty("communicationId");
  });

  it("success scenario with level PROJECT", async () => {
    sequelize.query.mockResolvedValue(mockCiResult);
    const result = await getCommunicationDownloadData(
      "91455f40-9b26-4705-a189-0218e6051730",
      "PROJECT",
      "myUserId",
      mockContext
    );
    expect(result).not.toHaveLength(0);
    expect(result[0]).toHaveProperty("communicationId");
  });

  it("Error retrieving program data from DB", async () => {
    sequelize.query.mockRejectedValue({
      error: "Error retrieving program data from DB",
    });
    await expect(
      getCommunicationDownloadData(
        "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        "PROGRAM",
        "myUserId",
        mockContext
      )
    ).rejects.toThrow(InternalError);
  });

  it("Error retrieving project data from DB", async () => {
    sequelize.query.mockRejectedValue({
      error: "Error retrieving project data from DB",
    });
    await expect(
      getCommunicationDownloadData(
        "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        "PROJECT",
        "myUserId",
        mockContext
      )
    ).rejects.toThrow(InternalError);
  });

  it("No data for given Id", async () => {
    sequelize.query.mockResolvedValue([
      [
        {
          communication: null,
        },
      ],
    ]);
    const result = await getCommunicationDownloadData(
      "91455f40-9b26-4705-a189-0218e6051730",
      "PROJECT",
      "myUserId",
      mockContext
    );
    expect(result).toEqual(null);
  });

  it("ID not exist, error handling", async () => {
    sequelize.query.mockResolvedValue([[]]);
    await expect(
      getCommunicationDownloadData(
        "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        "PROJECT",
        "myUserId",
        mockContext
      )
    ).rejects.toThrow(DataNotFound);
  });

  it("Catch Block error handling", async () => {
    sequelize.query.mockResolvedValue(() => {
      throw new Error();
    });
    await expect(
      getCommunicationDownloadData(
        "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        "PROJECT",
        "myUserId",
        mockContext
      )
    ).rejects.toThrow(Error);
  });
});

describe("templateExport", () => {
  const dataValue = [
    [
      {
        communication:
          '[{"communicationId":"8775095C-D497-4D27-BAED-0C4A8A6BEBD3","title":"AnnouncementR23dec56d","description":"Email from CALs.","status":"Not Started","channel":"Site Upload / Posting","content":"Video","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"11/11/2024","enddate":"11/12/2024","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Team","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"},{"communicationId":"47ECCF81-E140-45D8-86C6-26682D36C0A4","title":"AnnouncementR23dec5","description":"Email from CALs goals.","status":"Not Started","channel":"Site Upload / Posting","content":"Video","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"2024-09-20T03:00:00","enddate":"2024-09-20T03:00:00","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Time Zone","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"},{"communicationId":"7442D0E0-856A-4ED7-A552-48D2FACBBAD5","title":"SprintDemo","description":"Email from CALs outlining.","status":"Not Started","channel":"Site Upload / Posting","content":"Video|Audio","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"2024-09-20T03:00:00","enddate":"2024-09-20T03:00:00","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Differences","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"}]',
      },
    ],
  ];

  const mockCiResult = [
    [
      {
        communication:
          '[{"communicationId":"8775095C-D497-4D27-BAED-0C4A8A6BEBD3","title":"AnnouncementR23dec56d","description":"Email from CALs.","status":"Not Started","channel":"Site Upload / Posting","content":"Video","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"11/11/2024","enddate":"11/12/2024","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Team","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"},{"communicationId":"47ECCF81-E140-45D8-86C6-26682D36C0A4","title":"AnnouncementR23dec5","description":"Email from CALs goals.","status":"Not Started","channel":"Site Upload / Posting","content":"Video","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"2024-09-20T03:00:00","enddate":"2024-09-20T03:00:00","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Time Zone","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"},{"communicationId":"7442D0E0-856A-4ED7-A552-48D2FACBBAD5","title":"SprintDemo","description":"Email from CALs outlining.","status":"Not Started","channel":"Site Upload / Posting","content":"Video|Audio","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"2024-09-20T03:00:00","enddate":"2024-09-20T03:00:00","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Differences","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"}]',
      },
    ],
  ];

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario", async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(" ");
      if (data.includes("usp_getlevel04data")) {
        return [
          [
            {
              PersonaName: "Mittens",
              Level04UId: "ABF8E074-71F6-46F4-8CEB-00133F4734C3",
              InfluenceLevel: "3",
              score: "3.238095",
              EstimateNoOfEmployees: "[5002+]",
              Level04PersonaMapUId: "EE0C623C-281F-4004-B58D-12823EF18FFE",
            },
            {
              PersonaName: "Oven",
              Level04UId: "ABF8E074-71F6-46F4-8CEB-00133F4734C3",
              InfluenceLevel: "3",
              score: "3.238095",
              EstimateNoOfEmployees: "TBD",
              Level04PersonaMapUId: "EE0C623C-281F-4004-B58D-12823EF18FFE",
            },
            {
              PersonaName: "Dough",
              Level04UId: "6EEB7DD9-37C9-4F68-8369-0B2839098DBC",
              InfluenceLevel: "3",
              score: "3.238095",
              EstimateNoOfEmployees: "[5001+]",
              Level04PersonaMapUId: "5DA659E5-6F74-40E2-B574-8938B5AB331D",
            },
          ],
        ];
      } else if (data.includes("Field,LabelName")) {
        return [
          { Field: "Level01", LabelName: "Level 1" },
          { Field: "Level03", LabelName: "Level 3" },
          { Field: "Location2", LabelName: "Region" },
          { Field: "ProcessLevel3", LabelName: "Process Order3" },
          { Field: "Location1", LabelName: "Country" },
          { Field: "Level02", LabelName: "Level 2" },
          { Field: "Location3", LabelName: "Site" },
          { Field: "Level04", LabelName: "Level 4 (Stakeholder Group)" },
          { Field: "ProcessLevel2", LabelName: "Process Order2" },
          { Field: "ProcessLevel1", LabelName: "Process Order1" },
        ];
      } else if (
        data.includes("[dbo].[usp_gettemplatemasterdata]") ||
        data.includes("[dbo].[usp_gettemplatemasterdata_v1]")
      ) {
        return [
          [
            { WorkStreamName: "WS" },
            { locationLevel1: "Asia" },
            { locationLevel2: "India" },
            { locationLevel3: "Delhi" },
            { locationsLevel2: "India;China" },
            { persona: "AD" },
            { projectDependencies: "NA" },
            { channels: "Video" },
            { contentType: "Audio" },
            { changeImpacts: "CI1" },
            { businessProcessLevel1: "BD" },
            { businessProcessLevel2: "FG" },
            { level1: "ACC" },
            { level2: "CS" },
            { languages: "English" },
            { level04Location1: "Asia" },
            { level3List: "BH" },
            { level4locationLevel2: "India" },
            { level4locationLevel3: "Delhi" },
          ],
        ];
      } else {
        return mockCiResult;
      }
    });

    mssqlDB.executeQuery.mockResolvedValueOnce([
      {
        ProjectUId: "84DCEA74-D6F0-4A28-868E-65399E5A2FE9",
        ProjectId: 535,
        Name: "TestMikePlanned",
        ProgramUId: "895D390A-0478-4529-A997-3104AA425848",
        ProjectDescription: "Test",
        ProjectSponsers: null,
        ChangeManagementLeads: "MikeyLeads",
        ProjectLocations: null,
        RestrictedAccess: null,
        EndDate: "2025-11-30T00:00:00.000Z",
        StartDate: "2024-11-12T00:00:00.000Z",
        RowStatusUId: "00100000-0000-0000-0000-000000000000",
        CorrelationUId: "00000000-0000-0000-0000-000000000000",
        CreatedBy: "86147310-F3FF-4DB6-B935-C7E56317DA0F",
        CreatedOn: "2024-11-12T06:10:41.963Z",
        ModifiedBy: "86147310-F3FF-4DB6-B935-C7E56317DA0F",
        ModifiedOn: "2024-11-12T06:10:41.963Z",
        Status: "InProgress",
      },
    ]);
    callStoredProcedureMsSQL
      .mockResolvedValueOnce({
        recordsets: [
          [
            {
              communicationId: "062906F3-747E-493A-A525-09D3BC28D862",
              title: "test",
              description: "test comm",
              status: "Not Started",
              channel: "Email",
              content: "Article",
              level01: null,
              level02: null,
              level03: null,
              persona: null,
              level04: "TestMikey",
              workstreams: null,
              startdate: "01/16/2025",
              enddate: "",
              priority: "No",
              location1: "Antartica",
              location2: "Antartica/Antartica",
              location3: "Antartica/Antartica/Antartica",
              changeImpacts: null,
              frequency: null,
              owner: null,
              approver: null,
              sender: "test",
              legalContact: null,
              internalOrExternal: null,
              languages: null,
              contentSources: null,
              engagementLevel: null,
            },
            {
              communicationId: "5C244E97-7E5D-423D-ADE9-8CB72839DE5C",
              title: "test2",
              description: "test2 comm",
              status: "In Progress",
              channel: "Email",
              content: "Video",
              level01: null,
              level02: null,
              level03: null,
              persona: null,
              level04: "TestMikey",
              workstreams: null,
              startdate: "01/07/2025",
              enddate: "01/07/2025",
              priority: "Yes",
              location1: "Antartica",
              location2: "Antartica/Antartica",
              location3: "Antartica/Antartica/Antartica",
              changeImpacts: null,
              frequency: null,
              owner: null,
              approver: null,
              sender: "test",
              legalContact: null,
              internalOrExternal: null,
              languages: null,
              contentSources: null,
              engagementLevel: null,
            },
          ],
        ],
        recordset: [
          {
            communicationId: "062906F3-747E-493A-A525-09D3BC28D862",
            title: "test",
            description: "test comm",
            status: "Not Started",
            channel: "Email",
            content: "Article",
            level01: null,
            level02: null,
            level03: null,
            persona: null,
            level04: "TestMikey",
            workstreams: null,
            startdate: "01/16/2025",
            enddate: "",
            priority: "No",
            location1: "Antartica",
            location2: "Antartica/Antartica",
            location3: "Antartica/Antartica/Antartica",
            changeImpacts: null,
            frequency: null,
            owner: null,
            approver: null,
            sender: "test",
            legalContact: null,
            internalOrExternal: null,
            languages: null,
            contentSources: null,
            engagementLevel: null,
          },
          {
            communicationId: "5C244E97-7E5D-423D-ADE9-8CB72839DE5C",
            title: "test2",
            description: "test2 comm",
            status: "In Progress",
            channel: "Email",
            content: "Video",
            level01: null,
            level02: null,
            level03: null,
            persona: null,
            level04: "TestMikey",
            workstreams: null,
            startdate: "01/07/2025",
            enddate: "01/07/2025",
            priority: "Yes",
            location1: "Antartica",
            location2: "Antartica/Antartica",
            location3: "Antartica/Antartica/Antartica",
            changeImpacts: null,
            frequency: null,
            owner: null,
            approver: null,
            sender: "test",
            legalContact: null,
            internalOrExternal: null,
            languages: null,
            contentSources: null,
            engagementLevel: null,
          },
        ],
        output: {},
        rowsAffected: [],
      })
      .mockResolvedValueOnce({
        recordsets: [
          [
            {
              WorkStreamName: "Logistics",
            },
          ],
          [
            {
              locationLevel1: "ABSëñéàäöüßjkYK123",
              locationsLevel2: "ABSëñéàäöüßjkYK123/Ëñéàäöfdvr435",
            },
            {
              locationLevel1: "Africa",
              locationsLevel2: "Africa/Nigeria",
            },
            {
              locationLevel1: "Antartica",
              locationsLevel2: "Antartica/Antartica",
            },
            {
              locationLevel1: "Asia",
              locationsLevel2:
                "Asia/China|Asia/India|Asia/Japan|Asia/Sample Location 3",
            },
            {
              locationLevel1: "Asia@",
              locationsLevel2: "Asia@/Asia@",
            },
            {
              locationLevel1: "AsiaNew",
              locationsLevel2: "AsiaNew/China",
            },
            {
              locationLevel1: "Aug 23 Loc 1",
              locationsLevel2: "Aug 23 Loc 1/Test Loc 2",
            },
            {
              locationLevel1: "Dfs neww",
              locationsLevel2: "Dfs neww/New level2",
            },
            {
              locationLevel1: "New Contineéà",
              locationsLevel2: "New Contineéà/New Contineéà",
            },
            {
              locationLevel1: "New lvl1",
              locationsLevel2: "New lvl1/New lvl2",
            },
            {
              locationLevel1: "North America",
              locationsLevel2:
                "North America/Canada|North America/Mexico|North America/USA",
            },
            {
              locationLevel1: "Sazmp1",
              locationsLevel2: "Sazmp1/Samp2",
            },
            {
              locationLevel1: "Test",
              locationsLevel2: "Test/Test",
            },
            {
              locationLevel1: "Test 2",
              locationsLevel2: "Test 2/Sample Location 2",
            },
            {
              locationLevel1: "Test 5 Update",
              locationsLevel2: "Test 5 Update/Test 5 Update",
            },
            {
              locationLevel1: "Test11",
              locationsLevel2: "Test11/Test22",
            },
            {
              locationLevel1: "TEST77",
              locationsLevel2: "TEST77/TEST88",
            },
          ],
          [
            {
              locationLevel2: "Antartica/Antartica",
              locationLevel3: "Antartica/Antartica/Antartica",
            },
            {
              locationLevel2: "Asia@/Asia@",
              locationLevel3: "Asia@/Asia@/Asia@",
            },
            {
              locationLevel2: "North America/Canada",
              locationLevel3: "North America/Canada/Ontario",
            },
            {
              locationLevel2: "Asia/China",
              locationLevel3: "Asia/China/Beijing|Asia/China/Shanghai",
            },
            {
              locationLevel2: "AsiaNew/China",
              locationLevel3: "AsiaNew/China/Mumbai",
            },
            {
              locationLevel2: "ABSëñéàäöüßjkYK123/Ëñéàäöfdvr435",
              locationLevel3:
                "ABSëñéàäöüßjkYK123/Ëñéàäöfdvr435/232132àäöüßjkYK1测试dfgvc",
            },
            {
              locationLevel2: "Asia/India",
              locationLevel3:
                "Asia/India/AP|Asia/India/Bengaluru|Asia/India/Chennai|Asia/India/Delhi|Asia/India/Mumbai",
            },
            {
              locationLevel2: "Asia/Japan",
              locationLevel3: "Asia/Japan/Japan",
            },
            {
              locationLevel2: "North America/Mexico",
              locationLevel3: "North America/Mexico/Mexico City",
            },
            {
              locationLevel2: "New Contineéà/New Contineéà",
              locationLevel3: "New Contineéà/New Contineéà/New Contineéà",
            },
            {
              locationLevel2: "Dfs neww/New level2",
              locationLevel3: "Dfs neww/New level2/New level2",
            },
            {
              locationLevel2: "New lvl1/New lvl2",
              locationLevel3: "New lvl1/New lvl2/New lvl3",
            },
            {
              locationLevel2: "Africa/Nigeria",
              locationLevel3: "Africa/Nigeria/Abuja",
            },
            {
              locationLevel2: "Sazmp1/Samp2",
              locationLevel3: "Sazmp1/Samp2/Samp3",
            },
            {
              locationLevel2: "Test 2/Sample Location 2",
              locationLevel3: "Test 2/Sample Location 2/Sample Location 3",
            },
            {
              locationLevel2: "Asia/Sample Location 3",
              locationLevel3: "Asia/Sample Location 3/Sample Location 3",
            },
            {
              locationLevel2: "Test/Test",
              locationLevel3: "Test/Test/Test",
            },
            {
              locationLevel2: "Test 5 Update/Test 5 Update",
              locationLevel3:
                "Test 5 Update/Test 5 Update/Test 5 Update|Test 5 Update/Test 5 Update/Test 5 Update Now|Test 5 Update/Test 5 Update/Test 5 Update, New",
            },
            {
              locationLevel2: "Aug 23 Loc 1/Test Loc 2",
              locationLevel3:
                "Aug 23 Loc 1/Test Loc 2/New Loc 3|Aug 23 Loc 1/Test Loc 2/New Loc 4",
            },
            {
              locationLevel2: "Test11/Test22",
              locationLevel3: "Test11/Test22/Test33",
            },
            {
              locationLevel2: "TEST77/TEST88",
              locationLevel3: "TEST77/TEST88/TEST99",
            },
            {
              locationLevel2: "North America/USA",
              locationLevel3:
                "North America/USA/Detroit|North America/USA/Michigan",
            },
          ],
          [
            {
              languages: "!~@#$%^&*()_+-=[]{}':|,.<>",
            },
            {
              languages: "▲∟├⌂♥╞",
            },
            {
              languages: "Albanian",
            },
            {
              languages: "Bangla",
            },
            {
              languages: "Chinese",
            },
            {
              languages: "Czech",
            },
            {
              languages: "Danish",
            },
            {
              languages: "Efar",
            },
            {
              languages: "ëñéàäöüßjkYK1测试123",
            },
            {
              languages: "English",
            },
            {
              languages: "Finnish",
            },
            {
              languages: "French",
            },
            {
              languages: "Georgian",
            },
            {
              languages: "German",
            },
            {
              languages: "Gin",
            },
            {
              languages: "Hawaiian",
            },
            {
              languages: "Kazak",
            },
            {
              languages: "Korean",
            },
            {
              languages: "Kpele",
            },
            {
              languages: "Lithuanian",
            },
            {
              languages: "Moldovan",
            },
            {
              languages: "Musi",
            },
            {
              languages: "Norwegian",
            },
            {
              languages: "Polish",
            },
            {
              languages: "Portuguese",
            },
            {
              languages: "Russian",
            },
            {
              languages: "Samoan",
            },
            {
              languages: "Slovak",
            },
            {
              languages: "Spanish",
            },
            {
              languages: "Swedish",
            },
            {
              languages: "Tajik",
            },
            {
              languages: "Test",
            },
            {
              languages: "test1119",
            },
            {
              languages: "test1119@%&%&@##@#@((((",
            },
            {
              languages: "test1119|",
            },
            {
              languages: "test1119|######|||||||||",
            },
            {
              languages: "test1119|######|||||||||>>>>******",
            },
            {
              languages: "test1119|######|||||||||>>>>>>>>>>>*************",
            },
            {
              languages: "test1119||",
            },
            {
              languages: "test22176",
            },
            {
              languages: "test22176|",
            },
            {
              languages: "test22176||||||||",
            },
            {
              languages: "xyz",
            },
            {
              languages: "Yoruba",
            },
            {
              languages: "Yue",
            },
            {
              languages: "Zulu",
            },
          ],
          [
            {
              level1: "Business Process Teams2",
              level2: "Finance Team",
            },
          ],
          [
            {
              level2: "Finance Team",
              level3: "Accounting",
            },
          ],
          [
            {
              level3: "Accounting",
              level4: "TestMikey",
            },
          ],
          [],
          [],
          [
            {
              channels: "Site Upload / Posting",
            },
            {
              channels: "Email",
            },
            {
              channels: "In-person Event",
            },
            {
              channels: "Virtual Event",
            },
          ],
          [
            {
              contentType: "FAQs / Job Aid",
            },
            {
              contentType: "Other",
            },
            {
              contentType: "Presentation",
            },
            {
              contentType: "Townhall",
            },
            {
              contentType: "Small Group Meeting",
            },
            {
              contentType: "Video",
            },
            {
              contentType: "1:1 Meeting",
            },
            {
              contentType: "Audio",
            },
            {
              contentType: "Article",
            },
            {
              contentType: "Newsletter",
            },
            {
              contentType: "Announcement",
            },
          ],
          [
            {
              projectDependencies: "test0805",
            },
            {
              projectDependencies: "asdasdsaadsadsad",
            },
            {
              projectDependencies: "Project Draft 1729151646939",
            },
            {
              projectDependencies: "Digital Assistant HCM",
            },
            {
              projectDependencies: "projectTest1722264922682.6172",
            },
            {
              projectDependencies: "sample 10232024",
            },
            {
              projectDependencies: "Project Draft 1717429278870",
            },
            {
              projectDependencies: "Project Draft 1729148652808",
            },
            {
              projectDependencies: "draft check",
            },
            {
              projectDependencies: "test tz",
            },
            {
              projectDependencies: "Astrology Porject Draft",
            },
            {
              projectDependencies: "New Project 7251",
            },
            {
              projectDependencies: "test1017",
            },
            {
              projectDependencies: "draft project",
            },
            {
              projectDependencies: "Project Draft 1726634189890",
            },
            {
              projectDependencies: "Error Test - Names",
            },
            {
              projectDependencies: "Project Draft 1726662124911",
            },
            {
              projectDependencies: "projectTest1722264931891.4084",
            },
            {
              projectDependencies: "Purple project 7",
            },
            {
              projectDependencies: "testdraft002",
            },
            {
              projectDependencies: "dd",
            },
            {
              projectDependencies: "Digital Assistant-HCM2",
            },
            {
              projectDependencies: "Test0809",
            },
            {
              projectDependencies: "sample prj12",
            },
            {
              projectDependencies: "title11",
            },
            {
              projectDependencies: "Testproject014",
            },
            {
              projectDependencies: "Name Test",
            },
            {
              projectDependencies: "jul 25 new proj",
            },
            {
              projectDependencies: "ddsdsdsdsd",
            },
            {
              projectDependencies: "axced",
            },
            {
              projectDependencies: "Test0809-2",
            },
            {
              projectDependencies: "testdrafttest02",
            },
            {
              projectDependencies: "Test Project 5-18",
            },
            {
              projectDependencies: "Purple project 4",
            },
            {
              projectDependencies: "testtz2",
            },
            {
              projectDependencies: "samp proj",
            },
            {
              projectDependencies: "test proj 2",
            },
            {
              projectDependencies: "Purple project 5",
            },
            {
              projectDependencies: "testdraft003",
            },
            {
              projectDependencies: "Test project 7.30",
            },
            {
              projectDependencies: "TryBannerSuccess",
            },
            {
              projectDependencies: "sdf",
            },
            {
              projectDependencies: "nknk",
            },
            {
              projectDependencies: "dsadas",
            },
            {
              projectDependencies: "anm910",
            },
            {
              projectDependencies: "test-date-picker-kirib",
            },
            {
              projectDependencies: "Project Draft 1734693958137",
            },
            {
              projectDependencies: "projectTest1722242390117.5886",
            },
            {
              projectDependencies: "Project Draft 1730278303741",
            },
            {
              projectDependencies: "TryingProject",
            },
            {
              projectDependencies: "add title test update",
            },
            {
              projectDependencies: "New PROJ",
            },
            {
              projectDependencies: "dadsada",
            },
            {
              projectDependencies: "TestMikeOracle",
            },
            {
              projectDependencies: "cfedc",
            },
            {
              projectDependencies: "Test drafts",
            },
            {
              projectDependencies:
                "dadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadad",
            },
            {
              projectDependencies: "Purple Project",
            },
            {
              projectDependencies: "Project Draft 1717429100815",
            },
            {
              projectDependencies: "Testing0809",
            },
            {
              projectDependencies: "Horizon Sync",
            },
            {
              projectDependencies: "random",
            },
            {
              projectDependencies: "fe",
            },
            {
              projectDependencies: "June6 UNiqueProj",
            },
            {
              projectDependencies: "ddfvvvv",
            },
            {
              projectDependencies: "OracleTest",
            },
            {
              projectDependencies: "title5 hey",
            },
            {
              projectDependencies: "Project Draft 1726732087413",
            },
            {
              projectDependencies: "Purple project 3",
            },
            {
              projectDependencies: "test title 12",
            },
            {
              projectDependencies: "TestMay23",
            },
            {
              projectDependencies: "test-date-picker",
            },
            {
              projectDependencies: "anmdraft 918",
            },
            {
              projectDependencies: "testdrafttest02",
            },
            {
              projectDependencies: "title6",
            },
            {
              projectDependencies: "title5",
            },
            {
              projectDependencies: "sample project12",
            },
            {
              projectDependencies:
                "asd Various versions have evolved over the years, sometimes by accident, sometimes on purpose (injected humour and the like)",
            },
            {
              projectDependencies: "draftstatuscheck001",
            },
            {
              projectDependencies: "title8",
            },
            {
              projectDependencies: "Purple project 2",
            },
            {
              projectDependencies: "test24",
            },
            {
              projectDependencies: "Test Project 8.9 3.36",
            },
            {
              projectDependencies: "Will404Test",
            },
            {
              projectDependencies: "projectTest1722264908035.7866",
            },
            {
              projectDependencies: "thousands comms",
            },
            {
              projectDependencies: "title12",
            },
            {
              projectDependencies: "TT No Stakeholder Proj",
            },
            {
              projectDependencies: "test empty CI template",
            },
            {
              projectDependencies: "Test145",
            },
            {
              projectDependencies: "Project Draft 1729127690258",
            },
            {
              projectDependencies: "sdf 725 test",
            },
            {
              projectDependencies: "ProDateUTC",
            },
            {
              projectDependencies: "Quasar Quest Chars",
            },
            {
              projectDependencies: "new project 725",
            },
            {
              projectDependencies: "addprr",
            },
            {
              projectDependencies: "string",
            },
            {
              projectDependencies: "da",
            },
            {
              projectDependencies: "Purple project 6",
            },
            {
              projectDependencies: "Project Draft 1729151709208",
            },
            {
              projectDependencies: "gfdgfd gfg",
            },
            {
              projectDependencies: "proj comms futureDates",
            },
            {
              projectDependencies:
                "anm Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type speci",
            },
            {
              projectDependencies: "test",
            },
            {
              projectDependencies: "proj 1 comms pastDates",
            },
            {
              projectDependencies: "TryBannerSuccesssss",
            },
            {
              projectDependencies: "Test Project Reco",
            },
            {
              projectDependencies: "Project with limited data",
            },
            {
              projectDependencies: "projectTest1722242463260.8008",
            },
            {
              projectDependencies: "Project Draft 1729134732491",
            },
            {
              projectDependencies: "test10172024",
            },
            {
              projectDependencies: "Test23",
            },
            {
              projectDependencies: "title7",
            },
            {
              projectDependencies: "Project Saturn",
            },
            {
              projectDependencies: "title10",
            },
            {
              projectDependencies:
                "DaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffa",
            },
            {
              projectDependencies: "testdraft0101001",
            },
            {
              projectDependencies: "ert",
            },
            {
              projectDependencies: "draftstatuscheck002",
            },
            {
              projectDependencies: "testmay231",
            },
            {
              projectDependencies: "Testproject14",
            },
            {
              projectDependencies: "Test Project 8.9 8.24",
            },
            {
              projectDependencies: "draft title 001",
            },
            {
              projectDependencies: "testBanner",
            },
            {
              projectDependencies: "testmay24",
            },
            {
              projectDependencies: "title14",
            },
            {
              projectDependencies: "draft save. 123",
            },
            {
              projectDependencies:
                "This project with an extra long title that should force the megamenu to display elipsis",
            },
            {
              projectDependencies: "projectTest1722242371349.039",
            },
            {
              projectDependencies: "dsadsadasda",
            },
            {
              projectDependencies: "TestStagingTokyov",
            },
            {
              projectDependencies: "Testing no project data",
            },
            {
              projectDependencies: "Will404Tes",
            },
            {
              projectDependencies:
                "Project Testing For Long Project Title Project Testing For Long Project Title Project Testing For Long Project Title Project Testing For Long Project Title",
            },
            {
              projectDependencies: "projectTest1722242448073.7698",
            },
            {
              projectDependencies: "nn",
            },
            {
              projectDependencies:
                "This project has a long text title This project has a long text title This project has a long text title This project has a long text title This project has a long text title This project has a long text title This project has a long text t",
            },
            {
              projectDependencies: "exec",
            },
            {
              projectDependencies: "TryBannerSuccess2",
            },
            {
              projectDependencies: "Test Draft19",
            },
            {
              projectDependencies: "frec",
            },
            {
              projectDependencies: "axc",
            },
          ],
          [
            {
              businessProcessLevel1: "ABC1",
              businessProcessLevel2: "ABC1/Supplier Management",
            },
            {
              businessProcessLevel1: "BPH_01_Test123",
              businessProcessLevel2: "BPH_01_Test123/BPH_01_Test123",
            },
            {
              businessProcessLevel1: "BPH1",
              businessProcessLevel2: "BPH1/bph1|BPH1/BPH2",
            },
            {
              businessProcessLevel1: "DEVtestBPHL1",
              businessProcessLevel2: "DEVtestBPHL1/DEVtestBPHL2",
            },
            {
              businessProcessLevel1: "Finance",
              businessProcessLevel2:
                "Finance/Budgeting|Finance/Budgetingtest|Finance/Finance",
            },
            {
              businessProcessLevel1: "HR",
              businessProcessLevel2: "HR/Recruitment",
            },
            {
              businessProcessLevel1: "Logistics",
              businessProcessLevel2: "Logistics/Inventory Management",
            },
            {
              businessProcessLevel1: "NewTest9988",
              businessProcessLevel2: "NewTest9988/NewTest9988",
            },
            {
              businessProcessLevel1: "NewTest9988AP",
              businessProcessLevel2: "NewTest9988AP/NewTest9988AP",
            },
            {
              businessProcessLevel1: "Procurement",
              businessProcessLevel2: "Procurement/Purchase Planning",
            },
            {
              businessProcessLevel1: "Supply Chain",
              businessProcessLevel2:
                "Supply Chain/DEvtestBPHL22|Supply Chain/Supplier Management",
            },
            {
              businessProcessLevel1: "test12",
              businessProcessLevel2: "test12/test12",
            },
            {
              businessProcessLevel1: "test123",
              businessProcessLevel2: "test123/tes123",
            },
            {
              businessProcessLevel1: "testbphpipe",
              businessProcessLevel2: "testbphpipe/testbphp1",
            },
            {
              businessProcessLevel1: "testbphpipe22",
              businessProcessLevel2: "testbphpipe22/testbphpipe22",
            },
          ],
          [
            {
              businessProcessLevel2: "BPH_01_Test123/BPH_01_Test123",
              businessProcessLevel3:
                "BPH_01_Test123/BPH_01_Test123/BPH_01_Test123",
            },
            {
              businessProcessLevel2: "BPH1/bph1",
              businessProcessLevel3: "BPH1/bph1/bph1",
            },
            {
              businessProcessLevel2: "BPH1/BPH2",
              businessProcessLevel3: "BPH1/BPH2/BPH3",
            },
            {
              businessProcessLevel2: "Finance/Budgeting",
              businessProcessLevel3:
                "Finance/Budgeting/Annual Budget|Finance/Budgeting/Budget Variances|Finance/Budgeting/testfinacelevel3",
            },
            {
              businessProcessLevel2: "Finance/Budgetingtest",
              businessProcessLevel3: "Finance/Budgetingtest/Budgetingtest",
            },
            {
              businessProcessLevel2: "DEVtestBPHL1/DEVtestBPHL2",
              businessProcessLevel3: "DEVtestBPHL1/DEVtestBPHL2/DEVtestBPHL3",
            },
            {
              businessProcessLevel2: "Supply Chain/DEvtestBPHL22",
              businessProcessLevel3: "Supply Chain/DEvtestBPHL22/DEvtestBPHL33",
            },
            {
              businessProcessLevel2: "Finance/Finance",
              businessProcessLevel3: "Finance/Finance/testfinacelevel1",
            },
            {
              businessProcessLevel2: "Logistics/Inventory Management",
              businessProcessLevel3:
                "Logistics/Inventory Management/Inventory Audits|Logistics/Inventory Management/Inventory Control Systems|Logistics/Inventory Management/Manage Stock Levels",
            },
            {
              businessProcessLevel2: "NewTest9988/NewTest9988",
              businessProcessLevel3: "NewTest9988/NewTest9988/NewTest9988",
            },
            {
              businessProcessLevel2: "NewTest9988AP/NewTest9988AP",
              businessProcessLevel3:
                "NewTest9988AP/NewTest9988AP/NewTest9988AP",
            },
            {
              businessProcessLevel2: "Procurement/Purchase Planning",
              businessProcessLevel3:
                "Procurement/Purchase Planning/Forecast Demand|Procurement/Purchase Planning/Procurement Budget|Procurement/Purchase Planning/Procurement Schedule",
            },
            {
              businessProcessLevel2: "HR/Recruitment",
              businessProcessLevel3:
                "HR/Recruitment/Job Openings|HR/Recruitment/Requirements|HR/Recruitment/Screen Applicants",
            },
            {
              businessProcessLevel2: "ABC1/Supplier Management",
              businessProcessLevel3:
                "ABC1/Supplier Management/Supplier Management",
            },
            {
              businessProcessLevel2: "Supply Chain/Supplier Management",
              businessProcessLevel3:
                "Supply Chain/Supplier Management/Contracts|Supply Chain/Supplier Management/Potential Suppliers|Supply Chain/Supplier Management/Supplier Performance",
            },
            {
              businessProcessLevel2: "test123/tes123",
              businessProcessLevel3: "test123/tes123/test1234",
            },
            {
              businessProcessLevel2: "test12/test12",
              businessProcessLevel3: "test12/test12/test12",
            },
            {
              businessProcessLevel2: "testbphpipe/testbphp1",
              businessProcessLevel3: "testbphpipe/testbphp1/testbphp3",
            },
            {
              businessProcessLevel2: "testbphpipe22/testbphpipe22",
              businessProcessLevel3:
                "testbphpipe22/testbphpipe22/testbphpipe22",
            },
          ],
          [
            {
              level04Location: "TestMikey",
              level04Location1: "Antartica",
              level04Locations2: "Antartica/Antartica",
              level04Locations3: "Antartica/Antartica/Antartica",
            },
          ],
          [
            {
              level4locationLevel2: "Antartica",
            },
          ],
          [
            {
              level4locationLevel3: "Antartica",
            },
          ],
          [
            {
              level04Name: "TestMikey",
            },
          ],
          [
            {
              level3List: "Accounting",
            },
            {
              level3List: "C1",
            },
            {
              level3List: "C10",
            },
            {
              level3List: "C2",
            },
            {
              level3List: "C4",
            },
            {
              level3List: "C5",
            },
            {
              level3List: "C9",
            },
            {
              level3List: "Change Management Office",
            },
            {
              level3List: "Chief Executive Officer Office",
            },
            {
              level3List: "Chief Financial Office",
            },
            {
              level3List: "Chief Information Office",
            },
            {
              level3List: "Chief Information Officee",
            },
            {
              level3List: "Chief Operations Office",
            },
            {
              level3List: "Chief Technology Office",
            },
            {
              level3List: "Database Administrators Office",
            },
            {
              level3List: "Finance Director office",
            },
            {
              level3List: "Finance Executive Office",
            },
            {
              level3List: "Financial Analysts pool",
            },
            {
              level3List: "Frontline Employees Board",
            },
            {
              level3List: "Helpdesk",
            },
            {
              level3List: "Hetest3",
            },
            {
              level3List: "HR Directors Office",
            },
            {
              level3List: "HR Managers Pool2",
            },
            {
              level3List: "HR3",
            },
            {
              level3List: "HR6",
            },
            {
              level3List: "IT Directors Office",
            },
            {
              level3List: "IT Executive Office",
            },
            {
              level3List: "Marketing Director Office",
            },
            {
              level3List: "Network Administrators office",
            },
            {
              level3List: "New Record33",
            },
            {
              level3List: "Operations Director Office",
            },
            {
              level3List: "Operations Managers Board",
            },
            {
              level3List: "PMO1",
            },
            {
              level3List: "PMO2",
            },
            {
              level3List: "PMO3",
            },
            {
              level3List: "PMO4",
            },
            {
              level3List: "PMO5",
            },
            {
              level3List: "PMO6",
            },
            {
              level3List: "PMO7",
            },
            {
              level3List: "Project Coordinator",
            },
            {
              level3List: "Project Manager Office",
            },
            {
              level3List: "Project Sponsor Office",
            },
            {
              level3List: "Quality Assurance Office",
            },
            {
              level3List: "Sales Directors Office",
            },
            {
              level3List: "Sales Office",
            },
            {
              level3List: "Security",
            },
            {
              level3List: "Steering Committee Chair Office",
            },
            {
              level3List: "System Administrators Office",
            },
            {
              level3List: "Trainers Office",
            },
            {
              level3List: "Training Office",
            },
          ],
        ],
        recordset: [
          {
            WorkStreamName: "Logistics",
          },
        ],
        output: {},
        rowsAffected: [
          1, 1, 1, 17, 22, 46, 1, 1, 1, 0, 0, 4, 11, 142, 15, 19, 1, 1, 1, 1,
          50,
        ],
      });

    getClientLabels.mockResolvedValue({
      Location1: "ll1",
      Level03: "Level 3",
      Location2: "Locations Level 2",
      Level04: "Level 4",
      Level02: "Level 2",
      Level01: "Level 1",
      Location3: "Locations Level 3",
    });

    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          '[{"communicationId":"8775095C-D497-4D27-BAED-0C4A8A6BEBD3","title":"AnnouncementR23dec56d","description":"Email from CALs.","status":"Not Started","channel":"Site Upload / Posting","content":"Video","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"11/11/2024","enddate":"11/12/2024","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Team","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"},{"communicationId":"47ECCF81-E140-45D8-86C6-26682D36C0A4","title":"AnnouncementR23dec5","description":"Email from CALs goals.","status":"Not Started","channel":"Site Upload / Posting","content":"Video","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"2024-09-20T03:00:00","enddate":"2024-09-20T03:00:00","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Time Zone","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"},{"communicationId":"7442D0E0-856A-4ED7-A552-48D2FACBBAD5","title":"SprintDemo","description":"Email from CALs outlining.","status":"Not Started","channel":"Site Upload / Posting","content":"Video|Audio","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"2024-09-20T03:00:00","enddate":"2024-09-20T03:00:00","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Differences","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"}]'
        ),
    });

    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue(Buffer.from(dataValue)),
      sheet: jest.fn(() => ({
        range: jest.fn(() => ({
          value: jest.fn(() => {
            return "Mocked Cell Value";
          }),
        })),
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return "Mocked Cell Value";
          }),
        })),
        row: jest.fn(() => ({
          cell: jest.fn(() => ({
            value: jest.fn(() => {
              return "Mocked Cell Value";
            }),
          })),
        })),
      })),
    });

    let clientId = "91455f40-9b26-4705-a189-0218e6051730";
    let id = "91455f40-9b26-4705-a189-0218e6051730";
    let userInfoUId = "91455f40-9b26-4705-a189-0218e6051730";
    let projectName = "TestProject";
    const result = await templateExport(
      { clientId, id, userInfoUId, projectName },
      mockContext
    );
    expect(result).toBeInstanceOf(Object);
  });

  it("Negative scenario", async () => {
    mssqlDB.executeQuery.mockResolvedValueOnce([
      {
        ProjectUId: "84DCEA74-D6F0-4A28-868E-65399E5A2FE9",
        ProjectId: 535,
        Name: "TestMikePlanned",
        ProgramUId: "895D390A-0478-4529-A997-3104AA425848",
        ProjectDescription: "Test",
        ProjectSponsers: null,
        ChangeManagementLeads: "MikeyLeads",
        ProjectLocations: null,
        RestrictedAccess: null,
        EndDate: "2025-11-30T00:00:00.000Z",
        StartDate: "2024-11-12T00:00:00.000Z",
        RowStatusUId: "00100000-0000-0000-0000-000000000000",
        CorrelationUId: "00000000-0000-0000-0000-000000000000",
        CreatedBy: "86147310-F3FF-4DB6-B935-C7E56317DA0F",
        CreatedOn: "2024-11-12T06:10:41.963Z",
        ModifiedBy: "86147310-F3FF-4DB6-B935-C7E56317DA0F",
        ModifiedOn: "2024-11-12T06:10:41.963Z",
        Status: "InProgress",
      },
    ]);
    callStoredProcedureMsSQL
      .mockResolvedValueOnce({
        recordsets: [
          [
            {
              error: JSON.stringify([
                { status: 422, message: "Throw custom error" },
              ]),
            },
          ],
        ],
        recordset: [
          {
            communicationId: "062906F3-747E-493A-A525-09D3BC28D862",
            title: "test",
            description: "test comm",
            status: "Not Started",
            channel: "Email",
            content: "Article",
            level01: null,
            level02: null,
            level03: null,
            persona: null,
            level04: "TestMikey",
            workstreams: null,
            startdate: "01/16/2025",
            enddate: "",
            priority: "No",
            location1: "Antartica",
            location2: "Antartica/Antartica",
            location3: "Antartica/Antartica/Antartica",
            changeImpacts: null,
            frequency: null,
            owner: null,
            approver: null,
            sender: "test",
            legalContact: null,
            internalOrExternal: null,
            languages: null,
            contentSources: null,
            engagementLevel: null,
          },
          {
            communicationId: "5C244E97-7E5D-423D-ADE9-8CB72839DE5C",
            title: "test2",
            description: "test2 comm",
            status: "In Progress",
            channel: "Email",
            content: "Video",
            level01: null,
            level02: null,
            level03: null,
            persona: null,
            level04: "TestMikey",
            workstreams: null,
            startdate: "01/07/2025",
            enddate: "01/07/2025",
            priority: "Yes",
            location1: "Antartica",
            location2: "Antartica/Antartica",
            location3: "Antartica/Antartica/Antartica",
            changeImpacts: null,
            frequency: null,
            owner: null,
            approver: null,
            sender: "test",
            legalContact: null,
            internalOrExternal: null,
            languages: null,
            contentSources: null,
            engagementLevel: null,
          },
        ],
        output: {},
        rowsAffected: [],
      })
      .mockResolvedValueOnce({
        recordsets: [
          [
            {
              WorkStreamName: "Logistics",
            },
          ],
          [
            {
              locationLevel1: "ABSëñéàäöüßjkYK123",
              locationsLevel2: "ABSëñéàäöüßjkYK123/Ëñéàäöfdvr435",
            },
            {
              locationLevel1: "Africa",
              locationsLevel2: "Africa/Nigeria",
            },
            {
              locationLevel1: "Antartica",
              locationsLevel2: "Antartica/Antartica",
            },
            {
              locationLevel1: "Asia",
              locationsLevel2:
                "Asia/China|Asia/India|Asia/Japan|Asia/Sample Location 3",
            },
            {
              locationLevel1: "Asia@",
              locationsLevel2: "Asia@/Asia@",
            },
            {
              locationLevel1: "AsiaNew",
              locationsLevel2: "AsiaNew/China",
            },
            {
              locationLevel1: "Aug 23 Loc 1",
              locationsLevel2: "Aug 23 Loc 1/Test Loc 2",
            },
            {
              locationLevel1: "Dfs neww",
              locationsLevel2: "Dfs neww/New level2",
            },
            {
              locationLevel1: "New Contineéà",
              locationsLevel2: "New Contineéà/New Contineéà",
            },
            {
              locationLevel1: "New lvl1",
              locationsLevel2: "New lvl1/New lvl2",
            },
            {
              locationLevel1: "North America",
              locationsLevel2:
                "North America/Canada|North America/Mexico|North America/USA",
            },
            {
              locationLevel1: "Sazmp1",
              locationsLevel2: "Sazmp1/Samp2",
            },
            {
              locationLevel1: "Test",
              locationsLevel2: "Test/Test",
            },
            {
              locationLevel1: "Test 2",
              locationsLevel2: "Test 2/Sample Location 2",
            },
            {
              locationLevel1: "Test 5 Update",
              locationsLevel2: "Test 5 Update/Test 5 Update",
            },
            {
              locationLevel1: "Test11",
              locationsLevel2: "Test11/Test22",
            },
            {
              locationLevel1: "TEST77",
              locationsLevel2: "TEST77/TEST88",
            },
          ],
          [
            {
              locationLevel2: "Antartica/Antartica",
              locationLevel3: "Antartica/Antartica/Antartica",
            },
            {
              locationLevel2: "Asia@/Asia@",
              locationLevel3: "Asia@/Asia@/Asia@",
            },
            {
              locationLevel2: "North America/Canada",
              locationLevel3: "North America/Canada/Ontario",
            },
            {
              locationLevel2: "Asia/China",
              locationLevel3: "Asia/China/Beijing|Asia/China/Shanghai",
            },
            {
              locationLevel2: "AsiaNew/China",
              locationLevel3: "AsiaNew/China/Mumbai",
            },
            {
              locationLevel2: "ABSëñéàäöüßjkYK123/Ëñéàäöfdvr435",
              locationLevel3:
                "ABSëñéàäöüßjkYK123/Ëñéàäöfdvr435/232132àäöüßjkYK1测试dfgvc",
            },
            {
              locationLevel2: "Asia/India",
              locationLevel3:
                "Asia/India/AP|Asia/India/Bengaluru|Asia/India/Chennai|Asia/India/Delhi|Asia/India/Mumbai",
            },
            {
              locationLevel2: "Asia/Japan",
              locationLevel3: "Asia/Japan/Japan",
            },
            {
              locationLevel2: "North America/Mexico",
              locationLevel3: "North America/Mexico/Mexico City",
            },
            {
              locationLevel2: "New Contineéà/New Contineéà",
              locationLevel3: "New Contineéà/New Contineéà/New Contineéà",
            },
            {
              locationLevel2: "Dfs neww/New level2",
              locationLevel3: "Dfs neww/New level2/New level2",
            },
            {
              locationLevel2: "New lvl1/New lvl2",
              locationLevel3: "New lvl1/New lvl2/New lvl3",
            },
            {
              locationLevel2: "Africa/Nigeria",
              locationLevel3: "Africa/Nigeria/Abuja",
            },
            {
              locationLevel2: "Sazmp1/Samp2",
              locationLevel3: "Sazmp1/Samp2/Samp3",
            },
            {
              locationLevel2: "Test 2/Sample Location 2",
              locationLevel3: "Test 2/Sample Location 2/Sample Location 3",
            },
            {
              locationLevel2: "Asia/Sample Location 3",
              locationLevel3: "Asia/Sample Location 3/Sample Location 3",
            },
            {
              locationLevel2: "Test/Test",
              locationLevel3: "Test/Test/Test",
            },
            {
              locationLevel2: "Test 5 Update/Test 5 Update",
              locationLevel3:
                "Test 5 Update/Test 5 Update/Test 5 Update|Test 5 Update/Test 5 Update/Test 5 Update Now|Test 5 Update/Test 5 Update/Test 5 Update, New",
            },
            {
              locationLevel2: "Aug 23 Loc 1/Test Loc 2",
              locationLevel3:
                "Aug 23 Loc 1/Test Loc 2/New Loc 3|Aug 23 Loc 1/Test Loc 2/New Loc 4",
            },
            {
              locationLevel2: "Test11/Test22",
              locationLevel3: "Test11/Test22/Test33",
            },
            {
              locationLevel2: "TEST77/TEST88",
              locationLevel3: "TEST77/TEST88/TEST99",
            },
            {
              locationLevel2: "North America/USA",
              locationLevel3:
                "North America/USA/Detroit|North America/USA/Michigan",
            },
          ],
          [
            {
              languages: "!~@#$%^&*()_+-=[]{}':|,.<>",
            },
            {
              languages: "▲∟├⌂♥╞",
            },
            {
              languages: "Albanian",
            },
            {
              languages: "Bangla",
            },
            {
              languages: "Chinese",
            },
            {
              languages: "Czech",
            },
            {
              languages: "Danish",
            },
            {
              languages: "Efar",
            },
            {
              languages: "ëñéàäöüßjkYK1测试123",
            },
            {
              languages: "English",
            },
            {
              languages: "Finnish",
            },
            {
              languages: "French",
            },
            {
              languages: "Georgian",
            },
            {
              languages: "German",
            },
            {
              languages: "Gin",
            },
            {
              languages: "Hawaiian",
            },
            {
              languages: "Kazak",
            },
            {
              languages: "Korean",
            },
            {
              languages: "Kpele",
            },
            {
              languages: "Lithuanian",
            },
            {
              languages: "Moldovan",
            },
            {
              languages: "Musi",
            },
            {
              languages: "Norwegian",
            },
            {
              languages: "Polish",
            },
            {
              languages: "Portuguese",
            },
            {
              languages: "Russian",
            },
            {
              languages: "Samoan",
            },
            {
              languages: "Slovak",
            },
            {
              languages: "Spanish",
            },
            {
              languages: "Swedish",
            },
            {
              languages: "Tajik",
            },
            {
              languages: "Test",
            },
            {
              languages: "test1119",
            },
            {
              languages: "test1119@%&%&@##@#@((((",
            },
            {
              languages: "test1119|",
            },
            {
              languages: "test1119|######|||||||||",
            },
            {
              languages: "test1119|######|||||||||>>>>******",
            },
            {
              languages: "test1119|######|||||||||>>>>>>>>>>>*************",
            },
            {
              languages: "test1119||",
            },
            {
              languages: "test22176",
            },
            {
              languages: "test22176|",
            },
            {
              languages: "test22176||||||||",
            },
            {
              languages: "xyz",
            },
            {
              languages: "Yoruba",
            },
            {
              languages: "Yue",
            },
            {
              languages: "Zulu",
            },
          ],
          [
            {
              level1: "Business Process Teams2",
              level2: "Finance Team",
            },
          ],
          [
            {
              level2: "Finance Team",
              level3: "Accounting",
            },
          ],
          [
            {
              level3: "Accounting",
              level4: "TestMikey",
            },
          ],
          [],
          [],
          [
            {
              channels: "Site Upload / Posting",
            },
            {
              channels: "Email",
            },
            {
              channels: "In-person Event",
            },
            {
              channels: "Virtual Event",
            },
          ],
          [
            {
              contentType: "FAQs / Job Aid",
            },
            {
              contentType: "Other",
            },
            {
              contentType: "Presentation",
            },
            {
              contentType: "Townhall",
            },
            {
              contentType: "Small Group Meeting",
            },
            {
              contentType: "Video",
            },
            {
              contentType: "1:1 Meeting",
            },
            {
              contentType: "Audio",
            },
            {
              contentType: "Article",
            },
            {
              contentType: "Newsletter",
            },
            {
              contentType: "Announcement",
            },
          ],
          [
            {
              projectDependencies: "test0805",
            },
            {
              projectDependencies: "asdasdsaadsadsad",
            },
            {
              projectDependencies: "Project Draft 1729151646939",
            },
            {
              projectDependencies: "Digital Assistant HCM",
            },
            {
              projectDependencies: "projectTest1722264922682.6172",
            },
            {
              projectDependencies: "sample 10232024",
            },
            {
              projectDependencies: "Project Draft 1717429278870",
            },
            {
              projectDependencies: "Project Draft 1729148652808",
            },
            {
              projectDependencies: "draft check",
            },
            {
              projectDependencies: "test tz",
            },
            {
              projectDependencies: "Astrology Porject Draft",
            },
            {
              projectDependencies: "New Project 7251",
            },
            {
              projectDependencies: "test1017",
            },
            {
              projectDependencies: "draft project",
            },
            {
              projectDependencies: "Project Draft 1726634189890",
            },
            {
              projectDependencies: "Error Test - Names",
            },
            {
              projectDependencies: "Project Draft 1726662124911",
            },
            {
              projectDependencies: "projectTest1722264931891.4084",
            },
            {
              projectDependencies: "Purple project 7",
            },
            {
              projectDependencies: "testdraft002",
            },
            {
              projectDependencies: "dd",
            },
            {
              projectDependencies: "Digital Assistant-HCM2",
            },
            {
              projectDependencies: "Test0809",
            },
            {
              projectDependencies: "sample prj12",
            },
            {
              projectDependencies: "title11",
            },
            {
              projectDependencies: "Testproject014",
            },
            {
              projectDependencies: "Name Test",
            },
            {
              projectDependencies: "jul 25 new proj",
            },
            {
              projectDependencies: "ddsdsdsdsd",
            },
            {
              projectDependencies: "axced",
            },
            {
              projectDependencies: "Test0809-2",
            },
            {
              projectDependencies: "testdrafttest02",
            },
            {
              projectDependencies: "Test Project 5-18",
            },
            {
              projectDependencies: "Purple project 4",
            },
            {
              projectDependencies: "testtz2",
            },
            {
              projectDependencies: "samp proj",
            },
            {
              projectDependencies: "test proj 2",
            },
            {
              projectDependencies: "Purple project 5",
            },
            {
              projectDependencies: "testdraft003",
            },
            {
              projectDependencies: "Test project 7.30",
            },
            {
              projectDependencies: "TryBannerSuccess",
            },
            {
              projectDependencies: "sdf",
            },
            {
              projectDependencies: "nknk",
            },
            {
              projectDependencies: "dsadas",
            },
            {
              projectDependencies: "anm910",
            },
            {
              projectDependencies: "test-date-picker-kirib",
            },
            {
              projectDependencies: "Project Draft 1734693958137",
            },
            {
              projectDependencies: "projectTest1722242390117.5886",
            },
            {
              projectDependencies: "Project Draft 1730278303741",
            },
            {
              projectDependencies: "TryingProject",
            },
            {
              projectDependencies: "add title test update",
            },
            {
              projectDependencies: "New PROJ",
            },
            {
              projectDependencies: "dadsada",
            },
            {
              projectDependencies: "TestMikeOracle",
            },
            {
              projectDependencies: "cfedc",
            },
            {
              projectDependencies: "Test drafts",
            },
            {
              projectDependencies:
                "dadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadaddadsadad",
            },
            {
              projectDependencies: "Purple Project",
            },
            {
              projectDependencies: "Project Draft 1717429100815",
            },
            {
              projectDependencies: "Testing0809",
            },
            {
              projectDependencies: "Horizon Sync",
            },
            {
              projectDependencies: "random",
            },
            {
              projectDependencies: "fe",
            },
            {
              projectDependencies: "June6 UNiqueProj",
            },
            {
              projectDependencies: "ddfvvvv",
            },
            {
              projectDependencies: "OracleTest",
            },
            {
              projectDependencies: "title5 hey",
            },
            {
              projectDependencies: "Project Draft 1726732087413",
            },
            {
              projectDependencies: "Purple project 3",
            },
            {
              projectDependencies: "test title 12",
            },
            {
              projectDependencies: "TestMay23",
            },
            {
              projectDependencies: "test-date-picker",
            },
            {
              projectDependencies: "anmdraft 918",
            },
            {
              projectDependencies: "testdrafttest02",
            },
            {
              projectDependencies: "title6",
            },
            {
              projectDependencies: "title5",
            },
            {
              projectDependencies: "sample project12",
            },
            {
              projectDependencies:
                "asd Various versions have evolved over the years, sometimes by accident, sometimes on purpose (injected humour and the like)",
            },
            {
              projectDependencies: "draftstatuscheck001",
            },
            {
              projectDependencies: "title8",
            },
            {
              projectDependencies: "Purple project 2",
            },
            {
              projectDependencies: "test24",
            },
            {
              projectDependencies: "Test Project 8.9 3.36",
            },
            {
              projectDependencies: "Will404Test",
            },
            {
              projectDependencies: "projectTest1722264908035.7866",
            },
            {
              projectDependencies: "thousands comms",
            },
            {
              projectDependencies: "title12",
            },
            {
              projectDependencies: "TT No Stakeholder Proj",
            },
            {
              projectDependencies: "test empty CI template",
            },
            {
              projectDependencies: "Test145",
            },
            {
              projectDependencies: "Project Draft 1729127690258",
            },
            {
              projectDependencies: "sdf 725 test",
            },
            {
              projectDependencies: "ProDateUTC",
            },
            {
              projectDependencies: "Quasar Quest Chars",
            },
            {
              projectDependencies: "new project 725",
            },
            {
              projectDependencies: "addprr",
            },
            {
              projectDependencies: "string",
            },
            {
              projectDependencies: "da",
            },
            {
              projectDependencies: "Purple project 6",
            },
            {
              projectDependencies: "Project Draft 1729151709208",
            },
            {
              projectDependencies: "gfdgfd gfg",
            },
            {
              projectDependencies: "proj comms futureDates",
            },
            {
              projectDependencies:
                "anm Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type speci",
            },
            {
              projectDependencies: "test",
            },
            {
              projectDependencies: "proj 1 comms pastDates",
            },
            {
              projectDependencies: "TryBannerSuccesssss",
            },
            {
              projectDependencies: "Test Project Reco",
            },
            {
              projectDependencies: "Project with limited data",
            },
            {
              projectDependencies: "projectTest1722242463260.8008",
            },
            {
              projectDependencies: "Project Draft 1729134732491",
            },
            {
              projectDependencies: "test10172024",
            },
            {
              projectDependencies: "Test23",
            },
            {
              projectDependencies: "title7",
            },
            {
              projectDependencies: "Project Saturn",
            },
            {
              projectDependencies: "title10",
            },
            {
              projectDependencies:
                "DaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffaDaraffa",
            },
            {
              projectDependencies: "testdraft0101001",
            },
            {
              projectDependencies: "ert",
            },
            {
              projectDependencies: "draftstatuscheck002",
            },
            {
              projectDependencies: "testmay231",
            },
            {
              projectDependencies: "Testproject14",
            },
            {
              projectDependencies: "Test Project 8.9 8.24",
            },
            {
              projectDependencies: "draft title 001",
            },
            {
              projectDependencies: "testBanner",
            },
            {
              projectDependencies: "testmay24",
            },
            {
              projectDependencies: "title14",
            },
            {
              projectDependencies: "draft save. 123",
            },
            {
              projectDependencies:
                "This project with an extra long title that should force the megamenu to display elipsis",
            },
            {
              projectDependencies: "projectTest1722242371349.039",
            },
            {
              projectDependencies: "dsadsadasda",
            },
            {
              projectDependencies: "TestStagingTokyov",
            },
            {
              projectDependencies: "Testing no project data",
            },
            {
              projectDependencies: "Will404Tes",
            },
            {
              projectDependencies:
                "Project Testing For Long Project Title Project Testing For Long Project Title Project Testing For Long Project Title Project Testing For Long Project Title",
            },
            {
              projectDependencies: "projectTest1722242448073.7698",
            },
            {
              projectDependencies: "nn",
            },
            {
              projectDependencies:
                "This project has a long text title This project has a long text title This project has a long text title This project has a long text title This project has a long text title This project has a long text title This project has a long text t",
            },
            {
              projectDependencies: "exec",
            },
            {
              projectDependencies: "TryBannerSuccess2",
            },
            {
              projectDependencies: "Test Draft19",
            },
            {
              projectDependencies: "frec",
            },
            {
              projectDependencies: "axc",
            },
          ],
          [
            {
              businessProcessLevel1: "ABC1",
              businessProcessLevel2: "ABC1/Supplier Management",
            },
            {
              businessProcessLevel1: "BPH_01_Test123",
              businessProcessLevel2: "BPH_01_Test123/BPH_01_Test123",
            },
            {
              businessProcessLevel1: "BPH1",
              businessProcessLevel2: "BPH1/bph1|BPH1/BPH2",
            },
            {
              businessProcessLevel1: "DEVtestBPHL1",
              businessProcessLevel2: "DEVtestBPHL1/DEVtestBPHL2",
            },
            {
              businessProcessLevel1: "Finance",
              businessProcessLevel2:
                "Finance/Budgeting|Finance/Budgetingtest|Finance/Finance",
            },
            {
              businessProcessLevel1: "HR",
              businessProcessLevel2: "HR/Recruitment",
            },
            {
              businessProcessLevel1: "Logistics",
              businessProcessLevel2: "Logistics/Inventory Management",
            },
            {
              businessProcessLevel1: "NewTest9988",
              businessProcessLevel2: "NewTest9988/NewTest9988",
            },
            {
              businessProcessLevel1: "NewTest9988AP",
              businessProcessLevel2: "NewTest9988AP/NewTest9988AP",
            },
            {
              businessProcessLevel1: "Procurement",
              businessProcessLevel2: "Procurement/Purchase Planning",
            },
            {
              businessProcessLevel1: "Supply Chain",
              businessProcessLevel2:
                "Supply Chain/DEvtestBPHL22|Supply Chain/Supplier Management",
            },
            {
              businessProcessLevel1: "test12",
              businessProcessLevel2: "test12/test12",
            },
            {
              businessProcessLevel1: "test123",
              businessProcessLevel2: "test123/tes123",
            },
            {
              businessProcessLevel1: "testbphpipe",
              businessProcessLevel2: "testbphpipe/testbphp1",
            },
            {
              businessProcessLevel1: "testbphpipe22",
              businessProcessLevel2: "testbphpipe22/testbphpipe22",
            },
          ],
          [
            {
              businessProcessLevel2: "BPH_01_Test123/BPH_01_Test123",
              businessProcessLevel3:
                "BPH_01_Test123/BPH_01_Test123/BPH_01_Test123",
            },
            {
              businessProcessLevel2: "BPH1/bph1",
              businessProcessLevel3: "BPH1/bph1/bph1",
            },
            {
              businessProcessLevel2: "BPH1/BPH2",
              businessProcessLevel3: "BPH1/BPH2/BPH3",
            },
            {
              businessProcessLevel2: "Finance/Budgeting",
              businessProcessLevel3:
                "Finance/Budgeting/Annual Budget|Finance/Budgeting/Budget Variances|Finance/Budgeting/testfinacelevel3",
            },
            {
              businessProcessLevel2: "Finance/Budgetingtest",
              businessProcessLevel3: "Finance/Budgetingtest/Budgetingtest",
            },
            {
              businessProcessLevel2: "DEVtestBPHL1/DEVtestBPHL2",
              businessProcessLevel3: "DEVtestBPHL1/DEVtestBPHL2/DEVtestBPHL3",
            },
            {
              businessProcessLevel2: "Supply Chain/DEvtestBPHL22",
              businessProcessLevel3: "Supply Chain/DEvtestBPHL22/DEvtestBPHL33",
            },
            {
              businessProcessLevel2: "Finance/Finance",
              businessProcessLevel3: "Finance/Finance/testfinacelevel1",
            },
            {
              businessProcessLevel2: "Logistics/Inventory Management",
              businessProcessLevel3:
                "Logistics/Inventory Management/Inventory Audits|Logistics/Inventory Management/Inventory Control Systems|Logistics/Inventory Management/Manage Stock Levels",
            },
            {
              businessProcessLevel2: "NewTest9988/NewTest9988",
              businessProcessLevel3: "NewTest9988/NewTest9988/NewTest9988",
            },
            {
              businessProcessLevel2: "NewTest9988AP/NewTest9988AP",
              businessProcessLevel3:
                "NewTest9988AP/NewTest9988AP/NewTest9988AP",
            },
            {
              businessProcessLevel2: "Procurement/Purchase Planning",
              businessProcessLevel3:
                "Procurement/Purchase Planning/Forecast Demand|Procurement/Purchase Planning/Procurement Budget|Procurement/Purchase Planning/Procurement Schedule",
            },
            {
              businessProcessLevel2: "HR/Recruitment",
              businessProcessLevel3:
                "HR/Recruitment/Job Openings|HR/Recruitment/Requirements|HR/Recruitment/Screen Applicants",
            },
            {
              businessProcessLevel2: "ABC1/Supplier Management",
              businessProcessLevel3:
                "ABC1/Supplier Management/Supplier Management",
            },
            {
              businessProcessLevel2: "Supply Chain/Supplier Management",
              businessProcessLevel3:
                "Supply Chain/Supplier Management/Contracts|Supply Chain/Supplier Management/Potential Suppliers|Supply Chain/Supplier Management/Supplier Performance",
            },
            {
              businessProcessLevel2: "test123/tes123",
              businessProcessLevel3: "test123/tes123/test1234",
            },
            {
              businessProcessLevel2: "test12/test12",
              businessProcessLevel3: "test12/test12/test12",
            },
            {
              businessProcessLevel2: "testbphpipe/testbphp1",
              businessProcessLevel3: "testbphpipe/testbphp1/testbphp3",
            },
            {
              businessProcessLevel2: "testbphpipe22/testbphpipe22",
              businessProcessLevel3:
                "testbphpipe22/testbphpipe22/testbphpipe22",
            },
          ],
          [
            {
              level04Location: "TestMikey",
              level04Location1: "Antartica",
              level04Locations2: "Antartica/Antartica",
              level04Locations3: "Antartica/Antartica/Antartica",
            },
          ],
          [
            {
              level4locationLevel2: "Antartica",
            },
          ],
          [
            {
              level4locationLevel3: "Antartica",
            },
          ],
          [
            {
              level04Name: "TestMikey",
            },
          ],
          [
            {
              level3List: "Accounting",
            },
            {
              level3List: "C1",
            },
            {
              level3List: "C10",
            },
            {
              level3List: "C2",
            },
            {
              level3List: "C4",
            },
            {
              level3List: "C5",
            },
            {
              level3List: "C9",
            },
            {
              level3List: "Change Management Office",
            },
            {
              level3List: "Chief Executive Officer Office",
            },
            {
              level3List: "Chief Financial Office",
            },
            {
              level3List: "Chief Information Office",
            },
            {
              level3List: "Chief Information Officee",
            },
            {
              level3List: "Chief Operations Office",
            },
            {
              level3List: "Chief Technology Office",
            },
            {
              level3List: "Database Administrators Office",
            },
            {
              level3List: "Finance Director office",
            },
            {
              level3List: "Finance Executive Office",
            },
            {
              level3List: "Financial Analysts pool",
            },
            {
              level3List: "Frontline Employees Board",
            },
            {
              level3List: "Helpdesk",
            },
            {
              level3List: "Hetest3",
            },
            {
              level3List: "HR Directors Office",
            },
            {
              level3List: "HR Managers Pool2",
            },
            {
              level3List: "HR3",
            },
            {
              level3List: "HR6",
            },
            {
              level3List: "IT Directors Office",
            },
            {
              level3List: "IT Executive Office",
            },
            {
              level3List: "Marketing Director Office",
            },
            {
              level3List: "Network Administrators office",
            },
            {
              level3List: "New Record33",
            },
            {
              level3List: "Operations Director Office",
            },
            {
              level3List: "Operations Managers Board",
            },
            {
              level3List: "PMO1",
            },
            {
              level3List: "PMO2",
            },
            {
              level3List: "PMO3",
            },
            {
              level3List: "PMO4",
            },
            {
              level3List: "PMO5",
            },
            {
              level3List: "PMO6",
            },
            {
              level3List: "PMO7",
            },
            {
              level3List: "Project Coordinator",
            },
            {
              level3List: "Project Manager Office",
            },
            {
              level3List: "Project Sponsor Office",
            },
            {
              level3List: "Quality Assurance Office",
            },
            {
              level3List: "Sales Directors Office",
            },
            {
              level3List: "Sales Office",
            },
            {
              level3List: "Security",
            },
            {
              level3List: "Steering Committee Chair Office",
            },
            {
              level3List: "System Administrators Office",
            },
            {
              level3List: "Trainers Office",
            },
            {
              level3List: "Training Office",
            },
          ],
        ],
        recordset: [
          {
            WorkStreamName: "Logistics",
          },
        ],
        output: {},
        rowsAffected: [
          1, 1, 1, 17, 22, 46, 1, 1, 1, 0, 0, 4, 11, 142, 15, 19, 1, 1, 1, 1,
          50,
        ],
      });

    sequelize.query.mockImplementation((query) => {
      const data = query.split(" ");
      if (data.includes("usp_getlevel04data")) {
        return [
          [
            {
              PersonaName: "Mittens",
              Level04UId: "ABF8E074-71F6-46F4-8CEB-00133F4734C3",
              InfluenceLevel: "3",
              score: "3.238095",
              EstimateNoOfEmployees: "[5002+]",
              Level04PersonaMapUId: "EE0C623C-281F-4004-B58D-12823EF18FFE",
            },
            {
              PersonaName: "Oven",
              Level04UId: "ABF8E074-71F6-46F4-8CEB-00133F4734C3",
              InfluenceLevel: "3",
              score: "3.238095",
              EstimateNoOfEmployees: "TBD",
              Level04PersonaMapUId: "EE0C623C-281F-4004-B58D-12823EF18FFE",
            },
            {
              PersonaName: "Dough",
              Level04UId: "6EEB7DD9-37C9-4F68-8369-0B2839098DBC",
              InfluenceLevel: "3",
              score: "3.238095",
              EstimateNoOfEmployees: "[5001+]",
              Level04PersonaMapUId: "5DA659E5-6F74-40E2-B574-8938B5AB331D",
            },
          ],
        ];
      } else if (data.includes("Field,LabelName")) {
        return [
          { Field: "Level01", LabelName: "Level 1" },
          { Field: "Level03", LabelName: "Level 3" },
          { Field: "Location2", LabelName: "Region" },
          { Field: "ProcessLevel3", LabelName: "Process Order3" },
          { Field: "Location1", LabelName: "Country" },
          { Field: "Level02", LabelName: "Level 2" },
          { Field: "Location3", LabelName: "Site" },
          { Field: "Level04", LabelName: "Level 4 (Stakeholder Group)" },
          { Field: "ProcessLevel2", LabelName: "Process Order2" },
          { Field: "ProcessLevel1", LabelName: "Process Order1" },
        ];
      } else {
        return [[]];
      }
    });

    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          '[{"communicationId":"8775095C-D497-4D27-BAED-0C4A8A6BEBD3","title":"AnnouncementR23dec56d","description":"Email from CALs.","status":"Not Started","channel":"Site Upload / Posting","content":"Video","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"11/11/2024","enddate":"11/12/2024","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Team","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"},{"communicationId":"47ECCF81-E140-45D8-86C6-26682D36C0A4","title":"AnnouncementR23dec5","description":"Email from CALs goals.","status":"Not Started","channel":"Site Upload / Posting","content":"Video","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"2024-09-20T03:00:00","enddate":"2024-09-20T03:00:00","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Time Zone","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"},{"communicationId":"7442D0E0-856A-4ED7-A552-48D2FACBBAD5","title":"SprintDemo","description":"Email from CALs outlining.","status":"Not Started","channel":"Site Upload / Posting","content":"Video|Audio","level04":"Operations - Leadership - Others","workstreams":null,"startdate":"2024-09-20T03:00:00","enddate":"2024-09-20T03:00:00","priority":"1","location1":"India","location2":"TamilNadu","location3":"Trichy","changeImpacts":"Difficulty Managing Differences","frequency":"Daily","owner":"Max Meyer","approver":"ABC","sender":"SV","legalContact":"0","internalOrExternal":"Both","languages":"English","contentSources":"source","engagementLevel":66,"projectId":"42DF01B7-56DC-49EF-8D11-0693174BAF08","projectName":"AI"}]'
        ),
    });

    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue(Buffer.from(dataValue)),
      sheet: jest.fn(() => ({
        range: jest.fn(() => ({
          value: jest.fn(() => {
            return "Mocked Cell Value";
          }),
        })),
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return "Mocked Cell Value";
          }),
        })),
        row: jest.fn(() => ({
          cell: jest.fn(() => ({
            value: jest.fn(() => {
              return "Mocked Cell Value";
            }),
          })),
        })),
      })),
    });

    let clientId = "91455f40-9b26-4705-a189-0218e6051730";
    let id = "91455f40-9b26-4705-a189-0218e6051730";
    let userInfoUId = "91455f40-9b26-4705-a189-0218e6051730";
    let projectName = "TestProject";
    await expect(
      templateExport({ clientId, id, userInfoUId, projectName }, mockContext)
    ).rejects.toThrow(CustomError);
  });

  it("Negative scenario2", async () => {
    mssqlDB.executeQuery.mockResolvedValueOnce([
      {
        ProjectUId: "84DCEA74-D6F0-4A28-868E-65399E5A2FE9",
        ProjectId: 535,
        Name: "TestMikePlanned",
        ProgramUId: "895D390A-0478-4529-A997-3104AA425848",
        ProjectDescription: "Test",
        ProjectSponsers: null,
        ChangeManagementLeads: "MikeyLeads",
        ProjectLocations: null,
        RestrictedAccess: null,
        EndDate: "2025-11-30T00:00:00.000Z",
        StartDate: "2024-11-12T00:00:00.000Z",
        RowStatusUId: "00100000-0000-0000-0000-000000000000",
        CorrelationUId: "00000000-0000-0000-0000-000000000000",
        CreatedBy: "86147310-F3FF-4DB6-B935-C7E56317DA0F",
        CreatedOn: "2024-11-12T06:10:41.963Z",
        ModifiedBy: "86147310-F3FF-4DB6-B935-C7E56317DA0F",
        ModifiedOn: "2024-11-12T06:10:41.963Z",
        Status: "InProgress",
      },
    ]);
    callStoredProcedureMsSQL
      .mockResolvedValueOnce({
        recordsets: [
          [{ error: JSON.stringify([{ status: 404, message: "Not Found" }]) }],
        ],
        recordset: [
          {
            communicationId: "062906F3-747E-493A-A525-09D3BC28D862",
            title: "test",
            description: "test comm",
            status: "Not Started",
            channel: "Email",
            content: "Article",
            level01: null,
            level02: null,
            level03: null,
            persona: null,
            level04: "TestMikey",
            workstreams: null,
            startdate: "01/16/2025",
            enddate: "",
            priority: "No",
            location1: "Antartica",
            location2: "Antartica/Antartica",
            location3: "Antartica/Antartica/Antartica",
            changeImpacts: null,
            frequency: null,
            owner: null,
            approver: null,
            sender: "test",
            legalContact: null,
            internalOrExternal: null,
            languages: null,
            contentSources: null,
            engagementLevel: null,
          },
          {
            communicationId: "5C244E97-7E5D-423D-ADE9-8CB72839DE5C",
            title: "test2",
            description: "test2 comm",
            status: "In Progress",
            channel: "Email",
            content: "Video",
            level01: null,
            level02: null,
            level03: null,
            persona: null,
            level04: "TestMikey",
            workstreams: null,
            startdate: "01/07/2025",
            enddate: "01/07/2025",
            priority: "Yes",
            location1: "Antartica",
            location2: "Antartica/Antartica",
            location3: "Antartica/Antartica/Antartica",
            changeImpacts: null,
            frequency: null,
            owner: null,
            approver: null,
            sender: "test",
            legalContact: null,
            internalOrExternal: null,
            languages: null,
            contentSources: null,
            engagementLevel: null,
          },
        ],
        output: {},
        rowsAffected: [],
      })
      .mockResolvedValueOnce({
        recordsets: [
          [
            {
              WorkStreamName: "Logistics",
            },
          ],
          [
            {
              locationLevel1: "ABSëñéàäöüßjkYK123",
              locationsLevel2: "ABSëñéàäöüßjkYK123/Ëñéàäöfdvr435",
            },
            {
              locationLevel1: "Africa",
              locationsLevel2: "Africa/Nigeria",
            },
            {
              locationLevel1: "Antartica",
              locationsLevel2: "Antartica/Antartica",
            },
            {
              locationLevel1: "Asia",
              locationsLevel2:
                "Asia/China|Asia/India|Asia/Japan|Asia/Sample Location 3",
            },
            {
              locationLevel1: "Asia@",
              locationsLevel2: "Asia@/Asia@",
            },
            {
              locationLevel1: "AsiaNew",
              locationsLevel2: "AsiaNew/China",
            },
            {
              locationLevel1: "Aug 23 Loc 1",
              locationsLevel2: "Aug 23 Loc 1/Test Loc 2",
            },
            {
              locationLevel1: "Dfs neww",
              locationsLevel2: "Dfs neww/New level2",
            },
            {
              locationLevel1: "New Contineéà",
              locationsLevel2: "New Contineéà/New Contineéà",
            },
            {
              locationLevel1: "New lvl1",
              locationsLevel2: "New lvl1/New lvl2",
            },
            {
              locationLevel1: "North America",
              locationsLevel2:
                "North America/Canada|North America/Mexico|North America/USA",
            },
            {
              locationLevel1: "Sazmp1",
              locationsLevel2: "Sazmp1/Samp2",
            },
            {
              locationLevel1: "Test",
              locationsLevel2: "Test/Test",
            },
            {
              locationLevel1: "Test 2",
              locationsLevel2: "Test 2/Sample Location 2",
            },
            {
              locationLevel1: "Test 5 Update",
              locationsLevel2: "Test 5 Update/Test 5 Update",
            },
            {
              locationLevel1: "Test11",
              locationsLevel2: "Test11/Test22",
            },
            {
              locationLevel1: "TEST77",
              locationsLevel2: "TEST77/TEST88",
            },
          ],
          [
            {
              locationLevel2: "Antartica/Antartica",
              locationLevel3: "Antartica/Antartica/Antartica",
            },
            {
              locationLevel2: "Asia@/Asia@",
              locationLevel3: "Asia@/Asia@/Asia@",
            },
            {
              locationLevel2: "North America/Canada",
              locationLevel3: "North America/Canada/Ontario",
            },
            {
              locationLevel2: "Asia/China",
              locationLevel3: "Asia/China/Beijing|Asia/China/Shanghai",
            },
            {
              locationLevel2: "AsiaNew/China",
              locationLevel3: "AsiaNew/China/Mumbai",
            },
            {
              locationLevel2: "ABSëñéàäöüßjkYK123/Ëñéàäöfdvr435",
              locationLevel3:
                "ABSëñéàäöüßjkYK123/Ëñéàäöfdvr435/232132àäöüßjkYK1测试dfgvc",
            },
            {
              locationLevel2: "Asia/India",
              locationLevel3:
                "Asia/India/AP|Asia/India/Bengaluru|Asia/India/Chennai|Asia/India/Delhi|Asia/India/Mumbai",
            },
            {
              locationLevel2: "Asia/Japan",
              locationLevel3: "Asia/Japan/Japan",
            },
            {
              locationLevel2: "North America/Mexico",
              locationLevel3: "North America/Mexico/Mexico City",
            },
            {
              locationLevel2: "New Contineéà/New Contineéà",
              locationLevel3: "New Contineéà/New Contineéà/New Contineéà",
            },
            {
              locationLevel2: "Dfs neww/New level2",
              locationLevel3: "Dfs neww/New level2/New level2",
            },
            {
              locationLevel2: "New lvl1/New lvl2",
              locationLevel3: "New lvl1/New lvl2/New lvl3",
            },
            {
              locationLevel2: "Africa/Nigeria",
              locationLevel3: "Africa/Nigeria/Abuja",
            },
            {
              locationLevel2: "Sazmp1/Samp2",
              locationLevel3: "Sazmp1/Samp2/Samp3",
            },
            {
              locationLevel2: "Test 2/Sample Location 2",
              locationLevel3: "Test 2/Sample Location 2/Sample Location 3",
            },
            {
              locationLevel2: "Asia/Sample Location 3",
              locationLevel3: "Asia/Sample Location 3/Sample Location 3",
            },
            {
              locationLevel2: "Test/Test",
              locationLevel3: "Test/Test/Test",
            },
            {
              locationLevel2: "Test 5 Update/Test 5 Update",
              locationLevel3:
                "Test 5 Update/Test 5 Update/Test 5 Update|Test 5 Update/Test 5 Update/Test 5 Update Now|Test 5 Update/Test 5 Update/Test 5 Update, New",
            },
            {
              locationLevel2: "Aug 23 Loc 1/Test Loc 2",
              locationLevel3:
                "Aug 23 Loc 1/Test Loc 2/New Loc 3|Aug 23 Loc 1/Test Loc 2/New Loc 4",
            },
            {
              locationLevel2: "Test11/Test22",
              locationLevel3: "Test11/Test22/Test33",
            },
            {
              locationLevel2: "TEST77/TEST88",
              locationLevel3: "TEST77/TEST88/TEST99",
            },
            {
              locationLevel2: "North America/USA",
              locationLevel3:
                "North America/USA/Detroit|North America/USA/Michigan",
            },
          ],
          [
            {
              languages: "!~@#$%^&*()_+-=[]{}':|,.<>",
            },
            {
              languages: "▲∟├⌂♥╞",
            },
            {
              languages: "Albanian",
            },
            {
              languages: "Bangla",
            },
            {
              languages: "Chinese",
            },
            {
              languages: "Czech",
            },
            {
              languages: "Danish",
            },
            {
              languages: "Efar",
            },
            {
              languages: "ëñéàäöüßjkYK1测试123",
            },
            {
              languages: "English",
            },
            {
              languages: "Finnish",
            },
            {
              languages: "French",
            },
            {
              languages: "Georgian",
            },
            {
              languages: "German",
            },
            {
              languages: "Gin",
            },
            {
              languages: "Hawaiian",
            },
            {
              languages: "Kazak",
            },
            {
              languages: "Korean",
            },
            {
              languages: "Kpele",
            },
            {
              languages: "Lithuanian",
            },
            {
              languages: "Moldovan",
            },
            {
              languages: "Musi",
            },
            {
              languages: "Norwegian",
            },
            {
              languages: "Polish",
            },
            {
              languages: "Portuguese",
            },
            {
              languages: "Russian",
            },
            {
              languages: "Samoan",
            },
            {
              languages: "Slovak",
            },
            {
              languages: "Spanish",
            },
            {
              languages: "Swedish",
            },
            {
              languages: "Tajik",
            },
            {
              languages: "Test",
            },
            {
              languages: "test1119",
            },
            {
              languages: "test1119@%&%&@##@#@((((",
            },
            {
              languages: "test1119|",
            },
            {
              languages: "test1119|######|||||||||",
            },
            {
              languages: "test1119|######|||||||||>>>>******",
            },
            {
              languages: "test1119|######|||||||||>>>>>>>>>>>*************",
            },
            {
              languages: "test1119||",
            },
            {
              languages: "test22176",
            },
            {
              languages: "test22176|",
            },
            {
              languages: "test22176||||||||",
            },
            {
              languages: "xyz",
            },
            {
              languages: "Yoruba",
            },
            {
              languages: "Yue",
            },
            {
              languages: "Zulu",
            },
          ],
          [
            {
              level1: "Business Process Teams2",
              level2: "Finance Team",
            },
          ],
          [
            {
              level2: "Finance Team",
              level3: "Accounting",
            },
          ],
          [
            {
              level3: "Accounting",
              level4: "TestMikey",
            },
          ],
          [],
          [],
          [
            {
              channels: "Site Upload / Posting",
            },
            {
              channels: "Email",
            },
            {
              channels: "In-person Event",
            },
            {
              channels: "Virtual Event",
            },
          ],
          [
            {
              contentType: "FAQs / Job Aid",
            },
            {
              contentType: "Other",
            },
            {
              contentType: "Presentation",
            },
            {
              contentType: "Townhall",
            },
            {
              contentType: "Small Group Meeting",
            },
            {
              contentType: "Video",
            },
            {
              contentType: "1:1 Meeting",
            },
            {
              contentType: "Audio",
            },
            {
              contentType: "Article",
            },
            {
              contentType: "Newsletter",
            },
            {
              contentType: "Announcement",
            },
          ],
          [
            {
              projectDependencies: "test0805",
            },
          ],
          [
            {
              businessProcessLevel1: "ABC1",
              businessProcessLevel2: "ABC1/Supplier Management",
            },

            {
              businessProcessLevel1: "testbphpipe22",
              businessProcessLevel2: "testbphpipe22/testbphpipe22",
            },
          ],
          [
            {
              businessProcessLevel2: "BPH_01_Test123/BPH_01_Test123",
              businessProcessLevel3:
                "BPH_01_Test123/BPH_01_Test123/BPH_01_Test123",
            },
            {
              businessProcessLevel2: "BPH1/bph1",
              businessProcessLevel3: "BPH1/bph1/bph1",
            },
            {
              businessProcessLevel2: "BPH1/BPH2",
              businessProcessLevel3: "BPH1/BPH2/BPH3",
            },
            {
              businessProcessLevel2: "Finance/Budgeting",
              businessProcessLevel3:
                "Finance/Budgeting/Annual Budget|Finance/Budgeting/Budget Variances|Finance/Budgeting/testfinacelevel3",
            },
            {
              businessProcessLevel2: "Finance/Budgetingtest",
              businessProcessLevel3: "Finance/Budgetingtest/Budgetingtest",
            },
            {
              businessProcessLevel2: "DEVtestBPHL1/DEVtestBPHL2",
              businessProcessLevel3: "DEVtestBPHL1/DEVtestBPHL2/DEVtestBPHL3",
            },
            {
              businessProcessLevel2: "Supply Chain/DEvtestBPHL22",
              businessProcessLevel3: "Supply Chain/DEvtestBPHL22/DEvtestBPHL33",
            },
            {
              businessProcessLevel2: "Finance/Finance",
              businessProcessLevel3: "Finance/Finance/testfinacelevel1",
            },
            {
              businessProcessLevel2: "Logistics/Inventory Management",
              businessProcessLevel3:
                "Logistics/Inventory Management/Inventory Audits|Logistics/Inventory Management/Inventory Control Systems|Logistics/Inventory Management/Manage Stock Levels",
            },
            {
              businessProcessLevel2: "NewTest9988/NewTest9988",
              businessProcessLevel3: "NewTest9988/NewTest9988/NewTest9988",
            },
            {
              businessProcessLevel2: "NewTest9988AP/NewTest9988AP",
              businessProcessLevel3:
                "NewTest9988AP/NewTest9988AP/NewTest9988AP",
            },
            {
              businessProcessLevel2: "Procurement/Purchase Planning",
              businessProcessLevel3:
                "Procurement/Purchase Planning/Forecast Demand|Procurement/Purchase Planning/Procurement Budget|Procurement/Purchase Planning/Procurement Schedule",
            },
            {
              businessProcessLevel2: "HR/Recruitment",
              businessProcessLevel3:
                "HR/Recruitment/Job Openings|HR/Recruitment/Requirements|HR/Recruitment/Screen Applicants",
            },
            {
              businessProcessLevel2: "ABC1/Supplier Management",
              businessProcessLevel3:
                "ABC1/Supplier Management/Supplier Management",
            },
            {
              businessProcessLevel2: "Supply Chain/Supplier Management",
              businessProcessLevel3:
                "Supply Chain/Supplier Management/Contracts|Supply Chain/Supplier Management/Potential Suppliers|Supply Chain/Supplier Management/Supplier Performance",
            },
            {
              businessProcessLevel2: "test123/tes123",
              businessProcessLevel3: "test123/tes123/test1234",
            },
            {
              businessProcessLevel2: "test12/test12",
              businessProcessLevel3: "test12/test12/test12",
            },
            {
              businessProcessLevel2: "testbphpipe/testbphp1",
              businessProcessLevel3: "testbphpipe/testbphp1/testbphp3",
            },
            {
              businessProcessLevel2: "testbphpipe22/testbphpipe22",
              businessProcessLevel3:
                "testbphpipe22/testbphpipe22/testbphpipe22",
            },
          ],
          [
            {
              level04Location: "TestMikey",
              level04Location1: "Antartica",
              level04Locations2: "Antartica/Antartica",
              level04Locations3: "Antartica/Antartica/Antartica",
            },
          ],
          [
            {
              level4locationLevel2: "Antartica",
            },
          ],
          [
            {
              level4locationLevel3: "Antartica",
            },
          ],
          [
            {
              level04Name: "TestMikey",
            },
          ],
          [
            {
              level3List: "Accounting",
            },
            {
              level3List: "C1",
            },
            {
              level3List: "C10",
            },
            {
              level3List: "C2",
            },
            {
              level3List: "C4",
            },
            {
              level3List: "C5",
            },
            {
              level3List: "C9",
            },
            {
              level3List: "Change Management Office",
            },
            {
              level3List: "Chief Executive Officer Office",
            },
            {
              level3List: "Chief Financial Office",
            },
            {
              level3List: "Chief Information Office",
            },
            {
              level3List: "Chief Information Officee",
            },
            {
              level3List: "Chief Operations Office",
            },
            {
              level3List: "Chief Technology Office",
            },
            {
              level3List: "Database Administrators Office",
            },
            {
              level3List: "Finance Director office",
            },
            {
              level3List: "Finance Executive Office",
            },
            {
              level3List: "Financial Analysts pool",
            },
            {
              level3List: "Frontline Employees Board",
            },
            {
              level3List: "Helpdesk",
            },
            {
              level3List: "Hetest3",
            },
            {
              level3List: "HR Directors Office",
            },
            {
              level3List: "HR Managers Pool2",
            },
            {
              level3List: "HR3",
            },
            {
              level3List: "HR6",
            },
            {
              level3List: "IT Directors Office",
            },
            {
              level3List: "IT Executive Office",
            },
            {
              level3List: "Marketing Director Office",
            },
            {
              level3List: "Network Administrators office",
            },
            {
              level3List: "New Record33",
            },
            {
              level3List: "Operations Director Office",
            },
            {
              level3List: "Operations Managers Board",
            },
            {
              level3List: "PMO1",
            },
            {
              level3List: "PMO2",
            },
            {
              level3List: "PMO3",
            },
            {
              level3List: "PMO4",
            },
            {
              level3List: "PMO5",
            },
            {
              level3List: "PMO6",
            },
            {
              level3List: "PMO7",
            },
            {
              level3List: "Project Coordinator",
            },
            {
              level3List: "Project Manager Office",
            },
            {
              level3List: "Project Sponsor Office",
            },
            {
              level3List: "Quality Assurance Office",
            },
            {
              level3List: "Sales Directors Office",
            },
            {
              level3List: "Sales Office",
            },
            {
              level3List: "Security",
            },
            {
              level3List: "Steering Committee Chair Office",
            },
            {
              level3List: "System Administrators Office",
            },
            {
              level3List: "Trainers Office",
            },
            {
              level3List: "Training Office",
            },
          ],
        ],
        recordset: [
          {
            WorkStreamName: "Logistics",
          },
        ],
        output: {},
        rowsAffected: [
          1, 1, 1, 17, 22, 46, 1, 1, 1, 0, 0, 4, 11, 142, 15, 19, 1, 1, 1, 1,
          50,
        ],
      });
    sequelize.query.mockImplementation((query) => {
      const data = query.split(" ");
      if (data.includes("usp_getlevel04data")) {
        return [
          [
            {
              PersonaName: "Mittens",
              Level04UId: "ABF8E074-71F6-46F4-8CEB-00133F4734C3",
              InfluenceLevel: "3",
              score: "3.238095",
              EstimateNoOfEmployees: "[5002+]",
              Level04PersonaMapUId: "EE0C623C-281F-4004-B58D-12823EF18FFE",
            },
            {
              PersonaName: "Oven",
              Level04UId: "ABF8E074-71F6-46F4-8CEB-00133F4734C3",
              InfluenceLevel: "3",
              score: "3.238095",
              EstimateNoOfEmployees: "TBD",
              Level04PersonaMapUId: "EE0C623C-281F-4004-B58D-12823EF18FFE",
            },
            {
              PersonaName: "Dough",
              Level04UId: "6EEB7DD9-37C9-4F68-8369-0B2839098DBC",
              InfluenceLevel: "3",
              score: "3.238095",
              EstimateNoOfEmployees: "[5001+]",
              Level04PersonaMapUId: "5DA659E5-6F74-40E2-B574-8938B5AB331D",
            },
          ],
        ];
      } else if (data.includes("Field,LabelName")) {
        return [
          { Field: "Level01", LabelName: "Level 1" },
          { Field: "Level03", LabelName: "Level 3" },
          { Field: "Location2", LabelName: "Region" },
          { Field: "ProcessLevel3", LabelName: "Process Order3" },
          { Field: "Location1", LabelName: "Country" },
          { Field: "Level02", LabelName: "Level 2" },
          { Field: "Location3", LabelName: "Site" },
          { Field: "Level04", LabelName: "Level 4 (Stakeholder Group)" },
          { Field: "ProcessLevel2", LabelName: "Process Order2" },
          { Field: "ProcessLevel1", LabelName: "Process Order1" },
        ];
      } else if (
        data.includes("[dbo].[usp_gettemplatemasterdata]") ||
        data.includes("[dbo].[usp_gettemplatemasterdata_v1]")
      ) {
        return [
          [
            { WorkStreamName: "WS" },
            { locationLevel1: "Asia" },
            { locationLevel2: "India" },
            { locationLevel3: "Delhi" },
            { locationsLevel2: "India;China" },
            { persona: "AD" },
            { projectDependencies: "NA" },
            { channels: "Video" },
            { contentType: "Audio" },
            { changeImpacts: "CI1" },
            { businessProcessLevel1: "BD" },
            { businessProcessLevel2: "FG" },
            { level1: "ACC" },
            { level2: "CS" },
            { languages: "English" },
            { level04Location1: "Asia" },
            { level3List: "BH" },
            { level4locationLevel2: "India" },
            { level4locationLevel3: "Delhi" },
          ],
        ];
      } else {
        return [[{ communication: null }]];
      }
    });
    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      downloadToBuffer: jest.fn().mockResolvedValue("[{}]"),
    });

    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue(Buffer.from(dataValue)),
      sheet: jest.fn(() => ({
        range: jest.fn(() => ({
          value: jest.fn(() => {
            return "Mocked Cell Value";
          }),
        })),
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return "Mocked Cell Value";
          }),
        })),
        row: jest.fn(() => ({
          cell: jest.fn(() => ({
            value: jest.fn(() => {
              return "Mocked Cell Value";
            }),
          })),
        })),
      })),
    });

    let clientId = "91455f40-9b26-4705-a189-0218e6051730";
    let id = "91455f40-9b26-4705-a189-0218e6051730";
    let userInfoUId = "91455f40-9b26-4705-a189-0218e6051730";
    let projectName = "TestProject";
    await expect(
      templateExport({ clientId, id, userInfoUId, projectName }, mockContext)
    ).rejects.toThrow(CustomError);
  });
});

describe("templateExportV2", () => {
  const input = {
    clientId: "client-123",
    id: "project-123",
    userInfoUid: "user-abc",
    projectName: "AwesomeProject",
    programName: "EpicProgram",
  };

  const context = { clientUId: "client-123" };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return cached fileBuffer if Redis has it", async () => {
    redis.get.mockResolvedValue(Buffer.from("cached-template"));

    const result = await templateExportV2(input, context);

    expect(redis.get).toHaveBeenCalled();
    expect(result.fileBuffer).toBeInstanceOf(Buffer);
    expect(result.fileName).toMatch(/\.xlsm$/);
  });

  it("should fetch data and generate template if Redis misses", async () => {
    redis.get.mockResolvedValue(null);
    mssqlDB.executeQuery.mockResolvedValueOnce([{}]); // project exists
    mssqlDB.getRequest.mockResolvedValue({});
    callStoredProcedureMsSQL.mockResolvedValue({
      recordsets: [
        [{ communicationId: "cid1", title: "Test Comms" }],
        [
          {
            CommunicationUID: "cid1",
            stakeholders: [{ lowestlocation: "Asia", name: "John" }],
          },
        ],
      ],
    });

    getClientLabels.mockResolvedValue({
      Level01: "Label 1",
      Level02: "Label 2",
      Level03: "Label 3",
      Level04: "Label 4",
      Location1: "Country",
    });

    mssqlDB.executeQuery.mockResolvedValueOnce([{ LowestLocation: 1 }]);

    getBlockBlobClient.mockReturnValue({
      getContainerClient: () => ({
        getBlockBlobClient: () => ({
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(Buffer.from("template")),
        }),
      }),
    });

    const result = await templateExportV2(input, context);

    expect(redis.get).toHaveBeenCalled();
    expect(callStoredProcedureMsSQL).toHaveBeenCalled();
    expect(getClientLabels).toHaveBeenCalled();
    expect(getBlockBlobClient).toHaveBeenCalled();
    expect(redis.set).toHaveBeenCalled();
    expect(result.fileBuffer).toBeInstanceOf(Buffer);
    expect(result.fileName).toMatch(/\.xlsm$/);
  });

  it("should apply correct label mapping for LowestLocation = 2", async () => {
    redis.get.mockResolvedValue(null);
    mssqlDB.executeQuery.mockResolvedValueOnce([{}]); // project exists
    mssqlDB.getRequest.mockResolvedValue({});
    callStoredProcedureMsSQL.mockResolvedValue({
      recordsets: [
        [{ communicationId: "cid1", title: "Test Comms" }],
        [
          {
            CommunicationUID: "cid1",
            stakeholders: [{ lowestlocation: "India", name: "Jane" }],
          },
        ],
      ],
    });

    getClientLabels.mockResolvedValue({
      Level01: "L1",
      Level02: "L2",
      Level03: "L3",
      Level04: "L4",
      Location2: "Region",
    });

    mssqlDB.executeQuery.mockResolvedValueOnce([{ LowestLocation: 2 }]);

    getBlockBlobClient.mockReturnValue({
      getContainerClient: () => ({
        getBlockBlobClient: () => ({
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(Buffer.from("template")),
        }),
      }),
    });

    const result = await templateExportV2(input, context);

    expect(result.fileBuffer).toBeInstanceOf(Buffer);
    expect(result.fileName).toContain(".xlsm");
  });

  it("should throw error if stored procedure fails with 404", async () => {
    redis.get.mockResolvedValue(null);
    mssqlDB.executeQuery.mockResolvedValueOnce([{}]); // project
    mssqlDB.getRequest.mockResolvedValue({});
    callStoredProcedureMsSQL.mockResolvedValue({
      recordsets: [
        [{ error: JSON.stringify([{ status: 404, message: "Not Found" }]) }],
      ],
    });

    await expect(templateExportV2(input, context)).rejects.toThrow(
      "Id does not exist in DB"
    );
  });

  it("should handle transformDatesRecord being null or empty safely", async () => {
    redis.get.mockResolvedValue(null);
    mssqlDB.executeQuery.mockResolvedValueOnce([{}]);
    mssqlDB.getRequest.mockResolvedValue({});
    callStoredProcedureMsSQL.mockResolvedValue({
      recordsets: [[], []],
    });

    getClientLabels.mockResolvedValue({});
    mssqlDB.executeQuery.mockResolvedValueOnce([{ LowestLocation: 1 }]);

    getBlockBlobClient.mockReturnValue({
      getContainerClient: () => ({
        getBlockBlobClient: () => ({
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(Buffer.from("template")),
        }),
      }),
    });

    const result = await templateExportV2(input, context);

    expect(result.fileBuffer).toBeInstanceOf(Buffer);
    expect(redis.set).toHaveBeenCalled();
  });
});
