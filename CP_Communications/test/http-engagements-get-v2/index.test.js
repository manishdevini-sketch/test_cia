jest.mock("../../controller/CommunicationsController", () => ({
  getCommunicationAndEngagementV2: jest.fn(),
  CommunicationProjectId: jest.fn(),
  checkforvalidProgramProject: jest.fn(),
}));

const { InternalError, BadRequestError, CustomError,ForbiddenError } = require("@cp/common");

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
        id: context.req.params.id,
        eventId: context.req.params.eventId,
        level: context.req.query.level,
      });
      if (error) {
        options.transformErrorMessage(error.details[0].path[0] === "string.base" ? error.details[0].message : [error]);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const {
  getCommunicationAndEngagementV2,
  CommunicationProjectId,
  checkforvalidProgramProject,
} = require("../../controller/CommunicationsController");
const azureController = require("../../http-engagements-get-v2/index");

describe("Test Case for StakeholderGroup GET Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    req = { query: { level: "PROJECT" } };
    context = {
      log: jest.fn(),
      log: { error: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      roles: ['Organization_Editor_Access']
    };
    context.req.params = {
      id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      eventId: "4B10CED5-E7C8-44AE-9BCD-1206CB44A007",
      clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2"
    };
    context.req.query = { level: "PROJECT" };
    context.bindingData.id = "BFB0E522-BDD3-4264-B9B5-0E031D43A31B";
    req = {params: { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" }, query: {id: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B', level: "PROJECT" }}
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null Body -PROJECT", async () => {
    CommunicationProjectId.mockResolvedValue([
      "communication1",
      "communication2",
    ]);
    checkforvalidProgramProject.mockResolvedValue("DataExist");
    getCommunicationAndEngagementV2.mockResolvedValue("No records available!!");
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual(null);
  });

  it("Success Scenario Not Null Response", async () => {
    CommunicationProjectId.mockResolvedValue([
      "communication1",
      "communication2",
    ]);
    checkforvalidProgramProject.mockResolvedValue("DataExist");
    getCommunicationAndEngagementV2.mockResolvedValue({
      id: "fjrsk-588t6-45fw9",
      title: "Title",
      description: "description",
      status: "Completed",
      channel: "channel",
      content: "content",
      owner: "owner",
    });
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
    expect(context.res.body.data).toHaveProperty("description");
  });

  it("Null checkforvalidProgramProject Scenario", async () => {
    CommunicationProjectId.mockResolvedValue([
      "communication1",
      "communication2",
    ]);
    checkforvalidProgramProject.mockResolvedValue(null);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual(null);
  });

  it("checkforvalidProgramProject throws error Scenario", async () => {
    checkforvalidProgramProject.mockResolvedValue("DataExist");
    CommunicationProjectId.mockResolvedValue([]);
    expect(azureController(context, req)).rejects.toThrow(ForbiddenError);
  });

  it("Success Scenario Null Body - PROGRAM", async () => {
    req.query.level = "PROGRAM"
    CommunicationProjectId.mockResolvedValue([
      "communication1",
      "communication2",
    ]);
    checkforvalidProgramProject.mockResolvedValue("DataExist");
    getCommunicationAndEngagementV2.mockResolvedValue("No records available!!");
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual(null);
  });

  it("Schema Error scenario1", async () => {
    context.req.query.level = "ABC";
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Schema Error scenario2", async () => {
    CommunicationProjectId.mockResolvedValue([
      "communication1",
      "communication2",
    ]);
    checkforvalidProgramProject.mockResolvedValue("DataExist");
    getCommunicationAndEngagementV2.mockRejectedValue(new Error());
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});
