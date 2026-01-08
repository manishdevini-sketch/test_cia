const { BadRequestError, InternalError, InvalidParamError, ForbiddenError } = require("@cp/common");
const { previousUpload } = require("../../controller/PreviousUploadController");
const handler = require("../../http-previous-upload-list");

jest.mock('../../config/database', () => require('../../config/mockSequelize'));

jest.mock("../../controller/PreviousUploadController", () => {
  const originalModule = jest.requireActual("../../controller/PreviousUploadController");
  return {
    __esModule: true,
    ...originalModule,
    previousUpload: jest.fn(),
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
    ctx.roles = [{ UserInfoUId: 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A', ClientUId: 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B' }];
    ctx.userInfoUId = 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A';
    ctx.clientUId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B';
    return ctx;
  }),
  readGuard: jest.fn(() => jest.fn()),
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

describe("Test Case for http-previous-upload-list Azure Func", () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      log: jest.fn(),
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {} },
    };
    req = {
      body: {
        type: "STAKEHOLDER",
        projectId: "F42E82BA-99B9-4207-80FA-0BF39F1062C9",
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    const mockData = [
      {
        fileName: "StakeholderGroups_Digital Transformation-SC_12-Jan-2025_00-30 (1).csv",
        userName: "T240686.02.EE",
        lastModifiedOn: "2025-01-11T19:18:42.913Z",
        emailId: "T240686.02.EE@ds.dev.accenture.com",
        type: "Stakeholder",
        status: "SUCCESS",
        transactionType: "Upload",
      },
      {
        fileName: "StakeholderGroups_Export_28-Mar-2024_P2.csv",
        userName: "T240686.02.PE",
        lastModifiedOn: "2024-05-13T09:38:08.590Z",
        emailId: "T240686.02.PE@ds.dev.accenture.com",
        type: "Stakeholder",
        status: "SUCCESS",
        transactionType: "Upload",
      },
      {
        fileName: "StakeholderGroups_Export_28-Mar-2024_P2",
        userName: "T240686.02.PE",
        lastModifiedOn: "2024-05-08T11:34:53.460Z",
        emailId: "T240686.02.PE@ds.dev.accenture.com",
        type: "Stakeholder",
        status: "SUCCESS",
        transactionType: "Upload",
      },
    ];

    previousUpload.mockResolvedValue(mockData);
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
    expect(context.res.body.data).toEqual(mockData);  // Expecting the mock data to match the response
  });

 

  it("should throw invalid req error when request body is empty", async () => {
    req.body = {};
    await expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });

  it("should throw invalid param error when invalid type is provided", async () => {
    req.body.type = 1;  // Invalid type
    await expect(handler(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("should handle service error when there is an internal server error", async () => {
    const error = new InternalError();
    previousUpload.mockRejectedValue(error);
    await expect(handler(context, req)).rejects.toThrow(InternalError);
  });

  it("should return null when no data is found in the database", async () => {
    previousUpload.mockResolvedValue(null);  // Simulating no data found in the database
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data", null);  // Expecting null data case
  });
});
