const { readGuard, InternalError, InvalidParamError, BadRequestError } = require('@cp/common')
const {
  getProgramsByOrgV3,
} = require('../../controller/ProgramProjectController')
const {
  getProgramDetails,
} = require('../../controller/GetProgramDetailsController')
const { getRiskProfileV2 } = require('../../controller/ProgramRiskController')
const azureController = require('../../http-programs-get-v3/index')

const programId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
const clientId = 'f4fd66b3-7590-4d28-bfac-d0b505292a4d'

jest.mock('../../controller/ProgramProjectController', () => ({
  getProgramsByOrgV3: jest.fn(),
}))

jest.mock('../../controller/GetProgramDetailsController', () => ({
  getProgramDetails: jest.fn(),
}))

jest.mock('../../controller/ProgramRiskController', () => ({
  getRiskProfileV2: jest.fn(),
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
      if (options?.extractValidationContentFromRequest) {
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
      roles: ['Program_Editor_Access'],
      userInfoUId: '80455f40-9b26-4705-a189-0218e6051730',
      clientId : 'f4fd66b3-7590-4d28-bfac-d0b505292a4d',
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
    getProgramsByOrgV3.mockResolvedValue({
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

  it('Success Scenario for program editor', async () => {    
    getRiskProfileV2.mockResolvedValue({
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
          "status": "Completed", 
          "ciCount": 1,
          "sgCount": 2,
          "commsCount": 3
        }
      ]
    })
    await azureController(context, req)
    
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

  it('Schema invalid param scenario', async () => {
    req.query={}
    expect(azureController(context, req)).rejects.toThrow(BadRequestError)
  }) 

  it('Catch Block Error Handling', async () => {
    req.query.clientId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
    getRiskProfileV2.mockRejectedValue(new Error('Internal Error Occured'))
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

})