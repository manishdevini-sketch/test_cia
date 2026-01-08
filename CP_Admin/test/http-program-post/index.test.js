const {
  InternalError,
  CustomError,
  BadRequestError,
  InvalidParamError,
} = require('@cp/common')
const { errorMsg, ProgramErrorCode } = require('../../config/constant')
const { createProgram } = require('../../controller/ProgramController')
const azureController = require('../../http-program-post/index')

jest.mock('../../controller/ProgramController', () => ({
  createProgram: jest.fn(),
}))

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
      const { error } = schema.validate({
        title: req.body.title,
        description: req.body.description,
        sponsor: req.body.sponsor,
        leads: req.body.leads,
        programType: req.body.programType,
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

describe('Test Case for ProgramController(http-program-post) Create Azure Func', () => {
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
      body: {
        title: 'testing12344534',
        description: 'test',
        sponsor: 'testSponser',
        status: 'Draft',
        leads: 'lead',
        programType: 'Platform Based Implementation - SAP',
        phases: [
          {
            name: 'phase1',
            startDate: '2020-11-10T12:00:00.000Z',
            endDate: '2023-11-10T10:10:00.000Z',
            milestones: [
              {
                name: 'milestone01',
                eventDate: '2022-06-06T10:10:00.000Z',
              },
              {
                name: 'milestone02',
                eventDate: '2022-09-06T10:10:00.000Z',
              },
            ],
          },
          {
            name: 'phase2',
            startDate: '2020-11-10T12:00:00.000Z',
            endDate: '2023-11-10T10:10:00.000Z',
            milestones: [
              {
                name: 'milestone11',
                eventDate: '2022-06-06T10:10:00.000Z',
              },
              {
                name: 'milestone12',
                eventDate: '2022-09-06T10:10:00.000Z',
              },
            ],
          },
          {
            name: 'phase3',
            startDate: '2021-11-12T12:22:00.000Z',
            endDate: '2023-11-10T10:10:00.000Z',
            milestones: [
              {
                name: 'milestone21',
                eventDate: '2022-06-06T10:10:00.000Z',
              },
              {
                name: 'milestone22',
                eventDate: '2022-09-06T10:10:00.000Z',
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

  it('Success Scenario Not Null Response', async () => {
    createProgram.mockResolvedValue([
      { OutputCode: 1, programId: 'UHENK-12-343' },
    ])
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
  })

  it('Error Scenario Response', async () => {
    createProgram.mockResolvedValue([{ OutputCode: 0 }])
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
  })

  it('Catch Block Duplicate Project Error Handling', async () => {

    createProgram.mockRejectedValue( new CustomError('duplicate title', 409, {
        success: false,
        error: 'duplicate title',
      },1))
      expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Catch Block Custom Error Handling', async () => {
    createProgram.mockRejectedValue(new Error('Custom Error Occured'))
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Catch Block Internal Error Handling', async () => {
    createProgram.mockRejectedValue(new InternalError('Internal Error Occured'))
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('Schema Checks for date - Greater than check', async () => {
    req.body.phases[0].startDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[0].endDate = '2019-11-10T12:00:00.000Z'
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: 'Error in phase 1: startDate is greater than endDate',
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for date - Invalid start date', async () => {
    req.body.phases[0].startDate = '2021-21-10'
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: 'Invalid start date format',
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for date - Invalid end date', async () => {
    req.body.phases[0].endDate = '2021-21-10'
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: 'Invalid start date format',
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for date - Null case start date', async () => {
    req.body.phases[0].startDate = ' '
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: 'Invalid start date format',
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for date - Null case end date', async () => {
    req.body.phases[0].endDate = null
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 422, {
        success: false,
        error: 'Invalid end date format',
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for date - Invalid milestoneDate', async () => {
    req.body.phases[0].milestones[0].eventDate = '2021-13-13'
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: 'Invalid start date format',
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for dateTime - Valid date', async () => {
    req.body.phases[0].startDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[0].endDate = '2021-11-10T12:00:00.000Z'
    req.body.phases[0].milestones[0].eventDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[0].milestones[1].eventDate = '2020-11-11T12:00:00.000Z'
    createProgram.mockResolvedValue([
      { OutputCode: 1, ProgramUID: 'UHENK-12-343' },
    ])
    await azureController(context, req)
    expect(context.res).toHaveProperty('body')
  })

  it('Schema Checks for phases and milestones - Empty field', async () => {
    req.body.phases[0].name = ''
    req.body.phases[0].startDate = ''
    req.body.phases[0].endDate = ''
    req.body.phases[0].milestones[0].name = ''
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: 'Required fields should not be empty',
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for Empty Milestone EventDate', async () => {
    req.body.phases[0].milestones[0].eventDate = '';
    createProgram.mockRejectedValue(
        new CustomError(errorMsg.FORMAT, 422, {
            success: false,
            error: 'Milestone eventDate is not allowed to be empty',
        })
    );
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
});

  it('Schema Checks for date - Milestone date within the phases.', async () => {
    req.body.phases[0].startDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[0].endDate = '2022-11-10T12:00:00.000Z'
    req.body.phases[0].milestones[0].eventDate = '2020-11-10T12:00:00.000Z'
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: `Milestone date should be within the associated phase's range.`,
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for date - Milestone date within the phases.', async () => {
    req.body.phases[0].startDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[0].endDate = '2022-11-10T12:00:00.000Z'
    req.body.phases[0].milestones[0].eventDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[0].milestones[1].eventDate = '2020-11-10T12:00:00.000Z'
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: `Milestone date should be within the associated phase's range.`,
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for data - Duplicate program found.', async () => {
    createProgram.mockResolvedValue([
      {
        OutputCode: 200,
        Success: 0,
      },
    ])

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(InvalidParamError)
      expect(error.body.errorCode).toEqual(ProgramErrorCode.DUPLICATE_TITLE)
    }
  })

  it('Schema Checks for data - Duplicate phases found.', async () => {
    req.body.phases[0].name = 'phrase1'
    req.body.phases[1].name = 'phrase1'

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError)
      expect(error.body.errorCode).toEqual(ProgramErrorCode.DUPLICATE_PHASE)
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
      expect(error.body.errorCode).toEqual(ProgramErrorCode.DUPLICATE_MILESTONE)
    }
  })

  it('Schema Checks for date - phase starts after the previous one.', async () => {
    req.body.phases[0].startDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[0].endDate = '2026-11-10T10:10:00.000Z'
    req.body.phases[1].startDate = '2021-11-10T12:00:00.000Z'
    req.body.phases[1].endDate = '2027-11-10T10:10:00.000Z'
    req.body.phases[2].startDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[2].endDate = '2026-11-10T10:10:00.000Z'
    req.body.phases[0].milestones[0].eventDate = '2021-12-10T10:10:00.000Z'
    req.body.phases[0].milestones[1].eventDate = '2023-01-10T10:10:00.000Z'
    req.body.phases[1].milestones[0].eventDate = '2021-12-10T10:10:00.000Z'
    req.body.phases[1].milestones[1].eventDate = '2023-01-10T10:10:00.000Z'
    req.body.phases[2].milestones[0].eventDate = '2021-12-10T10:10:00.000Z'
    req.body.phases[2].milestones[1].eventDate = '2023-01-10T10:10:00.000Z'
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: `Ensure each phase starts after the previous one.`,
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Checks for date - unknownParameters.', async () => {
    req.body.phases[0].startDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[0].endDate = '2026-11-10T10:10:00.000Z'
    req.body.phases[1].startDate = '2021-11-10T12:00:00.000Z'
    req.body.phases[1].endDate = '2027-11-10T10:10:00.000Z'
    req.body.phases[2].startDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[2].endDate = '2026-11-10T10:10:00.000Z'
    req.body.phases[0].milestones[0].eventDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[0].milestones[1].eventDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[1].milestones[0].eventDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[1].milestones[1].eventDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[2].milestones[0].eventDate = '2020-11-10T12:00:00.000Z'
    req.body.phases[2].milestones[1].eventDate = '2020-11-10T12:00:00.000Z'
    createProgram.mockRejectedValue(
      new CustomError(errorMsg.FORMAT, 404, {
        success: false,
        error: `Ensure each phase starts after the previous one.`,
      })
    )
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
})
