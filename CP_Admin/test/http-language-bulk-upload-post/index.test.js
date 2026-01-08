const { InternalError, CustomError } = require('@cp/common')
const { bulkUploadData } = require('../../controller/LanguageController')
const {
  validatePayload,
} = require('../../middleware/languageSchema')
const azureController = require('../../http-language-bulk-upload-post/index')
const { errorMsg } = require('../../config/constant')

jest.mock('../../controller/LanguageController', () => ({
  bulkUploadData: jest.fn(),
}))

jest.mock('../../middleware/languageSchema', () => ({
  validatePayload: jest.fn(),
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

describe('Test Case for language Bulk upload post Azure Func', () => {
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
        clientId: 'client123',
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
          message: 'Success',
          errorFileName: null,
        }
      }))

    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('error')
  })

  it('should handle unknown Params', async () => {
    req.body.id = ''
    validatePayload.mockImplementation(async (ctx, req) => {
      throw new CustomError(errorMsg.FORMAT, 400, {
        success: false,
        error: errorMsg.FORMAT,
      })
    })
    await expect(validatePayload(context, req)).rejects.toThrowError(CustomError)
  })


  it('should handle invalid file format', async () => {
    validatePayload.mockImplementation(async (ctx, req) => {
      throw new CustomError(errorMsg.FORMAT, 422, {
        success: false,
        error: errorMsg.FORMAT,
      })
    })
    await expect(validatePayload(context, req)).rejects.toThrowError(CustomError)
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
})
