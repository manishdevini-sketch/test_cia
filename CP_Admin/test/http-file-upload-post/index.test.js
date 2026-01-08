jest.mock("../../controller/FileDownloadController", () => ({
  fileUpload: jest.fn(),
}));

const { InternalError, BadRequestError } = require("@cp/common");

jest.mock("../../config/database", () => require("../../config/mockSequelize"));

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  auth: jest.fn((ctx) => {
    (ctx.email = "johndoe@cmp.com"),
      (ctx.clientId = "7E51E09D-46F4-4C99-8CA0-AF84741C95B2");
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.roles = [
      {
        UserInfoUId: "QWB0E522-BDD3-4264-B9B5-0E031D43A31A",
        ClientUId: "ERB0E522-BDD3-4264-B9B5-0E031D43A34B",
      },
    ];
    ctx.userInfoUId = "QWB0E522-BDD3-4264-B9B5-0E031D43A31A";
    ctx.clientUId = "ERB0E522-BDD3-4264-B9B5-0E031D43A34B";
    return ctx;
  }),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProgramUId: jest.fn(),
  retrieveClientUIdFromProjectUId: jest.fn(),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req);
      }
      await handler(context, req);
    }),
  decodeToken: jest.fn(),
  tokenAuthentication: jest.fn(),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        clientId: context.req.body.clientId,
        topic: context.req.body.topic,
        status: context.req.body.status,
        fileName: context.req.body.fileName,
      });
      if (error) {
        options.transformErrorMessage(JSON.stringify(error));
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const { fileUpload } = require("../../controller/FileDownloadController");
const azureController = require("../../http-file-upload-post/index");
const { requestValidation } = require("@senacor/azure-function-middleware");

describe("Test Case for fileUpload status Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      userInfoUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { body: {}, params: {}, query: {} },
      roles: [],
    };

    req = {
      body: {
        clientId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        topic: "BUSINESSPROCESSHIERARCHY",
        status: "Draft",
        fileName: "Test.csv",
      },
    };

    context.req = {
      body: {
        clientId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        topic: "BUSINESSPROCESSHIERARCHY",
        status: "Draft",
        fileName: "Test.csv",
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null Body", async () => {
    fileUpload.mockResolvedValue([]);
    await azureController(context, req);
    expect(context.res.body).toHaveProperty("data");
  });

  it("Success Scenario Response", async () => {
    const rs = {
      adminFileProcessingDetailId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
    };
    fileUpload.mockResolvedValue(rs);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
  });

  it("Catch Block Error Handling", async () => {
    fileUpload.mockRejectedValue(new Error("Internal Error Occured"));
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("Schema security Error", async () => {
    req.body = {
      clientId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      topic: "<script>alert('XSS');</script>",
      status: "Draft",
      fileName: "Test.csv",
    };
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("Schema Error - pattern mismatch (422)", async () => {
    req.body = {
      clientId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      topic: "Invalid$$Topic%%",
      status: "Draft",
      fileName: "Test.csv",
    };
    context.req.body = req.body;

    await expect(azureController(context, req)).rejects.toThrowError(
      /Please select a value from the dropdown of topic/
    );
  });

  it("Schema Error - fallback to BadRequestError", async () => {
    const badSchema = {
      validate: () => ({
        error: {
          message: "Uncategorized error",
        },
      }),
    };

    const fakeReq = { body: {} };
    const fakeCtx = { req: fakeReq };

    const transformErrorMessage = (msg) => {
      throw new BadRequestError(msg);
    };

    await expect(
      requestValidation(badSchema, {
        extractValidationContentFromRequest: (_, req) => req.body,
        transformErrorMessage,
      })(fakeCtx, fakeReq)
    ).rejects.toThrowError(/Uncategorized error/);
  });
});
