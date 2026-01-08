const ForbiddenError = require('../../../src/errors/forbidden');
const routeGuard = require('../../../src/middleware/route-guard');

const appInsights = require('applicationinsights');

jest.mock('applicationinsights', () => {
  return {
    setup: jest.fn().mockReturnThis(),
    setAutoDependencyCorrelation: jest.fn().mockReturnThis(),
    setAutoCollectRequests: jest.fn().mockReturnThis(),
    setAutoCollectPerformance: jest.fn().mockReturnThis(),
    setAutoCollectExceptions: jest.fn().mockReturnThis(),
    setAutoCollectDependencies: jest.fn().mockReturnThis(),
    setAutoCollectConsole: jest.fn().mockReturnThis(),
    setUseDiskRetryCaching: jest.fn().mockReturnThis(),
    setAutoCollectPreAggregatedMetrics: jest.fn().mockReturnThis(),
    setSendLiveMetrics: jest.fn().mockReturnThis(),
    setAutoCollectHeartbeat: jest.fn().mockReturnThis(),
    setAutoCollectIncomingRequestAzureFunctions: jest.fn().mockReturnThis(),
    setInternalLogging: jest.fn().mockReturnThis(),
    setDistributedTracingMode: jest.fn().mockReturnThis(),
    enableWebInstrumentation: jest.fn().mockReturnThis(),
    DistributedTracingModes: {
      AI: jest.fn(),
    },
    start: jest.fn(),
    defaultClient: jest.fn().mockReturnThis(),
    trackRequest: jest.fn(),
  };
});

const roles = ['sampleRole1'];

describe('routeGuard', () => {
  let ctx, input;

  beforeEach(() => {
    ctx = { roles };
    input = roles;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('should return a function', () => {
    const result = routeGuard(input);
    expect(typeof result).toBe('function');
  });

  test('should pass role validation', async () => {
    let error = null;

    try {
      const fn = routeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeNull();
  });

  test('should perform case-insensitive role validation', async () => {
    let error = null;
    input = [roles[0].toUpperCase()];

    try {
      const fn = routeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeNull();
  });

  test('should throw forbidden error if roles is empty', async () => {
    ctx.roles = [];
    let error = null;

    try {
      const fn = routeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ForbiddenError);
  });

  test('should throw forbidden error if roles do not match', async () => {
    let error = null;
    input = ['sampleRole2'];

    try {
      const fn = routeGuard(input);
      await fn(ctx);
    } catch (e) {
      error = e;
    }

    expect(error).toBeInstanceOf(ForbiddenError);
  });
});
