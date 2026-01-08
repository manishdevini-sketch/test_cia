const { readGuard, InternalError, InvalidParamError } = require('@cp/common')
const {
  getProgramsByOrg,
} = require('../../controller/ProgramProjectController')
const {
  getProgramDetails,
} = require('../../controller/GetProgramDetailsController')
const azureController = require('../../http-programs-get/index')

const programId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
const clientId = 'f4fd66b3-7590-4d28-bfac-d0b505292a4d'

jest.mock('../../controller/ProgramProjectController', () => ({
  getProgramsByOrg: jest.fn(),
}))

jest.mock('../../controller/GetProgramDetailsController', () => ({
  getProgramDetails: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((fn) => {
    fn({}, { query: { programId } })
    return jest.fn()
  }),
  readGuard: jest.fn((props) => {
    props.getIds({}, { query: { programId } })
    props.getLevel()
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
      const { error } = schema.validate(req.query)
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for GetPrograms(http-programs-get) GET Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    req = { query: { clientId } }
    context = {
      log: jest.fn(),
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req,
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario', async () => {
    getProgramsByOrg.mockResolvedValue([])
    await azureController(context, req)

    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('should call readGuard when programId is provided', async () => {
    req.query.programId = programId
    getProgramDetails.mockResolvedValue([])

    await azureController(context, req)
    expect(readGuard).toHaveBeenCalled()
  })

  it('Schema invalid param scenario', async () => {
    req.query.clientId = ''
    expect(azureController(context, req)).rejects.toThrow(InvalidParamError)
  })
  
  it('Catch Block Error Handling', async () => {
    req.query.clientId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
    getProgramsByOrg.mockRejectedValue(new Error('Internal Error Occured'))
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })
})