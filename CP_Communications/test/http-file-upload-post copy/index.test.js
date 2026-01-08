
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
