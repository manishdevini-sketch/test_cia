jest.mock("../../controller/StakeholderAnalysisController", () => ({
  getStakeholdergroups: jest.fn(),
}));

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

const { BadRequestError } = require("@cp/common");

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
}));

jest.mock('@cp/common', () => ({
  ...jest.requireActual("@cp/common"),
  middleware: jest.fn().mockImplementation((middlewares, handler) => async (context, req) => {
    for (const middleware of middlewares) {
      await middleware(context, req);
    }
    await handler(context, req);
  }),
}));

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest.fn().mockImplementation((schema, options) => async (context, req) => {
    const { error } = schema.validate({
      clientUId: req.params.clientUId,
    });
    if (error) {
      options.transformErrorMessage(error);
    }
    if (options && options.extractValidationContentFromRequest) {
      options.extractValidationContentFromRequest(context, req);
    }
  })
}));

const { getStakeholdergroups } = require("../../controller/StakeholderAnalysisController");
const azureController = require("../../http-groups-get/index");

describe("Test Case for http-groups-get GET Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: jest.fn(),
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
      roles: ['Organization_Editor_Access']
    };
    req = {
      query: {}
    };
    context.req.params = { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" };
    req.params = { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null", async () => {
    getStakeholdergroups.mockResolvedValue([{
      stakeholderGroups: [{
        orgLevel4: "8FF33507-79FF-4B0F-B93C-4EC95B32DBCF",
        numEmployees: "[101-500]",
        influence: "Low",
        involvement: "Low",
        ciPeople: "Low",
        ciProcess: "Low",
        ciTechnology: "Low",
      }]
    }]);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("Success Scenario Not Null Response", async () => {
    getStakeholdergroups.mockResolvedValue([{stakeholderGroups: []}]);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");

  });

  it("Schema Error scenario", async () => {
    req.params = { clientUId: "035b703d" };
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Catch Block Error Handling", async () => {
    getStakeholdergroups.mockRejectedValue(new Error("Internal Error Occured"));
    expect(azureController(context, req)).rejects.toThrow(Error);
  });

});
