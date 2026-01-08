jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mssqldatabase", () => require("../../config/mockMSSQL"));
const sequelize = require("../../config/mockSequelize");
const mssqlDB = require("../../config/mssqldatabase");
const { callStoredProcedureMsSQL } = require("@cp/common");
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
  }),
  executeQuery: jest.fn(),
}));

jest.mock("@cp/common", () => {
  const originalModule = jest.requireActual("@cp/common");
  return {
    ...originalModule,
    callStoredProcedureMsSQL: jest.fn(),
    getPlannedAndActualCommunicationsresponseV4: jest.fn()
  };
});

const {
  getPlannedAndActualCommunications,
  getPlannedAndActualCommunicationsV2,
  getAllChannel,
  getAllContentType,
  getPlannedAndActualCommunicationsV3,
  getPlannedAndActualCommunicationsV4,
  getUpdatedDate,
  getCommunicationAndEngagementV2,
  GetCommunicationAndEngagement
} = require("../../controller/CommunicationsController");



const {
  getPlannedAndActualCommunicationsresponseV4
} = require('@cp/common');


describe("getPlannedAndActualCommunications", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario 1", async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(" ");
      if (data.includes("usp_getplannedcommunications")) {
        return [
          [
            {
              plannedComms: 0,
              month: 4,
            },
            {
              plannedComms: 0,
              month: 5,
            },
            {
              plannedComms: 2,
              month: 6,
            },
          ],
        ];
      } else {
        return [
          [
            {
              month: 4,
              actualComms: 0,
            },
            {
              month: 5,
              actualComms: 2,
            },
            {
              month: 6,
              actualComms: 3,
            },
          ],
        ];
      }
    });
    let expectedResult = [
      {
        month: 4,
        actualComms: 0,
      },
      {
        month: 5,
        actualComms: 2,
      },
      {
        month: 6,
        actualComms: 3,
      },
    ];
    const communicationPlanParams={
"id":"08EF1BAD-7BED-4EED-B193-867E81C99E66",
     "level": "PROJECT",
      "year":2023,
      "quarters":"2",
      "channel":"Email,In-person Event",
      "content":"1:1 Meeting,Other",
      "workstreams":["W8EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "stakeholders":["S8EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location1":["L1EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location2":["L2EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location3":["L3EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph1":["B1EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph2":["B2EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph3":["B3EF1BAD-7BED-4EED-B193-867E81C99E66"],
    }
    const result = await getPlannedAndActualCommunications(
      communicationPlanParams
    );
    expect(result).toEqual(expectedResult);
  });

  it("get planned communication v2 success scenario 1", async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(" ");
      if (data.includes("usp_getplannedcommunications")) {
        return [
          [
            {
              plannedComms: 0,
              month: 4,
            },
            {
              plannedComms: 0,
              month: 5,
            },
            {
              plannedComms: 2,
              month: 6,
            },
          ],
        ];
      } else {
        return [
          [
            {
              month: 4,
              actualComms: 0,
            },
            {
              month: 5,
              actualComms: 2,
            },
            {
              month: 6,
              actualComms: 3,
            },
          ],
        ];
      }
    });
    let expectedResult = [
      {
        month: 4,
        actualComms: 0,
      },
      {
        month: 5,
        actualComms: 2,
      },
      {
        month: 6,
        actualComms: 3,
      },
    ];
    const communicationPlanParams={
"id":"08EF1BAD-7BED-4EED-B193-867E81C99E66",
     "level": "PROJECT",
      "year":2023,
      "quarters":"2",
      "channel":"Email,In-person Event",
      "content":"1:1 Meeting,Other",
      "workstreams":["W8EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "stakeholders":["S8EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location1":["L1EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location2":["L2EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location3":["L3EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph1":["B1EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph2":["B2EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph3":["B3EF1BAD-7BED-4EED-B193-867E81C99E66"],
    }
    const result = await getPlannedAndActualCommunicationsV2(
      communicationPlanParams
    );
    expect(result).toEqual(expectedResult);
  });

  it("success scenario 2", async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(" ");
      if (data.includes("usp_getplannedcommunications")) {
        return [
          [
            {
              plannedComms: 0,
              month: 4,
            },
            {
              plannedComms: 0,
              month: 5,
            },
            {
              plannedComms: 2,
              month: 6,
            },
          ],
        ];
      } else {
        return [
          [
            {
              month: 4,
              actualComms: 0,
            },
            {
              month: 5,
              actualComms: 2,
            },
            {
              month: 6,
              actualComms: 3,
            },
          ],
        ];
      }
    });
    let expectedResult = [
      {
        month: 4,
        actualComms: 0,
      },
      {
        month: 5,
        actualComms: 2,
      },
      {
        month: 6,
        actualComms: 3,
      },
    ];
    const communicationPlanParams={"id": "08EF1BAD-7BED-4EED-B193-867E81C99E66",
      "level":"PROJECT",
      "year":2023,
      "quarters":"2,all quarters",
      "channel":"Email,In-person Event",
      "content":"1:1 Meeting,Other"}
    const result = await getPlannedAndActualCommunications(
      communicationPlanParams
    );
    expect(result).toEqual(expectedResult);
  });

  it("failure scenario", async () => {
    sequelize.query.mockRejectedValue(new Error());
    await expect(
      getPlannedAndActualCommunications(
        "08EF1BAD-7BED-4EED-B193-867E81C99E66",
        "PROJECT",
        2023,
        "2,all quarters",
        "Email,In-person Event",
        "1:1 Meeting,Other"
      )
    ).rejects.toThrow(Error);
  });
  
  it("get planned communication v3 success scenario", async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(" ");
      if (data.includes("usp_getplannedcommunications_v3")) {
        return [
          [
            {
              plannedComms: 0,
              month: 4,
            },
            {
              plannedComms: 0,
              month: 5,
            },
            {
              plannedComms: 2,
              month: 6,
            },
          ],
        ];
      } else {
        return [
          [
            {
              month: 4,
              actualComms: 0,
            },
            {
              month: 5,
              actualComms: 2,
            },
            {
              month: 6,
              actualComms: 3,
            },
          ],
        ];
      }
    });
    const expectedResult = [
      {
        month: 4,
        actualComms: 0,
      },
      {
        month: 5,
        actualComms: 2,
      },
      {
        month: 6,
        actualComms: 3,
      },
    ];
    const communicationPlanParams={
      "id":"08EF1BAD-7BED-4EED-B193-867E81C99E66",
      "level": "PROJECT",
      "year":2023,
      "quarters":"2",
      "channel":"Email,In-person Event",
      "content":"1:1 Meeting,Other",
      "workstreams":["W8EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "stakeholders":["S8EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location1":["L1EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location2":["L2EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location3":["L3EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph1":["B1EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph2":["B2EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph3":["B3EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "level1":["B4EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "level2":["B5EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "level3":["B6EF1BAD-7BED-4EED-B193-867E81C99E66"],
    }
    const result = await getPlannedAndActualCommunicationsV3(
      communicationPlanParams
    );
    expect(result).toEqual(expectedResult);
  });

  it("failure scenario v3", async () => {
    sequelize.query.mockRejectedValue(new Error());
    await expect(
      getPlannedAndActualCommunicationsV3(
        "08EF1BAD-7BED-4EED-B193-867E81C99E66",
        "PROJECT",
        2023,
        "2,all quarters",
        "Email,In-person Event",
        "1:1 Meeting,Other"
      )
    ).rejects.toThrow(Error);
  });

  it("get planned communication v4 success scenario", async () => {
    const expectedResult = [
      {
        month: 4,
        actualComms: 0,
      },
      {
        month: 5,
        actualComms: 2,
      },
      {
        month: 6,
        actualComms: 3,
      },
    ];
    getPlannedAndActualCommunicationsresponseV4.mockResolvedValue(expectedResult);

    const communicationPlanParams={
      "id":"08EF1BAD-7BED-4EED-B193-867E81C99E66",
      "level": "PROJECT",
      "year":2023,
      "quarters":"2",
      "channel":"Email,In-person Event",
      "content":"1:1 Meeting,Other",
      "workstreams":["W8EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "stakeholders":["S8EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location1":["L1EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location2":["L2EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "location3":["L3EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph1":["B1EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph2":["B2EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "bph3":["B3EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "level1":["B4EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "level2":["B5EF1BAD-7BED-4EED-B193-867E81C99E66"],
      "level3":["B6EF1BAD-7BED-4EED-B193-867E81C99E66"],
    }
    const result = await getPlannedAndActualCommunicationsV4(
      communicationPlanParams
    );
    expect(result).toEqual(expectedResult);
  });

  it("failure scenario v4", async () => {
    getPlannedAndActualCommunicationsresponseV4.mockRejectedValue(new Error());
    await expect(
      getPlannedAndActualCommunicationsV4(
        "08EF1BAD-7BED-4EED-B193-867E81C99E66",
        "PROJECT",
        2023,
        "2,all quarters",
        "Email,In-person Event",
        "1:1 Meeting,Other"
      )
    ).rejects.toThrow(Error);
  });

  it("should return empty array for no data", async () => {
    sequelize.query.mockResolvedValue([[], []]);
    const params = {
      id: 'some-id',
      year: 2023,
      level: 'PROJECT',
      quarters: 'Q1,Q2'
    };
    const result = await getPlannedAndActualCommunications(params);
    expect(result).toEqual([]);
  });

  it("should throw error if query fails", async () => {
    sequelize.query.mockRejectedValue(new Error("Database error"));
    const params = {
      id: 'some-id',
      year: 2023,
      level: 'PROJECT',
      quarters: 'Q1,Q2'
    };
    await expect(getPlannedAndActualCommunications(params)).rejects.toThrow("Database error");
  });
});

const MasterListItem = require("../../model/MasterListItem");
    jest.mock("../../model/MasterListItem", () => ({
      findAll: jest.fn(),
    }));

describe("getAllChannel", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario", async () => {
    MasterListItem.findAll.mockResolvedValue([
      { dataValues: { Name: "In-person Event" } },
      { dataValues: { Name: "Site Upload / Posting" } },
      { dataValues: { Name: "Virtual Event" } },
      { dataValues: { Name: "Email" } },
    ]);
    let expectedResult = ["In-person Event","Site Upload / Posting","Virtual Event","Email"];
    const result = await getAllChannel();
    expect(result).toEqual(expectedResult);
  });

  it("failure scenario", async () => {
    const MasterListItem = require("../../model/MasterListItem");
    jest.mock("../../model/MasterListItem", () => ({
      findAll: jest.fn(),
    }));

    MasterListItem.findAll.mockRejectedValue(new Error());
    await expect(
        getAllChannel()
    ).rejects.toThrow(Error);
  });

  it("should return list of channels", async () => {
    MasterListItem.findAll.mockResolvedValue([{ dataValues: { Name: "Email" } }, { dataValues: { Name: "In-person Event" } }]);
    const result = await getAllChannel();
    expect(result).toEqual(["Email", "In-person Event"]);
  });

  it("should return empty array if no channels are found", async () => {
    MasterListItem.findAll.mockResolvedValue([]);
    const result = await getAllChannel();
    expect(result).toEqual([]);
  });

  it("should throw error if database query fails", async () => {
    MasterListItem.findAll.mockRejectedValue(new Error("Database error"));
    await expect(getAllChannel()).rejects.toThrow("Database error");
  });

  it("should handle empty response from database", async () => {
    MasterListItem.findAll.mockResolvedValue([]); // Simulate empty DB response
  
    const result = await getAllChannel();
  
    expect(result).toEqual([]); // Should return empty array safely
  });
  
  

  it("should handle invalid data format", async () => {
    MasterListItem.findAll.mockResolvedValue([{ dataValues: {} }]);
    const result = await getAllChannel();
    expect(result).toEqual([]);
  });

});

