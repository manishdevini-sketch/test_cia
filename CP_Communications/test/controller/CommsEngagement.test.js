const {API_ROLES , callStoredProcedureMsSQL} = require('@cp/common');
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");
const constant = require('../../config/constant');

jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    define: jest.fn(),
    QueryTypes: {
      RAW: "raw",
    },
  };
});

jest.mock('../../config/mssqldatabase', () => ({
  getRequest: jest.fn().mockReturnValue({
    request: jest.fn().mockReturnThis(),
    input: jest.fn().mockReturnThis(),
    query: jest.fn().mockResolvedValueOnce({
      recordset: [{ success: true }]
    })
  })
}));

jest.mock('@cp/common', () => {
  const originalModule = jest.requireActual("@cp/common");
  return {
    ...originalModule,
    callStoredProcedureMsSQL: jest.fn(),
  };
})

const mssqlDB = require("../../config/mssqldatabase");

const {
  checkforvalidProgramProject,
  CommunicationProjectId,
  GetCommunicationAndEngagement,
  getCommunicationAndEngagementV2,
  getAllChannelAndContent,
  getCommunicationYears
} = require("../../controller/CommunicationsController");


const mockContext = {
  roles: [
      API_ROLES.EnterpriseAdminEditor
  ],
  userInfoUId: 'myUserId',
}

