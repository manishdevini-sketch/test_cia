const { CustomError, InternalError, InvalidParamError, BadRequestError } = require('@cp/common');

jest.mock('../../controller/MasterDataController', () => ({
  getMasterDataV5: jest.fn(),
}));

jest.mock('../../config/database', () => require('../../config/mockSequelize'));

// Mock the @cp/common methods correctly to avoid circular dependencies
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

const { getMasterDataV5 } = require('../../controller/MasterDataController');
const azureController = require('../../http-meta-data-get-v4/index');
const { errorMsg } = require('../../config/constant');

describe('Test Case for http-meta-data-get GET Azure Func', () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      log: {
        info: jest.fn(),
        verbose: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
      },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
    };
    req = {
      query: {
        id: 'FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B',
        level: 'PROJECT',
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        pageType: 'changeimpact',
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('Success Scenario', async () => {
    getMasterDataV5.mockResolvedValue({
      success: true,
      data: [{ workstreams: [], locations: [], businessProcessHierarchy: [] }],
    });
    await azureController(context, req);
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toHaveProperty('success', true);
    expect(context.res.body).toHaveProperty('data');
  });

  it('Success Scenario Null Body', async () => {
    getMasterDataV5.mockResolvedValue({
      success: true,
      data: [],
    });
    await azureController(context, req);
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toHaveProperty('success', true);
    expect(context.res.body).toHaveProperty('data');
  });

  it('Schema Error scenario', async () => {
    req.query.level = 'ABC';
    await expect(azureController(context, req)).rejects.toThrow(InvalidParamError); // Expect InvalidParamError here
  });

  it('Bad Request Error scenario', async () => {
    req.query.level = '';
    await expect(azureController(context, req)).rejects.toThrow(InvalidParamError); // Expect InvalidParamError here
  });

  it('Catch Block Error Handling', async () => {
    getMasterDataV5.mockRejectedValue(new Error('Internal Error Occurred'));
    await expect(azureController(context, req)).rejects.toThrow(InternalError); // Expect InternalError here
  });

  
  it('Catch Block Error Handling for custom error', async () => {
    getMasterDataV5.mockRejectedValue(
      new CustomError(errorMsg.NOTFOUND, 404, {
        success: false,
        error: errorMsg.NOTFOUND,
      })
    );
    await expect(azureController(context, req)).rejects.toThrow(CustomError); // Expect CustomError here
  });
});

describe('Test Case for http-meta-data-get GET Azure Func', () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      log: {
        info: jest.fn(),
        verbose: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
      },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
    };
    req = {
      query: {
        id: 'FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B',
        level: 'PROJECT',
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        pageType: 'changeimpact',
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('Success Scenario for all valid pageType values', async () => {
    const validPageTypes = [
      'changeimpact',
      'stakeholder',
      'communication',
      'communicationdetails',
    ];

    for (let pageType of validPageTypes) {
      req.query.pageType = pageType;
      getMasterDataV5.mockResolvedValue({
        success: true,
        data: [{ workstreams: [], locations: [], businessProcessHierarchy: [] }],
      });
      await azureController(context, req);
      expect(context.res).toHaveProperty('body');
      expect(context.res.body).toHaveProperty('success', true);
      expect(context.res.body).toHaveProperty('data');
    }
  });

  it('Success Scenario with valid input but invalid id', async () => {
    req.query.id = 'INVALID-UUID';  // Invalid UUID
    await expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });
  

  it('Schema Error scenario with missing clientId', async () => {
    req.query.clientId = '';
    await expect(azureController(context, req)).rejects.toThrow(BadRequestError);  // Expect BadRequestError
  });
  

  it('Invalid Level scenario', async () => {
    req.query.level = 'INVALID_LEVEL';
    await expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });

  it('Database Error Scenario', async () => {
    getMasterDataV5.mockRejectedValue(new Error('Database Connection Failed'));
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it('Unauthorized Access - Missing Roles', async () => {
    // Simulate unauthorized access by mocking routeGuard to fail
    routeGuard.mockImplementationOnce(() => {
      throw new CustomError('Unauthorized Access', 403, { success: false, error: 'Unauthorized Access' });
    });

    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it('Redis Cache Miss - Check data flow', async () => {
    // Simulate Redis cache miss by not having any data in cache
    redis.get = jest.fn().mockResolvedValue(null);
    getMasterDataV5.mockResolvedValue({
      success: true,
      data: [{ workstreams: [], locations: [], businessProcessHierarchy: [] }],
    });
    
    await azureController(context, req);

    expect(redis.get).toHaveBeenCalled();
    expect(getMasterDataV5).toHaveBeenCalled();
  });

  it('Catch Block Error Handling for custom error with missing data', async () => {
    getMasterDataV5.mockRejectedValue(
      new CustomError('Not Found', 404, {
        success: false,
        error: 'Data Not Found',
      })
    );
    await expect(azureController(context, req)).rejects.toThrow(CustomError);
  });
});

