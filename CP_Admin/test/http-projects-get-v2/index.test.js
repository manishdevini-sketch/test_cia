const { InvalidParamError, CustomError, InternalError } = require('@cp/common')
const {
  getProjectsByProgramV2,
} = require('../../controller/ProgramProjectController')
const { getProjectRiskProfile } = require('../../controller/ProjectRiskController')
const azureController = require('../../http-projects-get-v2/index')
const { errorMsg } = require('../../config/constant')
const { BadRequestError } = require('@cp/common/src/errors')

const programId = 'b24596e1-03a4-482b-8ab7-151584feed9b'

jest.mock('../../controller/ProgramProjectController', () => ({
  getProjectsByProgramV2: jest.fn(),
}))

jest.mock('../../controller/ProjectRiskController', () => ({
  getProjectRiskProfile: jest.fn(),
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
      roles: ['Project_Editor_Access'],
      userInfoUId: '80455f40-9b26-4705-a189-0218e6051730',
      clientId : 'f4fd66b3-7590-4d28-bfac-d0b505292a4d',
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

  it('Success Scenario for super admin', async () => {
    context.roles[0]='superAdmin'
    getProjectsByProgramV2.mockResolvedValue([
      { projectId: '70247FCD-7ABC-41E2-8C33-81A8158BD714', name: 'test' },
    ])
    await azureController(context, req)
    //Assertion
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('Success Scenario for project editor', async () => {    
    getProjectRiskProfile.mockResolvedValue({
      "totalRecords": 1,
      "programs": [        
        {
          "id": "895D390A-0478-4529-A997-3104AA425848",
          "title": "Oracle Digital Connect",
          "description": "testDes11",
          "modifiedOn": "2024-05-15T08:07:54.400Z",
          "createdOn": "2024-05-07T10:34:17.930Z",
          "riskLevel": "Medium",
          "percentCompleted": 100,
          "status": "Completed"
        }
      ]
    })
    await azureController(context, req)
    
    expect(context.res.body).toHaveProperty('success', true)
    expect(context.res.body).toHaveProperty('data')
  })

  it('Schema Error scenario', async () => {
    req.query = {}
    await expect(azureController(context, req)).rejects.toThrow(BadRequestError)
  })

  it('Catch Block Error Handling', async () => {
    context.req.query.programId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
    getProjectRiskProfile.mockRejectedValue(new Error('Internal Error Occurred'))
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })  
})