describe("GetCommunicationAndEngagement", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario 1", async () => {
    sequelize.query.mockResolvedValue([
      [
        {
          id: "229C5937-9679-4AA2-B803-0021DACD9305",
          title: "SP Test 2024_Updated1",
          description: "Description Test1",
          status: "In Progress",
          channel: "In-person Event",
          content: "Audio,Video",
          owner: "Test1",
          startdate: "2023-11-11",
          enddate: "2023-12-12",
          frequency: "Daily",
          stakeholderGroups:
            '[{"name":"EU LC","id":"9F918B27-BAA2-45D6-A5CB-06E063ACE1C8"}]',
          changeImpacts:
            '[{"id": "BADB7F1E-B7D0-4136-BB9D-0495D5E2BBA1","name": "Corporate Affordability Model"},{"id": "524DE04D-11B8-48DD-9BB2-09FC37D28E87","name": "Difficulty Managing Team Time Zone Differences"},{"id": "C45552E5-C8F6-492F-BC9C-15B38B5ED301","name": "Role Relocation/Elimination and Ways of Working - V&A"}]',
          priority: "Yes",
          approver: "Project & Program Manager",
          sender: "Neenia Barlatt-Higgins",
          locations: '',
          Workstreams:
            '[{"id": "60CDDE51-0720-484E-A901-5AB27D1B3FAC", "name": "Operations1"}]',
          internalorexternal: "null",
          legalcontact: "null",
          Languages:
            '[{"id": "F6492DB8-A346-414C-B5CC-8A09F517C76A", "name": "Spanish"}]',
          contentSources: "null",
          engagementLevel: "null",
        },
      ],
    ]);
    let expectedResult = {
      approver: "Project & Program Manager",
      changeImpacts: [
        {
          id: "BADB7F1E-B7D0-4136-BB9D-0495D5E2BBA1",
          name: "Corporate Affordability Model",
        },
        {
          id: "524DE04D-11B8-48DD-9BB2-09FC37D28E87",
          name: "Difficulty Managing Team Time Zone Differences",
        },
        {
          id: "C45552E5-C8F6-492F-BC9C-15B38B5ED301",
          name: "Role Relocation/Elimination and Ways of Working - V&A",
        },
      ],
      channel: "In-person Event",
      content: "Audio,Video",
      contentSources: "null",
      description: "Description Test1",
      endDate: "2023-12-12",
      engagementLevel: "null",
      frequency: "Daily",
      id: "229C5937-9679-4AA2-B803-0021DACD9305",
      internalExternal: "null",
      languages: [
        { id: "F6492DB8-A346-414C-B5CC-8A09F517C76A", name: "Spanish" },
      ],
      legalContact: "null",
      locations: [],
      owner: ["Test1"],
      priority: "Yes",
      sender: "Neenia Barlatt-Higgins",
      stakeholderGroups: [
        { id: "9F918B27-BAA2-45D6-A5CB-06E063ACE1C8", name: "EU LC" },
      ],
      startDate: "2023-11-11",
      status: "In Progress",
      title: "SP Test 2024_Updated1",
      workstreams: [
        { id: "60CDDE51-0720-484E-A901-5AB27D1B3FAC", name: "Operations1" },
      ],
    };
    const result = await GetCommunicationAndEngagement(
      mockContext,
      "C1DEA6F6-9C60-48B4-8E89-B9DEA489A128",
      "EVENT-9C60-48B4-8E89-B9DEA489A128",
      "PROJECT"
    );
    expect(result).toEqual(expectedResult);
  });

  it("success scenario 2", async () => {
    sequelize.query.mockResolvedValue([{}]);
    const result = await GetCommunicationAndEngagement(
      mockContext,
      "C1DEA6F6-9C60-48B4-8E89-B9DEA489A128",
      "EVENT-9C60-48B4-8E89-B9DEA489A128",
      "PROJECT"
    );
    expect(result).toEqual("No records available!!");
  });

  it("success scenario with no data", async () => {
    sequelize.query.mockResolvedValue([
      {
        id: "",
        title: "SP Test 2024_Updated1",
        description: "Description Test1",
        status: "In Progress",
        channel: "In-person Event",
        content: "Audio,Video",
        owner: "Test1",
        startdate: "2023-11-11",
        enddate: "2023-12-12",
        frequency: "Daily",
        stakeholderGroups: [
          { id: "9F918B27-BAA2-45D6-A5CB-06E063ACE1C8", name: "EU LC" },
        ],
        priority: "Yes",
        approver: "Project & Program Manager",
        sender: "Neenia Barlatt-Higgins",
      },
    ]);
    const result = await GetCommunicationAndEngagement(
      mockContext,
      "C1DEA6F6-9C60-48B4-8E89-B9DEA489A128",
      "EVENT-9C60-48B4-8E89-B9DEA489A128",
      "PROJECT"
    );
    expect(result).toEqual("No records available!!");
  });

  it("failure scenario", async () => {
    sequelize.query.mockRejectedValue(new Error());
    await expect(
      GetCommunicationAndEngagement(
        mockContext,
        "C1DEA6F6-9C60-48B4-8E89-B9DEA489A128",
        "EVENT-9C60-48B4-8E89-B9DEA489A128",
        "PROJECT"
      )
    ).rejects.toThrow(Error);
  });
});

