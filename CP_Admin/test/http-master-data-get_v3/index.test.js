const { CustomError, InternalError, InvalidParamError, BadRequestError,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
  ForbiddenError
 } = require('@cp/common')

jest.mock('../../controller/ReferenceDataController', () => ({
  getReferenceDataV3: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

const projectId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
const programId = '2cba1df9-8530-443b-8b9f-18b9c184b7cb'

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.roles = [{UserInfoUId:'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',ClientUId:'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'}]
    ctx.userInfoUId='QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
    ctx.clientUId='ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
    return ctx
  }),
  readGuard: jest.fn((props) => {
    props.getIds({}, { query: { programId } })
    props.getLevel({}, { query: { level: 'PROJECT' } })
    return jest.fn()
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

const { getReferenceDataV3 } = require('../../controller/ReferenceDataController')
const azureController = require('../../http-master-data-get_v3/index')
const { errorMsg } = require('../../config/constant')
describe('Test Case for http-master-data-get GET Azure Func', () => {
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
      },
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario', async () => {
    getReferenceDataV3.mockResolvedValue([])
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('Success Scenario Null Body', async () => {
    getReferenceDataV3.mockResolvedValue([])
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('Schema Error scenario', async () => {
    req.query.level = 'ABC'
    expect(azureController(context, req)).rejects.toThrow(InvalidParamError)
  })

  it('Schema Error scenario - Bad request', async () => {
    req.query.test = 'ABC'
    expect(azureController(context, req)).rejects.toThrow(BadRequestError)
  })

  it('Catch Block Error Handling', async () => {
    retrieveClientUIdFromProjectUId.mockResolvedValue({clientId:"2cba1df9-8530-443b-8b9f-18b9c184b7cb"})
    getReferenceDataV3.mockRejectedValue(new Error('Internal Error Occured'))    
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('Catch Block Error Handling for custom error', async () => {
    retrieveClientUIdFromProjectUId.mockResolvedValue({clientId:"2cba1df9-8530-443b-8b9f-18b9c184b7cb"})
    getReferenceDataV3.mockRejectedValue(
      new CustomError(errorMsg.NOTFOUND, 404, {
        success: false,
        error: errorMsg.NOTFOUND,
      })
    )

    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Forbidden Error - Program level', async () => {
    req.query.level='PROGRAM'
    retrieveClientUIdFromProgramUId.mockRejectedValue(new ForbiddenError())
    expect(azureController(context, req)).rejects.toThrow(ForbiddenError)
  })
  it('Forbidden Error - Program level', async () => {
    req.query.level='PROJECT'
    retrieveClientUIdFromProjectUId.mockRejectedValue(new ForbiddenError())
    expect(azureController(context, req)).rejects.toThrow(ForbiddenError)
  })
})
