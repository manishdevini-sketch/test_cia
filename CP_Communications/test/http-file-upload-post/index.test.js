
jest.mock("../../config/mssqldatabase", () => ({}));
jest.mock("../../redis", () => ({ redis: {} }));
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: { RAW: "raw", SELECT: "select" },
    define: jest.fn(),
  };
});

jest.mock("@cp/common", () => {
  const original = jest.requireActual("@cp/common");
  return {
    ...original,
    retrieveClientUIdFromProgramUId: jest.fn(
      () => "1B81D570-E4F0-432F-AC86-DE29CF03E36A"
    ),
    retrieveClientUIdFromProjectUId: jest.fn(
      () => "1B81D570-E4F0-432F-AC86-DE29CF03E36A"
    ),
    clientRecordGuard: jest.fn(() =>
      jest.fn((ctx, req) => {
        ctx.clientUId = "1B81D570-E4F0-432F-AC86-DE29CF03E36A";
        return Promise.resolve();
      })
    ),
    middleware: jest
      .fn()
      .mockImplementation((middlewares, handler) => async (context, req) => {
        for (const middleware of middlewares) {
          await middleware(context, req);
        }
        await handler(context, req);
      }),
  };
});

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((_schema, options) => async (context, req) => {
      if (!req.query?.fileName) {
        options.transformErrorMessage("Missing 'fileName' in query");
      }
    }),
}));

jest.mock("../../controller/fileDownloadController", () => ({
  fileUpload: jest.fn(),
  resMiddlewareToHandleFile: jest.fn(),
}));

const { BadRequestError ,
  retrieveClientUIdFromProgramUId,retrieveClientUIdFromProjectUId} = require("@cp/common");
const azureController = require("../../http-file-upload-post/index");
const {
  fileUpload,
  resMiddlewareToHandleFile,
} = require("../../controller/fileDownloadController");

describe("Azure Function - http-file-upload-post", () => {
  let context;
  let req;

  beforeEach(() => {
    req = {
      query: {
        fileName: "mock-file.csv",
      },
    };

    context = {
      log: jest.fn(),
      res: {},
      bindingData: {},
      req: {
        query: {
          fileName: "mock-file.csv",
        },
      },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A",
      userInfoUId: "C091418E-0B8E-42F0-91C4-16950EEAD413",
      roles: ["EnterpriseAdmin_Editor_Access"],
    };

    jest.clearAllMocks();
  });

  it("should return 200 and file buffer on successful download", async () => {
    const mockBuffer = Buffer.from("mock csv content");
    fileUpload.mockResolvedValue(mockBuffer);

    await azureController(context, req);
    expect(context.res.status).toBe(200);
  });

  it("should handle missing fileName with 400", async () => {
    req.query = {};
    context.req.query = {};
    try {
      await azureController(context, req);
    } catch (error) {
      expect(error.body.msg).toEqual("Missing 'fileName' in query");
    }
  });

  it("should handle error during download with 500", async () => {
    const error = new Error("Download failed");
    fileUpload.mockRejectedValue(error);
    try {
      await azureController(context, req);
    } catch (error) {
      expect(error.body.msg).toEqual("Error: Download failed");
    }
  });
});

describe("http-file-upload-post Middleware Tests", () => {
  let context;
  let req;

  beforeEach(() => {
    req = {
      body: {
        clientId: "1B81D570-E4F0-432F-AC86-DE29CF03E36A",
        projectId: "1EB2AA24-B4F5-4888-A14F-016E52B9B215",
        fileData: "Sample file data",
      },
    };
    context = {
      log: jest.fn(),
      res: {},
      userInfoUId: "C091418E-0B8E-42F0-91C4-16950EEAD413",
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario - File upload", async () => {
    mockFileUpload.mockResolvedValueOnce({ fileId: "12345", fileName: "testFile.txt" });

    await handler(context, req);

    expect(mockFileUpload).toHaveBeenCalledWith(req.body, context.userInfoUId);
    expect(context.res).toEqual({
      status: 200,
      body: {
        success: true,
        data: { fileId: "12345", fileName: "testFile.txt" },
      },
    });
  });

  it("Failure Scenario - Validation error", async () => {
    req.body = {}; // Missing required fields

    await expect(handler(context, req)).rejects.toThrow("Validation error");
  });

  it("Failure Scenario - CustomError from fileUpload", async () => {
    mockFileUpload.mockRejectedValueOnce({
      message: "File size exceeds limit",
      status: 422,
    });

    await expect(handler(context, req)).rejects.toThrow("File size exceeds limit");
  });

  it("Failure Scenario - InternalError for unexpected error", async () => {
    mockFileUpload.mockImplementation(() => {
      throw new Error("Unexpected error");
    });

    await expect(handler(context, req)).rejects.toThrow("Unexpected error");
  });

  it("Middleware - routeGuard validation", async () => {

    await handler(context, req);

    expect(mockRouteGuard).toHaveBeenCalledWith([
      "EnterpriseAdminEditor",
      "OrganizationEditor",
      "ProgramEditor",
      "ProjectEditor",
    ]);
  });

  it("Middleware - clientRecordGuard validation for clientId", async () => {

    await handler(context, req);

    expect(mockClientRecordGuard).toHaveBeenCalledWith(expect.any(Function));
    expect(mockClientRecordGuard).toHaveBeenCalledWith(expect.any(Function));
  });

  it("Middleware - requestValidation transformation", async () => {

    await handler(context, req);

    expect(mockRequestValidation).toHaveBeenCalledWith(expect.any(Object), expect.any(Object));
  });
});
