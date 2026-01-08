const { InternalError, CustomError, HttpStatusCodes} = require('@cp/common')
const {
  organizationBulkUploadDatav3,
} = require('../../controller/OrganizationController_v2')
const azureController = require('../../http-organization-bulk-upload-post-v3/index')

jest.mock('../../controller/OrganizationController_v2', () => ({
  organizationBulkUploadDatav3: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common/src/middleware/auth', () =>
  jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  })
)

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn(() => jest.fn()),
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

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate(req.body)
      if (error) {
        options.transformErrorMessage(error.message)
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for http-organization-bulk-upload-post-v3 Download GET Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      userInfoUId: 'c2db8f5b-b3b4-4e5e-90e1-17cc99b6c736',
      emai:'test@accenture.com'
    }
    req = {
      body: {
        fileName: 'abc.csv',
        clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      },
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should return 200 on successful organization bulk upload', async () => {
    const mockResponse = {
      success: true, 
      totalRecord: 10,
      errorFileName: null,
      error: null,
      fileProcessingDetailId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
    };
  
    req.body = {
      fileName: 'valid.csv',
      clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      fileProcessingDetailId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
    };
  
    const { organizationBulkUploadDatav3 } = require('../../controller/OrganizationController_v2');
    organizationBulkUploadDatav3.mockResolvedValue(mockResponse);
  
    await azureController(context, req);
  
    expect(context.res.status).toBe(HttpStatusCodes.OK);
    expect(context.res.body).toEqual({
      success: true,
      data: {
        totalRecord: mockResponse.totalRecord,
        errorFileName: mockResponse.errorFileName,
        error: mockResponse.error,
        fileProcessingDetailId: mockResponse.fileProcessingDetailId
      }
    });
  });
  
  
  it('should return 422 when invalid data found in CSV during upload', async () => {
    const mockResponse = {
      success: false, 
      totalRecord: 0,
      errorFileName: 'invalid_rows.csv',
      error: 'Some rows failed validation',
      fileProcessingDetailId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
    };
  
    req.body = {
      fileName: 'invalid.csv',
      clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      fileProcessingDetailId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
    };
  
    const { organizationBulkUploadDatav3 } = require('../../controller/OrganizationController_v2');
    organizationBulkUploadDatav3.mockResolvedValue(mockResponse);
  
    await azureController(context, req);
  
    expect(context.res.status).toBe(HttpStatusCodes.UNPROCESSABLE_ENTITY);
    expect(context.res.body).toEqual({
      success: false,
      data: {
        totalRecord: mockResponse.totalRecord,
        errorFileName: mockResponse.errorFileName,
        error: mockResponse.error,
        fileProcessingDetailId: mockResponse.fileProcessingDetailId
      }
    });
  });
  

  it('Schema Error scenario', async () => {
    req.body.fileName = 'abc'
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Error Uknown param', async () => {
    req.body = { ...req.body, a: 1 }
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Invaild file name', async () => {
    req.body.fileName = 1
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Invaild FileType', async () => {
    req.body.fileName = 'abc.txt'
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Data not found Error Handling', async () => {
    organizationBulkUploadDatav3.mockImplementation(() => {
      const error = new Error('File not found')
      error.statusCode = 404
      throw error
    })
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

 
  it('file size >10 MB error', async () => {
    organizationBulkUploadDatav3.mockRejectedValue({ status: HttpStatusCodes.UNPROCESSABLE_ENTITY, body: {
      error: "File size exceeds 10 MB"
    } })
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
  
  it('should throw CustomError when fileProcessingDetailId is missing', async () => {
    delete req.body.fileProcessingDetailId;
  
    try {
      await azureController(context, req);
      // Fail the test if no error is thrown
      throw new Error('Expected CustomError but no error was thrown');
    } catch (e) {
      console.log('Thrown error instance:', e.constructor.name, e.message);
  
      expect(e).toBeInstanceOf(Error);
      expect(e.constructor.name).toBe('CustomError'); 
      expect(e.message).toContain('FileProcessingDetailId');
      expect(e.statusCode || e.status).toBe(400); 
    }
  });
  

  
  it('file name null', async () => {
    req.body.fileName = null;
    await expect(azureController(context, req)).rejects.toThrowError(
      CustomError
    )
  })
  it('file name format wrong', async () => {
    req.body.fileName = "abc.txt";
    await expect(azureController(context, req)).rejects.toThrowError(
      CustomError
    )
  })
  it('clientid null', async () => {
    req.body.fileName = "abc.csv";
    req.body.clientId = null;
    await expect(azureController(context, req)).rejects.toThrowError(
      CustomError
    )
  })


  it('file name required', async () => {    
    delete req.body.fileName;
    await expect(azureController(context, req)).rejects.toThrowError(
      CustomError
    )
  })

  it('should throw CustomError when statusCode is 404 (File not found)', async () => {
    const error = new Error('Not found');
    error.statusCode = HttpStatusCodes.NOT_FOUND;
  
    const { organizationBulkUploadDatav3 } = require('../../controller/OrganizationController_v2');
    organizationBulkUploadDatav3.mockRejectedValue(error);
  
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it('should throw CustomError when status is 422 with body', async () => {
    const error = new Error('Unprocessable');
    error.status = HttpStatusCodes.UNPROCESSABLE_ENTITY;
    error.body = { error: 'Invalid data in CSV' };
  
    const { organizationBulkUploadDatav3 } = require('../../controller/OrganizationController_v2');
    organizationBulkUploadDatav3.mockRejectedValue(error);
  
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  
  it('should throw CustomError when status is 500 (Internal Server Error)', async () => {
    const error = new Error('Server error');
    error.status = HttpStatusCodes.INTERNAL_SERVER_ERROR;
    error.body = { error: 'Unexpected server error' };
  
    const { organizationBulkUploadDatav3 } = require('../../controller/OrganizationController_v2');
    organizationBulkUploadDatav3.mockRejectedValue(error);
  
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });
  
  it('should throw InternalError for unhandled error structure', async () => {
    req.body = {
      fileName: 'unexpected.csv',
      clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      fileProcessingDetailId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
    };
  
    const error = new Error('Unexpected exception');
    const { organizationBulkUploadDatav3 } = require('../../controller/OrganizationController_v2');
    organizationBulkUploadDatav3.mockRejectedValue(error);
  
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
  
  

  it('should throw validation error when clientId is missing', async () => {
    delete req.body.clientId;
  
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });
  
  it('should throw CustomError when fileProcessingDetailId is not a valid UUID', async () => {
    req.body = {
      fileName: 'invalid.csv',
      clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      fileProcessingDetailId: 'not-a-uuid' 
    };
  
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });
  
  
})
