const {
  CustomError,
  HttpStatusCodes,
  InternalError
} = require('@cp/common')
const {
  fileUpload,
} = require('../../controller/FileDownloadController')
const azureController = require('../../http-file-upload-post')
const { invalidateCITableCache } = require('../../utils/invalidate-ci-table-cache')

jest.mock('../../controller/FileDownloadController', () => ({
  fileUpload: jest.fn(),
}))

jest.mock("../../utils/invalidate-ci-table-cache", () => ({
  invalidateCITableCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));

jest.mock('../../config/database', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize')
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
      SELECT: 'select',
    },
    define: jest.fn(),
  }
})

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((guardFunction) => guardFunction),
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

describe('http-file-upload-post', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      userInfoUId: '035b703d-2e7e-4b69-89cc-545382177666',
      res: {},
    }
    req = {
      body: {
        fileName: 'abc.csv',
        clientId: '035b703d-2e7e-4b69-89cc-545382177666',
        projectId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
        status:'Draft'
      },
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario', async () => {

    fileUpload.mockResolvedValue({data:{ success:true,message:'Updated the record' }})

    await azureController(context, req)
    expect(context.res.status).toEqual(HttpStatusCodes.OK)
  
    
  })

 
  it('file not found error', async () => {
    fileUpload.mockRejectedValue({
      statusCode: HttpStatusCodes.NOT_FOUND,
    })
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('internal server error', async () => {
    fileUpload.mockRejectedValue({
      statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR,
    })
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('schema - missing fileName', async () => {
    req.body.fileName = null
    await expect(azureController(context, req)).rejects.toThrow(
      CustomError
    )
  })

  it('schema - missing clientId', async () => {
    req.body.clientId = null
    await expect(azureController(context, req)).rejects.toThrow(
      CustomError
    )
  })

  it('schema - missing projectId', async () => {
    req.body.projectId = null
    await expect(azureController(context, req)).rejects.toThrow(
      CustomError
    )
  })

  it('schema - invalid key', async () => {
    req.body = {
      fileName: 'abc.csv',
      clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      project: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
    }
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('schema - invalid file type', async () => {
    req.body.fileName = 'abc.txt'
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
})
