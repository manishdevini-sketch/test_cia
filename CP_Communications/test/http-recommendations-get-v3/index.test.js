const { getShgRecommendationV3 ,BadRequestError} = require('@cp/common');

jest.mock('../../config/mssqldatabase', () => ({}));
jest.mock('../../redis', () => ({ redis: {} }));
jest.mock('../../config/database', () => require('../../config/mockSequelize'));
jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: { RAW: 'raw', SELECT: 'select' },
    define: jest.fn(),
  };
});

jest.mock('@cp/common', () => {
  const original = jest.requireActual('@cp/common');
  return {
    ...original,
    readGuard: jest.fn(({ getIds, getLevel }) => {
      return jest.fn((ctx, req) => {
        // Simulate calling getIds and getLevel during middleware execution
        const ids = getIds(ctx, req);
        const level = getLevel(ctx, req);
        // You can log or assert here if needed
        ctx.log?.('readGuard mock called with:', { ids, level });
        return Promise.resolve(); // simulate successful middleware
      });
    }),
    retrieveClientUIdFromProgramUId: jest.fn(() => {
      return '1B81D570-E4F0-432F-AC86-DE29CF03E36A';
    }),
    retrieveClientUIdFromProjectUId: jest.fn(() => {
      return '1B81D570-E4F0-432F-AC86-DE29CF03E36A';
    }),
    clientRecordGuard: jest.fn(() =>
      jest.fn((ctx, req) => {
        if (!req.query) req.query = {};
        ctx.clientUId = '1B81D570-E4F0-432F-AC86-DE29CF03E36A';
        return Promise.resolve();
      }),
    ),
    middleware: jest
      .fn()
      .mockImplementation((middlewares, handler) => async (context, req) => {
        for (const middleware of middlewares) {
          await middleware(context, req);
        }
        await handler(context, req);
      }),
    getShgRecommendationV3: jest.fn(),
  };
});

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        id: req.query.id,
        level: req.query.level,
      });
      if (error) {
        options.transformErrorMessage(
          error.details[0].type === 'any.only'
            ? error.details[0].message
            : [error],
        );
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const azureController = require('../../http-recommendations-get-v3/index');
const { level } = require('../../config/constant');

describe('Test Case for recommendations Azure Func', () => {
  let context;
  let req;
  beforeEach(() => {
    req = {
      query: {
        id: 'F6E10F61-1739-4820-9C32-77BFC0983897',
        level: level.PROGRAM,
      },
    };
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '1B81D570-E4F0-432F-AC86-DE29CF03E36A',
      userInfoUId: 'C091418E-0B8E-42F0-91C4-16950EEAD413',
      roles: ['EnterpriseAdmin_Editor_Access'],
    };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });
  afterAll(() => {
    jest.resetModules();
  });

  it('Success Scenario query', async () => {
    const mockData = [{ name: 'Stakeholder A', score: 90 }];
    getShgRecommendationV3.mockResolvedValue(mockData);
    await azureController(context, req);
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toHaveProperty('success', true);
    expect(context.res.body.data).toEqual(mockData);
  });
  it('Bad request', async () => {
    req = {
      query: {
        id: '', 
        level: '',
      },
    };
    await expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });
});
