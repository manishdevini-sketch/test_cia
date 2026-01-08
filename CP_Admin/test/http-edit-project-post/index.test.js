const {
  DataNotFound,
  InternalError,
  CustomError,
  InvalidParamError,
  retrieveClientUIdFromProjectUId,
  retrieveClientUIdFromProgramUId,
} = require('@cp/common')
const azureController = require('../../http-edit-project-post/index')
const { updateProject } = require('../../controller/UpdateProjectController')
const { ProjectErrorCode } = require('../../config/constant')
const sequelize = require('../../config/database')

const projectId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
const programId = '2cba1df9-8530-443b-8b9f-18b9c184b7cb'

jest.mock('../../controller/UpdateProjectController', () => ({
  updateProject: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest
    .fn()
    .mockImplementationOnce((fn) => {
      fn({}, { query: { projectId } })
      return jest.fn()
    })
    .mockImplementationOnce((fn) => {
      fn({}, { query: { programId } })
      return jest.fn()
    }),
  readGuard: jest.fn((props) => {
    props.getIds({}, { query: { programId } })
    props.getLevel()
    return jest.fn()
  }),
  writeGuard: jest.fn((props) => {
    props.getIds({}, { query: { projectId } })
    props.getLevel()
    return jest.fn()
  }),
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
      const { error } = schema.validate({ ...req.query, ...req.body })
      if (error) {
        options.transformErrorMessage(error.message)
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for http-edit-project-post Update Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { body: {}, params: {}, query: {} },
      roles: [],
    }
    req = {
      params: {
        projectId,
        programId,
      },
      query: {
        projectId,
        programId,
      },
      body: {
        status: 'Draft',
        title: 'Sample_Project12332119',
        description: 'string',
        leads: 'name 1',
        workstreams: [
          {
            name: 'Operations1',
            identityLead: 'ABC',
          },
          {
            name: 'Operations2',
            identityLead: 'DEF',
          },
        ],
        phases: [
          {
            name: 'phase1',
            startDate: '2022-11-10T12:30:00.000Z',
            endDate: '2023-11-10T12:30:00.000Z',
            milestones: [
              {
                name: 'one',
                eventDate: '2023-01-10T12:30:00.000Z',
              },
              {
                name: 'two',
                eventDate: '2023-01-11T12:30:00.000Z',
              },
            ] || [],
          },
          {
            name: 'phase2',
            startDate: '2022-11-11T12:30:00.000Z',
            endDate: '2023-11-10T12:30:00.000Z',
            milestones: [
              {
                name: 'one',
                eventDate: '2023-01-10T12:30:00.000Z',
              },
            ],
          },
        ],
      },
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario - New data', async () => {
    const mockResult = {
      RAW: [
        
              { "ProgramUID": "UHENK-12-343", "Name": "SampleProject", "ProjectId": "0090","OutputCode":1},
      
      ],
    }
    updateProject.mockResolvedValue(mockResult)

    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
    expect(retrieveClientUIdFromProjectUId).toHaveBeenCalledWith(
      sequelize,
      req.query.projectId
    )
    expect(retrieveClientUIdFromProgramUId).toHaveBeenCalledWith(
      sequelize,
      req.query.programId
    )
  })


  it('Success Scenario - New data mileston  null', async () => {

    req.body.phases[0].milestones = []
    const mockResult = [
      [
        {
          Output_JSON:
            '[{ "ProgramUID": "UHENK-12-343", "Name": "SampleProject", "ProjectId": "0090","OutputCode":1}]',
        },
      ],
    ]
    updateProject.mockResolvedValue(mockResult)

    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
  })


  it('Success Scenario - Data Exists', async () => {
    const mockResult = [
      [
        {
          Output_JSON:
            '[{ "ProgramUID": "UHENK-12-343", "Name": "SampleProject", "ProjectId": "0090"}]',
        },
      ],
    ]
    updateProject.mockResolvedValue(mockResult)


    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
  })

  it('Catch Block CustomError Handling', async () => {
    updateProject.mockRejectedValue(new DataNotFound())
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Catch Block InternalError Handling', async () => {
    updateProject.mockRejectedValue(new Error('Internal Error Occured'))
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('Schema Error scenario - title empty', async () => {
    req.body.title = ' '
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('DB validation - should throw error for duplicate project name', async () => {
    updateProject.mockResolvedValue([
      [{ Error: `[{ "status": 409, "message": "title" }]` }],
    ])

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.errorCode).toEqual(ProjectErrorCode.DUPLICATE_TITLE)
    }
  })

  it('DB validation - should throw error for duplicate phase', async () => {
    updateProject.mockResolvedValue([
      [{ Error: `[{ "status": 409, "message": "Phase" }]` }],
    ])

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.errorCode).toEqual(ProjectErrorCode.DUPLICATE_PHASE)
    }
  })

  it('DB validation - should throw error for duplicate milestone', async () => {
    updateProject.mockResolvedValue([
      [{ Error: `[{ "status": 409, "message": "Milestone" }]` }],
    ])

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.errorCode).toEqual(ProjectErrorCode.DUPLICATE_MILESTONE)
    }
  })

  it('DB validation - should throw error for duplicate Workstream', async () => {
    updateProject.mockResolvedValue([
      [{ Error: `[{ "status": 409, "message": "Workstream" }]` }],
    ])

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.errorCode).toEqual(
        ProjectErrorCode.DUPLICATE_WORKSTREAM
      )
    }
  })

  it('schema validation - should throw error for duplicate phase name', async () => {
    req.body.phases[0].name = 'phase1'
    req.body.phases[1].name = 'phase1'

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
      expect(error.body.errorCode).toEqual(ProjectErrorCode.DUPLICATE_PHASE)
    }
  })

  it('schema validation - should throw error for duplicate milestone name and date', async () => {
    req.body.phases[0].milestones[0].name = 'milestone1'
    req.body.phases[0].milestones[1].name = 'milestone1'
    req.body.phases[0].milestones[0].eventDate = '2024-05-01T13:20:00.000Z'
    req.body.phases[0].milestones[1].eventDate = '2024-05-01T13:20:00.000Z'

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
      expect(error.body.errorCode).toEqual(ProjectErrorCode.DUPLICATE_MILESTONE)
    }
  })

  it('schema validation - should throw error for duplicate workstream', async () => {
    req.body.workstreams[0].name = 'workstream1'
    req.body.workstreams[1].name = 'workstream1'

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.errorCode).toEqual(
        ProjectErrorCode.DUPLICATE_WORKSTREAM
      )
    }
  })

  it('Success Scenario - Data Exists 409', async () => {

    updateProject.mockRejectedValue(new CustomError("Phase desc already exists", 409, {
      success: false,
      error: "Phase desc already exists",
    }))
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Success Scenario - id  invalid 422', async () => {

    updateProject.mockRejectedValue(new CustomError("phase id is not valid", 422, {
      success: false,
      error: "Phase desc already exists",
    }))
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Success Scenario - not found 400', async () => {

    updateProject.mockRejectedValue(new CustomError("not found", 404, {
      success: false,
      error: "Phase desc already exists",
    }))
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('schema validation - phase pattern failed', async () => {
    req.body.phases[0].name = '😀'
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
      expect(error.body.status).toEqual(422)
    }
  })

  it('schema validation - workstream pattern failed', async () => {
    req.body.workstreams[0].name = '😀'
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
      expect(error.body.status).toEqual(422)
    }
  })

  it('schema validation - IdentityLead pattern failed', async () => {
    req.body.workstreams[0].identityLead = '😀'
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
      expect(error.body.status).toEqual(422)
    }
  })

  it('schema validation - MilestoneName pattern failed', async () => {
    req.body.phases[0].milestones[0].name = '😀'
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
      expect(error.body.status).toEqual(422)
    }
  })

  it('Joi validation - should throw Phase startDate must be in iso format', async () => {
    req.body.phases = [
      ...req.body.phases,
      {
        name: 'phase12',
        startDate: '01-01-2023',
        endDate: '2024-01-01',
        milestones: [],
      },
    ]

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
    }
  })

  it('Joi validation - should throw Phase endDate must be in iso format', async () => {
    req.body.phases = [
      ...req.body.phases,
      {
        name: 'phase12',
        startDate: '2024-01-01',
        endDate: '01-01-2023',
        milestones: [],
      },
    ]

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
    }
  })
})