describe("getAllContentType", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario", async () => {
    MasterListItem.findAll.mockResolvedValue([
      { dataValues: { Name: "1:1 Meeting" } },
      { dataValues: { Name: "Other" } },
      { dataValues: { Name: "Presentation" } },
      { dataValues: { Name: "Small Group Meeting" } },
      { dataValues: { Name: "FAQs / Job Aid" } },
      { dataValues: { Name: "Announcement" } },
      { dataValues: { Name: "Video" } },
      { dataValues: { Name: "Townhall" } },
      { dataValues: { Name: "Newsletter" } },
      { dataValues: { Name: "Article" } },
      { dataValues: { Name: "Audio" } },
    ]);
    
    let expectedResult = ["1:1 Meeting","Other","Presentation","Small Group Meeting","FAQs / Job Aid","Announcement","Video","Townhall","Newsletter","Article","Audio"];
    const result = await getAllContentType();
    expect(result).toEqual(expectedResult);
  });

  it("failure scenario", async () => {
    const MasterListItem = require("../../model/MasterListItem");
    jest.mock("../../model/MasterListItem", () => ({
      findAll: jest.fn(),
    }));

    MasterListItem.findAll.mockRejectedValue(new Error());
    await expect(
        getAllContentType()
    ).rejects.toThrow(Error);
  });
});

