const BadRequestError = require('../../../src/errors/bad-request')
const appInsights = require('applicationinsights')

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
  }
})

describe('BadRequestError Class', () => {
  let badRequestError

  beforeEach(() => {
    badRequestError = new BadRequestError('test')
  })

  test('should exist', () => {
    expect(typeof badRequestError).toBe('object')
  })

  test('should be instance of error class', () => {
    expect(true).toBe(badRequestError instanceof Error)
  })

  test('should have expected status code', () => {
    expect(badRequestError.status).toBe(400)
  })

  test('should have expected message', () => {
    expect(badRequestError.message).toBe('test')
  })

  test('should have expected body', () => {
    expect(badRequestError.body).toEqual({
      error: 'Invalid data provided.',
      errorCode: undefined,
      errorDetails: 'test',
      success: false,
      status: 400,
      msg: 'test',
    })
  })
})

