jest.mock("../../controller/CommonUtilsController", () => ({
  getProjectIds: jest.fn(),
}));

jest.mock("../../controller/StakeholderAnalysisController", () => ({
  getStakeholderPrioritization: jest.fn(),
  getStakeholderPrioritizationV2: jest.fn()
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

const { InternalError, BadRequestError } = require("@cp/common");

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
}));


jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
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
      id: context.req.body.id,
      level: context.req.body.level,
    });
    if (error) {
      options.transformErrorMessage(error.details[0].type === "any.only" ? error.details[0].message : [error]);
    }
    if (options && options.extractValidationContentFromRequest) {
      options.extractValidationContentFromRequest(context, req);
    }
  })
}));

const { getStakeholderPrioritization, getStakeholderPrioritizationV2 } = require("../../controller/StakeholderAnalysisController");
const { getProjectIds } = require("../../controller/CommonUtilsController");
const azureController = require("../../http-prioritizations-post_v2/index");
const InvalidParamsError = require("@cp/common/src/errors/invalid-params");

describe("Test Case for StakeholderGroup GET Azure Func", () => {
  let context
  let req
  beforeEach(() => {
    getProjectIds.mockResolvedValue("B321B585-F91E-4923-8530-1DFF1B193E87");
    req = {
      body: {
        id: "B321B585-F91E-4923-8530-1DFF1B193E87",
        workstreamIds: [],
        level04Ids: [],
        location1Ids: [],
        location2Ids: [],
        location3Ids: [],
        level: "PROGRAM",
        bph1Ids: [],
        bph2Ids: [],
        bph3Ids: []
      },
      params: { clientUId: '035b703d-2e7e-4b69-89cc-545382177666' }
    }

    context = {
      log: jest.fn(), done: jest.fn(), res: { status: {}, body: {} }, bindingData: {}, req: { body: {}, params: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
      roles: ['Organization_Editor_Access']
    };
    context.req.body = {
      id: "B321B585-F91E-4923-8530-1DFF1B193E87",
      workstreamIds: [],
      level04Ids: [],
      location1Ids: [],
      location2Ids: [],
      location3Ids: [],
      level: "PROGRAM",
      bph1Ids: [],
      bph2Ids: [],
      bph3Ids: []
    }
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null Body", async () => {
    getStakeholderPrioritizationV2.mockResolvedValue("No records available!!");
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual(null);
  });

  it("Success Scenario Not Null Response _ PROGRAM", async () => {
    getStakeholderPrioritizationV2.mockResolvedValue('StakeholderGroup Updated Successfully!');
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("StakeholderGroup Updated Successfully!");
  });

  it("Success Scenario Not Null Response - PROJECT", async () => {
    req.body.level = 'PROJECT'
    req.body.workstreamIds = ['AFY703d-2e7e-4b69-89cc-545382177666']
    getStakeholderPrioritizationV2.mockResolvedValue('StakeholderGroup Updated Successfully!');
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("StakeholderGroup Updated Successfully!");
  });

  it("Schema Error scenario Bad Request", async () => {
    context.req.body.id = 4
    await expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Schema Error scenario Invalid Params", async () => {
    context.req.body.level = null
    await expect(azureController(context, req)).rejects.toThrow(InvalidParamsError);
  });

  it("Catch Block Error Handling no Status", async () => {
    getStakeholderPrioritizationV2.mockRejectedValue(new Error("Internal Error Occured"));
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

});