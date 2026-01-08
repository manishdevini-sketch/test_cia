const { InternalError } = require('@cp/common');
const { getVersion } = require('../../controller/VersionController');
const azureController = require('../../http-version-get/index');

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com';
  }),
  routeGuard: jest.fn(() => jest.fn()),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req);
      }
      await handler(context, req);
    }),
}));

jest.mock('../../controller/VersionController', () => ({
  getVersion: jest.fn(),
}));

jest.mock('../../config/database', () => require('../../config/mockSequelize'))
jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    literal: jest.fn(),
    fn: jest.fn(),
    define: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
    },
  };
});

describe('Test Case for getVersion(http-version-get) GET Azure Func', () => {
  let context;
  let req;

  beforeEach(() => {
    req = {};
    context = {
      roles: ['Project_Editor_Access'],
      userInfoUId: '80455f40-9b26-4705-a189-0218e6051730',
      clientId: 'f4fd66b3-7590-4d28-bfac-d0b505292a4d',
      log: { info: jest.fn() },
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req,
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('Success Scenario', async () => {
    context.roles[0] = 'SuperAdmin';
    getVersion.mockResolvedValue([{ version: '1.4.2', releaseDate: '2024-10-02' }]);
    
    await azureController(context, req);

    expect(getVersion).toHaveBeenCalledTimes(1);
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toHaveProperty('success', true);
    expect(context.res.body).toHaveProperty('data');
    expect(context.res.body.data).toEqual([{ version: '1.4.2', releaseDate: '2024-10-02' }]);
  });

  it('Empty data Scenario', async () => {
    context.roles[0] = 'SuperAdmin';
    getVersion.mockResolvedValue([]);
    
    await azureController(context, req);

    expect(getVersion).toHaveBeenCalledTimes(1);
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toHaveProperty('success', true);
    expect(context.res.body).toHaveProperty('data');
    expect(context.res.body.data).toEqual([]);
  });

  it('Catch Block Error Handling', async () => {
    getVersion.mockRejectedValue(new Error('Internal Error Occurred'));
    
    try {
      await azureController(context, req);
    } catch (error) {
      expect(error).toBeInstanceOf(InternalError);
    }
  });
});
