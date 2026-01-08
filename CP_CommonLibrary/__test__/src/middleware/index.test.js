const { middleware } = require('../../../src/middleware')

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
    defaultClient: {
      addTelemetryProcessor: jest.fn(),
    },
  }
})

describe('Middleware', () => {
  test('should exist', () => {
    expect(typeof middleware).toBe('function')
  })

  test('should have handler', () => {
    const mid = middleware([() => {}], () => {}, [() => {}])
    expect(mid.length).toBe(1)
  })

  test('should have pre handler', () => {
    const mid = middleware([() => {}], () => {}, [() => {}])
    expect(mid.length).toBe(1)
  })

  test('should have post handler', () => {
    const mid = middleware([() => {}], () => {}, [() => {}])
    expect(mid.length).toBe(1)
  })
})

