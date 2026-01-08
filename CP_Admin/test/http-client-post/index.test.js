const { HttpStatusCodes } = require('@cp/common')
jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ;(ctx.email = 'johndoe@cmp.com'),
      (ctx.clientId = '7E51E09D-46F4-4C99-8CA0-AF84741C95B2')
  }),
  routeGuard: jest.fn(() => jest.fn()),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req)
      }
      await handler(context, req)
    }),
  decodeToken: jest.fn(),
  tokenAuthentication: jest.fn(),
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

const azureController = require('../../http-client-post/index')
const { updateClient } = require('../../controller/ClientController')
jest.mock('../../controller/ClientController', () => ({
  updateClient: jest.fn(),
}))

describe('Test Case for  update client Azure Func', () => {
  let context
  let req
  beforeEach(() => {
    context = {
      userInfoUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      res: {},
    }
    req = {
      body: {
        logo: 'new-logo.png',
        clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      },
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario Null Body', async () => {
    await azureController(context, req)
    expect(context.res.body).toHaveProperty('success', true)
  })

  it('failed if logo not present', async () => {
    delete req.body.logo
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.BAD_REQUEST)
    }
  })
  it('failed if payload not present', async () => {
    req = {}
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.BAD_REQUEST)
    }
  })

  it('Validation error if client not present', async () => {
    updateClient.mockRejectedValue({
      name: 'SequelizeDatabaseError',
    })
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.INTERNAL_SERVER_ERROR)
    }
  })
  it('Validation error if client not present and RequestError', async () => {
    updateClient.mockRejectedValue({
      name: 'RequestError',
    })
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.INTERNAL_SERVER_ERROR)
    }
  })
  it('Validation error if client mismatch', async () => {
    req.body.clientId = '11ECAE4D-FDD3-46C9-8A2E-73671E100C'
    updateClient.mockRejectedValue({
      name: 'SequelizeDatabaseError',
    })
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.UNPROCESSABLE_ENTITY)
    }
  })
  it('Validation error if file extension invalid', async () => {
    req.body.logo = 'invalid-filename.txt'

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.status).toEqual(HttpStatusCodes.UNPROCESSABLE_ENTITY)
    }
  })
})
