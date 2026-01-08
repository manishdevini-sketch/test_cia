const { InternalError, CustomError } = require('@cp/common')

jest.mock('../../controller/OrganizationController', () => ({
  organizationBulkUploadData: jest.fn(),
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
      const { error } = schema.validate(context.req.params)
      if (error) {
        options.transformErrorMessage(error.message)
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

const {
  organizationBulkUploadData,
} = require('../../controller/OrganizationController')
const azureController = require('../../OrganizationBulkUpload/index')

describe('Test Case for OrganizationBulkUpload Download GET Azure Func', () => {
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

  it('Success Scenario', async () => {
    organizationBulkUploadData.mockResolvedValue({
      message: `Success`,
      errorFileName: null,
    })
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('error')
  })

  it('Schema Error scenario', async () => {
    req.body.fileName = 'abc'
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Error Uknown param', async () => {
    req.body = { ...req.body, a: 1 }
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Invaild Data', async () => {
    req.body.fileName = "a.txt"
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Invaild FileType', async () => {
    req.body.fileName = 'abc.txt'
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Data not found Error Handling', async () => {
    organizationBulkUploadData.mockImplementation(() => {
      const error = new Error('File not found')
      error.statusCode = 404
      throw error
    })
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Catch Block Error Handling', async () => {
    organizationBulkUploadData.mockRejectedValue(
      new Error('Internal Error Occured')
    )
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })
})
