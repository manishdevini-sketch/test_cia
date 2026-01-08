const InternalError = require('../../../src/errors/internal');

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

describe('InternalError Class', () => {
  let internalError;

  beforeEach(() => {
    internalError = new InternalError('test');
  });

  test('should exist', () => {
    expect(typeof internalError).toBe('object');
  });

  test('should be instance of error class', () => {
    expect(true).toBe(internalError instanceof Error);
  });

  test('should have expected status code', () => {
    expect(internalError.status).toBe(500);
  });

  test('should have expected message', () => {
    expect(internalError.message).toBe('test');
  });

  test('should have expected body', () => {
    expect(internalError.body).toEqual({
      error: 'An error occurred.',
      success: false,
      msg: 'test',
      status: 500,
    });
  });
});
