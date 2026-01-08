
jest.mock('../../config/database', () => ({
  authenticate: jest.fn().mockResolvedValue(),
  query: jest.fn().mockResolvedValue([]),
  close: jest.fn(),
  define: jest.fn(() => ({
    findByPk: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    destroy: jest.fn(),
  })),
  Sequelize: jest.fn(),
  Op: {},
}));

const { InternalError } = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const { middleware } = require('@cp/common/src/middleware');

console.log('Middleware:', middleware); // Debugging line to check if middleware is properly imported

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  customJoi: {
    object: jest.fn(() => ({
      keys: jest.fn(() => ({})), // ✅ Mock object.keys() properly
    })),
    custom: jest.fn(() => jest.fn()), // ✅ Mock custom validator function
  },
}));
jest.mock('@cp/common/src/middleware', () => ({
  middleware: jest.fn((pre, handler, post, error) => handler), // Mocking middleware
}));
// Jest Mocks
jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest.fn(() => (req, res, next) => next()), // Mock validation middleware
}));

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  clientRecordGuard: jest.fn(() => (req, res, next) => next()),
  readGuard: jest.fn(() => (req, res, next) => next()),
  routeGuard: jest.fn(() => (req, res, next) => next()),
}));

const { getHeatmapModelDetails } = require('../../services/change-impact-summary.service');
const handler = require('../../http-heatmap-summary-get/index');

jest.mock('../../services/change-impact-summary.service');

jest.mock('../../config/mssqldatabase', () => ({
  sequelize: {
    authenticate: jest.fn().mockResolvedValue(),  // Prevents real DB connection
    query: jest.fn().mockResolvedValue([]),       // Mocks SQL query
    close: jest.fn(),                             // Ensures test cleanup
  },
}));

// Context Mock
const contextMock = {
  log: {
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
  },
  res: { status: 200, body: {} }, // ✅ Ensure res object is initialized
};

describe('Azure Function - Heatmap Summary Handler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should return heatmap details on valid request', async () => {
    const mockResult = [{ ciCount: 10, employees: '[51-100]' }];
    getHeatmapModelDetails.mockResolvedValue(mockResult);

    const context = {
      ...contextMock,
      req: { query: { id: '123', level: 'Program', shgId: '456', shgLevel: '5' } },
    };

    await handler(context);

    expect(getHeatmapModelDetails).toHaveBeenCalledWith(
      expect.objectContaining({ id: '123', level: 'Program', shgId: '456', shgLevel: '5' })
    );
    expect(context.res.status).toBe(200);
    expect(context.res.body).toEqual({ success: true, data: mockResult });
  });

  test('should return BadRequestError for missing parameters', async () => {
    const context = { ...contextMock, req: { query: {} } };

    await handler(context);

    expect(context.res.status).toBe(400);
    expect(context.res.body).toEqual({
      success: false,
      message: expect.stringContaining('Missing required parameters'),
    });
  });

  test('should return InternalError if service call fails', async () => {
    const req = { query: { id: '123', level: 'Program', shgId: '456', shgLevel: '5' } };
    const context = { ...contextMock, req };

    getHeatmapModelDetails.mockRejectedValue(new InternalError('Service failure'));

    await handler(context);

    expect(context.res.status).toBe(500);
    expect(context.res.body).toEqual({
      success: false,
      message: 'Service failure',
    });
  });
});
