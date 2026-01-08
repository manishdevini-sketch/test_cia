const {
  BadRequestError,
  CustomError,
  InvalidParamError,
  InternalError
} = require('@cp/common')
const { createProject } = require('../../controller/CreateProjectController')
const azureController = require('../../http-project-post/index')
const { errorMsg, ProjectErrorCode } = require('../../config/constant')

const programId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'

jest.mock('../../controller/CreateProjectController', () => ({
  createProject: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((fn) => {
    fn({}, { body: { programId } })
    return jest.fn()
  }),
  readGuard: jest.fn((props) => {
    props.getIds({}, { body: { programId } })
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
        status:req.body.status,
        programId: req.params.programId,
        title: req.body.title,
        description:req.body.description,
        leads: req.body.leads,
        workstreams: req.body.workstreams,
        phases: req.body.phases,
      })
      if (error) {
        options.transformErrorMessage(error.message)
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for CreateProjectController(http-project-post) Create Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
    }
    req = {
      params: { programId, },
      body: {
        programId,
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
                eventDate: '2023-10-10T12:30:00.000Z',
              },
              {
                name: 'two',
                eventDate: '2023-11-10T12:30:00.000Z',
              },
            ],
          },
          {
            name: 'phase2',
            startDate: '2022-11-11T12:30:00.000Z',
            endDate: '2023-11-10T12:30:00.000Z',
            milestones: [
              {
                name: 'one',
                eventDate: '2023-11-10T12:30:00.000Z',
              },
            ],
          },
        ],
      },
    }
    context.req = req
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario - New data', async () => {
    const mockResult = [
      [
        {
          Output_JSON:
            '[{ "projectUId": "UHENK-12-343","name": "SampleProject","projectId": "0090","OutputCode":1}]',
        },
      ],
    ]
    createProject.mockResolvedValue(mockResult)
    await azureController(context, req)
    expect(context.res.status).toEqual(200)
    expect(context.res).toHaveProperty('body')
  })

  it('Success Scenario - Data Exists', async () => {
    const mockResult = [
      [
        {
          Output_JSON: '[{ "OutputMessage": "Data Exists","OutputCode":0}]',
        },
      ],
    ]
    createProject.mockResolvedValue(mockResult)
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
  })
  
  it('Catch Block Error Handling - InternalError', async () => {
    createProject.mockRejectedValue(new Error('Internal Error Occured'))
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('throw custom 422 error for invalid text field', async () => {
    req.body={
      programId,
      status: 'Draft',
      title: '😊 i look pleasant but am not allowed',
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
              eventDate: '2023-10-10T12:30:00.000Z',
            },
            {
              name: 'two',
              eventDate: '2023-11-10T12:30:00.000Z',
            },
          ],
        },
        {
          name: 'phase2',
          startDate: '2022-11-11T12:30:00.000Z',
          endDate: '2023-11-10T12:30:00.000Z',
          milestones: [
            {
              name: 'one',
              eventDate: '2023-11-10T12:30:00.000Z',
            },
          ],
        },
      ],
    }

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
    }
  })

  it('Joi validation - should throw duplicate phase value', async () => {
    req.body.phases = [
      ...req.body.phases,
      {
        name: 'phase12',
        startDate: 'assa',
        endDate: '',
        milestones: [],
      },
    ]

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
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

  it('Catch Block Error Handling for custom error', async () => {
    createProject.mockRejectedValue(
      new CustomError(errorMsg.NOTFOUND, 404, {
        success: false,
        error: errorMsg.NOTFOUND,
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Duplicate project found.', async () => {
    createProject.mockResolvedValue([
      [
        {
          Output_JSON: '[{ "OutputCode": 200 }]',
        },
      ],
    ])

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(InvalidParamError)
      expect(error.body.errorCode).toEqual(ProjectErrorCode.DUPLICATE_TITLE)
    }
  })

  it('Schema Checks for data - Duplicate phases found.', async () => {
    req.body.phases[0].name = 'phrase1'
    req.body.phases[1].name = 'phrase1'

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
      expect(error.body.errorCode).toEqual(ProjectErrorCode.DUPLICATE_PHASE)
    }
  })

  it('Schema Checks for data - Duplicate milestone found.', async () => {
    req.body.phases[0].name = 'phrase1'
    req.body.phases[1].name = 'phrase2'
    req.body.phases[0].milestones[0].name = 'milestone1'
    req.body.phases[0].milestones[1].name = 'milestone1'
    req.body.phases[0].milestones[0].eventDate = '2022-06-06T13:20:00.000Z'
    req.body.phases[0].milestones[1].eventDate = '2022-06-06T13:20:00.000Z'

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
      expect(error.body.errorCode).toEqual(ProjectErrorCode.DUPLICATE_MILESTONE)
    }
  })

  it('Schema Checks for data - Duplicate workstreams found.', async () => {
    req.body.workstreams[0].name = 'workstreams1'
    req.body.workstreams[1].name = 'workstreams1'

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
      expect(error.body.errorCode).toEqual(
        ProjectErrorCode.DUPLICATE_WORKSTREAM
      )
    }
  })

  it("Duplicate Title error scenario from SP", async () => {
    const mockResult = [
      [
        {
          Error: JSON.stringify([{ status: 409, message: ' Project already present in DB' }])
        }  
      ]
    ]
      createProject.mockResolvedValue(mockResult)
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
  
  it("error scenario from SP", async () => {
    const mockResult = [
      [
        {
          Error: JSON.stringify([{ status: 422, message: 'custom error' }])
        }  
      ]
    ]
  
    createProject.mockResolvedValue(mockResult)
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
  
})
