const { InvalidParamError, CustomError, InternalError } = require('@cp/common')
const {
  getProjectsByProgram,
} = require('../../controller/ProgramProjectController')
const azureController = require('../../http-projects-get/index')
const { errorMsg } = require('../../config/constant')
const { BadRequestError } = require('@cp/common/src/errors')

const programId = 'b24596e1-03a4-482b-8ab7-151584feed9b'

jest.mock('../../controller/ProgramProjectController', () => ({
  getProjectsByProgram: jest.fn(),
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
      const { error } = schema.validate(context.req.query)
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for GetProjects(http-projects-get) GET Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    req = { query: { programId, } }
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
    getProjectsByProgram.mockResolvedValue([
      { projectId: '70247FCD-7ABC-41E2-8C33-81A8158BD714', name: 'test' },
    ])
    await azureController(context, req)
    //Assertion
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('Schema Error scenario', async () => {
    context.req.query.programId = ''
    await expect(azureController(context, req)).rejects.toThrow(BadRequestError)
  })

  it('Catch Block Error Handling', async () => {
    context.req.query.programId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
    getProjectsByProgram.mockRejectedValue(new Error('Internal Error Occured'))
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('Catch Block Error Handling for custom error', async () => {
    getProjectsByProgram.mockRejectedValue(
      new CustomError(errorMsg.NOTFOUND, 404, {
        success: false,
        error: errorMsg.NOTFOUND,
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
})
