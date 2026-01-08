jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn(),
  executeQuery: jest.fn(),
}));

const { BadRequestError, InternalError, InvalidParamError } = require("@cp/common");
const {
    getChangeImpactDetailsV4,
} = require("../../controller/ChangeImpactDetailsController")
const handler = require("../../http-change-impact-get_v4");
const { CustomError } = require("@cp/common/src/errors");


jest.mock("../../config/database", () => require("../mock-sequelize"))

jest.mock("../../controller/ChangeImpactDetailsController", () => {
  const originalModule = jest.requireActual(
    "../../controller/ChangeImpactDetailsController"
  );
  return {
    __esModule: true,
    ...originalModule,
    getChangeImpactDetailsV4: jest.fn(),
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
  ...jest.requireActual("@senacor/azure-function-middleware"),
  __esModule: true,
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        //...req.body,
        id : req.params.id
      });
      if (error) {
        options.transformErrorMessage(error.details[0].type === "string.base" ? error.details[0].message : [error]);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
    
}));

describe("Test Case for http-change-impact-get Azure Func", () => {
  let context;
  let req;

  beforeEach(() => {
    req = {
      params: {
        id: "1EA88D3B-5504-41F8-8C92-017A4EE23DE3",
      },
    };
    context = {
     res: {},
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    getChangeImpactDetailsV4.mockResolvedValue({});
 
    await handler(context, req);

    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("should throw invalid req error", async () => {
    req.params = {};
    expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });

  it("should throw invalid param error", async () => {
    req.params.id = 1;
    expect(handler(context, req)).rejects.toThrow(InvalidParamError)
  });

  it("should handle service error", async () => {
    const error = new InternalError();
    getChangeImpactDetailsV4.mockRejectedValue(error);
    expect(handler(context, req)).rejects.toThrow(CustomError)
  });
});
