const { CustomError, InternalError, InvalidParamError, BadRequestError } = require('@cp/common');

jest.mock('../../controller/FilterMetaDataController', () => ({
  getMasterDataV6: jest.fn(),
}));

jest.mock('../../config/database', () => require('../../config/mockSequelize'));

// Mock the @cp/common methods correctly to avoid circular dependencies
jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  // clientRecordGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.projectId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
    ctx.programId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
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

const { getMasterDataV6 } = require('../../controller/FilterMetaDataController');
const azureController = require('../../http-meta-data-get-v5/index');
const { errorMsg } = require('../../config/constant');

describe('Test Case for http-meta-data-get-v5 GET Azure Func', () => {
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
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714'
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('Success Scenario level PROJECT', async () => {
    getMasterDataV6.mockResolvedValue({
      success: true,
      data: [{ levels: [], workstreams: [], locations: [], businessProcessHierarchy: [] }],
    });
    await azureController(context, req);
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toHaveProperty('success', true);
    expect(context.res.body).toHaveProperty('data');
  });

  it('Success Scenario level PROGRAM', async () => {
    req.query.level = 'PROGRAM';
    getMasterDataV6.mockResolvedValue({
      success: true,
      data: [{ levels: [], workstreams: [], locations: [], businessProcessHierarchy: [] }],
    });
    await azureController(context, req);
    expect(context.res).toHaveProperty('body');
    expect(context.res.body).toHaveProperty('success', true);
    expect(context.res.body).toHaveProperty('data');
  });

  it('Success Scenario Null Body', async () => {
    getMasterDataV6.mockResolvedValue({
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
    getMasterDataV6.mockRejectedValue(new Error('Internal Error Occurred'));
    await expect(azureController(context, req)).rejects.toThrow(InternalError); // Expect InternalError here
  });


  it('Catch Block Error Handling for custom error', async () => {
    getMasterDataV6.mockRejectedValue(
      new CustomError(errorMsg.NOTFOUND, 404, {
        success: false,
        error: errorMsg.NOTFOUND,
      })
    );
    await expect(azureController(context, req)).rejects.toThrow(CustomError); // Expect CustomError here
  });
});
