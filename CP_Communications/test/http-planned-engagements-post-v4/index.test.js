jest.mock("../../controller/CommunicationsController", () => ({
  getPlannedAndActualCommunicationsV4: jest.fn(),
  getAllChannelAndContent: jest.fn(),
  checkforvalidProgramProject: jest.fn(),
}));

const { InternalError, BadRequestError, CustomError, InvalidParamError } = require("@cp/common");

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
      SELECT: "select"
    },
    define: jest.fn(),
  };
});

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
  }),
}));

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req);
      }
      await handler(context, req);
    }),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        id: req.body.id,
        level: req.body.level,
        month: req.body.month
      });
      if (error) {
        options.transformErrorMessage(error.details[0].type === "any.only" ? error.details[0].message : [error]);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const {
  getPlannedAndActualCommunicationsV4,
  checkforvalidProgramProject,
  getAllChannelAndContent
} = require("../../controller/CommunicationsController");
const azureController = require("../../http-planned-engagements-post_v4/index");

describe("Test Case for PlannedCommunications(http-planned-engagements-post_v4) Azure Func", () => {
  let context;
  let req;
  let contentTypes;
  let channelTypes;
  beforeEach(() => {
    channelTypes = ["In-person Event", "Site Upload / Posting", "Virtual Event", "Email"];
    contentTypes = ["Video", "Townhall", "Newsletter", "Article", "Audio"]
    getAllChannelAndContent.mockResolvedValue({ channelList: channelTypes, contentList: contentTypes });
    req = {
      body: {
        id: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B',
        level: "PROJECT",
        channel: "Email",
        content: "Audio",
        month: {
          ['01']:{
            startDate: "2023-12-31T16:00:00.000Z",
            endDate: "2024-01-30T16:00:00.000Z"
          }
        },
        workstreams: ["WFB0E522-BDD3-4264-B9B5-0E031D43A31B"]
      },
    };
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      roles: ['Organization_Editor_Access']
    };
    context.req.params = {
      id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2"
    };
    req.params = { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" }
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  let getPlannedAndActualCommunicationsResolved = [
    {
      plannedComms: 0,
      month: 4,
      actualComms: 0,
    },
    {
      plannedComms: 0,
      month: 5,
      actualComms: 2,
    },
    {
      plannedComms: 2,
      month: 6,
      actualComms: 3,
    },
  ]

  it("Success Scenario Null Body", async () => {
    getPlannedAndActualCommunicationsV4.mockResolvedValue("No records available!!");
    checkforvalidProgramProject.mockResolvedValue("DataExist");
    console.log('body---', req.body)
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual(null);
  });

  it("Success Scenario Not Null Response", async () => {
    getPlannedAndActualCommunicationsV4.mockResolvedValue(getPlannedAndActualCommunicationsResolved);
    checkforvalidProgramProject.mockResolvedValue("DataExist");
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
    expect(context.res.body.data).toHaveLength(3);
  });

  it("Null checkforvalidProgramProject Scenario", async () => {
    checkforvalidProgramProject.mockResolvedValue(null);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual(null);
  });

  it("Null checkforvalidProgramProject Scenario - PROGRAM", async () => {
    req.body.level = "PROGRAM";
    checkforvalidProgramProject.mockResolvedValue(null);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual(null);
  });

  it("InputdataexistValidation throws error Scenario1", async () => {
    req.body.content = 'ABC'
    checkforvalidProgramProject.mockResolvedValue("DataExist");
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("InputdataexistValidation throws error Scenario2", async () => {
    req.body.channel = 'XYZ'
    checkforvalidProgramProject.mockResolvedValue("DataExist");
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Schema Error scenario1", async () => {
    req.body.level = "ABC";
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Schema Error scenario2", async () => {
    req.body.id = null;
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Schema Error scenario3", async () => {
    getPlannedAndActualCommunicationsV4.mockRejectedValue(Error);
    checkforvalidProgramProject.mockResolvedValue("DataExist");
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});
