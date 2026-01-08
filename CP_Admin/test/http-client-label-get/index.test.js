const { InternalError, BadRequestError } = require('@cp/common')
const { getClientLabelDetails } = require('../../controller/AdminController')
const azureController = require('../../http-client-label-get/index')
const constant = require('../../config/constant')

jest.mock('../../controller/AdminController', () => ({
  getClientLabelDetails: jest.fn(),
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
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        clientId: context.req.query.clientId,
      })

      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for http-client-label-get GET Azure Func', () => {
  let context
  let req
  beforeEach(() => {
    context = {
      log: jest.fn(),
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
    }
    req = { query: { clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714' } }
    context.req = {
      query: { clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714' },
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario', async () => {
    getClientLabelDetails.mockResolvedValue([])
    await azureController(context, req)
    //Assertion
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('Success Scenario - No Client data Found', async () => {
    getClientLabelDetails.mockResolvedValue(constant.No_Client)
    await azureController(context, req)
    //Assertion
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('Schema Error scenario', async () => {
    context.req.query.clientId = ''
    expect(azureController(context)).rejects.toThrow(BadRequestError)
  })

  it('Catch Block Error Handling', async () => {
    context.req.query.clientId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
    getClientLabelDetails.mockRejectedValue(new Error('Internal Error Occured'))
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })
})
