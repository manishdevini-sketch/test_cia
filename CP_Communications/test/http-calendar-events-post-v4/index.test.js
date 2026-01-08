jest.mock("../../controller/ReadCommunicationsController", () => ({
  getReadCommunicationsV4: jest.fn(),
}));

const { InternalError, BadRequestError } = require("@cp/common");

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
        startDate: req.body.startDate,
        endDate: req.body.endDate,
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
  getReadCommunicationsV4,
} = require("../../controller/ReadCommunicationsController");
const azureController = require("../../http-calendar-events-post-v4/index");
const NotFoundError = require("@cp/common/src/errors/not-found");
const { name } = require("xlsx-populate/lib/RichText");
const { InvalidParamError } = require("@cp/common/src/errors");

describe("Test Case for ReadCommunications(http-calendar-events-post-v3) Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    req = {
      body: {
        startDate: "2024-07-31T16:00:00.000Z",
        endDate: "2024-08-30T16:00:00.000Z",
        id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        level: "PROGRAM",
        workstreamIds: "WFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        level04Ids: "SFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        location1Ids: "L1B0E522-BDD3-4264-B9B5-0E031D43A31B",
        location2Ids: "L2B0E522-BDD3-4264-B9B5-0E031D43A31B",
        location3Ids: "L3B0E522-BDD3-4264-B9B5-0E031D43A31B",
        businessProcessLevel1Ids: "B1B0E522-BDD3-4264-B9B5-0E031D43A31B",
        businessProcessLevel2Ids: "B2B0E522-BDD3-4264-B9B5-0E031D43A31B",
        businessProcessLevel3Ids: "B3B0E522-BDD3-4264-B9B5-0E031D43A31B"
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
      programId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2"
    };
    req.params = { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null Body", async () => {
    getReadCommunicationsV4.mockResolvedValue("No records available!!");
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("No records available!!");
  });


  it("Schema Error scenario1", async () => {
    req.body.id = 1;
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Schema Error scenario2", async () => {
    getReadCommunicationsV4.mockRejectedValue(Error);
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("Schema Error scenario3", async () => {
    req.body.startDate = "X";
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });
  it("Schema Error scenario endDate", async () => {
    req.body.endDate = "X";
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Schema Error scenario endDate greater than startDate", async () => {
    req.body.startDate = "2024-08-30T16:00:00.000Z";
    req.body.endDate = "2024-07-31T16:00:00.000Z";
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Schema Error scenario invalid param error", async () => {
    req.body.level = 1;
    expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("Schema Error scenario4", async () => {
    let error = new Error();
    error.status = 404
    getReadCommunicationsV4.mockRejectedValue(error);
    expect(azureController(context, req)).rejects.toThrow(NotFoundError);
  });
});
