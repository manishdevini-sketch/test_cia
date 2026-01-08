const azureController = require("../../http-file-upload-notification-status-get/index");
jest.mock("../../controller/FileDownloadController", () => ({
  getNotificationStatus: jest.fn(),
}));
const {
  CustomError,
  InternalError,
  retrieveClientUIdFromProjectUId,
  BadRequestError,
} = require("@cp/common");
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
      SELECT: "select",
    },
    define: jest.fn(),
  };
});

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  auth: jest.fn((ctx) => {
    ctx.email = "johndoe@cmp.com";
  }),
  routeGuard: jest.fn(() => jest.fn()),
  // clientRecordGuard: jest.fn(() => jest.fn()),

  clientRecordGuard: jest.fn((fn) => jest.fn((ctx, req) => fn(ctx, req))),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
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
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        projectId: context.req.query.projectId,
      });
      if (error) {
        options.transformErrorMessage(
          error.details[0].path[0] === "string.base"
            ? error.details[0].message
            : [error]
        );
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const {
  getNotificationStatus,
} = require("../../controller/FileDownloadController");

const { requestValidation } = require("@senacor/azure-function-middleware");

describe("Test Case for file status GET Azure Func", () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      userInfoUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
      log: jest.fn(),
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
    };
    req = { query: { projectId: "11ECAE4D-FDD3-46C9-8A2E-73671E100CFE" } };
    context.req = {
      query: { projectId: "11ECAE4D-FDD3-46C9-8A2E-73671E100CFE" },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return nnotification status successfully", async () => {
    const result = {
      name: "T240686.02.EE",
      emailId: "T240686.02.EE@accenture.com",
      fileProcessingDetailId: "F3C6BF04-0061-48D0-A1E8-C9D00F361354",
      projectId: "3415BB37-867A-4E7B-9C48-8C5A06C70768",
      topic: "CHANGEIMPACT",
      status: "Failed",
      createdBy: "C1EC855E-1DEB-4C1D-8BF8-E9911A2C6CB6",
      modifiedBy: "C1EC855E-1DEB-4C1D-8BF8-E9911A2C6CB6",
      modifiedOn: "2025-03-04T11:28:04.347Z",
    };
    getNotificationStatus.mockResolvedValue(result);
    await azureController(context, req);
    expect(context.res.body).toHaveProperty("data");
  });

  it("should throw InternalError for other errors", async () => {
    const error = new Error("Internal error");
    getNotificationStatus.mockRejectedValue(error);
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("should throw InternalError for other errors", async () => {
    const error = new Error("Internal error");
    getNotificationStatus.mockRejectedValue(error);
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("should throw CustomError for invalid projectId (UUID format)", async () => {
    context.req.query.projectId = "invalid-uuid";
    req.query.projectId = "invalid-uuid";

    requestValidation.mockImplementation(
      (_, options) => async (context, req) => {
        options.transformErrorMessage("projectId must be a valid GUID");
      }
    );

    await expect(azureController(context, req)).rejects.toThrow(
      BadRequestError
    );
  });

  it("should call retrieveClientUIdFromProjectUId inside clientRecordGuard", async () => {
    retrieveClientUIdFromProjectUId.mockResolvedValue("mock-client-id");
    getNotificationStatus.mockResolvedValue({ name: "Test" });

    await azureController(context, req);

    expect(retrieveClientUIdFromProjectUId).toHaveBeenCalledWith(
      expect.any(Object), // Sequelize instance
      "11ECAE4D-FDD3-46C9-8A2E-73671E100CFE"
    );
  });
});
