jest.mock("../../controller/ChangeImpactController", () => ({
  getChangeImpactCategoryPerStakeholder: jest.fn(),
}));
    
const { InternalError, BadRequestError } = require("@cp/common");

jest.mock("../../config/database", () => require("../mock-sequelize"));

jest.mock("@cp/common/src/middleware/auth", () =>
  jest.fn((ctx) => {
    ctx.email = "johndoe@cmp.com";
  })
);



jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  routeGuard: jest.fn(() => jest.fn()),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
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
      const { error } = schema.validate(context.req.params);
      if (error) {
        options.transformErrorMessage(error.message);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));


jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
}));


const {
    getChangeImpactCategoryPerStakeholder,
} = require("../../controller/ChangeImpactController");
const azureController = require("../../OverallCISummaryStakeholder/index");

describe("Test Case for Overall CI Summary Stakeholder GET Azure Func", () => {
  let context;
  let req={};
  beforeEach(() => {
    context = {
      log: jest.fn(),
      log:{info:jest.fn()},
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
      roles: ['Organization_Editor_Access']
    };
    context.req.params = { id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B", level:"PROJECT" };
    req.params={clientUId: '035b703d-2e7e-4b69-89cc-545382177666'}

  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    getChangeImpactCategoryPerStakeholder.mockResolvedValue([]);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("Schema Error scenario", async () => {
    context.req.params = { id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B", a: "1" };
    expect(azureController(context,req)).rejects.toThrow(BadRequestError);
  });
  it("Catch Block Error Handling", async () => {
    getChangeImpactCategoryPerStakeholder.mockRejectedValue(new Error("Internal Error Occured"));
    expect(azureController(context,req)).rejects.toThrow(InternalError);
  });
});
