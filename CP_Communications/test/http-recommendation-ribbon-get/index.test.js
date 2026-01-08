jest.mock("../../controller/RecommendationRibbonController", () => ({
  getCommunicationRecommendationRibbonWidgetData: jest.fn(),
}));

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
  };
});

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest
  .fn()
  .mockImplementation((schema, options) => async (context, req) => {
    const content = options.extractValidationContentFromRequest(context, req);
    const { error } = schema.validate(content);

    if (error) {
      const message = error.details?.[0]?.message || 'Validation error';
      throw new Error(message); // simulate Joi error throwing
    }
  }),
}));

const {BadRequestError,TypeError} = require('@cp/common');
const {
  getCommunicationRecommendationRibbonWidgetData,
} = require('../../controller/RecommendationRibbonController');
const azureController = require('../../http-recommendation-ribbon-get/index');
const { level } = require('../../config/constant');

describe('Test Case for recommendations-ribbon Azure Func', () => {
  let context;
  let req;
  beforeEach(() => {
    req = {
      query: {
        projectId: 'F6E10F61-1739-4820-9C32-77BFC0983897',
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
    getCommunicationRecommendationRibbonWidgetData.mockResolvedValue(mockData);
    await azureController(context, req);
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toHaveProperty('success', true);
    expect(context.res.body.data).toEqual(mockData);
  });
  it('Failure Scenario - Missing projectId', async () => {
    req = {
      query: {}, // no projectId
    };
    context.email = 'user@example.com';
  
    await expect(azureController(context, req)).rejects.toThrow('\"projectId\" is required');
  });  
});
