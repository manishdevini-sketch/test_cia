const DataNotFound = require('../../../src/errors/not-found');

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

describe('dataNotFound Class', () => {
  let dataNotFound;

  beforeEach(() => {
    dataNotFound = new DataNotFound('test');
  });

  test('should exist', () => {
    expect(typeof dataNotFound).toBe('object');
  });

  test('should be instance of error class', () => {
    expect(true).toBe(dataNotFound instanceof Error);
  });

  test('should have expected status code', () => {
    expect(dataNotFound.status).toBe(404);
  });

  test('should have expected message', () => {
    expect(dataNotFound.message).toBe('test');
  });

  test('should have expected body', () => {
    expect(dataNotFound.body).toEqual({
      error: 'Not Found',
      success: false,
      msg: 'test',
      status: 404,
    });
  });
});
