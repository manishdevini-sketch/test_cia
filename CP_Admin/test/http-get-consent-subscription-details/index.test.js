const {
  CustomError,
  InternalError,
  BadRequestError,
  DataNotFound,
} = require('@cp/common')


const Constant = require('../../config/constant')

const { clientConsentGetAllData } = require('../../controller/ClientConsentController.js')

jest.mock('../../controller/ClientConsentController.js', () => ({
  clientConsentGetAllData: jest.fn(() => {return {fileBuffer: Buffer.from(Buffer.from('template'))}}),
  insertDataConsentBulkDownloadHistory: jest.fn(),
}))

const azureController = require('../../http-get-consent-subscription-details/index')

const { errorMsg } = require('../../config/constant')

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
    .mockImplementation((middlewares, handler, [posthandler]) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req)
      }
      await handler(context, req)
      await posthandler(context, req)
    }),
}))

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate(context.req.query)
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for http-get-consent-subscription-details GET Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    req = {
      query: {
        clientId: 'f086211b-d1be-4605-95e4-bb06d382df8a',
        queryType: 'raw',
      },
    }

    context = {
      log: { info: jest.fn() },
      res: { status: {}, body: {} },
      req,
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario excel', async () => {

    await azureController(context, req)

    expect(clientConsentGetAllData).toHaveBeenCalled()
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toBeInstanceOf(Buffer)
  })

  it('Schema Error scenario', async () => {
    clientConsentGetAllData.mockRejectedValue(new Error())
    
    await expect(azureController(context)).rejects.toThrow(InternalError)
  })
})