describe("getCommunicationAndEngagementV2", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario 1", async () => {
    callStoredProcedureMsSQL.mockResolvedValue({
      recordsets :[ [
        {
          id: '9B2208CD-D748-45DD-8C1D-348410ED4185',
          name: 'US30321co|m|m2',
          description: 'test',
          status: 'Not Started',
          channel: 'Site Upload / Posting',
          content: 'Video,Audio',
          owner: '',
          startDate: '2025-01-24T00:00:00.000Z',
          endDate: null,
          frequency: '',
          level04: '[{"id":"0CF0342C-9FAF-4DE6-983F-10FE054A4C63","name":"test 3.0 11122027"}]',
          changeImpacts: null,
          priority: 'Yes',
          approver: '',
          sender: 'test',
          locations: '[{"id":"977DFA28-975C-4F81-8AF6-21ECB9C4F72C","name":"Asia"}]',
          workstreams: null,
          internalorexternal: '',
          legalcontact: '',
          languages: null,
          contentSources: '',
          engagementLevel: null
        },
      ]]},
    );
    let expectedResult = {
      "id": "9B2208CD-D748-45DD-8C1D-348410ED4185",
      "name": "US30321co|m|m2",
      "description": "test",
      "status": "Not Started",
      "channel": "Site Upload / Posting",
      "content": "Video,Audio",
      "owner": [
          ""
      ],
      "startDate": "2025-01-24T00:00:00.000Z",
      "endDate": null,
      "frequency": null,
      "level04": [
          {
              "id": "0CF0342C-9FAF-4DE6-983F-10FE054A4C63",
              "name": "test 3.0 11122027"
          }
      ],
      "changeImpacts": [],
      "priority": "Yes",
      "approver": null,
      "sender": "test",
      "locations": [          
          {
              "id": "977DFA28-975C-4F81-8AF6-21ECB9C4F72C",
              "name": "Asia"
          }
      ],
      "workstreams": [],
      "internalOrExternal": null,
      "legalContact": null,
      "languages": [],
      "contentSources": null,
      "engagementLevel": null
    };
    const result = await getCommunicationAndEngagementV2(
      mockContext,
      "47A3CA57-5E5F-485B-A8A7-2BA76FEC0230",
      "9B2208CD-D748-45DD-8C1D-348410ED4185",
      "PROJECT"
    );
    expect(result).toEqual(expectedResult);
  });

  it("success scenario 2", async () => {
    callStoredProcedureMsSQL.mockResolvedValue({recordsets :[[]]});
    const result = await getCommunicationAndEngagementV2(
      mockContext,
      "C1DEA6F6-9C60-48B4-8E89-B9DEA489A128",
      "EVENT-9C60-48B4-8E89-B9DEA489A128",
      "PROJECT"
    );
    expect(result).toEqual("No records available!!");
  });
  
  it("no data scenario", async () => {
    callStoredProcedureMsSQL.mockResolvedValue({
      recordsets :[ [
        {
          id: '9B2208CD-D748-45DD-8C1D-348410ED4185',
          name: '',
          description: 'test',
          status: 'Not Started',
          channel: 'Site Upload / Posting',
          content: 'Video,Audio',
          owner: '',
          startDate: '2025-01-24T00:00:00.000Z',
          endDate: null,
          frequency: '',
          level04: '[{"id":"0CF0342C-9FAF-4DE6-983F-10FE054A4C63","name":"test 3.0 11122027"}]',
          changeImpacts: null,
          priority: 'Yes',
          approver: '',
          sender: 'test',
          locations: '[{"id":"977DFA28-975C-4F81-8AF6-21ECB9C4F72C","name":"Asia"}]',
          workstreams: null,
          internalorexternal: '',
          legalcontact: '',
          languages: null,
          contentSources: '',
          engagementLevel: null
        },
      ]]},
    );    
    const result = await getCommunicationAndEngagementV2(
      mockContext,
      "47A3CA57-5E5F-485B-A8A7-2BA76FEC0230",
      "9B2208CD-D748-45DD-8C1D-348410ED4185",
      "PROJECT"
    );
    expect(result).toEqual("No records available!!");
  });

  it("failure scenario", async () => {
    callStoredProcedureMsSQL.mockRejectedValue(new Error());
    await expect(
      getCommunicationAndEngagementV2(
        mockContext,
        "C1DEA6F6-9C60-48B4-8E89-B9DEA489A128",
        "EVENT-9C60-48B4-8E89-B9DEA489A128",
        "PROJECT"
      )
    ).rejects.toThrow(Error);
  });
});

describe("CommunicationProjectId", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario with data1", async () => {
    sequelize.query.mockResolvedValue([
      [
        {
          CommunicationUId: [
            "63C4473B-D0E2-4616-933A-009D3469222C",
            "65030487-19EE-4D5A-BA82-00B74EFF3340",
          ],
        },
      ],
    ]);
    let expectedResult = [
      {
        CommunicationUId: [
          "63C4473B-D0E2-4616-933A-009D3469222C",
          "65030487-19EE-4D5A-BA82-00B74EFF3340",
        ],
      },
    ];
    const result = await CommunicationProjectId(
      mockContext,
      "C1DEA6F6-9C60-48B4-8E89-B9DEA489A128",
      "229C5937-9679-4AA2-B803-0021DACD9305",
      "PROJECT"
    );
    expect(result).toHaveLength(1);
    expect(result).toEqual(expectedResult);
  });
});

