const {
  retrieveClientUIdFromProjectUId,
  InternalError,
  DataNotFound,
  InvalidParamError,
} = require('@cp/common')
const {
  getProjectDetails,
} = require('../../controller/ProgramProjectController')
const azureController = require('../../http-project-details-get/index')
const sequelize = require('../../config/database')

const projectId = 'D1EF5AE9-B6AD-4DDB-8107-81D3F03663E8'

jest.mock('../../controller/ProgramProjectController', () => ({
  getProjectDetails: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((fn) => {
    fn({}, { params: { projectId } })
    return jest.fn()
  }),
  readGuard: jest.fn((props) => {
    props.getIds({}, { params: { projectId } })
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
      const { error } = schema.validate({
        projectId: context.req.params.projectId,
      })
      if (error) {
        options.transformErrorMessage(JSON.stringify(error))
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for GetProjectDetails(http-project-details-get) GET Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    req = { params: { projectId }, query: {} }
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
    getProjectDetails.mockResolvedValue([])
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
    expect(retrieveClientUIdFromProjectUId).toHaveBeenCalledWith(sequelize, req.params.projectId)
  })

  it('Schema Error scenario', async () => {
    req.params.projectId = 'ABC'
    expect(azureController(context)).rejects.toThrow(InvalidParamError)
  })

  it('Catch Block Error Handling', async () => {
    getProjectDetails.mockRejectedValue(new Error('Internal Error Occured'))
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('Catch Block Error Handling for custom error', async () => {
    getProjectDetails.mockRejectedValue(
      new DataNotFound('Project Id does not exist in DB')
    )
    await expect(azureController(context, req)).rejects.toThrow(DataNotFound)
  })
})