describe('getUpdatedDate', () => {
  let context;
  let templateName;

  beforeEach(() => {
    context = {}; // Mock context if needed
    templateName = 'testTemplate';
  });

  it('should return updated date when stored procedure executes successfully', async () => {
    const mockRequest = {};
    const mockResponse = {
      recordsets: [[{ ModifiedOn: '2025-04-07T00:00:00Z' }]]
    };

    mssqlDB.getRequest.mockResolvedValue(mockRequest);
    callStoredProcedureMsSQL.mockResolvedValue(mockResponse);

    const result = await getUpdatedDate(context, templateName);

    expect(result).toEqual({ updatedAt: '2025-04-07T00:00:00Z' });
    expect(mssqlDB.getRequest).toHaveBeenCalled();
    expect(callStoredProcedureMsSQL).toHaveBeenCalledWith(
      context,
      mockRequest,
      'usp_getTemplateDate',
      { templateName }
    );
  });

  it('should throw an error when stored procedure returns empty result set', async () => {
    const mockRequest = {};
    const mockResponse = { recordsets: [[]] };

    mssqlDB.getRequest.mockResolvedValue(mockRequest);
    callStoredProcedureMsSQL.mockResolvedValue(mockResponse);

    await expect(getUpdatedDate(context, templateName)).rejects.toThrow(
      'DB error or no data found'
    );
  });

  it('should throw an error when stored procedure response is invalid', async () => {
    const mockRequest = {};
    const mockResponse = null;

    mssqlDB.getRequest.mockResolvedValue(mockRequest);
    callStoredProcedureMsSQL.mockResolvedValue(mockResponse);

    await expect(getUpdatedDate(context, templateName)).rejects.toThrow(
      'No data found or invalid response from stored procedure'
    );
  });

  it('should handle errors thrown during execution', async () => {
    const mockRequest = {};
    const error = new Error('Test error');

    mssqlDB.getRequest.mockResolvedValue(mockRequest);
    callStoredProcedureMsSQL.mockRejectedValue(error);

    await expect(getUpdatedDate(context, templateName)).rejects.toThrow('Test error');
  });
});


