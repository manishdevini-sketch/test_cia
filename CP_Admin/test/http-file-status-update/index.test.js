jest.mock("../../controller/FileDownloadController", () => ({
  updateFileProcessingDetailStatus: jest.fn(),
}));

const { InternalError } = require("@cp/common");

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
        fileProcessingDetailId: context.req.body.fileProcessingDetailId,
        selectedTopic: context.req.body.selectedTopic,
        fileStatus: context.req.body.fileStatus,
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
  updateFileProcessingDetailStatus,
} = require("../../controller/FileDownloadController");
const azureController = require("../../http-file-status-update/index");

describe("Test Case for http-file-status-update Azure Func", () => {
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
        fileProcessingDetailId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        selectedTopic: "BUSINESSPROCESSHIERARCHY",
        fileStatus: "Seen",
      },
    };

    context.req = {
      body: {
        fileProcessingDetailId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        selectedTopic: "BUSINESSPROCESSHIERARCHY",
        fileStatus: "Seen",
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null Body", async () => {
    updateFileProcessingDetailStatus.mockResolvedValue([]);
    await azureController(context, req);
    expect(context.res.body).toHaveProperty("data");
  });

  it("Success Scenario Response", async () => {
    const rs = {
      adminFileProcessingDetailId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
    };
    updateFileProcessingDetailStatus.mockResolvedValue(rs);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
  });

  it("Catch Block Error Handling", async () => {
    updateFileProcessingDetailStatus.mockRejectedValue(
      new Error("Internal Error Occured")
    );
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

  it("Validation Error - Invalid value in 'fileStatus'", async () => {
    req.body = {
      fileProcessingDetailId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      selectedTopic: "BUSINESSPROCESSHIERARCHY",
      fileStatus: "InvalidStatus",
    };
    context.req.body = req.body;
    await expect(azureController(context, req)).rejects.toMatchObject({
      status: 422,
      message: expect.stringContaining("must be one of"),
    });
  });
  it("Validation Error - Missing required field 'fileStatus'", async () => {
    req.body = {
      fileProcessingDetailId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      selectedTopic: "BUSINESSPROCESSHIERARCHY",
    };

    context.req.body = req.body;

    await expect(azureController(context, req)).rejects.toMatchObject({
      status: 400,
      message: expect.stringContaining("is required"),
    });
  });
});
