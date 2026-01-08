const CustomError = require('../../../src/errors/custom');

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

describe('CustomError Class', () => {
  let customError;

  beforeEach(() => {
    customError = new CustomError('test', 500, {
      status: 500,
      error: 'test',
    });
  });

  test('should exist', () => {
    expect(typeof customError).toBe('object');
  });

  test('should be instance of error class', () => {
    expect(true).toBe(customError instanceof Error);
  });

  test('should have expected status code', () => {
    expect(customError.status).toBe(500);
  });

  test('should have expected message', () => {
    expect(customError.message).toBe('test');
  });
});