describe('getCommunicationAndEngagementV2', () => {
  let context;
  let id;
  let eventId;
  let level;

  beforeEach(() => {
    context = {}; // Mock context if needed
    id = 'testId';
    eventId = 'testEventId';
    level = 'testLevel';
  });

  it('should return communication details when stored procedure executes successfully', async () => {
    const mockRequest = {};
    const mockResponse = {
      recordsets: [[{
        id: '1',
        name: 'Test Name',
        description: 'Test Description',
        status: 'Active',
        channel: 'Email',
        content: 'Test Content',
        owner: 'owner1;owner2',
        startDate: '2025-04-01',
        endDate: '2025-04-30',
        frequency: 'Weekly',
        level04: '["Level 4 Data"]', // Valid JSON string
        changeImpacts: '["Impact Data"]', // Valid JSON string
        priority: 'High',
        approver: 'Approver Name',
        sender: 'Sender Name',
        locations: '["Location Data"]', // Valid JSON string
        workstreams: '["Workstream Data"]', // Valid JSON string
        internalorexternal: 'Internal',
        legalcontact: 'Legal Contact',
        Languages: '[{"name": "English"}, {"name": "Spanish"}]', // Valid JSON string with name property
        contentSources: 'Source Data',
        engagementLevel: 'High'
      }]]
    };

    mssqlDB.getRequest.mockResolvedValue(mockRequest);
    callStoredProcedureMsSQL.mockResolvedValue(mockResponse);

    const result = await getCommunicationAndEngagementV2(context, id, eventId, level);

    expect(result).toEqual({
      id: '1',
      name: 'Test Name',
      description: 'Test Description',
      status: 'Active',
      channel: 'Email',
      content: 'Test Content',
      owner: ['owner1', 'owner2'],
      startDate: '2025-04-01',
      endDate: '2025-04-30',
      frequency: 'Weekly',
      level04: ['Level 4 Data'],
      changeImpacts: ['Impact Data'],
      priority: 'High',
      approver: 'Approver Name',
      sender: 'Sender Name',
      locations: ['Location Data'],
      workstreams: ['Workstream Data'],
      internalOrExternal: 'Internal',
      legalContact: 'Legal Contact',
      languages: [{ name: 'English' }, { name: 'Spanish' }],
      contentSources: 'Source Data',
      engagementLevel: 'High'
    });
    expect(mssqlDB.getRequest).toHaveBeenCalled();
    expect(callStoredProcedureMsSQL).toHaveBeenCalledWith(
      context,
      mockRequest,
      'usp_getcommdetails_v2',
      {
        IDs: id,
        level,
        eventId
      }
    );
  });

  it('should return No_Records when stored procedure returns empty result set', async () => {
    const mockRequest = {};
    const mockResponse = { recordsets: [[]] };

    mssqlDB.getRequest.mockResolvedValue(mockRequest);
    callStoredProcedureMsSQL.mockResolvedValue(mockResponse);

    const result = await getCommunicationAndEngagementV2(context, id, eventId, level);

    expect(result).toEqual(constant.No_Records);
  });

  it('should throw an error when stored procedure response is invalid', async () => {
    const mockRequest = {};
    const mockResponse = null;

    mssqlDB.getRequest.mockResolvedValue(mockRequest);
    callStoredProcedureMsSQL.mockResolvedValue(mockResponse);

    await expect(getCommunicationAndEngagementV2(context, id, eventId, level)).rejects.toThrow();
  });

  it('should handle errors thrown during execution', async () => {
    const mockRequest = {};
    const error = new Error('Test error');

    mssqlDB.getRequest.mockResolvedValue(mockRequest);
    callStoredProcedureMsSQL.mockRejectedValue(error);

    await expect(getCommunicationAndEngagementV2(context, id, eventId, level)).rejects.toThrow('Test error');
  });
});


