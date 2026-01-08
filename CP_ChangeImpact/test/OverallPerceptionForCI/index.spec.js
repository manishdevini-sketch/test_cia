jest.mock("../../controller/OverallPerceptionForCIController", () => ({
  getOverallPerceptionForCI: jest.fn(),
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
  clientRecordGuard: jest.fn((ctx) => {
    ctx.roles = [{UserInfoUId:'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',ClientUId:'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'}]
    ctx.userInfoUId='QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
    ctx.clientUId='ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
    return ctx
  }),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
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

const {
    getOverallPerceptionForCI,
} = require("../../controller/OverallPerceptionForCIController");
const handler = require("../../OverallPerceptionForCI/index");

describe("OverallPerceptionForCI", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: jest.fn(),
      log:{info:jest.fn()},
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
    };
    context.req.params = { id: "BFB0E511-BDD3-4264-B9B5-0E031D43A31A", level:"PROJECT" };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    getOverallPerceptionForCI.mockResolvedValue([
        {
            "ChangeImpactId": "B985868F-9861-4ED5-8B72-F25CC3813164",
            "PerceptionOfChange": "Positive"
        },
        {
            "ChangeImpactId": "90E728C7-0648-4271-9A62-531C356C0B9A",
            "PerceptionOfChange": "Negative"
        }]);
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
    expect(context.res.body.data).toHaveLength(2);
  });

  it("Success Scenario - null data", async () => {
    getOverallPerceptionForCI.mockResolvedValue([]);
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });


  it("Failure Scenario - Invalid Schema", async () => {
    context.req.params = { id: "BFB0E511-BDD3-4264-B9B5-0E031D43A31A", a: "1" };
    expect(handler(context)).rejects.toThrow(BadRequestError);
  });

  it("Failure Scenario - Error handling", async () => {
    getOverallPerceptionForCI.mockRejectedValue(new Error("Internal Error Occured"));
    expect(handler(context)).rejects.toThrow(InternalError);
  });
});
