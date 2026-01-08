const { CustomError, InternalError, InvalidParamError, BadRequestError } = require('@cp/common')

jest.mock('../../controller/MasterDataController', () => ({
  getMasterDataV2: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  readGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.roles = [{ UserInfoUId: 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A', ClientUId: 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B' }]
    ctx.userInfoUId = 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
    ctx.clientUId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
    return ctx
  }),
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
      const { error } = schema.validate({ ...req.query })
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

const { getMasterDataV2 } = require('../../controller/MasterDataController')
const azureController = require('../../http-meta-data-get-v2/index')
const { errorMsg } = require('../../config/constant')

describe('Test Case for http-meta-data-get GET Azure Func', () => {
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
    req = {
      query: {
        id: 'FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B',
        level: 'PROJECT',
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        pageType: 'changeimpact',
      },
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario', async () => {
    getMasterDataV2.mockResolvedValue([])
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('Success Scenario Null Body', async () => {
    getMasterDataV2.mockResolvedValue([])
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('Schema Error scenario', async () => {
    req.query.level = 'ABC'
    expect(azureController(context, req)).rejects.toThrow(InvalidParamError)
  })

  it('Schema Error scenario', async () => {
    req.query.leve = ''
    expect(azureController(context, req)).rejects.toThrow(BadRequestError)
  })

  it('Catch Block Error Handling', async () => {
    getMasterDataV2.mockRejectedValue(new Error('Internal Error Occured'))
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('Catch Block Error Handling for custom error', async () => {
    getMasterDataV2.mockRejectedValue(
      new CustomError(errorMsg.NOTFOUND, 404, {
        success: false,
        error: errorMsg.NOTFOUND,
      })
    )

    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
})
