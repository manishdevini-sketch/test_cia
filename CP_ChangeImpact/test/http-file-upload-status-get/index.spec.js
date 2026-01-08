const { BadRequestError, InvalidParamError } = require("@cp/common");
const {
    fileUploadStatus
} = require("../../controller/ChangeImpactFileUploadController");
const handler = require("../../http-file-upload-status-get");
const { context: defaultContext } = require("../defaults");
const { CustomError } = require("@cp/common/src/errors");

jest.mock("../../config/database", () => require("../mock-sequelize"));

jest.mock("../../controller/ChangeImpactFileUploadController", () => ({
    fileUploadStatus : jest.fn(),
  }));

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn(() => jest.fn()),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProgramUId: jest.fn(),
  retrieveClientUIdFromProjectUId: jest.fn(),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req)
      }
      await handler(context, req)
    }),
  AzureBlobService: jest.fn()
}))


jest.mock("@senacor/azure-function-middleware", () => ({
  ...jest.requireActual("@senacor/azure-function-middleware"),
  __esModule: true,
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        ...req.query,
      });
      if (error) {
        options.transformErrorMessage(error.message);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));


describe("Test Case for http-template-get Azure Func", () => {
  let context;
  let req;

  beforeEach(() => {
    req = {
      query: {
        projectId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      },
    };
    context = { 
      ...defaultContext,
      req,
      res: {},
    }
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  

  it("Success Scenario", async () => {
    req.query = {
        projectId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
    };
    
    fileUploadStatus.mockResolvedValue([]);

    await handler(context, req);

    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("should throw invalid param error", async () => {
    req.query = {projectId:1};
    expect(handler(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("should throw Bad request err1", async () => {
    req.query = {id:1};
    expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });

  it("should throw Bad Request error", async () => {
    req.query = {};
    expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });


it("should throw a custom error when no files are associated with the project", async () => {  
    const CustomError = {
      message: "No files associated with the project.",
      status: 404,
      body: {
        success: false,
        error: "No files associated with the project.",
      },
    };
    fileUploadStatus.mockRejectedValue(CustomError);
    const req = { query: { projectId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B" } };
    await expect(handler(context, req)).rejects.toThrow(
      expect.objectContaining({
        message: CustomError.message,
        status: CustomError.status,
      })
    );
})
})