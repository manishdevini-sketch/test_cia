const {
    CustomError,
    HttpStatusCodes,
    InternalError,
    BadRequestError
  } = require('@cp/common');
  const { fileStatus } = require('../../controller/FileDownloadController');
  const azureController = require('../../http-file-status-get/index');
  const { invalidateCITableCache } = require('../../utils/invalidate-ci-table-cache');
  
  jest.mock('../../controller/FileDownloadController', () => ({
    fileStatus: jest.fn(),
  }));
  
  jest.mock("../../utils/invalidate-ci-table-cache", () => ({
    invalidateCITableCache: jest.fn().mockResolvedValue(true),
  }));
  
  jest.mock('../../config/database', () => {
    const originalModule = jest.requireActual('../../config/mockSequelize');
    return {
      ...originalModule,
      query: jest.fn(),
      QueryTypes: {
        RAW: 'raw',
        SELECT: 'select',
      },
      define: jest.fn(),
    };
  });
  
  jest.mock('@cp/common', () => ({
    ...jest.requireActual('@cp/common'),
    auth: jest.fn((ctx) => {
      ctx.email = 'johndoe@cmp.com';
    }),
    routeGuard: jest.fn(() => jest.fn()),
    clientRecordGuard: jest.fn((guardFunction) => guardFunction),
    readGuard: jest.fn(() => jest.fn()),
    writeGuard: jest.fn(() => jest.fn()),
    retrieveClientUIdFromProgramUId: jest.fn(),
    retrieveClientUIdFromProjectUId: jest.fn(),
    middleware: jest.fn().mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req);
      }
      await handler(context, req);
    }),
  }));
  
  jest.mock('@senacor/azure-function-middleware', () => ({
    requestValidation: jest.fn().mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate(req.body);
      if (error) {
        options.transformErrorMessage(error.message);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
  }));
  
  describe('http-file-status-get', () => {
    let context;
    let req;
  
    beforeEach(() => {
      context = {
        userInfoUId: '035b703d-2e7e-4b69-89cc-545382177666',
        res: {},
      };
      req = {
        query: {
          projectId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
          topic: 'STAKEHOLDER',
        },
      };
    });
  
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it('success scenario - file status retrieved', async () => {
      const mockFile = { status: 'Completed' };
      fileStatus.mockResolvedValue(mockFile);
  
      await azureController(context, req);
  
      expect(context.res.body).toEqual({
        success: true,
        data: mockFile,
      });
    });
  
    it('status failed - file status retrieval failed', async () => {
      const mockFile = { status: 'Failed' };
      fileStatus.mockResolvedValue(mockFile);
  
      await azureController(context, req);
  
      expect(context.res.status).toEqual(422); // Status code for "Unprocessable Entity"
      expect(context.res.body).toEqual({
        success: true,
        data: mockFile,
      });
    });
  
    it('file not found error - fileStatus throws NOT_FOUND', async () => {
      fileStatus.mockRejectedValue({
        statusCode: HttpStatusCodes.NOT_FOUND,
      });
  
      await expect(azureController(context, req)).rejects.toThrow(CustomError);
    });
  
    it('schema validation - missing projectId', async () => {
      req.query.projectId = null;
  
      await expect(azureController(context, req)).rejects.toThrow(CustomError);
    });
  
    it('schema validation - missing topic', async () => {
      req.query.topic = null;
  
      await expect(azureController(context, req)).rejects.toThrow(CustomError);
    });
  
    it('schema validation - invalid projectId format', async () => {
      req.query.projectId = 'invalid-project-id';
  
      await expect(azureController(context, req)).rejects.toThrow(CustomError);
    });
  
    it('schema validation - invalid topic', async () => {
      req.query.topic = 'INVALID_TOPIC';
  
      await expect(azureController(context, req)).rejects.toThrow(CustomError);
    });

    it('schema validation - invalid type', async () => {
        req.query.topic = 1;
    
        await expect(azureController(context, req)).rejects.toThrow(CustomError);
      });

      it('schema validation - invalid param', async () => {
        req.query.test = 1;
    
        await expect(azureController(context, req)).rejects.toThrow(CustomError);
      });
  
    it('success scenario - file status with invalid topic', async () => {
      req.query.topic = 'STAKEHOLDER'; // Valid topic
  
      const mockFile = { status: 'Completed' };
      fileStatus.mockResolvedValue(mockFile);
  
      await azureController(context, req);
  
      expect(context.res.body).toEqual({
        success: true,
        data: mockFile,
      });
    });
  });
  