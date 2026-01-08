jest.mock("../../controller/FileDownloadController", () => ({
  updateCiCommSgNotificationStatus: jest.fn(),
}));

const { InternalError, CustomError } = require("@cp/common");

jest.mock("../../config/database", () => require("../../config/mockSequelize"));

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return "90D4EFAE-4CED-4EA0-84FD-568514A374A2";
  }),
}));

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
        projectId: context.req.body.projectId,
        fileProcessingDetailId: context.req.body.fileProcessingDetailId,
        topic: context.req.body.topic,
      });
      if (error) {
        options.transformErrorMessage(JSON.stringify(error));
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const {
  updateCiCommSgNotificationStatus,
} = require("../../controller/FileDownloadController");
const azureController = require("../../http-file-upload-notification-post/index");

describe("Test Case for update notification status Azure Func", () => {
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
        projectId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        fileProcessingDetailId: "CFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        topic: "STAKEHOLDER",
      },
    };

    context.req = {
      body: {
        projectId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        fileProcessingDetailId: "CFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        topic: "STAKEHOLDER",
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null Body", async () => {
    updateCiCommSgNotificationStatus.mockResolvedValue([]);
    await azureController(context, req);
    expect(context.res.body).toHaveProperty("data");
  });

  it("Success Scenario Response", async () => {
    const rs = {
      message: "Success",
    };
    updateCiCommSgNotificationStatus.mockResolvedValue(rs);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
  });

  it("Catch Block Error Handling", async () => {
    updateCiCommSgNotificationStatus.mockRejectedValue(
      new Error("Internal Error Occured")
    );
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("Schema security Error", async () => {
    req.body = {
      projectId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      fileProcessingDetailId: "CFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      topic: "<script>alert('XSS');</script>",
    };
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("Schema validation error - required field missing", async () => {
    req.body = {
      fileProcessingDetailId: "CFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      topic: "STAKEHOLDER",
      // projectId is missing
    };

    context.req.body = req.body;

    await expect(azureController(context, req)).rejects.toThrow("required");
  });
  it("Schema validation error - invalid dropdown topic", async () => {
    req.body = {
      projectId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      fileProcessingDetailId: "CFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      topic: "Invalid$$Topic%%",
    };

    context.req.body = req.body;

    await expect(azureController(context, req)).rejects.toThrow("dropdown");
  });

  it("Catch block - error with status triggers CustomError", async () => {
    const customErr = new CustomError("Forbidden", 403, {});

    updateCiCommSgNotificationStatus.mockRejectedValue(customErr);

    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });
});
