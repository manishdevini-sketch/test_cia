const responseHandler = require('../../../src/middleware/error-handler')

jest.mock('../../../src/logger', () => {
 return { logger: {
    Contracts: {
      SeverityLevel: {
        Warning: 'Warning',
      },
    },
  },
  trackTrace: jest.fn(),
  trackException: jest.fn(),
}
})

describe('errorResponseHandler', () => {
  test('returns expected response for error', () => {
    const err = {
      status: 500,
      body: {
        success: false,
        status: 500,
        error: 'Internal Server Error',
      },
    }

    const ctx = {
      req: { url: '' },
      bindingData: { sys: { methodName: '' } },
      traceContext: { traceparent: '' },
      res: {
        headers: '',
      },
    }
    const result = responseHandler.errorResponseHandler(err, ctx)

    expect(result).toEqual({
      status: 500,
      body: {
        success: false,
        error: 'Internal Server Error',
      },
      headers: { 'Content-Type': 'application/json' },
    })
  })

  test('returns undefined for non-error', () => {
    const err = null
    const ctx = {}
    const result = responseHandler.errorResponseHandler(err, ctx)
    expect(result).toBeUndefined()
  })
})

