const azureController  = require('../../http-file-status-get/index');
jest.mock("../../controller/FileDownloadController", () => ({
    fileStatus: jest.fn(),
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

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
  }),
}));

jest.mock("@cp/common", () => ({
    ...jest.requireActual("@cp/common"),
    __esModule: true,
    routeGuard: jest.fn(() => jest.fn()),
    clientRecordGuard: jest.fn((ctx) => {
      ctx.roles = [{UserInfoUId:'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',ClientUId:'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'}]
      ctx.userInfoUId='QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
      ctx.clientUId='ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
      return ctx
    }),
    readGuard: jest.fn(() => jest.fn()),
    writeGuard: jest.fn(() => jest.fn()),
    retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
    retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
    middleware: jest
      .fn()
      .mockImplementation((middlewares, handler) => async (context, req) => {
        for (const middleware of middlewares) {
          await middleware(context, req)
        }
        await handler(context, req)
      }),
  }))

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        projectId: context.req.params.projectId, 
        topic: context.req.params.topic      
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
    fileStatus
  } = require("../../controller/FileDownloadController");

describe('Test Case for file status GET Azure Func', () => {
  let context;
  let req;

  beforeEach(() => {
    req = { query: {},params: {} };
    context = {
        log: jest.fn(),
        log: { info: jest.fn() },
        done: jest.fn(),
        res: { status: {}, body: {} },
        bindingData: {},
        req: { query: {}, params: {} },
        userInfoUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
        clientUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAF',
        roles: ['Organization_Editor_Access']
      };

    context.req.query = {
        projectId: '5EE07F9F-EDB2-4F0D-8603-035250871AAM',
        topic: "COMMUNICATION"
    };
    context.req.params = {
        projectId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        topic: "COMMUNICATION",
        clientUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAF',
    };
    req = {query:{projectId: '5EE07F9F-EDB2-4F0D-8603-035250871AAM',topic: "COMMUNICATION"}}
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return file status successfully', async () => {
    const file = { status: 'Success' };
    fileStatus.mockResolvedValue(file);

    await azureController(context, req);

    expect(context.res.body).toEqual({
      success: true,
      data: file,
    });
  });

  it('should return 422 if file status is Failed', async () => {
    const file = { status: 'Failed' };
    fileStatus.mockResolvedValue(file);

    await azureController(context, req);

    expect(context.res.status).toBe(422);
    expect(context.res.body).toEqual({
      success: true,
      data: file,
    });
  });

  it("failure Scenario", async () => {
    fileStatus.mockImplementation(() => {
        const error = new Error("File not found")
        error.statusCode = 404
        throw error
      });
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('should throw InternalError for other errors', async () => {
    const error = new Error('Internal error');
    fileStatus.mockRejectedValue(error);

    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});