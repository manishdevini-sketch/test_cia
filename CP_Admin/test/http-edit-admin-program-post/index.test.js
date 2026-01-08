const {
  CustomError,
  InternalError,
  BadRequestError,
  InvalidParamError,
  ERROR_LABEL
} = require('@cp/common')
const { errorMsg, ProgramErrorCode } = require('../../config/constant')
const { updateProgram } = require('../../controller/ProgramController')
const azureController = require('../../http-edit-admin-program-post/index')

const programId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
const clientId = 'ceb3f04b-65cf-4631-b76e-c5e8cb44706a'

jest.mock('../../controller/ProgramController', () => ({
  updateProgram: jest.fn(),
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
      fn({}, { query: { clientId } })
      return jest.fn()
    })
    .mockImplementationOnce((fn) => {
      fn({}, { query: { programId } })
      return jest.fn()
    }),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn((props) => {
    props.getIds({}, { query: { programId } })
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
      const { error } = schema.validate(req)
      if (error) {
        options.transformErrorMessage(error.message)
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('Test Case for ProgramController(http-edit-admin-program-post) Update Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    req = {
      query: {
        programId,
        clientId,
      },
      body: {
        title: 'testing123445346',
        description: 'testDesc',
        sponsor: 'testSponser',
        leads: 'lead1',
        programType: 'Platform Based Implementation - Salesforce',
        status: 'Draft',
        phases: [
          {
            id: 'b2881531-1234-42f2-b44c-bbe07d0557be',
            name: 'phase12',
            startDate: '2024-10-10T12:30:00.000Z',
            endDate: '2024-12-10T12:30:00.000Z',
            milestones: [
              {
                id: 'b20a391b-222b-4b91-99fb-312c17aa810f',
                name: 'one2',
                eventDate: '2024-11-10T12:30:00.000Z',
              },
            ],
          },
        ],
      },
    }
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      roles: [],
      req,
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario Not Null Response', async () => {
    updateProgram.mockResolvedValue([{ OutputCode: 1 }])
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
    expect(context.res.body).toHaveProperty('success', true)
  })

  it('DB validation - should throw error for duplicate program', async () => {
    updateProgram.mockRejectedValue(new InvalidParamError(1))

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(InvalidParamError)
      expect(error.message).toBe(ProgramErrorCode.DUPLICATE_TITLE)
    }
  })

  it('DB validation - should throw error for duplicate phase', async () => {
    updateProgram.mockRejectedValue(new InvalidParamError(2))

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(InvalidParamError)
      expect(error.message).toEqual(ProgramErrorCode.DUPLICATE_PHASE)
    }
  })

  it('DB validation - should throw error for duplicate milestone', async () => {
    updateProgram.mockRejectedValue(new InvalidParamError(3))

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(InvalidParamError)
      expect(error.message).toEqual(ProgramErrorCode.DUPLICATE_MILESTONE)
    }
  })

  it('schema validation - should throw error for duplicate phase name', async () => {
    req.body.phases = [
      ...req.body.phases,
      {
        id: 'd31dfc93-11b9-44b9-91db-f8d809f59507',
        name: 'phase12',
        startDate: '2024-10-10T12:30:00.000Z',
        endDate: '2024-12-10T12:30:00.000Z',
        milestones: [
          {
            id: 'b20a391b-222b-4b91-99fb-312c17aa810f',
            name: 'one3',
            eventDate: '2024-11-10T12:30:00.000Z',
          },
        ],
      },
    ]
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.status).toEqual(409)
      expect(error.body.errorCode).toEqual(ProgramErrorCode.DUPLICATE_PHASE)
    }
  })

  it('schema validation - should throw error for duplicate milestone name and date', async () => {
    req.body.phases = [
      {
        id: 'd31dfc93-11b9-44b9-91db-f8d809f59507',
        name: 'phase12',
        startDate: '2024-10-10T12:30:00.000Z',
        endDate: '2024-12-10T12:30:00.000Z',
        milestones: [
          {
            id: 'b20a391b-222b-4b91-99fb-312c17aa810f',
            name: 'one3',
            eventDate: '2024-11-10T12:30:00.000Z',
          },
          {
            id: 'b20a391b-222b-4b91-99fb-312c17aa810f',
            name: 'one3',
            eventDate: '2024-11-10T12:30:00.000Z',
          },
        ],
      },
    ]
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.status).toEqual(409)
      expect(error.body.errorCode).toEqual(ProgramErrorCode.DUPLICATE_MILESTONE)
    }
  })

  // it('Schema Error scenario', async () => {
  //   req.body = {}
  //   expect(azureController(context, req)).rejects.toThrow(CustomError)
  // })

  it('DB validation - should throw error for duplicate phase', async () => {
    updateProgram.mockResolvedValue([
      [{ Error: `[{ "status": 422, "message": "Phase desc already exists" }]` }],
    ])

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(InvalidParamError)
      expect(error.body.errorCode).toEqual(ProgramErrorCode.DUPLICATE_PHASE)
    }
  })

  it('DB validation - should throw error for invalid phase', async () => {
    updateProgram.mockResolvedValue([
      [{ Error: `[{ "status": 422, "message": "Phase Id is not valid" }]` }],
    ])

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(InvalidParamError)
      expect(error.body.message).toEqual(ERROR_LABEL.INVALID_PARAMS)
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

  it('schema validation - should throw error for invalid start date', async () => {
    req.body.phases = [
      ...req.body.phases,
      {
        id: 'd31dfc93-11b9-44b9-91db-f8d809f59507',
        name: 'phase12',
        startDate: 'assa',
        endDate: '',
        milestones: [],
      },
    ]
    try {
      await azureController(context, req)
    } catch (error) {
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

  it('schema validation - should throw error for invalid end date', async () => {
    req.body.phases = [
      ...req.body.phases,
      {
        id: 'd31dfc93-11b9-44b9-91db-f8d809f59507',
        name: 'phase12',
        startDate: '2024-12-10T12:30:00.000Z',
        endDate: 'asa',
        milestones: [],
      },
    ]
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.status).toEqual(422)
    }
  })

  it('schema validation - should throw error for invalid milestone event date', async () => {
    req.body.phases = [
      ...req.body.phases,
      {
        id: 'd31dfc93-11b9-44b9-91db-f8d809f59507',
        name: 'phase12',
        startDate: '2024-12-10T12:30:00.000Z',
        endDate: '2024-12-10T12:30:00.000Z',
        milestones: [
          {
            id: 'b20a391b-222b-4b91-99fb-312c17aa810f',
            name: 'one3',
            eventDate: '2024-12-11',
          },
        ],
      },
    ]
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.status).toEqual(422)
    }
  })

  it('schema validation - should throw error for invalid milestone event date', async () => {
    req.body.phases = [
      ...req.body.phases,
      {
        id: 'd31dfc93-11b9-44b9-91db-f8d809f59507',
        name: 'phase12',
        startDate: '2024-12-10T12:30:00.000Z',
        endDate: '2024-12-10T12:30:00.000Z',
        milestones: [
          {
            id: 'b20a391b-222b-4b91-99fb-312c17aa810f',
            name: 'one3',
            eventDate: '2024-12-11',
          },
        ],
      },
    ]
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.status).toEqual(422)
    }
  })

  it('Schema Checks for phases and milestones - Empty field', async () => {
    req.body.phases[0].name = ''
    req.body.phases[0].startDate = ''
    req.body.phases[0].endDate = ''
    req.body.phases[0].milestones[0].name = ''
    updateProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: 'Required fields should not be empty',
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for Empty Milestone EventDate', async () => {
    req.body.phases[0].milestones[0].eventDate = '';
    updateProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 422, {
        success: false,
        error: 'Milestone eventDate is not allowed to be empty',
      })
    );
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it('Catch Block CustomError Handling', async () => {
    const error = new Error()
    error.status = 200
    updateProgram.mockRejectedValue(error)
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Catch Block CustomError Handling Internal error', async () => {
    updateProgram.mockRejectedValue(new InternalError())
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

})
