const {
  BadRequestError,
  InternalError,
  InvalidParamError,
} = require('@cp/common')
const { getLevel01Stakeholders } = require('../../services/stakeholder.service')
const handler = require('../../http-stakeholders-get')

jest.mock('../../config/database', () => require('../mock-sequelize'))

jest.mock('../../services/stakeholder.service', () => ({
  getLevel01Stakeholders: jest.fn(),
}))

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn(() => jest.fn()),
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
      const { error } = schema.validate(req.query)
      if (error) {
        options.transformErrorMessage(error.message)
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for http-stakeholders-get Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      log: { error: jest.fn() },
      res: { body: {} },
    }
    req = { query: { clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714' } }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario', async () => {
    getLevel01Stakeholders.mockResolvedValue([
      {
        uuid: 'dd84c09e-2081-44f2-89e2-4c84141eaa85',
        name: 'A1',
      },
    ])

    await handler(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('schema - empty client id', async () => {
    req.query.clientId = ''
    expect(handler(context, req)).rejects.toThrow(BadRequestError)
  })

  it('schema - invalid client id type', async () => {
    req.query.clientId = 123
    expect(handler(context, req)).rejects.toThrow(InvalidParamError)
  })

  it('catch Block error handling', async () => {
    getLevel01Stakeholders.mockRejectedValue(new Error())
    let error

    try {
      await handler(context, req)
    } catch (e) {
      error = e
    }

    expect(error).toBeInstanceOf(InternalError)
  })
})
