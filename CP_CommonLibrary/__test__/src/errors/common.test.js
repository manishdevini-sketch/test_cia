const CommonError = require('../../../src/errors/common');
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

describe('CommonError Class', () => {
  let commonError;

  beforeEach(() => {
    commonError = new CommonError('test', 500, {
      status: 500,
      body: { error: 'test' },
    });
  });

  test('should exist', () => {
    expect(typeof commonError).toBe('object');
  });

  test('should be instance of error class', () => {
    expect(true).toBe(commonError instanceof Error);
  });

  test('should have expected status code', () => {
    expect(commonError.status).toBe(500);
  });

  test('should have expected message', () => {
    expect(commonError.message).toBe('test');
  });

  test('should have expected body', () => {
    expect(commonError.body).toEqual({
      status: 500,
      body: { error: 'test' },
    });
  });
});