describe("checkforvalidProgramProject", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario with PROJECT", async () => {
    sequelize.query.mockResolvedValue([[["C1DEA6F6-9C60-48B4-8E89-B9DEA489A128"]]]);
    let expectedResult = ["C1DEA6F6-9C60-48B4-8E89-B9DEA489A128"];
    const result = await checkforvalidProgramProject(
      mockContext, "C1DEA6F6-9C60-48B4-8E89-B9DEA489A128", "PROJECT");
    expect(result).toHaveLength(1);
    expect(result).toEqual(expectedResult);
  });

  it("success scenario with PROGRAM", async () => {
    sequelize.query.mockResolvedValue([[{project_id: ["853C7AC6-66E7-485B-AEBB-004B655243BE","91455F40-9B26-4705-A189-0218E6051730"]}]]);
    let expectedResult = ["853C7AC6-66E7-485B-AEBB-004B655243BE","91455F40-9B26-4705-A189-0218E6051730"];
    const result = await checkforvalidProgramProject(
      mockContext, "42DF01B7-56DC-49EF-8D11-0693174BAF08", "PROGRAM");
    expect(result).toHaveLength(2);
    expect(result).toEqual(expectedResult);
  });
});


describe("getAllChannelAndContent", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario 1 - Empty", async () => {
    sequelize.query.mockResolvedValue([
      []
    ]);
   
    const result = await getAllChannelAndContent( mockContext);
    expect(result.channelList).toEqual([]);
    expect(result.contentList).toEqual([]);
  });


  it("success scenario 2", async () => {
    let channelTypes = "In-person Event, Site Upload / Posting, Virtual Event,Email";
    let contentTypes = "Video, Townhall, Newsletter, Article, Audio"
    sequelize.query.mockResolvedValue([[{ChannelName: channelTypes},{ ContentType: contentTypes}]]);
    const result = await getAllChannelAndContent( mockContext);
    expect(result.channelList).toEqual([channelTypes]);
    expect(result.contentList).toEqual([contentTypes]);
  });

  it("failure scenario", async () => {
    sequelize.query.mockRejectedValue(new Error());
    await expect(
      getAllChannelAndContent(
        mockContext)
    ).rejects.toThrow(Error);
  });
});
describe('getCommunicationYears', () => {
   

  afterEach(() => {
      jest.clearAllMocks();
  });

  it('should return associated communication years for program level', async () => {
      const mockId = 'program-id';
      const mockLevel = constant.Ids_Level_Program;
      const mockResponse = [
          [{ year: 2021 }, { year: 2022 }],
      ];

      sequelize.query.mockResolvedValue(mockResponse);

      const result = await getCommunicationYears(mockId, mockLevel);

      expect(result).toEqual({
          associatedCommunicationYears: [2021, 2022],
      });
  });

  it('should return associated communication years for project level', async () => {
      const mockId = '8775095C-D497-4D27-BAED-0C4A8A6BEBD3';
      const mockLevel = constant.Ids_Level_Project;
      const mockResponse = [
          [{ year: 2021 }, { year: 2022 }],
      ];

      sequelize.query.mockResolvedValue(mockResponse);

      const result = await getCommunicationYears(mockId, mockLevel);

      expect(result).toEqual({
          associatedCommunicationYears: [2021, 2022],
      });
  });

  it('should throw an error if query fails', async () => {
      const mockId = '8775095C-D497-4D27-BAED-0C4A8A6BEBD3';
      const mockLevel = constant.Ids_Level_Project;
      const mockError = new Error('Query failed');

      sequelize.query.mockRejectedValue(mockError);

      await expect(getCommunicationYears(mockId, mockLevel)).rejects.toThrow('Query failed');
  });
});