describe('getPlannedAndActualCommunicationsV4', () => {
  let communicationPlanParams;

  beforeEach(() => {
    communicationPlanParams = {
      id: 'testId',
      level: 'testLevel',
      month: 'April',
      channel: 'Email',
      content: 'Test Content',
      workstreams: ['Workstream1', 'Workstream2'],
      stakeholders: ['Stakeholder1', 'Stakeholder2'],
      location1: ['Location1'],
      location2: ['Location2'],
      location3: ['Location3'],
      bph1: ['BPH1'],
      bph2: ['BPH2'],
      bph3: ['BPH3'],
      level1: ['Level1'],
      level2: ['Level2'],
      level3: ['Level3'],
      ctx: {}
    };
  });

  it('should return planned and actual communications response when executed successfully', async () => {
    const mockResponse = { data: 'Test Response' };

    getPlannedAndActualCommunicationsresponseV4.mockResolvedValue(mockResponse);

    const result = await getPlannedAndActualCommunicationsV4(communicationPlanParams);

    expect(result).toEqual(mockResponse);
    expect(getPlannedAndActualCommunicationsresponseV4).toHaveBeenCalledWith(
      'testId',
      'testLevel',
      JSON.stringify({ month: 'April' }),
      'Email',
      'Test Content',
      'Workstream1,Workstream2',
      'Stakeholder1,Stakeholder2',
      'Location1',
      'Location2',
      'Location3',
      'BPH1',
      'BPH2',
      'BPH3',
      'Level1',
      'Level2',
      'Level3',
      mssqlDB,
      {}
    );
  });

  it('should handle errors thrown during execution', async () => {
    const error = new Error('Test error');

    getPlannedAndActualCommunicationsresponseV4.mockRejectedValue(error);

    await expect(getPlannedAndActualCommunicationsV4(communicationPlanParams)).rejects.toThrow('Test error');
  });



});

