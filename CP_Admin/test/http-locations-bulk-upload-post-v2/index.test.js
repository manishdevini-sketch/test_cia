const {
  BadRequestError,
  CustomError,
  HttpStatusCodes,
  InternalError,
  InvalidParamError,
} = require('@cp/common')
const {
  bulkUploadDatav2,
} = require('../../controller/LocationsController')
const azureController = require('../../http-locations-bulk-upload-post-v2')

jest.mock('../../controller/LocationsController')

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

describe('locations-bulk-upload-post-v2', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      userInfoUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      res: {},
    }
    req = {
      body: {
        fileName: 'abc.csv',
        clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
        fileProcessingDetailId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2' 
      },
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario', async () => {
    const success = true
    const data = {
      fileProcessingDetailId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
          totalRecord: undefined,
      errorFileName: null,
      error:null
    }
    bulkUploadDatav2.mockResolvedValue({ success, ...data })

    await azureController(context, req)
    expect(context.res.status).toEqual(HttpStatusCodes.OK)
    expect(context.res.body).toEqual({ success, data })
  })

  it('failure scenario', async () => {
    const success = false
    const data = {
      fileProcessingDetailId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
      totalRecord: 0,
  errorFileName: null,
  error:null
    }
    bulkUploadDatav2.mockResolvedValue({ success, ...data })

    await azureController(context, req)
    expect(context.res.status).toEqual(HttpStatusCodes.UNPROCESSABLE_ENTITY)
    expect(context.res.body).toEqual({ success, data })
  })

  it('file not found error', async () => {
    bulkUploadDatav2.mockRejectedValue({ statusCode: HttpStatusCodes.NOT_FOUND })
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('internal server error', async () => {
    bulkUploadDatav2.mockRejectedValue({ statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR })
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('schema - missing fileName', async () => {
    req.body.fileName = null
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('schema - missing clientId', async () => {
    req.body.clientId = null
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('schema - invalid file type', async () => {
    req.body.fileName = 'abc.txt.csv'
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('schema - missing request body', async () => {
    req.body = undefined
    await expect(azureController(context, req)).rejects.toThrow(BadRequestError)
  })

  it('schema - invalid parameter in body', async () => {
    req.body.file = 'abc.txt'
    await expect(azureController(context, req)).rejects.toThrow(InvalidParamError)
  })

})
