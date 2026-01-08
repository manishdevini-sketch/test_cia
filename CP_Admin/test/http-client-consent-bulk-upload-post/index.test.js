const { InternalError, CustomError } = require('@cp/common')

jest.mock('../../controller/ClientConsentController', () => ({
  clientConsentBulkUploadData: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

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
}))
jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest.fn().mockImplementation((schema, options) => async (context, req) => {
    const body = options.extractValidationContentFromRequest(context, req)
    const { error } = schema.validate(body)
    if (error) {
      const CustomError = require('@cp/common').CustomError
      const err = new CustomError(error.message, 422, {
        success: false,
        error: error.message,
      })
      err.statusCode = 422 
      throw err
    }
  }),
}))

const { clientConsentBulkUploadData } = require('../../controller/ClientConsentController')

const azureController = require('../../http-client-consent-bulk-upload-post/index')

const {
  validatePayloadClientConsent,
} = require('../../middleware/OrganizationSchema')
const { DataNotFound } = require('@cp/common/src/errors')

describe('Test Case for Consent Bulk upload post Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
    }
    req = {
      body: {
        fileName: 'test.csv',
        fileProcessingDetailId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      }
    }
  })
  

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should handle successful execution', async () => {

    clientConsentBulkUploadData.mockImplementation(
      jest.fn(async () => {
        return {
          message: 'Success',
          errorFileName: null,
          success:true,
          error: null,
        }
      })
    )

    await azureController(context, req)

    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    //expect(context.res.body).toHaveProperty('error')
  })

  it('should handle failed execution', async () => {

    clientConsentBulkUploadData.mockImplementation(
      jest.fn(async () => {
        return {
          message: 'Failed',
          errorFileName: null,
        }
      })
    )

    await azureController(context, req)
    expect(context.res.status).toBe(422)
    expect(context.res.body.success).toBeFalsy()
      })

  it('file not found', async () => {
    clientConsentBulkUploadData.mockImplementation(
      jest.fn(async () => {
        throw new InternalError('Test', 500);
      })
    )
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  
  it('file name null', async () => {
    req.body.fileName = null;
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

  it('schema - invalid UUID format for fileProcessingDetailId', async () => {
    req.body.fileProcessingDetailId = '1234-invalid-uuid'
    
    await expect(azureController(context, req)).rejects.toBeInstanceOf(CustomError)
  })
  

  it('should throw 404 CustomError when file is not found', async () => {
    const error = new Error('Not found')
    error.statusCode = 404
  
    clientConsentBulkUploadData.mockImplementation(() => {
      throw error
    })
  
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
  
  it('should throw 422 CustomError with error body', async () => {
    const error = new Error('Validation failed')
    error.status = 422
    error.body = { error: 'Some validation error' }
  
    clientConsentBulkUploadData.mockImplementation(() => {
      throw error
    })
  
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
  
  it('should throw validation error when fileProcessingDetailId is missing', async () => {
    delete req.body.fileProcessingDetailId
  
    await expect(azureController(context, req)).rejects.toBeInstanceOf(CustomError)
  })
  
  it('should throw validation error when fileProcessingDetailId is null', async () => {
    req.body.fileProcessingDetailId = null
  
    await expect(azureController(context, req)).rejects.toBeInstanceOf(CustomError)
  })

  it('should throw validation error when fileProcessingDetailId is missing', async () => {
    delete req.body.fileProcessingDetailId
  
    await expect(azureController(context, req)).rejects.toBeInstanceOf(CustomError)
  })
  it('should throw validation error when fileProcessingDetailId is null', async () => {
    req.body.fileProcessingDetailId = null
  
    await expect(azureController(context, req)).rejects.toBeInstanceOf(CustomError)
  })
  it('should throw validation error when fileProcessingDetailId is not a UUID', async () => {
    req.body.fileProcessingDetailId = 'not-a-uuid'
  
    await expect(azureController(context, req)).rejects.toBeInstanceOf(CustomError)
  })
})
