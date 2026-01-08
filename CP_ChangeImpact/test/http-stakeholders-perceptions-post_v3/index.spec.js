

const {
  InternalError,
  BadRequestError,
  InvalidParamError,
  callStoredProcedure
} = require("@cp/common");


jest.mock("../../controller/StakeholderPerceptionController", () => ({
  getStakeholderGroupByPerceptionV2: jest.fn(),
}));

jest.mock("../../config/database", () => require("../mock-sequelize"));

jest.mock("@cp/common/src/middleware/auth", () =>
  jest.fn((ctx) => {
    ctx.email = "johndoe@cmp.com";
  })
);

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  routeGuard: jest.fn(() => jest.fn()),
  //clientRecordGuard: jest.fn(() => jest.fn()),
  readGuard: jest.fn((props) => {
    props.getIds({}, { body: { ids: '035b703d-2e7e-4b69-89cc-545382177666' } })
    props.getLevel({}, { body: { level: 'PROJECT' } })
    return jest.fn()
  }),
  writeGuard: jest.fn(() => jest.fn()),
  //retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
  //retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req);
      }
      await handler(context, req);
    }),
  callStoredProcedure: jest.fn(),
  getStakeholderGroupByPerceptionV2: jest.fn(),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate(req.body);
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

const azureController = require("../../http-stakeholders-perceptions-post_v3/index");
const { getStakeholderGroupByPerceptionV2 } = require("../../controller/StakeholderPerceptionController");

describe("Test Case for http-stakeholders-perceptions-post_v2 Azure Func", () => {
  let context;
  let req = {};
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
      body: {
        ids: 'A6D9F80F-5D83-48D7-8549-5A4C741BECEA',
        level: 'PROJECT'
      },
    };
    context.req.body = { ids: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B", level: "PROGRAM" };
    req.params = { clientUId: '035b703d-2e7e-4b69-89cc-545382177666' }
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    callStoredProcedure.mockResolvedValue([]);

    getStakeholderGroupByPerceptionV2.mockResolvedValue([]);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("Success Scenario with workstreamIds", async () => {

    req.body.workstreamIds = ['A6D9F80F-5D83-48D7-8549-5A4C741BECEA'];
    callStoredProcedure.mockResolvedValue([]);

    getStakeholderGroupByPerceptionV2.mockResolvedValue([]);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("Schema Error scenario:incorrect datatype of ID", async () => {
    req.body.ids = ['A6D9F80F-5D83-48D7-8549-5A4C741BECEA']
    expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("Schema Error scenario:incorrect format of ID", async () => {
    req.body.ids = "1";
    expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("Invalid param Schema Error scenario", async () => {
    req.body.a = "1";
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });


  it("Catch Block Error Handling", async () => {
    getStakeholderGroupByPerceptionV2.mockRejectedValue(new Error("Custom Error Occured"));
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});
