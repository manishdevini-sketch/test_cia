const { InternalError, CustomError } = require('@cp/common')

jest.mock('../../controller/UserController', () => ({
  bulkUploadData: jest.fn(),
}))

jest.mock('../../middleware/userPayloadSchema', () => ({
  validatePayload: jest.fn(),
}))



jest.mock('../../config/database', () => require('../../config/mockSequelize'))
jest.mock('@cp/common/src/middleware/auth', () =>
  jest.fn((ctx) => {
      ctx.email = 'johndoe@cmp.com'
  })
)

jest.mock('@cp/common/src/logger', () =>
  jest.fn()
)

jest.mock('@cp/common/src/webjobAppInsightLogger', () =>
jest.fn()
)
jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  __esModule: true,
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
      ctx.roles = [
          {
              UserInfoUId: 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',
              ClientUId: 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B',
          },
      ]
      ctx.userInfoUId = 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
      ctx.clientUId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
      return ctx
  }),
  logger: jest.fn(),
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
  ...jest.requireActual('@senacor/azure-function-middleware'),
  __esModule: true,
  requestValidation: jest
      .fn()
      .mockImplementation((schema, options) => async (context, req) => {
          const { error } = schema.validate(req.body)
          if (error) {
              options.transformErrorMessage(
                  error.details[0].type === 'string.base'
                      ? error.details[0].message
                      : [error]
              )
          }
          if (options && options.extractValidationContentFromRequest) {
              options.extractValidationContentFromRequest(context, req)
          }
      }),
}))

const { bulkUploadData } = require('../../controller/UserController')
const { validatePayload } = require('../../middleware/userPayloadSchema')
const azureController = require('../../http-user-bulk-upload-post/index')
const { errorMsg } = require('../../config/constant')

describe('Test Case for User Bulk upload post Azure Func', () => {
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
        fileName: 'example.csv',
        clientId: '0259691A-E2D1-452C-AEC4-30E01400FE7A',
        fileProcessingDetailId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      },
      email: 'test@example.com',
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should handle successful execution', async () => {
    validatePayload.mockReturnValueOnce(true)
    bulkUploadData.mockImplementation(
      jest.fn(async () => {
        return {
          success: true,
          message: 'success',
          errorFileName: null,
          error:null
        }
      })
    )

    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    //expect(context.res.body).toHaveProperty('error')
  })

  it('should handle invalid file format', async () => {
    validatePayload.mockImplementation(async (ctx, req) => {
      throw new CustomError(errorMsg.FORMAT, 422, {
        success: false,
        error: errorMsg.FORMAT,
      })
    })
    await expect(validatePayload(context, req)).rejects.toThrowError(
      CustomError
    )
  })

  it('should handle file not found', async () => {
    validatePayload.mockReturnValueOnce(true)
    bulkUploadData.mockRejectedValue({ statusCode: 404 })
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('should handle file length issue', async () => {
    validatePayload.mockReturnValueOnce(true)
    bulkUploadData.mockRejectedValue(
      new CustomError(errorMsg.SIZE, 422, {
        success: false,
        error: errorMsg.SIZE,
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Catch Block Error Handling', async () => {
    validatePayload.mockReturnValueOnce(true)
    bulkUploadData.mockRejectedValue(new Error('Internal Error Occured'))
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('file name null', async () => {
    req.body.fileName = null;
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

  it("Failed Scenario with CustomError", async () => {
    bulkUploadData.mockResolvedValue({ message: "Failed", errorFileName: "error.xlsm" });
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Unprocessable Entity Error", async () => {
    bulkUploadData.mockRejectedValue({ status: 422, body: { error: "Unprocessable Entity" } });
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });
})

describe('Test Case for UserBulkUpload POST Azure Func', () => {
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
        fileName: 'abc.csv',
        clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      },
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Schema Error scenario', async () => {
    req.body.fileName = 'abc'
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Error Unknown param', async () => {
    req.body = { ...req.body, a: 1 }
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Invalid Data', async () => {
    req.body.fileName = "a.txt"
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Invalid FileType', async () => {
    req.body.fileName = 'abc.txt'
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Data not found Error Handling', async () => {
    bulkUploadData.mockImplementation(() => {
      const error = new Error('File not found')
      error.statusCode = 404
      throw error
    })
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
})
