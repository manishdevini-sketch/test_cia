const { InternalError, DataNotFound, IDS_LEVEL } = require('@cp/common')

const handler = require('../../http-templates-get-v2/index')

const { getOrgData, getOrgDataV2 } = require('../../controller/OrganizationController')

const { InvalidParamError, BadRequestError } = require('@cp/common/src/errors')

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
      const { error } = schema.validate(req.query)
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

jest.mock('../../controller/OrganizationController', () => ({
  ...jest.requireActual('../../controller/OrganizationController'),
  getOrgDataV2: jest.fn(() => {
    return {}
  }),
}))

describe('http-tgps-template-get v2', () => {
  let context, req

  beforeEach(() => {
    req = {
      query: {
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
      },
    }
    context = {
      clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
      userInfoUId: '',
      req,
      res: {},
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario for excel sheet', async () => {
    await handler(context, req)

    expect(getOrgDataV2).toHaveBeenCalled()
    expect(context.res).toHaveProperty('body')
  })

  it('should throw 404 when id is not found', async () => {
    getOrgDataV2.mockRejectedValue(new DataNotFound())

    await expect(handler(context, req)).rejects.toThrow(DataNotFound)
  })

  it('should throw 500 when error is unknown', async () => {
    getOrgDataV2.mockRejectedValue(new InternalError())

    await expect(handler(context, req)).rejects.toThrow(InternalError)
  })
  it('should throw InvalidParamError when clientId is not a valid UUID', async () => {
      req.query.clientId = 'invalid-uuid' // triggers validation
    
      await expect(handler(context, req)).rejects.toThrow(InvalidParamError)
    })
    it('should throw BadRequestError when clientId is missing', async () => {
      delete req.query.clientId // triggers required error
    
      await expect(handler(context, req)).rejects.toThrow(BadRequestError)
    })
})
