const ForbiddenError = require('../../../src/errors/forbidden');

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

describe('ForbiddenError Class', () => {
  let forBiddenError;

  beforeEach(() => {
    forBiddenError = new ForbiddenError('test');
  });

  test('should exist', () => {
    expect(typeof forBiddenError).toBe('object');
  });

  test('should be instance of error class', () => {
    expect(true).toBe(forBiddenError instanceof Error);
  });

  test('should have expected status code', () => {
    expect(forBiddenError.status).toBe(403);
  });

  test('should have expected message', () => {
    expect(forBiddenError.message).toBe('test');
  });

  test('should have expected body', () => {
    expect(forBiddenError.body).toEqual({
      error: 'Forbidden.',
      success: false,
      msg: 'test',
      status: 403,
    });
  });
});
