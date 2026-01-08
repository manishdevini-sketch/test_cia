jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn(),
  executeQuery: jest.fn(),
}));

const { BadRequestError, InternalError, InvalidParamError } = require("@cp/common");
const {
  getCITableDetailsV4,
} = require("../../controller/ChangeImpactsTableController");
const handler = require("../../http-table-post_v4");
const constant = require("../../config/constant");
const { invalidateCITableCache } = require('../../utils/invalidate-ci-table-cache');

jest.mock("../../config/database", () => require("../mock-sequelize"));

jest.mock("../../utils/invalidate-ci-table-cache", () => ({
  invalidateCITableCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));

jest.mock("../../controller/ChangeImpactsTableController", () => {
  const originalModule = jest.requireActual(
    "../../controller/ChangeImpactsTableController"
  );
  return {
    __esModule: true,
    ...originalModule,
    getCITableDetailsV4: jest.fn(),
  };
});

jest.mock("@cp/common/src/middleware/auth", () =>
  jest.fn((ctx) => {
    ctx.email = "johndoe@cmp.com";
  })
);

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  __esModule: true,
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.roles = [{UserInfoUId:'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',ClientUId:'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'}]
    ctx.userInfoUId='QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
    ctx.clientUId='ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
    return ctx
  }),
  readGuard: jest.fn((props) => {
    props.getIds({}, { body: { id: '035b703d-2e7e-4b69-89cc-545382177666' } })
    props.getLevel({}, { body: { level: 'PROGRAM' } })
    return jest.fn()
  }),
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
  convertToNewLine: jest.fn((text) => text.replace(/\\n/g, '\n')),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  ...jest.requireActual("@senacor/azure-function-middleware"),
  __esModule: true,
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        ...req.body,
      });
      if (error) {
        options.transformErrorMessage(error.message);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
    
}));

describe("Test Case for http-table-post_v4 Azure Func", () => {
  let context;
  let req;

  beforeEach(() => {
    req = {
      body: {
        id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        level: constant.Ids_Level_Program,
      }
    };
    context = {
     res: {},
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    getCITableDetailsV4.mockResolvedValue({
      changeImpactData: [
        {
          summary: "Summary\\nline 1",
          currentState: "Current\\nstate",
          futureState: "Future\\nstate",
          processLevel1: "Process 1",
          processLevel2: "Process 2",
          processLevel3: "Process 3",
        },
      ],
    });

    await handler(context, req);

    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
    expect(invalidateCITableCache).toHaveBeenCalledWith(context, req.body.id);
  });

  it("should throw invalid req error", async () => {
    req.body = {};
    expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });

  it("should throw invalid param error", async () => {
    req.body.level = 1;
    expect(handler(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("should handle service error", async () => {
    const error = new InternalError();
    getCITableDetailsV4.mockRejectedValue(error);
    expect(handler(context, req)).rejects.toThrow(InternalError);
  });
});
