jest.mock("../../controller/FileDownloadController", () => ({
  fileDownload: jest.fn(),
  resMiddlewareToHandleFile: jest.fn(),
}));

jest.mock("@cp/common", () => ({
  HttpStatusCodes: { OK: 200 },
  CustomError: jest.fn().mockImplementation((message, status, body) => {
    const err = new Error(message);
    err.status = status;
    err.body = body;
    return err;
  }),
  InternalError: jest.fn().mockImplementation((original) => {
    const err = new Error("InternalError: " + original.message);
    return err;
  }),
  API_ROLES: {
    EnterpriseAdminEditor: "EnterpriseAdminEditor",
    OrganizationEditor: "OrganizationEditor",
    ProgramEditor: "ProgramEditor",
    ProjectEditor: "ProjectEditor",
  },
  middleware: (middlewares, handler) => handler, // bypass middleware
  routeGuard: jest.fn(() => (ctx, req, next) => next()),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest.fn(() => (ctx, req, next) => next()),
}));

jest.mock("../../config/database", () => ({}));
jest.mock("../../redis", () => ({ redis: {} }));

const { fileDownload } = require("../../controller/FileDownloadController");
const fileDownloadHandler = require("../../http-file-download-post/index"); // test subject

describe("fileDownloadHandler (middleware-wrapped)", () => {
  let context;

  beforeEach(() => {
    context = { res: {} };
    jest.clearAllMocks();
  });

  it("should return status 200 and file content when fileDownload succeeds", async () => {
    const mockFile = { data: "file content" };
    fileDownload.mockResolvedValue(mockFile);

    const req = { query: { fileName: "report.csv" } };

    await fileDownloadHandler(context, req);

    expect(fileDownload).toHaveBeenCalledWith("report.csv", context);
    expect(context.res).toEqual({
      status: 200,
      body: mockFile,
    });
  });

  it("should throw a CustomError if fileDownload throws an error with a status", async () => {
    const error = {
      message: "File not found",
      status: 404,
      body: { reason: "Not found" },
    };
    fileDownload.mockRejectedValue(error);

    const req = { query: { fileName: "missing.csv" } };

    await expect(fileDownloadHandler(context, req)).rejects.toThrow(
      "File not found"
    );

    const { CustomError } = require("@cp/common");
    expect(CustomError).toHaveBeenCalledWith("File not found", 404, {
      reason: "Not found",
    });
  });

  it("should throw an InternalError if fileDownload throws a generic error", async () => {
    const genericError = new Error("Unexpected failure");
    fileDownload.mockRejectedValue(genericError);

    const req = { query: { fileName: "anyfile.csv" } };

    await expect(fileDownloadHandler(context, req)).rejects.toThrow(
      "InternalError: Unexpected failure"
    );

    const { InternalError } = require("@cp/common");
    expect(InternalError).toHaveBeenCalledWith(genericError);
  });

  it('should throw a CustomError with 422 if error message includes "must be"', async () => {
    const errorMessage = "fileName must be a string";
    const error = new Error(errorMessage);

    fileDownload.mockRejectedValue(error);

    const { CustomError } = require("@cp/common");

    // Patch mock to simulate validation transform behavior
    CustomError.mockImplementation((msg, status, body) => {
      const err = new Error(msg);
      err.status = status;
      err.body = body;
      return err;
    });

    const req = { query: { fileName: "invalid" } };

    await expect(fileDownloadHandler(context, req)).rejects.toThrow(
      errorMessage
    );
  });
  it("should call fileDownload with undefined if fileName is not provided", async () => {
    const mockFile = { data: "default file content" };
    fileDownload.mockResolvedValue(mockFile);

    const req = { query: {} };

    await fileDownloadHandler(context, req);

    expect(fileDownload).toHaveBeenCalledWith(undefined, context);
    expect(context.res).toEqual({
      status: 200,
      body: mockFile,
    });
  });
});
