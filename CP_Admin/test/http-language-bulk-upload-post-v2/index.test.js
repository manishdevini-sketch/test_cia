const {
  CustomError,
  HttpStatusCodes,
  InternalError,
  InvalidParamError,
} = require('@cp/common')
const { bulkUploadDataV2 } = require('../../controller/LanguageController')
const azureController = require('../../http-language-bulk-upload-post-v2')

jest.mock('../../controller/LanguageController')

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

describe('http-language-bulk-upload-post-v2', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      userInfoUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      res: { headers: {} },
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

  it('success scenario', async () => {
    const success = true
    const data = {
      totalRecordToBeInserted: 2,
      totalRecordInserted: 2,
      totalFailedInserted: 0,
      errorFileName: null,
    }
    bulkUploadDataV2.mockResolvedValue({ success, ...data })

    await azureController(context, req)
    expect(context.res.status).toEqual(HttpStatusCodes.OK)
    expect(context.res.body).toEqual({ success, data })
  })

  it('failure scenario', async () => {
    const success = false
    const data = {
      totalRecordToBeInserted: 2,
      totalRecordInserted: 0,
      totalFailedInserted: 2,
      errorFileName: null,
    }
    bulkUploadDataV2.mockResolvedValue({ success, ...data })

    await azureController(context, req)
    expect(context.res.status).toEqual(HttpStatusCodes.UNPROCESSABLE_ENTITY)
    expect(context.res.body).toEqual({ success, data })
  })

  it('file not found error', async () => {
    bulkUploadDataV2.mockRejectedValue({
      statusCode: HttpStatusCodes.NOT_FOUND,
    })
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('file size >10 MB error', async () => {
    bulkUploadDataV2.mockRejectedValue({ status: HttpStatusCodes.UNPROCESSABLE_ENTITY, body: {
      error: "File size exceeds 10 MB"
    } })
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('internal server error', async () => {
    bulkUploadDataV2.mockRejectedValue({
      statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR,
    })
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('schema - missing fileName', async () => {
    req.body.fileName = null
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('schema - missing clientId', async () => {
    req.body.clientId = null
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('schema - invalid file type', async () => {
    req.body.fileName = 'abc.txt'
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  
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
})
