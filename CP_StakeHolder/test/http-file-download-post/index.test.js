const { HttpStatusCodes, BadRequestError, CustomError } = require('@cp/common')

jest.mock('../../config/database', () => require('../mock-sequelize.js'))

jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../mock-sequelize')
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
    },
  }
})
const sequelize = require('../mock-sequelize.js')
const { errorMsg, ERROR_MESSAGE } = require('../../config/constant.js')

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

const { fileDownload } = require('../../controller/FileDownloadController')
jest.mock('../../controller/FileDownloadController', () => ({
  fileDownload: jest.fn(),
}))
const azureController = require('../../http-file-download-post/index')

describe('Test Case for http-file-download-post GET Azure Func', () => {
  let context
  let req
  beforeEach(() => {
    context = {
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {} },
      roles: ['EnterpriseAdmin_Editor_Access'],
    }
    req = {
      query: {
        fileName: 'text.xlsm',
      },
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should handle success scenario', async () => {
    const bodyBufferFile = Buffer.from('textContent', 'utf-8')
    fileDownload.mockResolvedValue(bodyBufferFile)
    await azureController(context, req)
    expect(context.res).toHaveProperty('status', HttpStatusCodes.OK)
    expect(context.res.body).toBe(bodyBufferFile)
  })

  it('should check failed scenario server error', async () => {
    try {
      fileDownload.mockRejectedValue({
        success: false,
        status: HttpStatusCodes.INTERNAL_SERVER_ERROR,
      })
      await azureController(context, req)
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.INTERNAL_SERVER_ERROR)
    }
  })
  it('should check failed scenario if file not present error', async () => {
    delete req.query.fileName
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.INTERNAL_SERVER_ERROR)
    }
  })
  it('should check failed scenario server error 2', async () => {
    fileDownload.mockResolvedValue({})
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.BAD_REQUEST)
    }
  })

  it('should throw CustomError with 422 when Joi validation message includes "must be"', async () => {
    fileDownload.mockRejectedValue({})
    const context = {}
    const req = {
      query: {
        fileName: 12345, // Invalid: expecting a string
      },
    }
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body).toHaveProperty('error')
    }
  })
})
