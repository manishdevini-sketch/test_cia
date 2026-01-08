const azureController  = require('../../http-file-upload-status-get/index');
jest.mock("../../controller/FileDownloadController", () => ({
  fileUploadStatus: jest.fn(),
  }));
const { CustomError, InternalError } = require('@cp/common');
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
      SELECT: "select"
    },
    define: jest.fn(),
  };
});

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn(() => jest.fn()),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req)
      }
      await handler(context, req)
    }),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        clientId: context.req.query.clientId, 
        topic: context.req.query.topic
      });
      if (error) {
        options.transformErrorMessage(error.details[0].path[0] === "string.base" ? error.details[0].message : [error]);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const {
  fileUploadStatus
  } = require("../../controller/FileDownloadController");

describe('Test Case for file status GET Azure Func', () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      userInfoUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
      log: jest.fn(),
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
    }
    req = {query:{clientId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',topic: "BUSINESSPROCESSHIERARCHY"}}
    context.req = {
      query:{clientId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',topic: "BUSINESSPROCESSHIERARCHY"},
    }
  })

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return file status successfully', async () => {
    const result = {
          Status: "InProgress",
          AdminFileProcessingDetailId: "0A88A701-E5AB-4922-9C41-F6F9AFC6C462",
          ProgressIndicator: "Uploading"      
  };
    fileUploadStatus.mockResolvedValue(result);

    await azureController(context, req);

    expect(context.res.body).toEqual({
      success: true,
      data: result,
    });
  });

  it('should return 422 if file status is Failed', async () => {
    const file = { status: 'Failed' };
    fileUploadStatus.mockResolvedValue(file);

    await azureController(context, req);

    expect(context.res.status).toBe(422);
    expect(context.res.body).toEqual({
      success: true,
      data: file,
    });
  });

  it('should throw InternalError for other errors', async () => {
    const error = new Error('Internal error');
    fileUploadStatus.mockRejectedValue(error);

    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});