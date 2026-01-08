const { BadRequestError, InternalError, InvalidParamError,retrieveClientUIdFromProjectUId,ForbiddenError } = require("@cp/common");
const {lastModifiedDetailsV3} = require("../../controller/LastModifiedDetailsController");
const handler = require("../../http-upload-download-details-post-v3");

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock("../../controller/LastModifiedDetailsController", () => {
  const originalModule = jest.requireActual(
    "../../controller/LastModifiedDetailsController"
  );
  return {
    __esModule: true,
    ...originalModule,
    lastModifiedDetailsV3: jest.fn(),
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
//  writeGuard: jest.fn(() => jest.fn()),
 // retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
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

describe("Test Case for http-upload-download-details-post-v3 Azure Func", () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      log: jest.fn(),
      log:{info:jest.fn()},
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}},
    };
    req = { body: {  type: 'CHANGEIMPACT', projectId:'861A44E0-5248-4042-B099-3DD99412599D'}};
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    lastModifiedDetailsV3.mockResolvedValue({});
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("should handle clientRecordGuard with projectId", async () => {
    retrieveClientUIdFromProjectUId.mockRejectedValue(new ForbiddenError());
    expect(handler(context, req)).rejects.toThrow(ForbiddenError);
  })

  it("Success Scenario for clientconsent", async () => {
    retrieveClientUIdFromProjectUId.mockResolvedValue({clientuid:'861A44E0-5248-4042-B099-3DD99412599D'})
    lastModifiedDetailsV3.mockResolvedValue({});
    req.body.type = 'CLIENTCONSENT';
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("should throw invalid req error", async () => {
    req.body = {};
    expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });

  it("should throw invalid param error", async () => {
    req.body.type = 1;
    expect(handler(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("should handle service error", async () => {
    const error = new InternalError();
    retrieveClientUIdFromProjectUId.mockResolvedValue({clientuid:'861A44E0-5248-4042-B099-3DD99412599D'})
    lastModifiedDetailsV3.mockRejectedValue(error);
    expect(handler(context, req)).rejects.toThrow(InternalError);
  });

  it("should return null when no data is found in the database", async () => {
    lastModifiedDetailsV3.mockResolvedValue(null);
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data", null); // Null data case
  });

  

  
});
