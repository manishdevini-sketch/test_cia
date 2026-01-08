jest.mock("../../controller/CommunicationsController", () => ({
  getUpdatedDate: jest.fn(),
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
        templateName: context.req.query,
      });
      if (error) {
        options.transformErrorMessage(error);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const { getUpdatedDate } = require("../../controller/CommunicationsController");
const azureController = require("../../http-template-info-get/index");

describe("Test Case for http-template-info-get GET Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: { info: jest.fn(), error: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      roles: ['EnterpriseAdmin_Viewer_Access']
    };
    context.req.query = "Communications";
    context.req.params = {
      clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2"
    };
    req = { params : {clientUId: "035b703d-2e7e-4b69-89cc-545382177666" }}
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    let result = { ModifiedOn: "2023-11-30 10:44:57.083" };
    getUpdatedDate.mockResolvedValue(result);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual(result);
  });

  it("Success Scenario null response", async () => {
    getUpdatedDate.mockResolvedValue([]);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual([]);
  });

  it("Schema Validation Error scenario", async () => {
    context.req.query = null;
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Catch Block Error Handling", async () => {
    getUpdatedDate.mockRejectedValue(new Error("Internal Error Occured"));
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});