describe('getAllContentType', () => {
  it('should return a list of content types when executed successfully', async () => {
    const mockContentTypes = [
      { dataValues: { Name: 'ContentType1' } },
      { dataValues: { Name: 'ContentType2' } }
    ];

    MasterListItem.findAll.mockResolvedValue(mockContentTypes);

    const result = await getAllContentType();

    expect(result).toEqual(['ContentType1', 'ContentType2']);
    expect(MasterListItem.findAll).toHaveBeenCalledWith({
      where: {
        MasterListUId: constant.UIDVALUES_MASTERLIST.ContentType,
      },
    });
  });

  it('should handle errors thrown during execution', async () => {
    const error = new Error('Test error');

    MasterListItem.findAll.mockRejectedValue(error);

    await expect(getAllContentType()).rejects.toThrow('Test error');
  });
});



// describe("GetCommunicationAndEngagement", () => {
//   afterEach(() => {
//     jest.clearAllMocks();
//   });

//   it("should return engagement data for valid request", async () => {
//     sequelize.query.mockResolvedValue([{ engagement: 5 }]);
//     const params = { id: "some-id", year: 2023 };
//     const result = await GetCommunicationAndEngagement(params);
//     expect(result).toEqual([{ engagement: 5 }]);
//   });

//   it("should return empty array for no engagement data", async () => {
//     sequelize.query.mockResolvedValue([[]]);
//     const params = { id: "some-id", year: 2023 };
//     const result = await GetCommunicationAndEngagement(params);
//     expect(result).toEqual([]);
//   });

//   it("should throw error if query fails", async () => {
//     sequelize.query.mockRejectedValue(new Error("Database error"));
//     const params = { id: "some-id", year: 2023 };
//     await expect(GetCommunicationAndEngagement(params)).rejects.toThrow("Database error");
//   });

//   it("should handle invalid year format", async () => {
//     const params = { id: "some-id", year: "invalid" };
//     await expect(GetCommunicationAndEngagement(params)).rejects.toThrow("Invalid year format");
//   });

//   it("should handle missing parameters", async () => {
//     const params = {};
//     await expect(GetCommunicationAndEngagement(params)).rejects.toThrow("Missing required parameters");
//   });
// });



