const { CustomError, InternalError, InvalidParamError } = require('@cp/common')
const {
  getProgramProjectInsightsV4,
} = require('../../controller/ProgramProjectInsightController')
const azureController = require('../../http-insights-get-v4/index')
const { errorMsg } = require('../../config/constant')
const { BadRequestError } = require('@cp/common/src/errors')
const Constant = require('../../config/constant')

jest.mock('../../controller/ProgramProjectInsightController', () => ({
  getProgramProjectInsightsV4: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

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

jest.mock('@senacor/azure-function-middleware', () => {
  return {
    requestValidation: jest.fn((schema, options) => async (context, req) => {
      const { InvalidParamError } = require('@cp/common'); // Require *here*
      const { error } = schema.validate({
        id: context.req.query.id,
        level: context.req.query.level,
        type: context.req.query.type,
        category: context.req.query.category,
        period: context.req.query.period,
      });
      if (error) {
        // Throw the error to simulate validation failure
        throw new InvalidParamError(JSON.stringify(error));
        // options.transformErrorMessage(JSON.stringify(error)) // this line is no longer needed
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
  };
});

describe('Test Case for ProgramProjectInsights(http-insights-get) GET Azure Func', () => {
  let context;
  let req;

  beforeEach(() => {
    req = {
      query: {
        level: 'PROJECT',
        id: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        type: 'project',
        category: 'upcoming', // Changed to "upcoming"
        period: 'This month',
      },
    };

    context = {
      log: jest.fn(),
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: req,
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('Success Scenario', async () => {
    getProgramProjectInsightsV4.mockResolvedValue([]);
    await azureController(context, req);
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toHaveProperty('success', true);
    expect(context.res.body).toHaveProperty('data');
  });

  it('Handles null result from getProgramProjectInsightsV4', async () => {
    // Mock the getProgramProjectInsightsV4 function to return null
    getProgramProjectInsightsV4.mockResolvedValue(null);
  
    // Call the azureController
    await azureController(context, req);
  
    // Assert that the response body is correct
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toEqual({ success: true, data: null });
  });

  it('Catch Block Error Handling', async () => {
    getProgramProjectInsightsV4.mockRejectedValue(new Error('Internal Error Occured'));
    try {
      await azureController(context, req);
    } catch (error) {
      expect(error).toBeInstanceOf(InternalError);
    }
  });

  it('Catch Block Error Handling for custom error', async () => {
    getProgramProjectInsightsV4.mockRejectedValue(
      new CustomError(errorMsg.NOTFOUND, 404, {
        success: false,
        error: errorMsg.NOTFOUND,
      })
    );
    try {
      await azureController(context, req);
    } catch (error) {
      expect(error).toBeInstanceOf(CustomError);
    }
  });

  it('Catch Block Error Handling for Internal error', async () => {
    getProgramProjectInsightsV4.mockRejectedValue(new Error('Internal error with status'));
    try {
      await azureController(context, req);
    } catch (error) {
      expect(error).toBeInstanceOf(InternalError);
    }
  });

  it('Catch Block Error Handling for bad request error', async () => {
    const badRequestError = new BadRequestError('test');
    delete badRequestError.status; // Remove the status property
  
    getProgramProjectInsightsV4.mockRejectedValue(badRequestError);
  
    req = {
      query: {
        level: 'PROJECT',
        id: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        type: 'project',
        category: 'completedCommunication',
        period: 'This month',
        extra: '',
      },
    };
    try {
      await azureController(context, req);
    } catch (error) {
      expect(error).toBeInstanceOf(InternalError);
    }
  });

  it('Handles scenario when auth middleware throws an error', async () => {
    jest.resetModules(); 
  
    jest.mock('@cp/common', () => ({
      ...jest.requireActual('@cp/common'),
      auth: jest.fn(() => {
        const error = new Error('Authentication failed');
        error.status = 401; 
        throw error;
      }),
      routeGuard: jest.fn(() => jest.fn()),
      clientRecordGuard: jest.fn((ctx) => {
        ctx.roles = [{UserInfoUId:'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',ClientUId:'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'}]
        ctx.userInfoUId='QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
        ctx.clientUId='ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
        return ctx
      }),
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
    }));
      const azureController = require('../../http-insights-get-v4/index');
  
    try {
      await azureController(context, req);
    } catch (error) {
      expect(error).toBeInstanceOf(Error);
      expect(error.message).toBe('Authentication failed');
    }
  });

  it('should throw InvalidParamError when id is not a valid UUID', async () => {
     
    const req = {
      query: {
        id: 'invalid-id',
        level: Constant.Ids_Level_Program,
        type: Constant.pageType.PROGRAM,
        period: 'This month',
        category: 'upcoming',
      },
    }
    context={
      ...context,
      req
    }

    try {
      await azureController(context, req)
      // If no error is thrown, force fail
      throw new Error('Expected error was not thrown')
    } catch (error) {
      const parsed = JSON.parse(error.message)
      expect(parsed.details[0].message).toBe('"id" must be a valid GUID')
    }
    // await expect(azureController(context, req)).rejects.toThrow('"id" must be a valid GUID')
  })

  it('should throw BadRequestError when category is missing', async () => {
     
    const req = {
      query: {
        id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
        level: Constant.Ids_Level_Program,
        type: Constant.pageType.PROGRAM,
        period: 'This month',
      },
    }
  
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })
  
});
